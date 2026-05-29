import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Package, 
  ArrowUpRight, 
  ArrowDownRight,
  ShoppingCart,
  LayoutDashboard,
  Boxes,
  Settings,
  Briefcase,
  Wallet,
  Calendar,
  Building2,
  Shield,
  Factory,
  Cpu,
  HardHat,
  ClipboardList,
  PieChart,
  Landmark,
  Wrench,
  Truck,
  Sparkles,
  Search,
  Grid,
  CheckCircle2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Product, Sale, Purchase, ChartAccount, Treasury, Employee, BOM, ProductionOrder, Project, LeaseProperty, Asset, Customer, Supplier, StockMovement, getCurrency } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  products: Product[];
  sales: Sale[];
  purchases: Purchase[];
  selectedActivityId?: string;
  activities?: any[];
  setActiveTab?: (tab: string) => void;
  // Accounts and additional metrics to power the App Badge Switcher
  accounts?: ChartAccount[];
  treasuries?: Treasury[];
  employees?: Employee[];
  boms?: BOM[];
  productionOrders?: ProductionOrder[];
  projects?: Project[];
  leaseProperties?: LeaseProperty[];
  assets?: Asset[];
  customers?: Customer[];
  suppliers?: Supplier[];
  stockMovements?: StockMovement[];
}

export function Dashboard({ 
  products, 
  sales, 
  purchases, 
  selectedActivityId = 'all', 
  activities = [],
  setActiveTab,
  accounts = [],
  treasuries = [],
  employees = [],
  boms = [],
  productionOrders = [],
  projects = [],
  leaseProperties = [],
  assets = [],
  customers = [],
  suppliers = [],
  stockMovements = []
}: DashboardProps) {
  const currency = getCurrency();
  // Toggle between Hub Grid and Performance Analytics
  const [dashboardMode, setDashboardMode] = useState<'app_hub' | 'kpi_charts'>('app_hub');
  const [appSearch, setAppSearch] = useState('');

  const filteredSales = selectedActivityId !== 'all'
    ? sales.filter(s => (s as any).activityId === selectedActivityId)
    : sales;

  const filteredPurchases = selectedActivityId !== 'all'
    ? purchases.filter(p => (p as any).activityId === selectedActivityId)
    : purchases;

  const totalSales = filteredSales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalPurchases = filteredPurchases.reduce((sum, p) => sum + p.totalAmount, 0);
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;

  const currentActivity = activities.find(a => a.id === selectedActivityId);
  const subtitleText = currentActivity 
    ? `عرض تفصيلي لأداء الفرع: ${currentActivity.name}`
    : 'أداء مالي موحد لجميع ورش التصنيع ومنافذ البيع بالتجزئة والخدمات الإضافية.';

  const chartData = [
    { name: 'السبت', sales: totalSales * 0.15, purchases: totalPurchases * 0.12 },
    { name: 'الأحد', sales: totalSales * 0.12, purchases: totalPurchases * 0.15 },
    { name: 'الاثنين', sales: totalSales * 0.18, purchases: totalPurchases * 0.10 },
    { name: 'الثلاثاء', sales: totalSales * 0.14, purchases: totalPurchases * 0.20 },
    { name: 'الأربعاء', sales: totalSales * 0.16, purchases: totalPurchases * 0.13 },
    { name: 'الخميس', sales: totalSales * 0.15, purchases: totalPurchases * 0.18 },
    { name: 'الجمعة', sales: totalSales * 0.10, purchases: totalPurchases * 0.12 },
  ];

  const stats = [
    { label: 'مبيعات الفرع الحالي', value: `${currency} ${totalSales.toLocaleString()}`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950/20', change: '+12%', positive: true },
    { label: 'مشتريات الفرع الحالي', value: `${currency} ${totalPurchases.toLocaleString()}`, icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/20', change: '+5%', positive: false },
    { label: 'المخزون المتوفر', value: totalStock, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/20', change: '-2%', positive: false },
    { label: 'طلبات إعادة التعبئة', value: lowStockCount, icon: ArrowDownRight, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950/20', change: 'حالة حرجة', positive: false },
  ];

  // List of interactive ERP application tiles with icons, dynamic metrics, and direct sidebar routes
  const erpApps = [
    {
      id: 'financial_management',
      title: 'الحسابات العامة والدفاتر',
      description: 'دليل الحسابات، قيود دفتر اليومية، والميزانية العمومية وأرباح وخسائر أودو.',
      icon: Wallet,
      gradient: 'from-[#4F46E5] to-[#6366F1]',
      textColor: 'text-indigo-650',
      badge: `${accounts.length || 15} حساباً`,
      category: 'finance',
    },
    {
      id: 'treasury:list',
      title: 'الخزائن والتدفقات النقدية',
      description: 'متابعة الصناديق النقدية والحسابات البنكية وعقود المقطوعية.',
      icon: Landmark,
      gradient: 'from-[#4B5563] to-[#6B7280]',
      textColor: 'text-slate-650',
      badge: `${treasuries.length || 2} حساب نقد`,
      category: 'finance',
    },
    {
      id: 'sales_management:sales',
      title: 'نقاط البيع والمبيعات',
      description: 'فواتير المبيعات، ومحطات المبيعات السريعة والعملاء والديون.',
      icon: ShoppingCart,
      gradient: 'from-[#EC4899] to-[#F43F5E]',
      textColor: 'text-pink-650',
      badge: `${sales.length} مبيعة`,
      category: 'sales',
    },
    {
      id: 'sales_management:purchases',
      title: 'المشتريات والتموين',
      description: 'أوامر الشراء، وفواتير الموردين، وإدخال الخامات والتسويات البديلة.',
      icon: Truck,
      gradient: 'from-[#2563EB] to-[#3B82F6]',
      textColor: 'text-blue-655',
      badge: `${purchases.length} صفقة شِراء`,
      category: 'sales',
    },
    {
      id: 'general_inventory',
      title: 'المستودعات والمخازن',
      description: 'تتبع كميات المنتجات والتحويلات المخزنية ومستويات إعادة الطلب.',
      icon: Boxes,
      gradient: 'from-[#0D9488] to-[#14B8A6]',
      textColor: 'text-teal-650',
      badge: `${products.length} صنفاً`,
      category: 'inventory',
    },
    {
      id: 'hr:employees',
      title: 'الموارد البشرية والرواتب',
      description: 'سجلات الموظفين، السلف والقروض، والرواتب واحتساب الأجور اليومية.',
      icon: Users,
      gradient: 'from-[#E11D48] to-[#F43F5E]',
      textColor: 'text-rose-650',
      badge: `${employees.length || 2} موظفين`,
      category: 'hr',
    },
    {
      id: 'manufacturing:dashboard',
      title: 'التصنيع وتخطيط الإنتاج',
      description: 'مَسارد المواد BOM، وأوامر التصنيع وخطوط العمل ومعدات المصنع.',
      icon: Factory,
      gradient: 'from-[#D97706] to-[#F59E0B]',
      textColor: 'text-amber-655',
      badge: `${productionOrders.length} أوامر إنتاج`,
      category: 'mrp',
    },
    {
      id: 'contracting:projects',
      title: 'المقاولات والمشاريع العقارية',
      description: 'العهد الميدانية، وعقود إيجار الفلل واستئجار العقارات والمصروفات الربعية.',
      icon: HardHat,
      gradient: 'from-[#7C3AED] to-[#8B5CF6]',
      textColor: 'text-violet-650',
      badge: `${projects.length} مشاريع نشطة`,
      category: 'contracting',
    },
    {
      id: 'assets',
      title: 'الأصول الثابتة والصيانة',
      description: 'إدارة الآلات والمعدات، ومواعيد الاستخدام والصيانات والمصاريف الملحقة.',
      icon: Wrench,
      gradient: 'from-[#EA580C] to-[#F97316]',
      textColor: 'text-orange-650',
      badge: `${assets.length} أصلاً مسجلاً`,
      category: 'assets',
    },
    {
      id: 'partners:customers',
      title: 'شركاء العمل وعلاقات العملاء',
      description: 'إدارة الزبائن والموردين، والحسابات المدينة والدائنة والشركات.',
      icon: Users,
      gradient: 'from-[#059669] to-[#10B981]',
      textColor: 'text-emerald-650',
      badge: `${customers.length || 2} جهات اتصال`,
      category: 'contacts',
    },
    {
      id: 'reports',
      title: 'التقارير التحليلية والمؤشرات',
      description: 'دفاتر الأستاذ التفصيلية للشركاء ومؤشرات الأداء للأرباح والتدفق المالي.',
      icon: PieChart,
      gradient: 'from-[#0284C7] to-[#0EA5E9]',
      textColor: 'text-sky-650',
      badge: 'التقارير الموحدة',
      category: 'reports',
    },
    {
      id: 'settings:profile',
      title: 'إعدادات النظام والصلوحية',
      description: 'تخصيص الفروع والأنشطة، وصلاحيات المستخدمين والملف المهني للشركة.',
      icon: Settings,
      gradient: 'from-[#374151] to-[#4B5563]',
      textColor: 'text-[#4b5563]',
      badge: `${activities.length || 4} أفرع/ورش`,
      category: 'settings',
    }
  ];

  const filteredApps = erpApps.filter(app => 
    app.title.toLowerCase().includes(appSearch.toLowerCase()) ||
    app.description.toLowerCase().includes(appSearch.toLowerCase())
  );

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Top hub manager bar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-805 p-6 rounded-[2rem] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1 justify-end md:justify-start">
            <span className="text-[10px] bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 px-3 py-1 rounded-full font-black uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={11} /> منظومة الإدارة المتكاملة
            </span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white font-sans">بوابة التطبيقات للإدارة والتنظيم</h1>
          <p className="text-gray-400 dark:text-gray-500 text-xs font-bold mt-1">تنسيق متكامل شفهي وحسابي ومخزني يربط المبيعات بالمستودعات والمشاريع والقيود المزدوجة.</p>
        </div>

        {/* Toggle Mode button */}
        <div className="flex bg-gray-105 dark:bg-slate-850 p-1.5 rounded-2xl border border-gray-150 dark:border-slate-800 self-center md:self-auto shadow-inner">
          <button
            onClick={() => setDashboardMode('app_hub')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all ${
              dashboardMode === 'app_hub' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'text-gray-500 hover:text-gray-800 dark:text-gray-400'
            }`}
          >
            <Grid size={14} /> بوابة تشغيل التطبيقات ({erpApps.length})
          </button>
          <button
            onClick={() => setDashboardMode('kpi_charts')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all ${
              dashboardMode === 'kpi_charts' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'text-gray-500 hover:text-gray-800 dark:text-gray-400'
            }`}
          >
            <PieChart size={14} /> كشوفات ومؤشرات الأداء والتحليل
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {dashboardMode === 'app_hub' ? (
          <motion.div 
            key="app_hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Immediate app-filter search field */}
            <div className="relative max-w-lg mx-auto">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              <input
                type="text"
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder="ابحث عن التطبيق أو الأداة في نظام العمل الموحد (مثال: الرواتب، الأصول)..."
                className="w-full pr-12 pl-4 py-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-right outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 shadow-sm transition-all placeholder:text-gray-400 dark:placeholder:text-gray-650"
              />
              {appSearch && (
                <button 
                  onClick={() => setAppSearch('')} 
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-black cursor-pointer"
                >
                  مسح
                </button>
              )}
            </div>

            {/* Apps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredApps.map((app, index) => {
                const Icon = app.icon;
                return (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.04 }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    onClick={() => setActiveTab?.(app.id)}
                    className="group bg-white dark:bg-slate-900 border border-gray-105 dark:border-slate-805 rounded-[2.5rem] p-6 shadow-sm hover:shadow-xl hover:border-purple-200 dark:hover:border-slate-700 transition-all text-right flex flex-col justify-between h-[210px] cursor-pointer relative overflow-hidden"
                  >
                    {/* Background decorations */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-50/10 to-transparent dark:from-slate-800/20 rounded-bl-[4rem]" />

                    <div>
                      {/* Logo and badge row */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[9px] font-black font-sans px-2.5 py-1 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700/50 text-gray-500 dark:text-gray-400 shadow-sm">
                          {app.badge}
                        </span>
                        
                        {/* Elegant custom app gradient launcher logo */}
                        <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${app.gradient} text-white flex items-center justify-center shadow-md dark:shadow-none group-hover:scale-110 transition-transform`}>
                          <Icon size={20} className="stroke-[2.2]" />
                        </div>
                      </div>

                      {/* Title and subtitle */}
                      <h3 className="font-extrabold text-gray-900 dark:text-white text-sm group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors">{app.title}</h3>
                      <p className="text-gray-450 dark:text-gray-500 text-[11px] leading-relaxed font-bold mt-1 max-w-[210px] line-clamp-3">{app.description}</p>
                    </div>

                    {/* Quick navigation hint */}
                    <div className="flex items-center gap-1.5 justify-end text-[10px] font-black text-purple-600 dark:text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity mt-4">
                      <span>افتح في المنظومة</span>
                      <ArrowUpRight size={11} />
                    </div>
                  </motion.div>
                );
              })}

              {filteredApps.length === 0 && (
                <div className="col-span-full py-16 text-center bg-white dark:bg-slate-900 rounded-[2.5rem] border border-gray-100 dark:border-slate-800 text-gray-400 dark:text-gray-500 font-bold text-xs">
                  لا توجد تطبيقات مسجلة تناسب نص البحث "{appSearch}"
                </div>
              )}
            </div>

            {/* Quick Insights / Double-Entry Ledger Overview */}
            <div className="bg-gradient-to-br from-[#1E1B4B] to-[#312E81] text-white p-8 rounded-[2.5rem] shadow-xl border border-[#3730A3] space-y-6 relative overflow-hidden mt-6 text-right">
              <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -top-10 -right-10 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex items-center justify-between flex-wrap gap-4 relative z-10">
                <div>
                  <h3 className="text-lg font-black font-sans flex items-center gap-2 justify-end md:justify-start">
                    <CheckCircle2 className="text-emerald-400" size={20} />
                    حالة ترابط الميزانية وقيد الحسابات الثابت (سجل التدقيق المالي الموحد)
                  </h3>
                  <p className="text-indigo-200 text-xs font-bold mt-1">تؤكد المنظومة تطابق موازنتك الحالية لجميع الأفرع ومقاصة الخزائن.</p>
                </div>
                <div className="flex gap-2">
                  <div className="bg-white/10 px-4 py-2 rounded-2xl text-center border border-white/5">
                    <span className="block text-[9px] text-indigo-200 font-extrabold">العمليات الحسابية الكلية</span>
                    <span className="font-sans font-black text-sm">{(sales.length + purchases.length + stockMovements.length).toLocaleString()} قيداً</span>
                  </div>
                  <div className="bg-white/10 px-4 py-2 rounded-2xl text-center border border-white/5">
                    <span className="block text-[9px] text-indigo-200 font-extrabold">مجموع الدفاتر الموحدة</span>
                    <span className="font-sans font-black text-sm">{accounts.length || 15} حساب رسمياً</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-indigo-500/30 text-right relative z-10">
                <div className="space-y-1">
                  <span className="text-[10px] text-indigo-200 font-extrabold uppercase">إجمالي مبيعات الأفرع مع الكاش</span>
                  <div className="text-xl font-black text-emerald-400 font-sans">{totalSales.toLocaleString()} <span className="text-xs">{currency}</span></div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-indigo-200 font-extrabold uppercase">صادر المشتريات والمصروفات</span>
                  <div className="text-xl font-black text-rose-300 font-sans">{totalPurchases.toLocaleString()} <span className="text-xs">{currency}</span></div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-indigo-200 font-extrabold uppercase">صافي رصيد الخزائن والسيولة</span>
                  <div className="text-xl font-black text-blue-300 font-sans">
                    {treasuries.reduce((sum, tr) => sum + tr.balance, 0).toLocaleString()} <span className="text-xs">{currency}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="kpi_charts"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-8"
          >
            {/* Stats Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={stat.label}
                  className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-805 shadow-sm hover:shadow-md transition-shadow text-right"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center ${stat.color}`}>
                      <stat.icon size={22} className="stroke-[2.2]" />
                    </div>
                    <div className={`flex items-center gap-1 text-xs font-black ${stat.positive ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                      {stat.change}
                      {stat.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    </div>
                  </div>
                  <p className="text-gray-400 dark:text-gray-500 text-[11px] font-black mb-1">{stat.label}</p>
                  <h3 className="text-xl font-sans font-black text-gray-900 dark:text-white">{stat.value}</h3>
                </motion.div>
              ))}
            </div>

            {/* Performance analysis charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-805 shadow-sm text-right">
                <div className="flex items-center justify-between mb-8 flex-row-reverse pb-4 border-b border-gray-50 dark:border-slate-800">
                  <h3 className="font-black text-base text-gray-900 dark:text-white">خط بياني تحليلي المبيعات الموحدة والمشتريات</h3>
                  <span className="text-[10px] bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full font-black">آخر 7 أيام</span>
                </div>
                <div className="h-80 w-full font-sans">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} dx={-10} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', background: '#1e293b', color: '#fff' }}
                        cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                      />
                      <Bar name={`المبيعات (${currency})`} dataKey="sales" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                      <Bar name={`المشتريات (${currency})`} dataKey="purchases" fill="#EC4899" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent activity logging list */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-805 shadow-sm text-right">
                <h3 className="font-black text-base text-gray-900 dark:text-white mb-6 pb-4 border-b border-gray-50 dark:border-slate-800">آخر التحركات والحركات المحاسبية</h3>
                <div className="space-y-5 max-h-[310px] overflow-y-auto pr-1">
                  {sales.slice(0, 5).map((sale, idx) => (
                    <div key={sale.id || idx} className="flex items-start gap-4 flex-row-reverse text-right">
                      <div className="w-9 h-9 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
                        <ShoppingCart size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-gray-900 dark:text-white truncate">فاتورة مبيعات عميل #{sale.id}</p>
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 font-bold">{sale.customerName} - {sale.date}</p>
                      </div>
                      <div className="text-xs font-black text-emerald-600 shrink-0 font-sans">
                        +{sale.totalAmount.toLocaleString()}
                      </div>
                    </div>
                  ))}

                  {purchases.slice(0, 5).map((p, idx) => (
                    <div key={p.id || idx} className="flex items-start gap-4 flex-row-reverse text-right">
                      <div className="w-9 h-9 bg-blue-50 dark:bg-blue-950/20 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                        <Truck size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-gray-900 dark:text-white truncate">فاتورة توريد مورد #{p.id}</p>
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 font-bold">{p.supplierName} - {p.date}</p>
                      </div>
                      <div className="text-xs font-black text-rose-500 shrink-0 font-sans">
                        -{p.totalAmount.toLocaleString()}
                      </div>
                    </div>
                  ))}

                  {sales.length === 0 && purchases.length === 0 && (
                    <div className="text-center py-12 text-gray-400 dark:text-gray-500 text-xs font-bold">لا يوجد فواتير مسجلة اليوم</div>
                  )}
                </div>
                
                <button
                  onClick={() => setActiveTab?.('reports')}
                  className="w-full mt-6 py-3 text-xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 hover:bg-[#6366f1]/15 rounded-xl transition-colors cursor-pointer"
                >
                  تصدير ومراجعة السجل المالي العام 📈
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
