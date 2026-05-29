import { 
  Warehouse, 
  Machine, 
  MachineMaintenance, 
  WorkforceAttendance, 
  QualityCheck, 
  FileAttachment, 
  ManufacturingLog 
} from '../manufacturingTypes';

export function getOrSeedManufacturingData() {
  const getStorage = <T>(key: string, backup: T): T => {
    const data = localStorage.getItem(key);
    if (data) {
      try {
        return JSON.parse(data) as T;
      } catch (e) {
        return backup;
      }
    }
    localStorage.setItem(key, JSON.stringify(backup));
    return backup;
  };

  // 1. Warehouses
  const warehouses = getStorage<Warehouse[]>('mfg_warehouses', [
    { id: 'WH-01', name: 'المستودع المركزي للمواد الخام A', location: 'المبنى الجنوبي، الدور الأرضي', capacity: '92%', status: 'active' },
    { id: 'WH-02', name: 'مخزن قطع الغيار والمكونات العينية', location: 'المبنى الشرقي، الملحق ب', capacity: '45%', status: 'active' },
    { id: 'WH-03', name: 'مستودع المنتجات النهائية الجاهزة B', location: 'بوابة الشحن الرئيسية رقم 3', capacity: '78%', status: 'active' }
  ]);

  // 2. Machines
  const machines = getStorage<Machine[]>('mfg_machines', [
    { id: 'MCH-01', name: 'ماكينة ليزر قص وتشكيل الصفائح CNC-500', code: 'CNC-500-LASER', runningHours: 1420, powerUsage: 4850, status: 'operational', lastMaintenanceDate: '2026/04/10', nextMaintenanceDate: '2026/06/10' },
    { id: 'MCH-02', name: 'ذراع اللحام القوسي المبرمج WelderBot-X3', code: 'WLD-ROB-X3', runningHours: 850, powerUsage: 9200, status: 'operational', lastMaintenanceDate: '2026/05/01', nextMaintenanceDate: '2026/07/01' },
    { id: 'MCH-03', name: 'فرن معالجة حرارية ودهان الأسطح البودرة', code: 'OVEN-POWDER-12', runningHours: 2310, powerUsage: 18400, status: 'maintenance', lastMaintenanceDate: '2026/03/15', nextMaintenanceDate: '2026/05/15' },
    { id: 'MCH-04', name: 'ماكينة تجميع وكبس هيدروليكية 50 طن', code: 'HYD-PRESS-50T', runningHours: 640, powerUsage: 3100, status: 'stopped', lastMaintenanceDate: '2026/05/10', nextMaintenanceDate: '2026/07/10' }
  ]);

  // 3. Maintenances
  const maintenances = getStorage<MachineMaintenance[]>('mfg_maintenances', [
    { id: 'MX-901', machineId: 'MCH-03', machineName: 'فرن معالجة حرارية ودهان الأسطح البودرة', type: 'corrective', description: 'استبدال شمعات التسخين التالفة ومعايرة مستشعرات الحرارة', cost: 125000, partsCost: 350000, scheduledDate: '2026/05/18', completionDate: undefined, status: 'scheduled' },
    { id: 'MX-902', machineId: 'MCH-01', machineName: 'ماكينة ليزر قص وتشكيل الصفائح CNC-500', type: 'preventive', description: 'تشحيم التروس واستبدال فلاتر هيدروليك ونظام ليزر', cost: 75000, partsCost: 110000, scheduledDate: '2026/04/10', completionDate: '2026/04/10', status: 'completed' },
    { id: 'MX-903', machineId: 'MCH-02', machineName: 'ذراع اللحام القوسي المبرمج WelderBot-X3', type: 'preventive', description: 'تحديث برنامج الحركة المبرمج وصيانة رأس اللحام الرئيسي', cost: 50000, partsCost: 0, scheduledDate: '2026/05/01', completionDate: '2026/05/01', status: 'completed' }
  ]);

  // 4. Quality checks
  const qualityChecks = getStorage<QualityCheck[]>('mfg_quality_checks', [
    { id: 'QC-101', orderId: 'PO-3041', productId: '1', productName: 'نموذج محرك صناعي تجريبي', inspectorName: 'م. أحمد يسن', passedQuantity: 48, failedQuantity: 2, defectsDetected: ['تفاوت أبعاد الحواف الخشنة'], date: '2026/05/20', notes: 'العينات المرفوضة تم تحويلها لقسم الهالك لإعادة الصهر، والكمية الصالحة ممتازة وجاهزة للمستودع النهائي.' },
    { id: 'QC-102', orderId: 'PO-2911', productId: '2', productName: 'شاحنة نقل تروس معدنية', inspectorName: 'م. رامي فواز', passedQuantity: 150, failedQuantity: 0, defectsDetected: [], date: '2026/05/15', notes: 'الجودة مطابقة بالكامل للمواصفات الفنية المعتمدة للعميل.' }
  ]);

  // 5. File Vault attachments
  const attachments = getStorage<FileAttachment[]>('mfg_attachments', [
    { id: 'ATT-001', name: 'تصميم_الوصفة_الفنية_للمحركات_A.pdf', type: 'pdf', entityType: 'product', entityId: '1', size: '2.4 MB', uploadDate: '2026/04/12', url: '#' },
    { id: 'ATT-002', name: 'عقد_توريد_خامات_ألمنيوم_شركة_دجلة.pdf', type: 'pdf', entityType: 'supplier', entityId: 'SUP-01', size: '4.1 MB', uploadDate: '2026/05/01', url: '#' },
    { id: 'ATT-003', name: 'كتالوج_تعليمات_صيانة_CNC_500.pdf', type: 'pdf', entityType: 'machine', entityId: 'MCH-01', size: '12.8 MB', uploadDate: '2026/03/20', url: '#' }
  ]);

  // 6. System Audit Logs
  const systemLogs = getStorage<ManufacturingLog[]>('mfg_system_logs', [
    { id: 'LOG-001', type: 'order', message: 'إنشاء أمر تصنيع جديد PO-3041 لإنتاج 50 قطعة محرك صناعي', date: '2026/05/20 09:12', user: 'م. أمجد الرواي', severity: 'info' },
    { id: 'LOG-002', type: 'quality', message: 'حفظ تقرير الفحص الفني لدفعة الإنتاج في أمر تصنيع PO-3041 بنسبة جودة 96%', date: '2026/05/20 14:45', user: 'م. أحمد يسن', severity: 'success' },
    { id: 'LOG-003', type: 'warehouse', message: 'تحويل 120 كجم من مادة النحاس الخام من المستودع المركزي للمستودع التشغيلي', date: '2026/05/21 11:30', user: 'كاشير مبيعات/مدير مخازن', severity: 'info' },
    { id: 'LOG-004', type: 'machine', message: 'تحذير حرج: تذبذب في طاقة الكهرباء لوحظ في فرن البودرة MCH-03، وتحويل الحالة إلى (تحت الصيانة)', date: '2026/05/22 08:22', user: 'المشرف المستشعري اليدوي', severity: 'warning' },
    { id: 'LOG-005', type: 'accounting', message: 'ترحيل قيد محاسبي مزدوج تلقائي لمصاريف التصنيع الإنشائية لطلب المنتجات النهائية', date: '2026/05/22 10:15', user: 'النظام الآلي - المحاسبة الصناعية', severity: 'success' }
  ]);

  return {
    warehouses,
    machines,
    maintenances,
    qualityChecks,
    attachments,
    systemLogs
  };
}
