import React, { useState, useMemo, useEffect } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  UploadCloud, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Trash2, 
  Plus, 
  FileCode, 
  Sparkles, 
  ShieldAlert, 
  Archive, 
  History, 
  RefreshCw,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Layers,
  Percent
} from 'lucide-react';
import { Product, ProductionOrder, StockMovement } from '../types';
import { QualityCheck, FileAttachment, ManufacturingLog } from '../manufacturingTypes';
import { apiService } from '../utils/apiService';
import { PrintAndArchiveModal } from './PrintAndArchiveManager';

interface ReportsProps {
  products: Product[];
  productionOrders: ProductionOrder[];
  stockMovements: StockMovement[];
  qualityChecks: QualityCheck[];
  setQualityChecks: React.Dispatch<React.SetStateAction<QualityCheck[]>>;
  attachments: FileAttachment[];
  setAttachments: React.Dispatch<React.SetStateAction<FileAttachment[]>>;
}

export function ManufacturingReports({
  products,
  productionOrders,
  stockMovements,
  qualityChecks,
  setQualityChecks,
  attachments,
  setAttachments
}: ReportsProps) {
  const [subTab, setSubTab] = useState<'reports' | 'quality' | 'archive' | 'backup' | 'logs'>('reports');
  const [reportType, setReportType] = useState<'profitability' | 'order_costs' | 'material_consumption' | 'bom_margins'>('profitability');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  
  // Printing and Archiving State
  const [printIsOpen, setPrintIsOpen] = useState(false);
  const [printType, setPrintType] = useState<'bom' | 'order' | 'profit_report' | 'quality_check' | 'inventory'>('profit_report');
  const [printData, setPrintData] = useState<any>(null);

  // Search state
  const [qSearch, setQSearch] = useState('');
  const [isAddingInspection, setIsAddingInspection] = useState(false);

  // Inspection Form state
  const [newInspection, setNewInspection] = useState({
    productId: '',
    inspectorName: 'م. أحمد يسن',
    passedQuantity: 10,
    failedQuantity: 0,
    defectType: '',
    notes: ''
  });

  // Attachments form toggle
  const [uploadEntityType, setUploadEntityType] = useState<'product' | 'order' | 'machine' | 'supplier' | 'maintenance'>('product');
  const [uploadEntityId, setUploadEntityId] = useState('');
  const [uploadFileName, setUploadFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  // Server backups and audit logs
  const [realBackups, setRealBackups] = useState<any[]>([]);
  const [realLogs, setRealLogs] = useState<ManufacturingLog[]>([]);

  // Periodically fetch log streams and backups from Express REST endpoints
  useEffect(() => {
    if (subTab === 'backup') {
      apiService.getBackups().then(data => setRealBackups(data));
    } else if (subTab === 'logs') {
      apiService.getLogs().then(data => setRealLogs(data));
    }
  }, [subTab]);

  // Seed default files if empty
  const submitInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInspection.productId || newInspection.passedQuantity < 0) return alert('يرجى ملاء البيانات');
    const prod = products.find(p => p.id === newInspection.productId);
    if (!prod) return;

    const item: QualityCheck = {
      id: `QC-${Date.now().toString().slice(-4)}`,
      productId: newInspection.productId,
      productName: prod.name,
      inspectorName: newInspection.inspectorName,
      passedQuantity: Number(newInspection.passedQuantity),
      failedQuantity: Number(newInspection.failedQuantity),
      defectsDetected: newInspection.defectType ? [newInspection.defectType] : [],
      date: new Date().toLocaleDateString('ar-EG'),
      notes: newInspection.notes || 'تم الفحص بشكل طبيعي طبقاً لأكواد الهيئة'
    };

    setQualityChecks([item, ...qualityChecks]);
    setIsAddingInspection(false);
    setNewInspection({ productId: '', inspectorName: 'م. أحمد يسن', passedQuantity: 10, failedQuantity: 0, defectType: '', notes: '' });

    // update logs
    const savedLogs = JSON.parse(localStorage.getItem('mfg_system_logs') || '[]');
    localStorage.setItem('mfg_system_logs', JSON.stringify([{
      id: `LOG-QC-${Date.now()}`,
      type: 'quality',
      message: `تم تسجيل فحص جودة جديد للبند (${prod.name})، عدد المقبول (${item.passedQuantity})، عدد المرفوض (${item.failedQuantity})`,
      date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG'),
      user: item.inspectorName,
      severity: item.failedQuantity > 0 ? 'warning' : 'success'
    }, ...savedLogs]));
  };

  // Electronic Files Upload Simulation with real physical Base64 uploader
  const submitAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return alert('يرجى اختيار ملف أولاً لرفعه إلى الأرشيف الحصين');

    const fileNameToUse = uploadFileName.trim() 
      ? (uploadFileName.endsWith('.pdf') || uploadFileName.endsWith('.png') || uploadFileName.endsWith('.jpg') 
          ? uploadFileName 
          : `${uploadFileName}${selectedFile.name.substring(selectedFile.name.lastIndexOf('.'))}`)
      : selectedFile.name;

    const fileReader = new FileReader();
    fileReader.onload = async () => {
      const base64Str = fileReader.result as string;
      const isPdf = selectedFile.name.toLowerCase().endsWith('.pdf') || selectedFile.type.includes('pdf');
      
      try {
        const result = await apiService.uploadAttachment({
          name: fileNameToUse,
          type: isPdf ? 'pdf' : 'image',
          entityType: uploadEntityType,
          entityId: uploadEntityId || 'GLOBAL',
          size: `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`,
          base64: base64Str
        });
        
        setAttachments([result, ...attachments]);
        setUploadFileName('');
        setUploadEntityId('');
        setSelectedFile(null);
        alert('تم تحميل الأرشفة وحفظ الملف الفني في خادم SAP بنجاح!');
      } catch (err) {
        console.error('File Upload error:', err);
        alert('حدثت مشكلة تقنية بالاتصال بالخادم الرئيسي أثناء معالجة الملف.');
      }
    };
    fileReader.readAsDataURL(selectedFile);
  };

  // Print simulator
  const handlePrint = (title: string) => {
    window.print();
  };

  // CSV Simulator Excel Downloader
  const handleCSVDownload = (title: string) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Product Name,Date,Status\n";
    productionOrders.forEach(o => {
      csvContent += `${o.id},"${o.finishedProductName}",${o.date},${o.status}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${title}_EXPORT.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export SQL / Backup State Simulator
  const handleBackupDownload = () => {
    const backupState = {
      products,
      productionOrders,
      stockMovements,
      qualityChecks,
      attachments,
      systemLogs: realLogs,
      timestamp: new Date().toISOString()
    };
    const jsonStr = JSON.stringify(backupState, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(jsonStr);
    const link = document.createElement("a");
    link.setAttribute("href", dataUri);
    link.setAttribute("download", `SAP-TIGRIS_AUTO_BACKUP_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    alert('رائع! تم تحميل ملف النسخ الاحتياطي بالكامل بامتداد JSON بنجاح. يحتوي على تفاصيل المنتجات، الخامات، الماكينات، والصيغ!');
  };

  const handleTriggerBackup = async () => {
    try {
      const res = await apiService.triggerBackup();
      if (res.success) {
        alert(`تم توليد نسخة احتياطية جديدة بنجاح باسم: ${res.filename} وحفظها في التخزين الموزع!`);
        apiService.getBackups().then(data => setRealBackups(data));
      } else {
        alert('حدث خطأ أثناء محاولة الخادم بناء نسخة احتياطية صناعية');
      }
    } catch {
      alert('الخادم في وضع غير متصل بالشبكة المحلية حالياً');
    }
  };

  const handleRestoreBackup = async (filename: string) => {
    if (confirm(`تحذير: هل تود استعادة النظام والبيانات إلى حالة نسخة: [${filename}]؟ سيتم إعادة تشغيل واجهات الأنظمة.`)) {
      try {
        const ok = await apiService.restoreBackup(filename);
        if (ok) {
          alert('تم استعادة قاعدة البيانات والرسومات التشغيلية بنجاح! سيتم إقفال وتحديث الصفحة الآن.');
          window.location.reload();
        } else {
          alert('فشلت عملية الاستعادة. يرجى مراجعة ملف سجلات الأخطاء.');
        }
      } catch {
        alert('فشل الاتصال بطلب استلام خادم الفول ستاك');
      }
    }
  };

  // Print / Export view for report sheets
  const costingAnalysis = useMemo(() => {
    return products.map(p => {
      const basicCost = p.cost;
      const profitMarginAmt = p.price - p.cost;
      const marginPercent = basicCost > 0 ? ((profitMarginAmt / basicCost) * 100).toFixed(0) : '0';
      return {
        ...p,
        profitMarginAmt,
        marginPercent
      };
    });
  }, [products]);

  // Premium metrics calculations for completed orders
  const completedOrders = useMemo(() => {
    return productionOrders.filter(o => o.status === 'completed');
  }, [productionOrders]);

  const totalActualCostVal = useMemo(() => {
    return completedOrders.reduce((acc, o) => acc + (o.totalProductionCost || 0), 0);
  }, [completedOrders]);

  const totalMarketValueVal = useMemo(() => {
    return completedOrders.reduce((acc, o) => {
      const p = products.find(prod => prod.id === o.finishedProductId);
      return acc + (p?.price || 0) * o.quantity;
    }, 0);
  }, [completedOrders, products]);

  const netIndustrialProfitVal = useMemo(() => {
    return totalMarketValueVal - totalActualCostVal;
  }, [totalMarketValueVal, totalActualCostVal]);

  const totalRawMaterialsCostVal = useMemo(() => {
    return completedOrders.reduce((acc, o) => acc + (o.materialsCost || 0), 0);
  }, [completedOrders]);

  const totalOverheadCostsVal = useMemo(() => {
    return completedOrders.reduce((acc, o) => {
      return acc + 
        (o.electricityCost || 0) + 
        (o.laborCost || 0) + 
        (o.maintenanceCost || 0) + 
        (o.operationCost || 0) + 
        (o.transportCost || 0) + 
        (o.indirectCost || 0);
    }, 0);
  }, [completedOrders]);

  const totalScrapLossCostVal = useMemo(() => {
    return completedOrders.reduce((acc, o) => {
      const scrapRate = o.scrapRate || 0;
      const baseMatCost = o.materialsCost || 0;
      const scrapLoss = baseMatCost * (scrapRate / 100);
      return acc + scrapLoss;
    }, 0);
  }, [completedOrders]);

  const materialConsumptionSum = useMemo(() => {
    const map: { [key: string]: { id: string; name: string; qty: number; unit: string; totalCost: number } } = {};
    stockMovements.forEach(m => {
      if (m.type === 'out') {
        const prod = products.find(p => p.id === m.productId);
        if (!map[m.productId]) {
          map[m.productId] = {
            id: m.productId,
            name: m.productName,
            qty: 0,
            unit: prod?.unit || 'وحدة',
            totalCost: 0
          };
        }
        map[m.productId].qty += m.quantity;
        map[m.productId].totalCost += m.quantity * (prod?.cost || 0);
      }
    });
    return Object.values(map);
  }, [stockMovements, products]);

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      {/* Sub Tabs Selection */}
      <div className="flex border-b border-gray-150 bg-white p-2 rounded-2xl gap-2 shadow-sm">
        <button 
          onClick={() => setSubTab('reports')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'reports' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <FileText size={16} />
          التقارير الذكية والموازنات
        </button>
        <button 
          onClick={() => setSubTab('quality')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'quality' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <ShieldAlert size={16} />
          إدارة الجودة وفحص الهالك
        </button>
        <button 
          onClick={() => setSubTab('archive')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'archive' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Archive size={16} />
          الأرشيف الإلكتروني الحصين
        </button>
        <button 
          onClick={() => setSubTab('backup')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'backup' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Database size={16} />
          النسخ الاحتياطي الروتيني
        </button>
        <button 
          onClick={() => setSubTab('logs')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'logs' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <History size={16} />
          سجل الأحداث الأمنية (Audit logs)
        </button>
      </div>

      {subTab === 'reports' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl border shadow-sm">
            <div>
              <h3 className="font-extrabold text-sm text-gray-950">موازنة وحساب هوامش الربحية التكليفية للمنتجات</h3>
              <p className="text-[10px] text-gray-400 font-bold">راقب فروقات التكاليف الصناعية وهامش الربح المتوقع لكل منتج مع تصديرها</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  setPrintType('profit_report');
                  setPrintData({
                    totalActualCost: totalActualCostVal,
                    totalMarketValue: totalMarketValueVal,
                    netIndustrialProfit: netIndustrialProfitVal,
                    totalRawMaterials: totalRawMaterialsCostVal,
                    totalOverheads: totalOverheadCostsVal,
                    totalScrapLoss: totalScrapLossCostVal
                  });
                  setPrintIsOpen(true);
                }}
                className="px-3 py-2 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer bg-indigo-50/50 hover:bg-indigo-50"
              >
                <Printer size={14} /> معاينة وطباعة التقرير الفني
              </button>
              <button 
                onClick={() => handleCSVDownload('PRODUCT_COST_MARGINS')}
                className="px-3 py-2 bg-indigo-600 font-black text-white hover:bg-indigo-700 text-xs rounded-xl flex items-center gap-1 cursor-pointer shadow-sm"
              >
                <Download size={14} /> تصوير Excel
              </button>
            </div>
          </div>

          <div className="bg-white border rounded-[2.5rem] p-6 shadow-sm overflow-hidden">
            <h4 className="font-extrabold text-xs text-gray-900 pb-3">كشف تكاليف المنتجات المعيارية (Industrial Cost Ledger Sheet)</h4>
            
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead className="bg-gray-50 font-bold text-gray-400">
                  <tr>
                    <th className="px-6 py-4">المنتج النهائي الطرح</th>
                    <th className="px-6 py-4">المستوى والتصنيف</th>
                    <th className="px-6 py-4 font-sans">التكلفة المعيارية</th>
                    <th className="px-6 py-4 font-sans">سعر البيع المقدر للعميل</th>
                    <th className="px-6 py-4 font-sans">هامش الربح الاسمي د.ع</th>
                    <th className="px-6 py-4 text-center font-sans">معدل الفائدة المتوقع %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-bold text-gray-650">
                  {costingAnalysis.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4 text-gray-900">{p.name}</td>
                      <td className="px-6 py-4 text-gray-400">{p.category}</td>
                      <td className="px-6 py-4 font-sans text-red-500">{p.cost.toLocaleString()} د.ع</td>
                      <td className="px-6 py-4 font-sans text-green-600">{p.price.toLocaleString()} د.ع</td>
                      <td className="px-6 py-4 font-sans text-blue-600">{p.profitMarginAmt.toLocaleString()} د.ع</td>
                      <td className="px-6 py-4 text-center font-sans">
                        <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-black">{p.marginPercent}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'quality' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-gray-950">إدارة الجودة ونسب الهالك الصناعي المعتمد</h3>
              <p className="text-[10px] text-gray-400 font-bold">فحص جودة العينات بعد إقفال دورة الإنتاج وحساب العيوب السطحية</p>
            </div>
            <button 
              onClick={() => setIsAddingInspection(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer"
            >
              <Plus size={16} /> تسجيل فحص عينة
            </button>
          </div>

          <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-4">
            <h4 className="font-extrabold text-xs text-gray-900">سجل الفحوصات وتحليل التلف والعيوب</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead className="bg-gray-50 font-bold text-gray-400">
                  <tr>
                    <th className="px-6 py-3">رقم التقرير</th>
                    <th className="px-6 py-3">المنتج المفحوص</th>
                    <th className="px-6 py-3">مفتش الجودة</th>
                    <th className="px-6 py-3 font-sans">كمية المقبول</th>
                    <th className="px-6 py-3 font-sans">كمية المرفوض وملاحظاته</th>
                    <th className="px-6 py-3 font-sans">تاريخ التوثيق</th>
                    <th className="px-6 py-3 text-center no-print">الإجراءات والطباعة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-105 font-bold text-gray-600">
                  {qualityChecks.map(qc => (
                    <tr key={qc.id} className="hover:bg-gray-50/20">
                      <td className="px-6 py-3 font-mono text-gray-400">{qc.id}</td>
                      <td className="px-6 py-3 text-gray-900">{qc.productName}</td>
                      <td className="px-6 py-3 text-gray-500">{qc.inspectorName}</td>
                      <td className="px-6 py-3 text-green-600 font-sans">{qc.passedQuantity} وحدات</td>
                      <td className="px-6 py-3 text-red-500">
                        {qc.failedQuantity} وحدات
                        {qc.defectsDetected && qc.defectsDetected.length > 0 && <span className="text-[9px] bg-red-50 text-red-700 font-extrabold px-1 rounded mr-1">({qc.defectsDetected.join(', ')})</span>}
                      </td>
                      <td className="px-6 py-3 text-gray-400 font-sans">{qc.date}</td>
                      <td className="px-6 py-3 text-center no-print">
                        <button 
                          onClick={() => {
                            setPrintType('quality_check');
                            setPrintData(qc);
                            setPrintIsOpen(true);
                          }}
                          className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1 shadow-sm"
                        >
                          <Printer size={12} /> طباعة شهادة الفحص
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'archive' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white border p-6 rounded-3xl space-y-4 shadow-sm">
              <div className="pb-3 border-b flex items-center gap-2">
                <Archive size={20} className="text-blue-600" />
                <h3 className="font-extrabold text-sm">أرشفة ورفع المستندات الصناعية</h3>
              </div>
              
              <form onSubmit={submitAttachment} className="space-y-4 text-xs font-bold font-sans">
                {/* Drag and Drop Upload Area */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400">ملف المستند (PDF أو صور العقد/المنتج)</label>
                  <div 
                    className={`border-2 border-dashed p-5 rounded-2xl text-center cursor-pointer transition-all ${dragOver ? 'border-indigo-600 bg-indigo-50/50' : 'border-gray-200 hover:border-indigo-400 bg-gray-50/30'}`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        const file = e.dataTransfer.files[0];
                        setSelectedFile(file);
                        // Pre-populate name without format if empty
                        setUploadFileName(file.name.substring(0, file.name.lastIndexOf('.')) || file.name);
                      }
                    }}
                    onClick={() => document.getElementById('archive-file-input')?.click()}
                  >
                    <input 
                      id="archive-file-input"
                      type="file"
                      className="hidden"
                      accept=".pdf,image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const file = e.target.files[0];
                          setSelectedFile(file);
                          setUploadFileName(file.name.substring(0, file.name.lastIndexOf('.')) || file.name);
                        }
                      }}
                    />
                    <UploadCloud className="mx-auto text-indigo-600 mb-2" size={32} />
                    <p className="text-[10px] text-gray-500 font-extrabold">اسحب الملف هنا أو انقر للتصفح</p>
                    <p className="text-[8px] text-gray-400 mt-1">تنسيقات مدعومة: PDF ، صور المنتجات والماكينات</p>

                    {selectedFile && (
                      <div className="mt-3 p-2 bg-indigo-55 text-indigo-700 text-[9px] rounded-lg font-black truncate max-w-full">
                        الملف المختار: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-[10px] text-gray-400">اسم المستند التعريفي في الأرشيف</label>
                  <input 
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl text-right font-black placeholder:text-gray-300"
                    placeholder="مثال: ترخيص_مواصفات_بليت_فولاذي"
                    value={uploadFileName}
                    onChange={(e) => setUploadFileName(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400">التصنيف والجهة المرتبطة</label>
                  <select 
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold"
                    value={uploadEntityType}
                    onChange={(e) => setUploadEntityType(e.target.value as any)}
                  >
                    <option value="product">المواصفات والرسوم الفنية للمنتجات</option>
                    <option value="order">أوامر التصنيع والمرفقات الفنية SAP</option>
                    <option value="machine">كتالوجات الماكينات وتقارير الصيانة</option>
                    <option value="supplier">عقود الموردين الأرشفة والفواتير</option>
                    <option value="maintenance">سجلات الصيانة الوقائية والضمان</option>
                  </select>
                </div>

                <div className="space-y-1 text-right">
                  <label className="text-[10px] text-gray-400">رقم الكود المرجعي (اختياري)</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl text-right font-bold placeholder:text-gray-300"
                    placeholder="مثال: MO-2026-002"
                    value={uploadEntityId}
                    onChange={(e) => setUploadEntityId(e.target.value)}
                  />
                </div>

                <button 
                  type="submit"
                  disabled={!selectedFile}
                  className={`w-full py-3.5 text-white rounded-xl font-black cursor-pointer shadow-sm flex items-center justify-center gap-1.5 transition-all ${selectedFile ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                >
                  <UploadCloud size={16} /> أرشف وحفظ المستند الفعلي
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white border rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-extrabold text-xs text-gray-900 pb-2 border-b flex justify-between items-center">
                <span>أرشيف الملفات الصناعية النشط (Doc Cabinet)</span>
                <span className="text-[9px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-black">عدد الملفات: {attachments.length}</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {attachments.map(att => (
                  <div key={att.id} className="p-4 border rounded-2xl flex items-center justify-between gap-3 bg-gray-50/45 hover:bg-indigo-50/10 transition-all group relative">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center text-sm font-black font-sans">
                        {att.type === 'pdf' ? 'PDF' : 'IMg'}
                      </div>
                      <div>
                        <span className="text-xs font-extrabold text-gray-900 line-clamp-1">{att.name}</span>
                        <div className="flex items-center gap-2 text-[9px] text-gray-450 mt-0.5 font-bold">
                          <span>الحجم: {att.size}</span>
                          <span>•</span>
                          <span>المصدر: {att.entityType === 'product' ? 'المنتجات' : att.entityType === 'order' ? 'أوامر التشغيل' : att.entityType === 'machine' ? 'الكتالوجات' : 'عقود صيانة'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {att.url && att.url !== '#' && (
                        <a 
                          href={att.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 px-2.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white rounded-lg text-[10px] font-black transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Download size={11} /> فتح/تحميل
                        </a>
                      )}
                      <button 
                        onClick={() => {
                          if(confirm('هل أنت متأكد من حذف هذا المرفق المالي والأرشفة الرقمية له؟')) {
                            setAttachments(attachments.filter(x => x.id !== att.id));
                          }
                        }}
                        className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg cursor-pointer transition-all"
                        title="حذف المستند"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
                {attachments.length === 0 && (
                  <div className="col-span-2 py-16 text-center text-gray-450 font-bold">
                    لا توجد مستندات مؤرشفة رقمياً حالياً. قم برفع كتالوجات وعقود الموردين وصور المعامل.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'backup' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white border p-6 rounded-[2rem] shadow-sm space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-1">
                <Database size={24} />
              </div>
              <h3 className="font-black text-sm">تثبيت وتوليد نسخ احتياطية</h3>
              <p className="text-[10px] text-gray-400 font-bold leading-relaxed">
                يقوم محرك النسخ الاحتياطي التلقائي لشركة (دجلة للتصنيع) بضغط وتشفير كافة جداول النظام، عقود الموردين، وضعيات الماكينات وتذاكر الصيانة كملف JSON مشفر على الخادم.
              </p>
              <div className="pt-2 space-y-2">
                <button 
                  onClick={handleTriggerBackup}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-[10px] cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Database size={13} /> توليد ملف جديد على الخادم
                </button>
                <button 
                  onClick={handleBackupDownload}
                  className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-750 font-black rounded-xl text-[10px] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Download size={13} /> حفظ نسخة احتياطية محلية
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white border rounded-[2rem] p-6 shadow-sm space-y-4 text-right">
              <h3 className="font-extrabold text-xs text-gray-950 pb-2 border-b flex justify-between items-center">
                <span>سجل ملفات النسخ الاحتياطي على الخادم (Auto-Backups)</span>
                <span className="text-[9px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-black">الموقع: ./data/backups/</span>
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-gray-50 text-gray-400 font-bold">
                    <tr>
                      <th className="px-4 py-2">اسم الملف</th>
                      <th className="px-4 py-2">التاريخ</th>
                      <th className="px-4 py-2">الحجم</th>
                      <th className="px-4 py-2">عدد السجلات</th>
                      <th className="px-4 py-2 text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-bold text-gray-750">
                    {realBackups.map((bak, i) => (
                      <tr key={i} className="hover:bg-gray-50/40">
                        <td className="px-4 py-2.5 font-mono text-gray-900 truncate max-w-[150px]">{bak.filename}</td>
                        <td className="px-4 py-2.5 text-gray-450 font-sans">{new Date(bak.createdAt).toLocaleString('ar-EG')}</td>
                        <td className="px-4 py-2.5 text-blue-600 font-sans">{bak.size}</td>
                        <td className="px-4 py-2.5 text-gray-400 font-sans">{bak.recordCount} بند</td>
                        <td className="px-4 py-2.5 flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => handleRestoreBackup(bak.filename)}
                            className="p-1 px-2.5 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white rounded-lg text-[9px] font-black transition-all cursor-pointer"
                          >
                            استعادة النسخة
                          </button>
                          <a 
                            href={`/api/mfg/backups/download?filename=${bak.filename}`}
                            download
                            className="p-1 px-2 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg text-[9px] font-black transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Download size={10} /> تنزيل
                          </a>
                        </td>
                      </tr>
                    ))}
                    {realBackups.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-gray-400">
                          لا توجد نسخ احتياطية مسجلة بعد على الخادم. انقر على الزر لتوليد أول ملف.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'logs' && (
        <div className="bg-white border rounded-[2rem] p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b">
            <div>
              <h3 className="font-extrabold text-sm text-gray-900">سجل عمليات مدقّقي المعمل والأحداث الأمنية (Audit Logs)</h3>
              <p className="text-[10px] text-gray-400 font-bold">تتبع فوري ومكتوب لكافة عمليات شؤون المستودعات، الأجور والصرف تلاقياً</p>
            </div>
            <span className="text-[10px] font-bold text-indigo-700 font-sans bg-indigo-50 px-2 py-0.5 rounded-full">إجمالي الأحداث المعملية: {realLogs.length}</span>
          </div>

          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {realLogs.map(log => (
              <div 
                key={log.id} 
                className={`p-3 rounded-2xl border text-right text-xs font-semibold leading-relaxed ${
                  log.severity === 'success' ? 'bg-green-50/20 border-green-100 text-green-800' :
                  log.severity === 'warning' ? 'bg-amber-50/20 border-amber-100 text-amber-850' :
                  log.severity === 'error' ? 'bg-red-50/20 border-red-100 text-red-800' :
                  'bg-gray-50/45 border-gray-100 text-gray-700'
                }`}
              >
                <div className="flex justify-between items-center text-[10px] text-gray-450 mb-1 font-bold">
                  <span className="font-sans">رمز LOG: {log.id} • النوع: {log.type}</span>
                  <span className="font-sans">{log.date}</span>
                </div>
                <p className="font-extrabold">{log.message}</p>
                <span className="text-[9px] text-gray-400 block mt-1 font-bold">بواسطة المشغل: {log.user}</span>
              </div>
            ))}
            {realLogs.length === 0 && (
              <div className="py-12 text-center text-gray-450 font-bold">
                لا تتواجد أي سجلات أحداث أمنية مسجلة بعد في الهيكل المخزني
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inspection Modal form */}
      {isAddingInspection && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl space-y-4">
            <h3 className="font-black text-lg pb-3 border-b">إدخال تقرير فحص ومطابقة جودة</h3>
            <form onSubmit={submitInspection} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-extrabold">المنتج المراد معاينته</label>
                <select 
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                  value={newInspection.productId}
                  onChange={(e) => setNewInspection({ ...newInspection, productId: e.target.value })}
                >
                  <option value="">-- اختر البند بالمعمل --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 font-sans">
                  <label className="text-[10px] text-gray-400 font-extrabold">الكمية الصالحة (المقبولة)</label>
                  <input 
                    type="number"
                    required
                    className="w-full px-4 py-2 bg-gray-50 border rounded-xl text-center font-bold"
                    value={newInspection.passedQuantity}
                    onChange={(e) => setNewInspection({ ...newInspection, passedQuantity: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1 font-sans">
                  <label className="text-[10px] text-gray-400 font-extrabold">الكمية التالفة (الهالك)</label>
                  <input 
                    type="number"
                    required
                    className="w-full px-4 py-2 bg-gray-50 border rounded-xl text-center font-bold text-red-500"
                    value={newInspection.failedQuantity}
                    onChange={(e) => setNewInspection({ ...newInspection, failedQuantity: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-1 text-right">
                <label className="text-[10px] text-gray-400 font-extrabold">توصيف العيب (إن وُجد تلف)</label>
                <input 
                  type="text"
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl text-right font-bold text-xs"
                  placeholder="مثال: تشققات سطحية، تفاوت الأقطار الكونية"
                  value={newInspection.defectType}
                  onChange={(e) => setNewInspection({ ...newInspection, defectType: e.target.value })}
                />
              </div>

              <div className="space-y-1 text-right">
                <label className="text-[10px] text-gray-400 font-extrabold">ملاحظات وشهادة الفحص</label>
                <textarea 
                  rows={2}
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl text-right font-bold text-xs"
                  placeholder="ملاحظات مفتش الهيئة..."
                  value={newInspection.notes}
                  onChange={(e) => setNewInspection({ ...newInspection, notes: e.target.value })}
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black cursor-pointer shadow-md"
                >
                  حفظ تقرير الفحص وإثبات الهالك
                </button>
                <button 
                  type="button"
                  onClick={() => setIsAddingInspection(false)}
                  className="px-6 py-3 bg-gray-100 text-gray-500 font-black rounded-xl text-xs cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Unified Digital Printing & Archiving Center */}
      <PrintAndArchiveModal 
        isOpen={printIsOpen}
        onClose={() => setPrintIsOpen(false)}
        type={printType}
        data={printData}
        products={products}
        onDocumentArchived={(newAtt) => {
          setAttachments([newAtt, ...attachments]);
        }}
        activeRole={localStorage.getItem('mfg_active_role') || 'admin'}
      />
    </div>
  );
}
