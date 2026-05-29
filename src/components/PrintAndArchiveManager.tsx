import React, { useState } from 'react';
import { 
  Printer, 
  Archive, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  DollarSign, 
  Layers, 
  ShieldCheck, 
  X, 
  Barcode, 
  FileText
} from 'lucide-react';
import { Product, BOM, ProductionOrder } from '../types';
import { FileAttachment, QualityCheck } from '../manufacturingTypes';

interface PrintAndArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'bom' | 'order' | 'profit_report' | 'quality_check' | 'inventory';
  data: any; // Context-dependent data (e.g., active BOM or order, list of products, quality checks, etc.)
  products: Product[];
  onDocumentArchived?: (newAttachment: FileAttachment) => void;
  activeRole?: string;
}

export function PrintAndArchiveModal({
  isOpen,
  onClose,
  type,
  data,
  products,
  onDocumentArchived,
  activeRole = 'مدير النظام'
}: PrintAndArchiveModalProps) {
  const [stampColor, setStampColor] = useState<'blue' | 'green' | 'none'>('blue');
  const [includeTerms, setIncludeTerms] = useState(true);
  const [isArchiving, setIsArchiving] = useState(false);
  const [customNotes, setCustomNotes] = useState('');
  const [archiveSuccess, setArchiveSuccess] = useState(false);

  if (!isOpen || !data) return null;

  // Document unique reference number based on creation date or ID
  const docRefNo = `REF-IQ-${type.toUpperCase().substring(0, 3)}-${Date.now().toString().slice(-6)}`;

  // Convert Gregorian to Arabic formatted hijri / local standard date
  const todayStr = new Date().toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Calculate fields dynamically based on the report type
  const renderDocumentContent = () => {
    switch (type) {
      case 'bom': {
        const bom = data as BOM;
        const totalMatCost = bom.items.reduce((acc, item) => {
          const p = products.find(prod => prod.id === item.productId);
          return acc + (p?.cost || 0) * item.quantity;
        }, 0);
        return (
          <div className="space-y-6 text-right">
            <div className="border-b-2 border-indigo-950 pb-3">
              <span className="text-xs font-black text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md">وثيقة موازنة معتمدة من الرقابة الصناعية</span>
              <h3 className="text-lg font-black text-gray-900 mt-2">البنية وهندسة المواد الفنية للمنتج: {bom.finishedProductName}</h3>
              <p className="text-xs text-gray-500 font-sans mt-0.5">كود البنية والوصفة: {bom.id} • الحيازة الفنية والتشغيلية للمعمل</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-gray-50 rounded-xl border">
                <span className="text-[10px] text-gray-400 block font-bold">المنتج المستخرج</span>
                <span className="text-xs font-extrabold text-indigo-950">{bom.finishedProductName}</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border">
                <span className="text-[10px] text-gray-400 block font-bold">التكلفة التشغيلية الإجمالية</span>
                <span className="text-xs font-mono font-extrabold text-emerald-700">{bom.totalCost ? bom.totalCost.toLocaleString() : '0'} د.ع</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border col-span-2">
                <span className="text-[10px] text-gray-400 block font-bold">نسبة الهالك المعياري المسموح به</span>
                <span className="text-xs font-sans text-red-600 font-extrabold">{bom.scrapRate || 2}% من إجمالي المكونات المغذية</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-black text-indigo-950 mb-2">📋 تفصيل المكونات والكميات المغذية (BOM Ingredients)</h4>
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-100 text-gray-900 font-black border-b border-gray-300">
                    <th className="p-2 border">الخامة الفنية</th>
                    <th className="p-2 border text-center">الكمية لكل وحدة</th>
                    <th className="p-2 border font-sans text-center">التكلفة التقديرية (للوحدة)</th>
                    <th className="p-2 border text-center font-sans">إجمالي تكلفة المكون د.ع</th>
                  </tr>
                </thead>
                <tbody>
                  {bom.items.map((item, i) => {
                    const prod = products.find(p => p.id === item.productId);
                    const unitCost = prod?.cost || 0;
                    const totalCost = unitCost * item.quantity;
                    return (
                      <tr key={i} className="border-b">
                        <td className="p-2 border font-bold">{item.productName}</td>
                        <td className="p-2 border text-center text-gray-750 font-sans">{item.quantity} {prod?.unit || 'بند'}</td>
                        <td className="p-2 border text-center text-gray-450 font-sans">{unitCost.toLocaleString()} د.ع</td>
                        <td className="p-2 border text-center text-indigo-900 font-sans">{(totalCost).toLocaleString()} د.ع</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="text-xs font-black text-indigo-950 mb-2">⚡ توزيع التكاليف والأعباء غير المباشرة (Overheads Base Units)</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                <div className="p-2.5 bg-gray-50 rounded-lg text-center border font-sans">
                  <span className="text-[9px] text-gray-405 block">الكهرباء والطاقة</span>
                  <span className="text-[11px] font-black">{bom.electricityCost || 50} د.ع</span>
                </div>
                <div className="p-2.5 bg-gray-50 rounded-lg text-center border font-sans">
                  <span className="text-[9px] text-gray-405 block">العمالة المباشرة</span>
                  <span className="text-[11px] font-black">{bom.laborCost || 150}  د.ع</span>
                </div>
                <div className="p-2.5 bg-gray-50 rounded-lg text-center border font-sans">
                  <span className="text-[9px] text-gray-405 block">الصيانة الوقائية</span>
                  <span className="text-[11px] font-black">{bom.maintenanceCost || 50} د.ع</span>
                </div>
                <div className="p-2.5 bg-gray-50 rounded-lg text-center border font-sans">
                  <span className="text-[9px] text-gray-405 block">شؤون الآلات والتشغيل</span>
                  <span className="text-[11px] font-black">{bom.operationCost || 100} د.ع</span>
                </div>
                <div className="p-2.5 bg-gray-50 rounded-lg text-center border font-sans">
                  <span className="text-[9px] text-gray-405 block">النقل الداخلي والدعم</span>
                  <span className="text-[11px] font-black">{bom.transportCost || 50} د.ع</span>
                </div>
                <div className="p-2.5 bg-gray-50 rounded-lg text-center border font-sans">
                  <span className="text-[9px] text-gray-405 block">مصاريف مكتبية مخصصة</span>
                  <span className="text-[11px] font-black">{bom.indirectCost || 50} د.ع</span>
                </div>
              </div>
            </div>

            {bom.stages && bom.stages.length > 0 && (
              <div>
                <h4 className="text-xs font-black text-indigo-950 mb-1.5">🛣️ خطوات ومسار المعالجة والتوليد بوردية العمل</h4>
                <div className="flex flex-wrap gap-2">
                  {bom.stages.map((stage, i) => (
                    <span key={i} className="text-[10px] bg-slate-100 px-2 py-1 rounded border text-gray-700 font-bold font-sans">
                      {i + 1}. {stage}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }
      case 'order': {
        const order = data as ProductionOrder;
        
        // Detailed Overhead Costing
        const totalOverheads = 
          (order.electricityCost || 0) + 
          (order.laborCost || 0) + 
          (order.maintenanceCost || 0) + 
          (order.operationCost || 0) + 
          (order.transportCost || 0) + 
          (order.indirectCost || 0);

        return (
          <div className="space-y-6 text-right">
            <div className="border-b-2 border-indigo-950 pb-3 flex justify-between items-start">
              <div>
                <span className={`text-[10px] font-black px-2.5 py-1 rounded-md ${
                  order.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {order.status === 'completed' ? 'أمر إنتاج منجز ومرحّل ومغلّق' : 'أمر إنتاج نشط وقيد الحوسبة'}
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-2">سند تشغيل ومحاسبة تكاليف الإنتاج: #{order.id}</h3>
                <p className="text-xs text-gray-500 font-sans mt-0.5">المنتج النهائي المهدى: {order.finishedProductName} • الكمية المستهدفة: {order.quantity}</p>
              </div>
              <div className="text-left font-mono text-[10px] text-gray-400">
                تاریخ الإنشاء: {order.date}
                {order.completionDate && <div className="text-emerald-600">تاريخ الإغلاق: {order.completionDate}</div>}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 bg-gray-50 rounded-xl border">
                <span className="text-[10px] text-gray-400 block font-bold">المشرف الفني المكلف</span>
                <span className="text-xs font-semibold text-indigo-950">{order.assignedEmployeeName || 'المشرف الصناعي المناوب'}</span>
              </div>
              <div className="p-3 bg-teal-50/50 rounded-xl border border-teal-100 font-sans">
                <span className="text-[10px] text-gray-400 block font-bold">تكلفة المواد المستنفذة</span>
                <span className="text-xs font-black text-teal-800">{(order.materialsCost || 0).toLocaleString()} د.ع</span>
              </div>
              <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 font-sans">
                <span className="text-[10px] text-gray-400 block font-bold">تكاليف أجور التشغيل والطاقة</span>
                <span className="text-xs font-black text-amber-800">{(totalOverheads).toLocaleString()} د.ع</span>
              </div>
              <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 font-sans">
                <span className="text-[10px] text-indigo-700 block font-black">إجمالي كلفة الإنتاج الفعلية</span>
                <span className="text-sm font-extrabold text-indigo-950">{(order.totalProductionCost || 0).toLocaleString()} د.ع</span>
              </div>
            </div>

            <div className="bg-slate-50 border p-4 rounded-2xl flex items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-black text-indigo-950">📉 كفاءة واحتساب تكلفة الوحدة النهائية بدقة (Final Piece Costing)</h4>
                <p className="text-[9px] text-gray-500 mt-0.5">مأخوذ في الاعتبارات نسبة الهدر والهالك الصناعي المعتمد: {order.scrapRate || 0}%</p>
              </div>
              <div className="text-right font-sans">
                <div className="text-[10px] text-gray-400 font-bold">التكلفة النهائية للقطعة الواحدة</div>
                <div className="text-xl font-black text-indigo-700 font-sans">{(order.unitCost || 0).toLocaleString()} د.ع <span className="text-xs text-gray-400">/ قطعة</span></div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-black text-indigo-950 mb-2">📊 تفتيت بنود الأجور المباشرة والتكاليف اللوجستية المصاحبة</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-xs font-sans">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-300 font-black">
                      <th className="p-2 border">نوع الخدمة الموزعة</th>
                      <th className="p-2 border font-sans text-center">القيمة التقديرية للقطعة</th>
                      <th className="p-2 border font-sans text-center">إجمالي حصة الطلب د.ع</th>
                      <th className="p-2 border text-right">الحالة المحاسبية</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2 border font-bold">التيار الكهربائي الفعلي والطاقة الحركية</td>
                      <td className="p-2 border text-center text-gray-600">{(order.electricityCost ? (order.electricityCost / order.quantity).toFixed(0) : '50')} د.ع</td>
                      <td className="p-2 border text-center font-bold text-gray-900 font-sans">{ (order.electricityCost || 0).toLocaleString() } د.ع</td>
                      <td className="p-2 border text-emerald-600 font-bold text-right">خصم مسدد من الخزينة</td>
                    </tr>
                    <tr>
                      <td className="p-2 border font-bold">أجور عمال الوردية والعمالة المباشرة بالمذبح والمكابس</td>
                      <td className="p-2 border text-center text-gray-600">{(order.laborCost ? (order.laborCost / order.quantity).toFixed(0) : '150')} د.ع</td>
                      <td className="p-2 border text-center font-bold text-gray-900 font-sans">{ (order.laborCost || 0).toLocaleString() } د.ع</td>
                      <td className="p-2 border text-emerald-600 font-bold text-right">مرحل لحساب رواتب الموظفين</td>
                    </tr>
                    <tr>
                      <td className="p-2 border font-bold">مخصص صيانة الآلات وإهلاك قطع غيار القوالب المباشر</td>
                      <td className="p-2 border text-center text-gray-600">{(order.maintenanceCost ? (order.maintenanceCost / order.quantity).toFixed(0) : '50')} د.ع</td>
                      <td className="p-2 border text-center font-bold text-gray-900 font-sans">{ (order.maintenanceCost || 0).toLocaleString() } د.ع</td>
                      <td className="p-2 border text-emerald-600 font-bold text-right">حساب مخصصات الإهلاك</td>
                    </tr>
                    <tr>
                      <td className="p-2 border font-bold">معدات تشغيل وقود المركبات والبراميل والزيوت المعملية</td>
                      <td className="p-2 border text-center text-gray-600">{(order.operationCost ? (order.operationCost / order.quantity).toFixed(0) : '100')} د.ع</td>
                      <td className="p-2 border text-center font-bold text-gray-900 font-sans">{ (order.operationCost || 0).toLocaleString() } د.ع</td>
                      <td className="p-2 border text-emerald-600 font-bold text-right">خصم مسدد وسند خروج</td>
                    </tr>
                    <tr>
                      <td className="p-2 border font-bold">مصاريف نقل وتشوين الخامات الداخلية في محيط الرواجع</td>
                      <td className="p-2 border text-center text-gray-600">{(order.transportCost ? (order.transportCost / order.quantity).toFixed(0) : '50')} د.ع</td>
                      <td className="p-2 border text-center font-bold text-gray-900 font-sans">{ (order.transportCost || 0).toLocaleString() } د.ع</td>
                      <td className="p-2 border text-emerald-600 font-bold text-right">مسجل بالدفاتر العامة</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      }
      case 'profit_report': {
        const rep = data as {
          totalActualCost: number;
          totalMarketValue: number;
          netIndustrialProfit: number;
          totalRawMaterials: number;
          totalOverheads: number;
          totalScrapLoss: number;
        };
        return (
          <div className="space-y-6 text-right">
            <div className="border-b-2 border-indigo-950 pb-3">
              <span className="text-xs font-black text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md">ميزان وموازنة الإقفال الفني للعام المالي 2026</span>
              <h3 className="text-lg font-black text-gray-900 mt-2">تقرير كفاءة وربحية خطوط الإنتاج الفعلية</h3>
              <p className="text-xs text-gray-550 mt-0.5">شركة دجلة للتصنيع المتكامل • مصانع الألواح والسبائك الهندسية والمصبعات الخرسانية</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-teal-50 border border-teal-100 rounded-2xl flex justify-between items-center font-sans">
                <div>
                  <span className="text-[10px] text-teal-800 font-black block">إجمالي القيمة السوقية للمنتجات التامة</span>
                  <span className="text-base font-extrabold text-teal-900">{(rep.totalMarketValue || 0).toLocaleString()} د.ع</span>
                </div>
              </div>
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex justify-between items-center font-sans">
                <div>
                  <span className="text-[10px] text-rose-850 font-black block">التكاليف الصناعية التشغيلية الكلية</span>
                  <span className="text-base font-extrabold text-rose-900">{(rep.totalActualCost || 0).toLocaleString()} د.ع</span>
                </div>
              </div>
              <div className="p-4 bg-indigo-50 border border-indigo-150 rounded-2xl flex justify-between items-center font-sans sm:col-span-2 lg:col-span-1">
                <div>
                  <span className="text-[10px] text-indigo-805 font-black block">صافي الأرباح الصناعية المحققة</span>
                  <span className={`text-base font-extrabold ${rep.netIndustrialProfit >= 0 ? 'text-indigo-950' : 'text-red-650'}`}>
                    {(rep.netIndustrialProfit || 0).toLocaleString()} د.ع
                  </span>
                </div>
              </div>
            </div>

            <div className="border rounded-2xl p-5 space-y-3 bg-gray-55/20 font-sans text-xs">
              <h4 className="text-xs font-black text-gray-900 border-b pb-2">📂 تفتيت التكلفة الكلية للوقوف على الهدر (Cost Analysis Drivers)</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between p-2 border-b">
                  <span className="text-gray-500 font-bold">1. حصة الخامات الأساسية (المواد في المستودع):</span>
                  <span className="font-extrabold text-gray-800">{(rep.totalRawMaterials || 0).toLocaleString()} د.ع</span>
                </div>
                <div className="flex justify-between p-2 border-b">
                  <span className="text-gray-500 font-bold">2. حصة الأجور والخدمات التشغيلية والطاقة:</span>
                  <span className="font-extrabold text-gray-800">{(rep.totalOverheads || 0).toLocaleString()} د.ع</span>
                </div>
                <div className="flex justify-between p-2 border-b col-span-2">
                  <span className="text-gray-500 font-bold">3. الخسائر الناتجة عن الهالك والتالف غير المتوقع بالمعمل:</span>
                  <span className="font-extrabold text-red-600">{(rep.totalScrapLoss || 0).toLocaleString()} د.ع</span>
                </div>
              </div>
            </div>

            <div className="border border-amber-200 bg-amber-50/20 p-4 rounded-xl text-amber-850 text-xs">
              <strong>توصيات تدقيق الجودة والمحاسبة:</strong> يُظهر التحليل الدقيق فاعلية مسار الإنتاج وقدرة الماكينات على العمل ضمن نسب الهباء والفاقد المعتمد رسمياً في المواصفات. ينصح بجدولة صيانة وقائية استباقية دورية لكل ماكينة تتجاوز أعداد تشغيلها 50 ساعة لمنع تدهور القطع وتفاقم نسب الهالك.
            </div>
          </div>
        );
      }
      case 'quality_check': {
        const check = data as QualityCheck;
        return (
          <div className="space-y-6 text-right">
            <div className="border-b-2 border-indigo-950 pb-3 flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black bg-rose-50 text-rose-700 px-2.5 py-1 rounded-md">محضر معاينة فحص جودة رسمي معتمد</span>
                <h3 className="text-lg font-black text-gray-900 mt-2">شهادة اعتماد الجودة للعينات المصنعة</h3>
                <p className="text-xs text-gray-500 font-sans mt-0.5">رمز التقرير الفني المالي: {check.id} • الجهة المفحوصة: المستودعات الفيدرالية للشركة</p>
              </div>
              <div className="text-left font-sans text-xs text-gray-400">
                تاريخ التدقيق الفعلي:
                <div className="font-bold text-gray-800 font-sans">{check.date}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-sans text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border">
                <span className="text-gray-500 block font-bold">المنتج الخاضع للفحص</span>
                <span className="font-black text-gray-900">{check.productName}</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border">
                <span className="text-gray-500 block font-bold">مهندس ومفتش الجودة</span>
                <span className="font-black text-gray-900">{check.inspectorName}</span>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border">
                <span className="text-gray-500 block font-bold">تصنيفات عينات الهالك والعيوب</span>
                <span className="font-black text-red-600">{check.defectsDetected && check.defectsDetected.length > 0 ? check.defectsDetected.join(', ') : 'لا توجد عيوب'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center font-sans">
              <div className="p-4 bg-green-50 border border-green-100 rounded-2xl">
                <span className="text-xs font-bold text-green-700 block">العينات المطابقة (المقبولة للتخزين)</span>
                <span className="text-2xl font-black text-green-900">{check.passedQuantity} وحدة</span>
              </div>
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl">
                <span className="text-xs font-bold text-red-700 block">العينات التالفة (الهالك المطرود)</span>
                <span className="text-2xl font-black text-red-900">{check.failedQuantity} وحدة</span>
              </div>
            </div>

            <div className="border rounded-2xl p-4 space-y-2 bg-slate-50 font-sans text-xs">
              <h4 className="font-extrabold text-indigo-950">📝 حاشية التقرير الفني وملاحظات الفحص والتحقق الدقيق:</h4>
              <p className="text-gray-700 leading-relaxed font-bold">{check.notes}</p>
            </div>
          </div>
        );
      }
      case 'inventory': {
        const list = data as Product[];
        return (
          <div className="space-y-6 text-right">
            <div className="border-b-2 border-indigo-950 pb-3">
              <span className="text-xs font-black text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md">كشف جرد رسمي ومعتمد محلياً</span>
              <h3 className="text-lg font-black text-gray-900 mt-2">محضر جرد مخزني وتسعيري للمواد والخامات والسلع تامّة الصنع</h3>
              <p className="text-xs text-gray-550 mt-0.5">قسم المستودعات المركزية واللوجستية • SAP Tigris ERP System 2026</p>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-gray-900 font-black border-b border-gray-300">
                    <th className="p-2 border">كود المادة</th>
                    <th className="p-2 border">الاسم الفني التجاري للسلعة</th>
                    <th className="p-2 border">التصنيف</th>
                    <th className="p-2 border text-center font-sans">رصيد الجرد الفعلي</th>
                    <th className="p-2 border font-sans text-center">التكلفة المعيارية</th>
                    <th className="p-2 border text-center font-sans">قيمة مخزون السلعة</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map(p => {
                    const totalAssetVal = p.cost * p.stock;
                    return (
                      <tr key={p.id} className="border-b hover:bg-gray-50/50">
                        <td className="p-2 border font-mono text-gray-400">{p.id}</td>
                        <td className="p-2 border font-bold text-gray-900">{p.name}</td>
                        <td className="p-2 border text-gray-500">{p.category}</td>
                        <td className={`p-2 border text-center font-black ${p.stock <= p.minStock ? 'text-red-500 animate-pulse' : 'text-gray-750'}`}>
                          {p.stock} <span className="text-[10px] text-gray-405">({p.unit})</span>
                        </td>
                        <td className="p-2 border text-center font-sans">{(p.cost || 0).toLocaleString()} د.ع</td>
                        <td className="p-2 border text-center font-sans font-extrabold text-indigo-900">{(totalAssetVal || 0).toLocaleString()} د.ع</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      }
      default:
        return <p className="text-center py-6">مستند غير معرف بالمنظومة</p>;
    }
  };

  // Archive action simulation
  const handleArchiveDocument = () => {
    setIsArchiving(true);
    
    setTimeout(() => {
      // Create a beautiful FileAttachment object
      const docName = `وثيقة_${type.toUpperCase()}_معتمدة_${docRefNo}`;
      const sizeStr = `${(1.2 + Math.random()).toFixed(2)} MB`;
      const entityTypeMap: Record<typeof type, any> = {
        bom: 'product',
        order: 'order',
        profit_report: 'supplier',
        quality_check: 'maintenance',
        inventory: 'product'
      };

      const newAttachment: FileAttachment = {
        id: `ATT-${Date.now().toString().slice(-4)}`,
        name: docName,
        type: 'pdf',
        entityType: entityTypeMap[type] || 'product',
        entityId: data.id || 'GLOBAL_REP',
        size: sizeStr,
        uploadDate: new Date().toLocaleDateString('ar-EG'),
        url: '#' // Simulated view href
      };

      if (onDocumentArchived) {
        onDocumentArchived(newAttachment);
      }

      // Sync and save globally to local storage for instant update across tabs
      const currentAttach = JSON.parse(localStorage.getItem('mfg_attachments') || '[]');
      localStorage.setItem('mfg_attachments', JSON.stringify([newAttachment, ...currentAttach]));

      // Track inside audit logs
      const savedLogs = JSON.parse(localStorage.getItem('mfg_system_logs') || '[]');
      const newLog = {
        id: `LOG-ARC-${Date.now()}`,
        type: 'warehouse',
        message: `تم ترحيل وأرشفة المستند المالي الفني رقم (${docRefNo}) لنوع (${type}) في الأرشيف الإلكتروني الحصين (Doc Cabinet) بنجاح.`,
        date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG'),
        user: activeRole,
        severity: 'success'
      };
      localStorage.setItem('mfg_system_logs', JSON.stringify([newLog, ...savedLogs]));

      setIsArchiving(false);
      setArchiveSuccess(true);
      setTimeout(() => setArchiveSuccess(false), 4400);
    }, 1200);
  };

  // Launch browser native print for ONLY the print-sheet element
  const triggerNativePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[150] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-250 no-print">
      <div className="bg-white text-right rounded-[2.5rem] w-full max-w-4xl p-6 md:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto flex flex-col md:flex-row gap-6 relative">
        
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-4 left-4 p-2 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-full transition-all cursor-pointer z-10"
          title="إغلاق معاينة المستند"
        >
          <X size={18} />
        </button>

        {/* PRINT SIDE PANEL CONTROL */}
        <div className="w-full md:w-64 bg-gray-50 p-5 rounded-3xl border text-xs font-bold font-sans space-y-4 flex flex-col justify-between self-stretch no-print">
          <div className="space-y-4">
            <div className="pb-3 border-b border-gray-200">
              <h4 className="text-gray-900 font-black text-sm">🖨️ إعدادات وتدقيق السند</h4>
              <p className="text-[10px] text-gray-400 mt-1">اضبط تفاصيل الورق لطباعتها أو أرشفتها في الخادم الرئيسي</p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-gray-450 block">موقع ومركز الختم الرسمي</label>
              <select 
                value={stampColor}
                onChange={(e) => setStampColor(e.target.value as any)}
                className="w-full px-3 py-2 bg-white border rounded-xl font-black focus:outline-none focus:ring-1 focus:ring-indigo-600 cursor-pointer text-xs"
              >
                <option value="blue">🔵 ختم مالي كحلي (الحسابات والتكاليف)</option>
                <option value="green">🟢 ختم فني أخضر (المطابقة والرقابة)</option>
                <option value="none">⚪ بدون أختام حية في الصفحة</option>
              </select>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <input 
                type="checkbox" 
                id="terms_printing_check"
                checked={includeTerms}
                onChange={() => setIncludeTerms(!includeTerms)}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
              />
              <label htmlFor="terms_printing_check" className="text-[10px] text-gray-400 cursor-pointer select-none">تضمين الشروط وأكواد الحوسبة في الهامش</label>
            </div>

            <div className="space-y-1 pt-2">
              <label className="text-[10px] text-gray-45 block">حاشية توقيعات إضافية</label>
              <input 
                type="text"
                placeholder="مثال: يرجى المراجعة مع رئيس حسابات التجهيز"
                className="w-full px-3 py-2 bg-white border rounded-xl text-right text-xs placeholder:text-gray-300 font-bold"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
              />
            </div>
            
            <div className="p-3 bg-indigo-55/70 rounded-xl space-y-1 border border-indigo-100">
              <div className="text-[9px] text-indigo-700 font-black">رقم كود الوثيقة المالي:</div>
              <div className="font-mono text-gray-900 text-[10px] flex items-center gap-1">
                <Barcode size={14} className="text-indigo-900" />
                {docRefNo}
              </div>
            </div>

            {archiveSuccess && (
              <div className="p-3 bg-green-50 border border-green-200 text-green-800 rounded-xl flex items-start gap-1.5 animate-bounce">
                <CheckCircle2 size={16} className="text-green-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-black text-[10px]">نجحت الأرشفة الرقمية!</div>
                  <div className="text-[8px] mt-0.5">تم تسجيل وحفظ السند في وثائق ومستندات الخزينة بالخادم المركزي.</div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-4">
            <button 
              onClick={triggerNativePrint}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-xs cursor-pointer shadow-md flex items-center justify-center gap-1.5 transition-all"
            >
              <Printer size={16} /> طباعة السند (A4)
            </button>

            <button 
              onClick={handleArchiveDocument}
              disabled={isArchiving}
              className={`w-full py-3 border font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all ${
                isArchiving 
                  ? 'bg-gray-100 text-gray-400 cursor-wait' 
                  : 'bg-white text-indigo-700 hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 cursor-pointer'
              }`}
            >
              <Archive size={16} /> {isArchiving ? 'جاري الحفظ بالأرشيف...' : 'أرشفة رقمية بالخزانة'}
            </button>
          </div>
        </div>

        {/* OFFICIAL A4 DOCUMENT SHEET PREVIEW */}
        <div className="flex-1 bg-white border border-gray-300 rounded-[2rem] p-6 text-right shadow-inner min-h-[500px] overflow-y-auto flex flex-col justify-between font-sans print-sheet-force">
          
          {/* Header Layout conforming to Iraqi official standard */}
          <div>
            <div className="border-b-4 border-double border-indigo-950 pb-4 mb-4 flex justify-between items-center">
              <div className="text-right">
                <h2 className="text-sm font-black text-indigo-950">جمهورية العراق</h2>
                <h1 className="text-base font-extrabold text-indigo-900">مجموعة دجلة للصناعات المتكاملة</h1>
                <p className="text-[9px] text-gray-405 font-bold">بوابة التصنيع والمراقبة الفنية التكليفية والتحوط المالي</p>
              </div>

              {/* Logo Emblem Symbol */}
              <div className="text-center flex flex-col items-center">
                <div className="w-12 h-12 bg-indigo-900 text-white rounded-full flex items-center justify-center font-black">
                  دجلة
                </div>
                <span className="text-[7px] text-gray-400 block mt-1 font-mono tracking-widest">DIGLA MFG</span>
              </div>

              <div className="text-left font-sans text-[10px] text-gray-600">
                <div>الرقم المرجعي: <span className="font-mono font-bold text-gray-900">{docRefNo}</span></div>
                <div>التسجيل الهيكلي: <span className="font-bold">SAP-TIG-2026</span></div>
                <div className="text-gray-400 select-none">تاريخ السند: {todayStr}</div>
              </div>
            </div>

            {/* Content Area */}
            <div className="py-2">
              {renderDocumentContent()}
            </div>
          </div>

          {/* Stamp, signature pads, and notes margin */}
          <div className="pt-6 border-t border-dashed border-gray-300 mt-6 text-xs text-gray-600 font-sans">
            {customNotes && (
              <div className="mb-4 bg-slate-50 p-2 text-[10px] font-sans border border-slate-200 rounded text-gray-700 font-bold">
                ⚠️ <strong>حاشية إدارية مسجلة:</strong> {customNotes}
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 items-end mt-4">
              
              {/* Authorized Signatures */}
              <div className="text-center font-bold">
                <span className="text-[10px] text-gray-400 block pb-10">توقيع مدقق الجودة ومطابقة المادّة</span>
                <div className="w-36 h-0.5 bg-gray-300 mx-auto"></div>
                <span className="text-[9px] text-gray-500 mt-1 block">مفتش المعامل</span>
              </div>

              <div className="text-center font-bold">
                <span className="text-[10px] text-gray-400 block pb-10">اعتماد إدارة قسم التكاليف والحسابات ماليًا</span>
                <div className="w-36 h-0.5 bg-gray-300 mx-auto"></div>
                <span className="text-[9px] text-gray-500 mt-1 block">المدير المالي والترحيل</span>
              </div>

              {/* Dynamic Seal (ختم الاعتماد الفني المالي) */}
              <div className="text-center flex flex-col items-center justify-end">
                {stampColor === 'blue' && (
                  <div className="w-20 h-20 border-4 border-double border-indigo-700 text-indigo-700 rounded-full flex flex-col items-center justify-center p-2 rotate-[-6deg] select-none scale-90">
                    <span className="text-[7px] font-black font-mono">D.I.G.L.A</span>
                    <span className="text-[9px] font-extrabold text-center leading-3 py-0.5">مديرية الحسابات</span>
                    <span className="text-[7px] font-black text-emerald-600">معتمد ✔</span>
                  </div>
                )}
                {stampColor === 'green' && (
                  <div className="w-20 h-20 border-4 border-cyan-700 text-cyan-750 rounded-full flex flex-col items-center justify-center p-1 font-sans rotate-[3deg] select-none scale-90 bg-cyan-50/20">
                    <span className="text-[7px] font-bold">المطابقة والجودة</span>
                    <span className="text-[8px] font-black text-center leading-3">دجلة للتصنيع</span>
                    <span className="text-[7px] font-bold">معاين فني 🛡</span>
                  </div>
                )}
                {stampColor === 'none' && (
                  <div className="h-20 flex items-center justify-center text-[10px] text-gray-350 italic">سند معفى فوتستات</div>
                )}
                <span className="text-[9px] text-gray-400 block mt-2 font-bold">الSeal وبصمة الاعتماد الرقمي</span>
              </div>

            </div>

            {includeTerms && (
              <div className="text-center mt-6 pt-3 border-t text-[8px] text-gray-400 font-sans leading-relaxed select-none">
                هذه الوثيقة رسمية ومعتمدة كلياً في نظام الموازنات والحيازة لمصانع شركة دجلة ولا ينظر لأي تغيير يدوي عليها بعد الإقفال العام.
                أُنتجت من نظام SAP Tigris ERP بموقع الحاويات والمراكز التشغيلية، برئاسة رقابة جودة المعامل وهيئة الإنشاء والمقاييس.
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
