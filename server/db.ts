import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const UPLOADS_DIR = path.join(process.cwd(), 'data', 'uploads');
const BACKUPS_DIR = path.join(process.cwd(), 'data', 'backups');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(BACKUPS_DIR)) {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

// File path helpers
export const getFilePath = (collection: string) => path.join(DATA_DIR, `${collection}.json`);

// Generic robust JSON file-database read/write helpers
export function readCollection<T>(collection: string, defaultVal: T[] = []): T[] {
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    writeCollection(collection, defaultVal);
    return defaultVal;
  }
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content) as T[];
  } catch (err) {
    console.error(`Error reading database file: ${collection}`, err);
    return defaultVal;
  }
}

export function writeCollection<T>(collection: string, data: T[]): void {
  const filePath = getFilePath(collection);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing database file: ${collection}`, err);
  }
}

// Audit logger helper
export function logActivity(
  user: string,
  type: 'order' | 'warehouse' | 'machine' | 'quality' | 'accounting' | 'backup' | 'system',
  message: string,
  severity: 'info' | 'warning' | 'success' | 'error' = 'info'
) {
  interface LogItem {
    id: string;
    type: string;
    message: string;
    date: string;
    user: string;
    severity: string;
  }
  
  const logs = readCollection<LogItem>('logs', []);
  const newLog: LogItem = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    type,
    message,
    date: new Date().toISOString(),
    user,
    severity
  };
  logs.unshift(newLog); // Put newest first
  writeCollection('logs', logs.slice(0, 500)); // Limit to last 500 logs
  return newLog;
}

// Database backup helper
export function createBackup(user: string): { success: boolean; filename: string; size: string; count: number } {
  try {
    const collections = [
      'products', 'boms', 'productionOrders', 'warehouses', 'machines',
      'maintenance', 'workforceAttendance', 'qualityChecks', 'attachments', 'logs'
    ];
    
    const dbDump: Record<string, any> = {};
    let totalRecords = 0;
    
    for (const col of collections) {
      const data = readCollection(col, []);
      dbDump[col] = data;
      totalRecords += data.length;
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `backup_erp_${timestamp}.json`;
    const destPath = path.join(BACKUPS_DIR, filename);
    
    fs.writeFileSync(destPath, JSON.stringify(dbDump, null, 2), 'utf8');
    const stats = fs.statSync(destPath);
    const sizeStr = `${(stats.size / 1024).toFixed(2)} KB`;
    
    // Save to backups list
    interface BackupMeta {
      id: string;
      filename: string;
      size: string;
      date: string;
      recordCount: number;
      createdBy: string;
    }
    const backups = readCollection<BackupMeta>('backups', []);
    backups.unshift({
      id: `bk_${Date.now()}`,
      filename,
      size: sizeStr,
      date: new Date().toISOString(),
      recordCount: totalRecords,
      createdBy: user
    });
    writeCollection('backups', backups);
    
    logActivity(user, 'backup', `تم إنشاء نسخة احتياطية بنجاح باسم: ${filename}`, 'success');
    return { success: true, filename, size: sizeStr, count: totalRecords };
  } catch (err) {
    console.error('Backup creation failed', err);
    logActivity(user, 'backup', `فشلت محاولة إنشاء النسخة الاحتياطية تلقائياً: ${err instanceof Error ? err.message : String(err)}`, 'error');
    return { success: false, filename: '', size: '0 KB', count: 0 };
  }
}

// Seed the database with high-grade global ERP mock data matching SAP, Odoo, Oracle Manufacturing
export function seedDatabaseIfNeeded() {
  const products = readCollection('products', []);
  if (products.length > 0) return; // Already seeded

  console.log('Seeding Odoo/SAP-grade Manufacturing ERP Database...');

  // 1. Warehouses
  const rawGoodsWH = { id: 'wh_raw', name: 'مستودع الخامات والمواد الأولية (RM-01)', location: 'بلوك A - المنطقة الصناعية', capacity: '1000 طن', status: 'active' };
  const finishedGoodsWH = { id: 'wh_fin', name: 'مستودع المنتجات تامة الصنع (FG-02)', location: 'بلوك B - صالة الشحن', capacity: '500 طن', status: 'active' };
  const scrapWH = { id: 'wh_scrap', name: 'أرشيف التوالف وإعادة التدوير (SC-03)', location: 'الساحة الخلفية المفتوحة', capacity: '200 طن', status: 'active' };
  writeCollection('warehouses', [rawGoodsWH, finishedGoodsWH, scrapWH]);

  // 2. Products (Raw + Finished)
  const seedProducts = [
    { id: 'p_raw_steel', name: 'صفائح حديد مجلفن 2مم', category: 'خامات معدنية', price: 0, cost: 450, stock: 150, minStock: 20, unit: 'صفيحة', isProduced: false },
    { id: 'p_raw_copper', name: 'ملفات نحاس معزول 1.5مم', category: 'خامات كهربائية', price: 0, cost: 120, stock: 85, minStock: 15, unit: 'بكرة', isProduced: false },
    { id: 'p_raw_plastic', name: 'حبيبات بلاستيك بولي بروبيلين غراء', category: 'بوليمرات وخامات صب', price: 0, cost: 75, stock: 420, minStock: 50, unit: 'كغم', isProduced: false },
    { id: 'p_raw_screws', name: 'مجموعة براغي وصواميل مقواة M8', category: 'مثبتات صناعية', price: 0, cost: 15, stock: 5000, minStock: 1000, unit: 'حبة', isProduced: false },
    { id: 'p_fin_motor', name: 'دينامو محرك صناعي AC 5HP', category: 'كهرباء ومحركات تامة الصنع', price: 1500, cost: 950, stock: 15, minStock: 5, unit: 'وحدة', isProduced: true },
    { id: 'p_fin_pump', name: 'مضخة مياه وتبريد توربينية 2" high-flow', category: 'مضخات صناعية تامة الصنع', price: 2100, cost: 1350, stock: 8, minStock: 2, unit: 'وحدة', isProduced: true }
  ];
  writeCollection('products', seedProducts);

  // 3. BOM (Bill of Materials) - Odoo & SAP structure
  const seedBOMS = [
    {
      id: 'bom_motor_1',
      productId: 'p_fin_motor',
      productName: 'دينامو محرك صناعي AC 5HP',
      version: 'v2.4 (معتمد)',
      status: 'active',
      items: [
        { rawId: 'p_raw_steel', rawName: 'صفائح حديد مجلفن 2مم', qtyRequired: 4 },
        { rawId: 'p_raw_copper', rawName: 'ملفات نحاس معزول 1.5مم', qtyRequired: 2 },
        { rawId: 'p_raw_plastic', rawName: 'حبيبات بلاستيك بولي بروبيلين غراء', qtyRequired: 5 },
        { rawId: 'p_raw_screws', rawName: 'مجموعة براغي وصواميل مقواة M8', qtyRequired: 24 }
      ],
      laborCost: 150,
      overheadCost: 65,
      routingDetails: 'صالة الصب البلاستيكي -> قسم لف الملفات النحاسية -> خط التجميع النهائي واختبار الجودة'
    },
    {
      id: 'bom_pump_1',
      productId: 'p_fin_pump',
      productName: 'مضخة مياه وتبريد توربينية 2" high-flow',
      version: 'v1.1 (أساسي)',
      status: 'active',
      items: [
        { rawId: 'p_fin_motor', rawName: 'دينامو محرك صناعي AC 5HP', qtyRequired: 1 },
        { rawId: 'p_raw_steel', rawName: 'صفائح حديد مجلفن 2مم', qtyRequired: 6 },
        { rawId: 'p_raw_screws', rawName: 'مجموعة براغي وصواميل مقواة M8', qtyRequired: 16 }
      ],
      laborCost: 200,
      overheadCost: 120,
      routingDetails: 'صناعة القماقم الفولاذية في ورشة الخراطة CNC -> تجميع المضخة بالدينامو -> ضغط تجريبي بالسوائل'
    }
  ];
  writeCollection('boms', seedBOMS);

  // 4. Production Orders
  const seedOrders = [
    {
      id: 'mo_2026_001',
      bomId: 'bom_motor_1',
      productId: 'p_fin_motor',
      productName: 'دينامو محرك صناعي AC 5HP',
      quantityToProduce: 10,
      quantityProduced: 10,
      startDate: '2026-05-10',
      endDate: '2026-05-15',
      status: 'completed',
      assignedSupervisor: 'م. حسام التميمي',
      notes: 'تم فحص استقرار العزم ومستوى الضوضاء وحقق المواصفات SAP-02 IP55',
      items: [
        { rawId: 'p_raw_steel', rawName: 'صفائح حديد مجلفن 2مم', qtyRequired: 40, qtyConsumed: 40 },
        { rawId: 'p_raw_copper', rawName: 'ملفات نحاس معزول 1.5مم', qtyRequired: 20, qtyConsumed: 20 },
        { rawId: 'p_raw_plastic', rawName: 'حبيبات بلاستيك بولي بروبيلين غراء', qtyRequired: 50, qtyConsumed: 50 },
        { rawId: 'p_raw_screws', rawName: 'مجموعة براغي وصواميل مقواة M8', qtyRequired: 240, qtyConsumed: 240 }
      ]
    },
    {
      id: 'mo_2026_002',
      bomId: 'bom_pump_1',
      productId: 'p_fin_pump',
      productName: 'مضخة مياه وتبريد توربينية 2" high-flow',
      quantityToProduce: 5,
      quantityProduced: 2,
      startDate: '2026-05-20',
      endDate: '2026-05-25',
      status: 'in_progress',
      assignedSupervisor: 'المهندس ياسر اللامي',
      notes: 'قيد تشكيل المكابس بالهيدروليك وتثبيتها بالمحركات المصنعة محلياً',
      items: [
        { rawId: 'p_fin_motor', rawName: 'دينامو محرك صناعي AC 5HP', qtyRequired: 5, qtyConsumed: 2 },
        { rawId: 'p_raw_steel', rawName: 'صفائح حديد مجلفن 2مم', qtyRequired: 30, qtyConsumed: 12 },
        { rawId: 'p_raw_screws', rawName: 'مجموعة براغي وصواميل مقواة M8', qtyRequired: 80, qtyConsumed: 32 }
      ]
    }
  ];
  writeCollection('productionOrders', seedOrders);

  // 5. Machines
  const seedMachines = [
    { id: 'mch_01', name: 'مخرطة محوسبة CNC خماسية المحاور DMG MORI', code: 'CNC-M-5AX', runningHours: 1420, powerUsage: 12450, status: 'operational', lastMaintenanceDate: '2026-04-15', nextMaintenanceDate: '2026-08-15' },
    { id: 'mch_02', name: 'مكبس هيدروليكي ثقيل 200 طن Schuler', code: 'PRE-HYD-200T', runningHours: 310, powerUsage: 8900, status: 'operational', lastMaintenanceDate: '2026-05-01', nextMaintenanceDate: '2026-07-01' },
    { id: 'mch_03', name: 'خط الحقن البلاستيكي المؤتمت Fanuc RoboShot', code: 'INJ-PLS-400A', runningHours: 850, powerUsage: 6400, status: 'maintenance', lastMaintenanceDate: '2026-02-10', nextMaintenanceDate: '2026-05-21' }
  ];
  writeCollection('machines', seedMachines);

  // 6. Maintenance
  const seedMaintenances = [
    { id: 'm_maint_1', machineId: 'mch_03', machineName: 'خط الحقن البلاستيكي المؤتمت Fanuc RoboShot', type: 'preventive', description: 'استبدال هيدروليك ومراجعة فوهات التسخين لمنع الانسداد والتجمد والتدقيق الإرشيفي', cost: 1450, partsCost: 800, scheduledDate: '2026-05-21', completionDate: '', status: 'scheduled' },
    { id: 'm_maint_2', machineId: 'mch_01', machineName: 'مخرطة محوسبة CNC خماسية المحاور DMG MORI', type: 'preventive', description: 'تحديث نظام التشغيل ومعايرة الليزر ومحاور القياس الدقيقة', cost: 750, partsCost: 0, scheduledDate: '2026-04-15', completionDate: '2026-04-15', status: 'completed' }
  ];
  writeCollection('maintenance', seedMaintenances);

  // 7. Quality Checks
  const seedQC = [
    { id: 'qc_1', orderId: 'mo_2026_001', productId: 'p_fin_motor', productName: 'دينامو محرك صناعي AC 5HP', inspectorName: 'مفتش الجودة كرم الأسدي', passedQuantity: 10, failedQuantity: 0, defectsDetected: [], date: '2026-05-15', notes: 'مطابقة للجهد والانحراف الحراري بنجاح ١٠٠٪' },
    { id: 'qc_2', orderId: 'mo_2026_002', productId: 'p_fin_pump', productName: 'مضخة مياه وتبريد توربينية 2" high-flow', inspectorName: 'مفتش الجودة كرم الأسدي', passedQuantity: 2, failedQuantity: 1, defectsDetected: ['تسريب زيت من الوشاح الرئيسي للمروحة التوربينية'], date: '2026-05-22', notes: 'تم استبعاد وحدة تالفة لإعادة فحص جوان الكوتشوك وصمام اللاترجيع' }
  ];
  writeCollection('qualityChecks', seedQC);

  // 8. Base File Attachments for testing Electronic Archiving
  const seedAttachments = [
    { id: 'att_01', name: 'مخطط الدواير الفنية ومفتاح السرعة للدينامو.pdf', type: 'pdf', entityType: 'product', entityId: 'p_fin_motor', size: '2.4 MB', uploadDate: '2026-05-12', url: '/static/motor_schematics.pdf', blobData: '' },
    { id: 'att_02', name: 'صورة الهيكل المعدني للمضخة بعد الخراطة والتلميع.jpg', type: 'image', entityType: 'order', entityId: 'mo_2026_002', size: '850 KB', uploadDate: '2026-05-22', url: '/static/pump_cnc_raw.jpg', blobData: '' },
    { id: 'att_03', name: 'عقد توريد صفائح الحديد المجلفن مع مجمع الدجلة.pdf', type: 'pdf', entityType: 'supplier', entityId: 's1', size: '4.8 MB', uploadDate: '2026-05-01', url: '/static/contract_dejla.pdf', blobData: '' }
  ];
  writeCollection('attachments', seedAttachments);

  // 9. Initial logs
  logActivity('System Dynamic Seeder', 'system', 'تم تهيئة قاعدة بيانات نظام ERP التصنيع والامتثال لمعايير SAP/Odoo', 'success');
  logActivity('System Dynamic Seeder', 'backup', 'تثبيت نسخة مرجعية أساسية أولية للمصنع والأصول الذكية', 'info');
}
