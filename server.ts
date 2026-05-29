import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { 
  readCollection, 
  writeCollection, 
  logActivity, 
  createBackup, 
  seedDatabaseIfNeeded 
} from "./server/db";

dotenv.config();

// Auto seed database with SAP/Odoo grade profiles on startup
seedDatabaseIfNeeded();

const app = express();
const PORT = 3000;

// Set max limit to allow Base64 PDF and image uploads in JSON payload
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Standard SMS simulated endpoint (kept from original)
app.post("/api/send-sms", async (req, res) => {
  const { phone, message } = req.body;
  if (!phone || !message) {
    return res.status(400).json({ error: "Phone and message are required" });
  }
  try {
    console.log(`[SMS Simulation] To: ${phone}, Message: ${message}`);
    res.json({ success: true, message: "SMS sent successfully (simulated)" });
  } catch (error) {
    console.error("Error sending SMS:", error);
    res.status(500).json({ error: "Failed to send SMS" });
  }
});

// ============================================
//   SAP/Odoo Grade MANUFACTURING ERP REST API
// ============================================

// 1. Warehouses
app.get("/api/mfg/warehouses", (req, res) => {
  try {
    const list = readCollection("warehouses");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/warehouses", (req, res) => {
  try {
    const item = req.body;
    const list = readCollection<any>("warehouses");
    if (!item.id) item.id = `wh_${Date.now()}`;
    list.push(item);
    writeCollection("warehouses", list);
    logActivity("المدير العام", "warehouse", `تم إضافة مستودع جديد بفئة Odoo ERP: ${item.name}`, "success");
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put("/api/mfg/warehouses/:id", (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    let list = readCollection<any>("warehouses");
    let found = false;
    list = list.map(item => {
      if (item.id === id) {
        found = true;
        return { ...item, ...body };
      }
      return item;
    });
    if (!found) return res.status(404).json({ error: "Warehouse not found" });
    writeCollection("warehouses", list);
    logActivity("المدير العام", "warehouse", `تم تحديث بيانات وموقع المستودع: ${body.name}`, "info");
    res.json({ success: true, item: body });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete("/api/mfg/warehouses/:id", (req, res) => {
  try {
    const { id } = req.params;
    const list = readCollection<any>("warehouses");
    const itemToDelete = list.find(w => w.id === id);
    const filtered = list.filter(w => w.id !== id);
    writeCollection("warehouses", filtered);
    if (itemToDelete) {
      logActivity("المدير العام", "warehouse", `تم حذف المستودع وأرشفة محتوياته المرجعية: ${itemToDelete.name}`, "warning");
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 2. Products (Raw Materials & Produced Goods)
app.get("/api/mfg/products", (req, res) => {
  try {
    const list = readCollection("products");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/products", (req, res) => {
  try {
    const item = req.body;
    const list = readCollection<any>("products");
    if (!item.id) item.id = `prod_${Date.now()}`;
    list.push(item);
    writeCollection("products", list);
    logActivity("المدير العام", "warehouse", `تم تسجيل صنف منتج/خام جديد بالدليل الفني: ${item.name}`, "success");
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put("/api/mfg/products/:id", (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    let list = readCollection<any>("products");
    list = list.map(item => (item.id === id ? { ...item, ...body } : item));
    writeCollection("products", list);
    logActivity("المدير العام", "warehouse", `تم تحديث مخزون/أسعار الصنف: ${body.name}`, "info");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete("/api/mfg/products/:id", (req, res) => {
  try {
    const { id } = req.params;
    const list = readCollection<any>("products");
    const filtered = list.filter(item => item.id !== id);
    writeCollection("products", filtered);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 3. Bill of Materials (BOM)
app.get("/api/mfg/boms", (req, res) => {
  try {
    const list = readCollection("boms");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/boms", (req, res) => {
  try {
    const item = req.body;
    const list = readCollection<any>("boms");
    if (!item.id) item.id = `bom_${Date.now()}`;
    list.push(item);
    writeCollection("boms", list);
    logActivity("مدير التصنيع", "order", `إنشاء هيكل مكونات قياسي BOM للمنتج تيسيراً للتكلفة: ${item.productName}`, "success");
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put("/api/mfg/boms/:id", (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    let list = readCollection<any>("boms");
    list = list.map(item => (item.id === id ? { ...item, ...body } : item));
    writeCollection("boms", list);
    logActivity("مدير التصنيع", "order", `تعديل نسب المفاقيد والمواد الفنية لبطاقة BOM: ${body.productName}`, "info");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete("/api/mfg/boms/:id", (req, res) => {
  try {
    const { id } = req.params;
    const list = readCollection<any>("boms");
    const filtered = list.filter(item => item.id !== id);
    writeCollection("boms", filtered);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 4. Production Orders (Manufacturing Orders - MO)
app.get("/api/mfg/orders", (req, res) => {
  try {
    const list = readCollection("productionOrders");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/orders", (req, res) => {
  try {
    const item = req.body;
    const list = readCollection<any>("productionOrders");
    if (!item.id) item.id = `mo_${new Date().getFullYear()}_${Math.floor(Math.random() * 9000 + 1000)}`;
    list.push(item);
    writeCollection("productionOrders", list);
    logActivity("مدير التصنيع", "order", `إصدار أمر تصنيع رقمي جديد وتخصيص مسار المواد: ${item.id}`, "success");
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put("/api/mfg/orders/:id", (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    let list = readCollection<any>("productionOrders");
    let changedStatusMsg = "";
    list = list.map(item => {
      if (item.id === id) {
        if (item.status !== body.status) {
          changedStatusMsg = `تعديل حالة أمر التصنيع ${id} إلى [${body.status === "completed" ? "مكتمل" : body.status}]`;
        }
        return { ...item, ...body };
      }
      return item;
    });
    writeCollection("productionOrders", list);
    if (changedStatusMsg) {
      logActivity("المهندس المشرف", "order", changedStatusMsg, body.status === "completed" ? "success" : "info");
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete("/api/mfg/orders/:id", (req, res) => {
  try {
    const { id } = req.params;
    const list = readCollection<any>("productionOrders");
    const filtered = list.filter(item => item.id !== id);
    writeCollection("productionOrders", filtered);
    logActivity("مدير التصنيع", "order", `إلغاء أمر التشغيل والتصنيع رقم ${id}`, "error");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 5. Intelligent Machines
app.get("/api/mfg/machines", (req, res) => {
  try {
    const list = readCollection("machines");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/machines", (req, res) => {
  try {
    const item = req.body;
    const list = readCollection<any>("machines");
    if (!item.id) item.id = `mch_${Date.now()}`;
    list.push(item);
    writeCollection("machines", list);
    logActivity("المدير العام", "machine", `تسجيل وربط ماكينة ذكية جديدة بالورشة: ${item.name}`, "success");
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put("/api/mfg/machines/:id", (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    let list = readCollection<any>("machines");
    list = list.map(item => (item.id === id ? { ...item, ...body } : item));
    writeCollection("machines", list);
    logActivity("المدير العام", "machine", `تحديث حالة التشغيل للماكينة: ${body.name}`, "info");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete("/api/mfg/machines/:id", (req, res) => {
  try {
    const { id } = req.params;
    const list = readCollection<any>("machines");
    const filtered = list.filter(item => item.id !== id);
    writeCollection("machines", filtered);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 6. Machine Maintenance Ticket
app.get("/api/mfg/maintenances", (req, res) => {
  try {
    const list = readCollection("maintenance");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/maintenances", (req, res) => {
  try {
    const item = req.body;
    const list = readCollection<any>("maintenance");
    if (!item.id) item.id = `maint_${Date.now()}`;
    list.push(item);
    writeCollection("maintenance", list);
    logActivity("رئيس الصيانة", "machine", `جدولة تذكرة صيانة وقائية وعلاجية جديدة: ${item.description}`, "warning");
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put("/api/mfg/maintenances/:id", (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    let list = readCollection<any>("maintenance");
    list = list.map(item => (item.id === id ? { ...item, ...body } : item));
    writeCollection("maintenance", list);
    logActivity("رئيس الصيانة", "machine", `تحديث تذكرة الصيانة لآلات الورشة لربط التدفقات`, "info");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete("/api/mfg/maintenances/:id", (req, res) => {
  try {
    const { id } = req.params;
    const list = readCollection<any>("maintenance");
    const filtered = list.filter(item => item.id !== id);
    writeCollection("maintenance", filtered);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 7. Electronic File Archiving and Upload Layer
app.get("/api/mfg/attachments", (req, res) => {
  try {
    const list = readCollection("attachments");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/attachments", (req, res) => {
  try {
    const { name, type, entityType, entityId, size, base64 } = req.body;
    const uploadsDir = path.join(process.cwd(), "data", "uploads");
    
    const id = `att_${Date.now()}`;
    let fileUrl = `/uploads/${id}_${name}`;
    
    // Write Base64 string directly to physical upload folder for zero-loss archiving
    if (base64) {
      const cleanedBase64 = base64.replace(/^data:.*;base64,/, "");
      fs.writeFileSync(path.join(uploadsDir, `${id}_${name}`), cleanedBase64, "base64");
    } else {
      fileUrl = "/static/placeholder_doc.pdf";
    }

    const attachments = readCollection<any>("attachments");
    const newAttach = {
      id,
      name,
      type,
      entityType,
      entityId,
      size: size || "1.2 MB",
      uploadDate: new Date().toLocaleDateString("ar-EG"),
      url: fileUrl,
      blobData: "" // Keep slim in DB representation since we store in file tree
    };
    
    attachments.unshift(newAttach);
    writeCollection("attachments", attachments);
    
    logActivity("أمين الأرشيف", "system", `تم أرشفة مستند مالي/فني إلكترونياً بنجاح: ${name}`, "success");
    res.json(newAttach);
  } catch (err) {
    console.error("Electronic archiving upload failed:", err);
    res.status(500).json({ error: String(err) });
  }
});

app.delete("/api/mfg/attachments/:id", (req, res) => {
  try {
    const { id } = req.params;
    const list = readCollection<any>("attachments");
    const itemToDelete = list.find(a => a.id === id);
    const filtered = list.filter(a => a.id !== id);
    writeCollection("attachments", filtered);
    
    if (itemToDelete) {
      logActivity("أمين الأرشيف", "system", `حذف مستند من سجلات الأرشفة والتدقيق الرقمي: ${itemToDelete.name}`, "warning");
      const filePath = path.join(process.cwd(), "data", "uploads", `${itemToDelete.id}_${itemToDelete.name}`);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 8. Quality Checks (QA)
app.get("/api/mfg/quality-checks", (req, res) => {
  try {
    const list = readCollection("qualityChecks");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/quality-checks", (req, res) => {
  try {
    const item = req.body;
    const list = readCollection<any>("qualityChecks");
    if (!item.id) item.id = `qc_${Date.now()}`;
    list.push(item);
    writeCollection("qualityChecks", list);
    logActivity("فاحص الجودة كرم الأسدي", "quality", `إدخال تقرير فحص ومطابقة جودة رقمية لمنتج: ${item.productName}`, "success");
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 9. Workforce Attendance
app.get("/api/mfg/attendance", (req, res) => {
  try {
    const list = readCollection("workforceAttendance");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/attendance", (req, res) => {
  try {
    const item = req.body;
    const list = readCollection<any>("workforceAttendance");
    if (!item.id) item.id = `att_work_${Date.now()}`;
    list.push(item);
    writeCollection("workforceAttendance", list);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 10. Audit logs (Activity view)
app.get("/api/mfg/logs", (req, res) => {
  try {
    const list = readCollection("logs");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// 11. Custom Realtime Backup API
app.get("/api/mfg/backups", (req, res) => {
  try {
    const list = readCollection("backups");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/backups", (req, res) => {
  try {
    const result = createBackup("المدير العام (طلب يدوي)");
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/mfg/restore", (req, res) => {
  try {
    const { filename } = req.body;
    if (!filename) return res.status(400).json({ error: "Filename is required" });
    const backupPath = path.join(process.cwd(), "data", "backups", filename);
    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({ error: "Backup file not found" });
    }
    const content = fs.readFileSync(backupPath, "utf8");
    const restoredDump = JSON.parse(content) as Record<string, any[]>;
    
    for (const [col, data] of Object.entries(restoredDump)) {
      writeCollection(col, data);
    }
    logActivity("المدير العام", "backup", `تم استعادة قاعدة بيانات المصنع بنجاح لنسخة تاريخ: ${filename}`, "success");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// Serve static dynamic files uploaded
app.use("/uploads", express.static(path.join(process.cwd(), "data", "uploads")));

// Vite or Static file serving middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Background scheduler for automatic backups (runs every 1 hour to test, or every 12 hours in prod)
setInterval(() => {
  console.log("Running automatic system backup scheduler...");
  createBackup("النظام التلقائي (الخادم)");
}, 1000 * 60 * 60 * 6); // Every 6 hours

startServer();
