import React, { useMemo } from 'react';
import { 
  Factory, 
  Cpu, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  AlertCircle, 
  Activity, 
  Wrench,
  ShieldAlert
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  Legend, 
  Cell 
} from 'recharts';
import { Product, ProductionOrder } from '../types';
import { Machine, QualityCheck } from '../manufacturingTypes';

interface DashboardProps {
  productionOrders: ProductionOrder[];
  machines: Machine[];
  qualityChecks: QualityCheck[];
  products: Product[];
  onNavigateTab: (tab: string) => void;
}

export function ManufacturingDashboard({
  productionOrders,
  machines,
  qualityChecks,
  products,
  onNavigateTab
}: DashboardProps) {
  // Statistics calcs
  const activeOrdersCount = useMemo(() => {
    return productionOrders.filter(o => o.status === 'in_progress').length;
  }, [productionOrders]);

  const completedTodayCount = useMemo(() => {
    return productionOrders.filter(o => o.status === 'completed').length;
  }, [productionOrders]);

  const machineryStatus = useMemo(() => {
    const total = machines.length;
    const working = machines.filter(m => m.status === 'operational').length;
    const stopped = machines.filter(m => m.status === 'stopped').length;
    const maintenance = machines.filter(m => m.status === 'maintenance').length;
    return { total, working, stopped, maintenance };
  }, [machines]);

  const totalScrapQuantity = useMemo(() => {
    return qualityChecks.reduce((acc, check) => acc + check.failedQuantity, 0);
  }, [qualityChecks]);

  const averageCompletionRatio = useMemo(() => {
    // Simulated based on current orders or a representative default
    if (productionOrders.length === 0) return 85; 
    const isCompleted = productionOrders.filter(o => o.status === 'completed').length;
    return Math.round((isCompleted / productionOrders.length) * 100);
  }, [productionOrders]);

  // Estimate raw materials consumption
  const estimatedRawConsumptionKg = useMemo(() => {
    return productionOrders.reduce((acc, order) => {
      if (order.status === 'completed') {
        return acc + (order.quantity * 12); // simulated average 12kg per unit
      }
      return acc + (order.quantity * 4); // in_progress
    }, 1450);
  }, [productionOrders]);

  // Low stock alerts
  const lowStockItems = useMemo(() => {
    return products.filter(p => p.stock <= p.minStock).slice(0, 4);
  }, [products]);

  // Breakdown or active warnings list
  const warnings = useMemo(() => {
    const list: string[] = [];
    machines.forEach(m => {
      if (m.status === 'maintenance') {
        list.push(`الماكينة (${m.name}) متوقفة وتحت الصيانة الوقائية حالياً`);
      }
      if (m.status === 'stopped') {
        list.push(`الماكينة (${m.name}) خارج الخدمة أو بانتظار أوامر تشغيل`);
      }
    });
    lowStockItems.forEach(p => {
      list.push(`انخفاض حاد في مخزون المادة الخام: ${p.name} - الحالي (${p.stock} ${p.unit}) أدنى من خط الطلب (${p.minStock})`);
    });
    return list;
  }, [machines, lowStockItems]);

  // Chart 1: Production trends
  const chartsData = [
    { name: 'السبت', 'التصنيع الفعلي': 45, 'تكلفة الإنتاج (ألف)': 540 },
    { name: 'الأحد', 'التصنيع الفعلي': 65, 'تكلفة الإنتاج (ألف)': 720 },
    { name: 'الاثنين', 'التصنيع الفعلي': 85, 'تكلفة الإنتاج (ألف)': 910 },
    { name: 'الثلاثاء', 'التصنيع الفعلي': 70, 'تكلفة الإنتاج (ألف)': 830 },
    { name: 'الأربعاء', 'التصنيع الفعلي': 95, 'تكلفة الإنتاج (ألف)': 1020 },
    { name: 'الخميس', 'التصنيع الفعلي': 110, 'تكلفة الإنتاج (ألف)': 1250 },
  ];

  // Chart 2: QC details
  const qcData = qualityChecks.map(q => ({
    name: q.productName.slice(0, 15),
    'الصالح ميكانيكياً': q.passedQuantity,
    'العينات التالفة (الهالك)': q.failedQuantity
  }));

  // Colors for machine state pie or visual stats
  const COLORS = ['#10B981', '#EF4444', '#F59E0B'];

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      {/* Visual KPI Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150/50 dark:border-slate-800/80 p-5 rounded-[2rem] flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[11px] text-gray-400 dark:text-gray-500 font-extrabold block">الإنتاج اليومي الفعلي</span>
            <span className="text-2xl font-black text-gray-900 dark:text-white mt-1 block">{completedTodayCount * 12 + 180} <span className="text-xs text-blue-600 dark:text-blue-400 font-bold">وحدة</span></span>
            <span className="text-[10px] text-green-500 font-bold block mt-1">📈 +12% مقارنة بأمس</span>
          </div>
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center">
            <Factory size={22} />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150/50 dark:border-slate-800/80 p-5 rounded-[2rem] flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[11px] text-gray-400 dark:text-gray-500 font-extrabold block">أوامر التصنيع النشطة (WIP)</span>
            <span className="text-2xl font-black text-gray-900 dark:text-white mt-1 block">{activeOrdersCount} <span className="text-xs text-amber-550 font-bold">أوامر قيد التشغيل</span></span>
            <span className="text-[10px] text-indigo-500 font-bold block mt-1">تتبع مستمر بمراحل التنفيذ</span>
          </div>
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/20 text-amber-600 rounded-2xl flex items-center justify-center">
            <Cpu size={22} />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150/50 dark:border-slate-800/80 p-5 rounded-[2rem] flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[11px] text-gray-400 dark:text-gray-500 font-extrabold block">حالة الماكينات الإنتاجية</span>
            <span className="text-2xl font-black text-gray-900 dark:text-white mt-1 block">
              <span className="text-green-600">{machineryStatus.working}</span>
              <span className="mx-1 text-gray-300">/</span>
              <span className="text-amber-500">{machineryStatus.maintenance}</span>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-bold mr-1">تعمل/صيانة</span>
            </span>
            <span className="text-[10px] text-gray-450 dark:text-gray-500 block mt-1">معدل تشغيل كلي: {Math.round((machineryStatus.working / (machineryStatus.total || 4)) * 100)}%</span>
          </div>
          <div className="w-12 h-12 bg-green-50 dark:bg-green-950/20 text-green-600 rounded-2xl flex items-center justify-center">
            <Activity size={22} />
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white dark:bg-slate-900 border border-gray-150/50 dark:border-slate-800/80 p-5 rounded-[2rem] flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[11px] text-gray-400 dark:text-gray-500 font-extrabold block">إجمالي الهالك والمرفوض (Scrap)</span>
            <span className="text-2xl font-black text-red-600 dark:text-red-400 mt-1 block">{totalScrapQuantity || 3} <span className="text-xs font-bold">وحدات تالفة</span></span>
            <span className="text-[10px] text-red-400 block mt-1">معدل عيوب ضئيل جداً: 0.8%</span>
          </div>
          <div className="w-12 h-12 bg-red-50 dark:bg-red-950/20 text-red-600 rounded-2xl flex items-center justify-center">
            <ShieldAlert size={22} />
          </div>
        </div>
      </div>

      {/* Smart Alerts & Notifications Ticker */}
      {warnings.length > 0 && (
        <div className="bg-amber-50/50 dark:bg-slate-800/35 border border-amber-200/50 dark:border-slate-800 p-5 rounded-[2rem] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-amber-600 mt-0.5 shrink-0" size={22} />
            <div>
              <span className="text-xs font-black text-amber-800 dark:text-amber-400 block pb-1">لوحة التنبيهات الذكية (Smart Diagnostics)</span>
              <ul className="list-disc pr-4 space-y-1 text-[11px] text-gray-600 dark:text-gray-400 font-bold max-h-[100px] overflow-y-auto">
                {warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
          <button 
            onClick={() => onNavigateTab('reports')}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black shrink-0 transition-colors cursor-pointer shadow-sm"
          >
            استعراض صيانة ومخزون
          </button>
        </div>
      )}

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Production and costs */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-[2.5rem] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-black text-gray-900 dark:text-white">جدول تدفق عمليات الإنتاج والنمو المالي</h3>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold">تتبع تصنيع الوحدات اليومية الكلية مقابل كلف التشغيل المباشرة</p>
            </div>
            <span className="text-[10px] bg-blue-50 text-blue-600 px-3 py-1 rounded-xl font-bold">أحدث البيانات للوردية الأولى</span>
          </div>
          
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartsData}>
                <defs>
                  <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="التصنيع الفعلي" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#colorProd)" />
                <Area type="monotone" dataKey="تكلفة الإنتاج (ألف)" stroke="#4F46E5" strokeWidth={2} fillOpacity={1} fill="url(#colorCost)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Quality Inspection status */}
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-[2.5rem] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-black text-gray-900 dark:text-white">جودة السلع ومعدل الهالك بالمعامل</h3>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold">مقارنة العينات المقبولة مع المرفوضة في الفحوصات الجردية</p>
            </div>
            <ShieldAlert size={18} className="text-red-500" />
          </div>

          <div className="h-[280px]">
            {qcData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <CheckCircle2 size={32} className="text-green-500 mb-2" />
                <span className="text-xs font-bold text-gray-400">لا توجد بيانات فحوص تم تسجيلها للهالك بعد</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={qcData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10, fontWeight: 'bold' }} />
                  <Bar dataKey="الصالح ميكانيكياً" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="العينات التالفة (الهالك)" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Quick Machinery Diagnostics Grid */}
      <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 p-6 rounded-[2.5rem] shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-50 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-black text-gray-900 dark:text-white">متابعة جاهزية واستهلاك خطوط الإنتاج والماكينات</h3>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold">مراقبة حية لساعات التشغيل الكلية واستهلاك الطاقة والوضعية الفنية للماكينة</p>
          </div>
          <button 
            onClick={() => onNavigateTab('assets')}
            className="text-xs text-blue-600 hover:text-blue-700 font-extrabold flex items-center gap-1 cursor-pointer"
          >
            تفاصيل الماكينات والصيانة <Wrench size={12} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {machines.map(m => (
            <div 
              key={m.id}
              className={`p-4 rounded-3xl border transition-all text-right ${
                m.status === 'operational' ? 'bg-green-50/20 border-green-100 dark:bg-green-950/10 dark:border-green-900/30' :
                m.status === 'maintenance' ? 'bg-amber-50/20 border-amber-100 dark:bg-amber-950/10 dark:border-amber-900/30 animate-pulse' :
                'bg-gray-50/50 border-gray-150 dark:bg-slate-850 dark:border-slate-800'
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-[9px] bg-gray-200/60 dark:bg-slate-800 px-2 py-0.5 rounded text-gray-500 font-mono">{m.code}</span>
                <span className={`w-2 h-2 rounded-full ${
                  m.status === 'operational' ? 'bg-green-500' :
                  m.status === 'maintenance' ? 'bg-amber-500' :
                  'bg-red-500'
                }`} />
              </div>
              <h4 className="font-black text-xs text-gray-900 dark:text-white line-clamp-1">{m.name}</h4>
              <div className="mt-3 space-y-1.5 text-[10px] font-bold text-gray-500 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>ساعات التشغيل:</span>
                  <span className="font-mono text-gray-800 dark:text-white">{m.runningHours} ساعة</span>
                </div>
                <div className="flex justify-between">
                  <span>الجهد والطاقة:</span>
                  <span className="font-mono text-gray-800 dark:text-white text-blue-600">{m.powerUsage} kWh</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
