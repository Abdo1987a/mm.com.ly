import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Package, 
  Briefcase,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Search,
  Filter,
  History,
  ShoppingCart,
  HardHat,
  Factory,
  Truck,
  AlertCircle
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  Sale, 
  Purchase, 
  Employee, 
  Project, 
  Product,
  ProductionOrder,
  StockMovement,
  ContractingExpenditure,
  Asset,
  AssetRental,
  AssetMaintenance,
  GeneralExpense,
  GeneralReceipt
} from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ReportsProps {
  sales: Sale[];
  purchases: Purchase[];
  employees: Employee[];
  projects: Project[];
  products: Product[];
  productionOrders: ProductionOrder[];
  stockMovements: StockMovement[];
  expenditures: ContractingExpenditure[];
  generalExpenses: GeneralExpense[];
  generalReceipts: GeneralReceipt[];
  assets: Asset[];
  assetRentals: AssetRental[];
  assetMaintenance: AssetMaintenance[];
  selectedActivityId?: string;
  activities?: any[];
}

type ReportTab = 'overview' | 'financial' | 'inventory' | 'hr' | 'manufacturing' | 'contracting' | 'assets';

export function Reports({
  sales: rawSales,
  purchases: rawPurchases,
  employees: rawEmployees,
  projects: rawProjects,
  products: rawProducts,
  productionOrders: rawProductionOrders,
  stockMovements: rawStockMovements,
  expenditures: rawExpenditures,
  generalExpenses: rawGeneralExpenses,
  generalReceipts: rawGeneralReceipts,
  assets: rawAssets,
  assetRentals,
  assetMaintenance,
  selectedActivityId = 'all',
  activities = []
}: ReportsProps) {
  const sales = selectedActivityId !== 'all' ? rawSales.filter(s => s.activityId === selectedActivityId || !s.activityId) : rawSales;
  const purchases = selectedActivityId !== 'all' ? rawPurchases.filter(p => p.activityId === selectedActivityId || !p.activityId) : rawPurchases;
  const employees = selectedActivityId !== 'all' ? rawEmployees.filter(e => e.activityId === selectedActivityId) : rawEmployees;
  const projects = selectedActivityId !== 'all' ? rawProjects.filter(p => p.activityId === selectedActivityId) : rawProjects;
  const products = selectedActivityId !== 'all' ? rawProducts.filter(p => p.activityId === selectedActivityId) : rawProducts;
  const productionOrders = selectedActivityId !== 'all' ? rawProductionOrders.filter(o => o.activityId === selectedActivityId) : rawProductionOrders;
  const stockMovements = selectedActivityId !== 'all' ? rawStockMovements.filter(m => m.activityId === selectedActivityId) : rawStockMovements;
  const expenditures = selectedActivityId !== 'all' ? rawExpenditures.filter(e => e.activityId === selectedActivityId) : rawExpenditures;
  const generalExpenses = selectedActivityId !== 'all' ? rawGeneralExpenses.filter(e => e.activityId === selectedActivityId) : rawGeneralExpenses;
  const generalReceipts = selectedActivityId !== 'all' ? rawGeneralReceipts.filter(r => r.activityId === selectedActivityId) : rawGeneralReceipts;
  const assets = selectedActivityId !== 'all' ? rawAssets.filter(a => a.activityId === selectedActivityId) : rawAssets;

  const [activeTab, setActiveTab] = useState<ReportTab>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Contracting filters
  const [contractingFilter, setContractingFilter] = useState({
    projectId: '',
    phase: '',
    itemClause: ''
  });

  const filteredExpenditures = expenditures.filter(exp => {
    return (contractingFilter.projectId === '' || exp.projectId === contractingFilter.projectId) &&
           (contractingFilter.phase === '' || exp.phase === contractingFilter.phase) &&
           (contractingFilter.itemClause === '' || exp.itemClause === contractingFilter.itemClause);
  });

  const totalFilteredExpenditures = filteredExpenditures.reduce((acc, curr) => acc + curr.amount, 0);

  // Phases and Items for filter dropdowns
  const availablePhases = Array.from(new Set(expenditures.map(e => e.phase).filter(Boolean))) as string[];
  const availableItems = Array.from(new Set(expenditures.map(e => e.itemClause).filter(Boolean))) as string[];

  // Financial Calculations
  const totalSales = sales.reduce((acc, s) => acc + s.totalAmount, 0);
  const totalGeneralReceipts = generalReceipts.reduce((acc, r) => acc + r.amount, 0);
  const totalIncome = totalSales + totalGeneralReceipts;

  const totalPurchases = purchases.reduce((acc, p) => acc + p.totalAmount, 0);
  const totalSalaries = employees.reduce((acc, e) => acc + e.baseSalary, 0);
  const totalProjectExpenditures = expenditures.reduce((acc, e) => acc + e.amount, 0);
  const totalGeneralExpenses = generalExpenses.reduce((acc, e) => acc + e.amount, 0);
  const totalMaintenanceCost = assetMaintenance.reduce((acc, m) => acc + m.partsCost + m.laborCost, 0);
  
  const totalAllExpenses = totalPurchases + totalSalaries + totalProjectExpenditures + totalGeneralExpenses + totalMaintenanceCost;
  const netProfit = totalIncome - totalAllExpenses;

  // Inventory Worth
  const inventoryWorth = products.reduce((acc, p) => acc + (p.stock * p.cost), 0);
  const inventorySalesValue = products.reduce((acc, p) => acc + (p.stock * p.price), 0);

  const financialData = [
    { name: 'المبيعات', value: totalSales, color: '#10b981' },
    { name: 'مقبوضات عامة', value: totalGeneralReceipts, color: '#14b8a6' },
    { name: 'المشتريات', value: totalPurchases, color: '#ef4444' },
    { name: 'الرواتب', value: totalSalaries, color: '#f59e0b' },
    { name: 'مصاريف المشاريع', value: totalProjectExpenditures, color: '#6366f1' },
    { name: 'مصاريف عامة', value: totalGeneralExpenses + totalMaintenanceCost, color: '#ec4899' },
  ];

  const salesTrendData = sales.slice(-10).map((s, i) => ({
    name: s.date,
    amount: s.totalAmount
  }));

  const tabs = [
    { id: 'overview', label: 'ملخص رياضي', icon: BarChart3 },
    { id: 'financial', label: 'تقرير مالي', icon: DollarSign },
    { id: 'inventory', label: 'حركة المخازن', icon: Package },
    { id: 'hr', label: 'شؤون الموظفين', icon: Users },
    { id: 'manufacturing', label: 'الإنتاج والتصنيع', icon: Factory },
    { id: 'contracting', label: 'المقاولات ميدانياً', icon: HardHat },
    { id: 'assets', label: 'أرباح الأصول والآليات', icon: Truck },
  ];

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Fin Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'إجمالي الإيرادات', value: totalIncome, icon: TrendingUp, color: 'emerald', trend: '+12.5%' },
          { label: 'إجمالي المصاريف', value: totalAllExpenses, icon: TrendingDown, color: 'rose', trend: '-2.4%' },
          { label: 'الأرباح التشغيلية', value: netProfit, icon: DollarSign, color: 'blue', trend: '+8.1%' },
          { label: 'قيمة المخزون الجاري', value: inventoryWorth, icon: Package, color: 'amber', trend: 'مستقر' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
               <div className={`p-3 bg-${stat.color}-50 text-${stat.color}-600 rounded-xl`}>
                  <stat.icon size={22} />
               </div>
               <span className={`text-[10px] font-black text-${stat.color}-600 bg-${stat.color}-50 px-3 py-1 rounded-full`}>{stat.trend}</span>
            </div>
            <div>
              <p className="text-gray-400 font-bold text-xs mb-1">{stat.label}</p>
              <h3 className="text-2xl font-black text-gray-900 font-sans tracking-tight">{stat.value.toLocaleString()} <span className="text-[10px] text-gray-400">د.ل</span></h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-gray-50">
           <h3 className="font-black text-xl mb-8 flex items-center gap-3">
              <TrendingUp className="text-emerald-500" />
              تطور المبيعات (أخر 10 عمليات)
           </h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={salesTrendData}>
                 <defs>
                   <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                 <YAxis fontSize={10} axisLine={false} tickLine={false} />
                 <Tooltip />
                 <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-50 flex flex-col">
           <h3 className="font-black text-xl mb-8">توزيع المصروفات</h3>
           <div className="flex-1 min-h-[250px]">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={financialData.filter(d => d.name !== 'المبيعات')}
                   cx="50%" cy="50%"
                   innerRadius={60} outerRadius={80}
                   paddingAngle={5} dataKey="value"
                 >
                   {financialData.filter(d => d.name !== 'المبيعات').map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                 </Pie>
                 <Tooltip />
               </PieChart>
             </ResponsiveContainer>
           </div>
           <div className="space-y-3 mt-6">
              {financialData.filter(d => d.name !== 'المبيعات').map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="font-bold text-gray-500">{item.name}</span>
                   </div>
                   <span className="font-black">{item.value.toLocaleString()}</span>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );

  const renderFinancial = () => (
    <div className="bg-white rounded-[3rem] shadow-sm border border-gray-50 overflow-hidden animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="p-8 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
         <h3 className="font-black text-xl flex items-center gap-3"><DollarSign className="text-emerald-500" /> سجلات المبيعات والمشتريات</h3>
         <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث في الفواتير..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-12 pl-4 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-sm w-64"
            />
         </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <tr>
              <th className="px-8 py-4">النوع</th>
              <th className="px-8 py-4">التاريخ</th>
              <th className="px-8 py-4">الطرف الثاني</th>
              <th className="px-8 py-4">المبلغ الإجمالي</th>
              <th className="px-8 py-4">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {[...sales, ...purchases]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .filter(doc => 
                ('customerName' in doc ? doc.customerName : doc.supplierName).toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map((doc, idx) => (
                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-lg text-xs font-black ${'customerName' in doc ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {'customerName' in doc ? 'فاتورة مبيع' : 'فاتورة شراء'}
                    </span>
                  </td>
                  <td className="px-8 py-5 font-bold text-gray-500 font-sans tracking-tight">{doc.date}</td>
                  <td className="px-8 py-5 font-black text-gray-900">{'customerName' in doc ? doc.customerName : doc.supplierName}</td>
                  <td className="px-8 py-5 font-black text-gray-900 font-sans tracking-tight">{doc.totalAmount.toLocaleString()} د.ل</td>
                  <td className="px-8 py-5">
                    <span className="text-emerald-500 text-[10px] font-black underline">مكتملة ومرحلة</span>
                  </td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderInventory = () => (
    <div className="bg-white rounded-[3rem] shadow-sm border border-gray-50 overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500">
       <div className="p-8 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
         <h3 className="font-black text-xl flex items-center gap-3"><Package className="text-amber-500" /> سجل حركات المخازن الكلي</h3>
         <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-xl text-xs font-black">
               <ArrowUpRight size={14} /> {stockMovements.filter(m => m.type === 'in').length} إضافة
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-700 rounded-xl text-xs font-black">
               <ArrowDownRight size={14} /> {stockMovements.filter(m => m.type === 'out').length} صرف
            </div>
         </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <tr>
              <th className="px-8 py-4">نوع الحركة</th>
              <th className="px-8 py-4">المنتج / الصنف</th>
              <th className="px-8 py-4">الكمية</th>
              <th className="px-8 py-4">السبب</th>
              <th className="px-8 py-4">المستخدم</th>
              <th className="px-8 py-4">التاريخ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
             {stockMovements.map((mv, idx) => (
                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black ${
                      mv.type === 'in' ? 'bg-emerald-50 text-emerald-600' : 
                      mv.type === 'out' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      {mv.type === 'in' ? 'توريد +' : mv.type === 'out' ? 'صرف -' : 'تسوية'}
                    </span>
                  </td>
                  <td className="px-8 py-5 font-black text-gray-900">{mv.productName}</td>
                  <td className="px-8 py-5 font-black font-sans tracking-tight">{mv.quantity}</td>
                  <td className="px-8 py-5 font-bold text-gray-400 text-xs">{mv.reason}</td>
                  <td className="px-8 py-5 text-gray-600 font-bold">{mv.userName}</td>
                  <td className="px-8 py-5 text-xs text-gray-400 font-sans tracking-tight">{mv.date}</td>
                </tr>
             ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderHR = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-top-4 duration-500">
       <div className="md:col-span-2 bg-white rounded-[3rem] shadow-sm border border-gray-50 overflow-hidden">
          <div className="p-8 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
             <h3 className="font-black text-xl flex items-center gap-3"><Users className="text-blue-500" /> تقرير رواتب الموظفين</h3>
             <span className="text-xs font-black text-gray-400">إجمالي الكتلة النقدية: {totalSalaries.toLocaleString()} د.ل</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
               <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase">
                  <tr>
                    <th className="px-8 py-4 tracking-widest">اسم الموظف</th>
                    <th className="px-8 py-4 tracking-widest">المنصب</th>
                    <th className="px-8 py-4 tracking-widest tracking-widest">الراتب الأساسي</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {employees.map((emp, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="px-8 py-5 font-black text-gray-900">{emp.name}</td>
                      <td className="px-8 py-5 font-bold text-gray-500">{emp.position}</td>
                      <td className="px-8 py-5 font-black font-sans">{emp.baseSalary.toLocaleString()} د.ل</td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
       </div>
       <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50">
             <h4 className="font-black text-lg mb-4">ملخص القوى العاملة</h4>
             <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                   <span className="font-bold text-gray-500">عدد الموظفين</span>
                   <span className="font-black text-xl font-sans">{employees.length}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                   <span className="font-bold text-gray-500">متوسط الرواتب</span>
                   <span className="font-black text-xl font-sans">{(totalSalaries / employees.length || 0).toLocaleString()}</span>
                </div>
             </div>
          </div>
       </div>
    </div>
  );

  const renderManufacturing = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-purple-600 text-white p-8 rounded-[2.5rem] shadow-xl shadow-purple-100 flex flex-col justify-between overflow-hidden relative">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
             <p className="text-white/70 font-bold text-sm mb-1 z-10">أوامر الإنتاج المكتملة</p>
             <h3 className="text-4xl font-black font-sans z-10">{productionOrders.filter(o => o.status === 'completed').length} / {productionOrders.length}</h3>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50">
             <p className="text-gray-400 font-bold text-sm mb-1">مواد خام مستهلكة بالإنتاج</p>
             <h3 className="text-3xl font-black font-sans">{stockMovements.filter(m => m.reason.includes('استهلاك تصنيع')).length} حركة</h3>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-50">
             <p className="text-gray-400 font-bold text-sm mb-1">منتجات تامة الصنع جديدة</p>
             <h3 className="text-3xl font-black font-sans text-purple-600">{stockMovements.filter(m => m.reason.includes('إنتاج مكتمل')).length} وحدة</h3>
          </div>
       </div>

       <div className="bg-white rounded-[3rem] shadow-sm border border-gray-50 overflow-hidden">
          <div className="p-8 border-b border-gray-100 bg-gray-50/50">
             <h3 className="font-black text-xl flex items-center gap-3"><Factory className="text-purple-500" /> سجل أوامر التصنيع</h3>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-right text-sm">
                 <thead className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    <tr>
                       <th className="px-8 py-4">المنتج النهائي</th>
                       <th className="px-8 py-4">الكمية</th>
                       <th className="px-8 py-4">الحالة</th>
                       <th className="px-8 py-4">تاريخ الانتهاء</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-50">
                    {productionOrders.map((ord, idx) => (
                       <tr key={idx} className="hover:bg-gray-50 transition-colors">
                          <td className="px-8 py-5 font-black text-gray-900">{ord.finishedProductName}</td>
                          <td className="px-8 py-5 font-black font-sans tracking-tight">{ord.quantity}</td>
                          <td className="px-8 py-5">
                             <span className={`px-3 py-1 rounded-lg text-[10px] font-black ${
                               ord.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                             }`}>
                               {ord.status === 'completed' ? 'مكتمل' : 'قيد التنفيذ'}
                             </span>
                          </td>
                          <td className="px-8 py-5 text-gray-400 font-sans tracking-tight">{ord.completionDate || '---'}</td>
                       </tr>
                    ))}
                 </tbody>
             </table>
          </div>
       </div>
    </div>
  );

  const renderContracting = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
       <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-indigo-600 text-white p-8 rounded-[2.5rem] shadow-xl shadow-indigo-100 flex flex-col justify-between">
             <p className="text-white/70 font-bold text-xs mb-1">صافي الصرف المختار</p>
             <h3 className="text-3xl font-black font-sans">{totalFilteredExpenditures.toLocaleString()} <span className="text-[10px]">د.ل</span></h3>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-between">
             <p className="text-gray-400 font-bold text-xs mb-1">عدد القيود</p>
             <h3 className="text-3xl font-black font-sans text-gray-900">{filteredExpenditures.length}</h3>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-between">
             <p className="text-gray-400 font-bold text-xs mb-1">أعلى قيمة صرف</p>
             <h3 className="text-xl font-black text-gray-900 truncate">
               {filteredExpenditures.length > 0 
                 ? filteredExpenditures.reduce((prev, curr) => prev.amount > curr.amount ? prev : curr).amount.toLocaleString() 
                 : '0'}
             </h3>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-between">
             <p className="text-gray-400 font-bold text-xs mb-1">النسبة المئوية</p>
             <h3 className="text-3xl font-black font-sans text-indigo-500">
               {((totalFilteredExpenditures / (totalProjectExpenditures || 1)) * 100).toFixed(1)}%
             </h3>
          </div>
       </div>

       <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm space-y-6">
          <div className="flex flex-wrap items-end gap-6 pb-6 border-b border-gray-50">
             <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 block pr-2">تصفية حسب المشروع</label>
                <select 
                   className="w-64 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-indigo-50 transition-all"
                   value={contractingFilter.projectId}
                   onChange={(e) => setContractingFilter({...contractingFilter, projectId: e.target.value})}
                >
                   <option value="">كل المشاريع الميدانية</option>
                   {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 block pr-2">تصفية حسب مرحلة العمل</label>
                <select 
                   className="w-64 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-indigo-50 transition-all"
                   value={contractingFilter.phase}
                   onChange={(e) => setContractingFilter({...contractingFilter, phase: e.target.value})}
                >
                   <option value="">كل مراحل التنفيذ</option>
                   {availablePhases.map((phase, i) => <option key={i} value={phase}>{phase}</option>)}
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-xs font-black text-gray-400 block pr-2">تصفية حسب بنود التعاقد</label>
                <select 
                   className="w-64 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-indigo-50 transition-all"
                   value={contractingFilter.itemClause}
                   onChange={(e) => setContractingFilter({...contractingFilter, itemClause: e.target.value})}
                >
                   <option value="">كل بنود الصرف</option>
                   {availableItems.map((item, i) => <option key={i} value={item}>{item}</option>)}
                </select>
             </div>
             <button 
               onClick={() => setContractingFilter({ projectId: '', phase: '', itemClause: '' })}
               className="px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-sm hover:bg-rose-100 transition-colors"
             >
                تحييد الفلاتر
             </button>
          </div>

          <div className="overflow-x-auto">
             <table className="w-full text-right text-xs">
                <thead className="bg-gray-50 text-gray-400 font-black uppercase tracking-widest border-b border-gray-100">
                   <tr>
                      <th className="px-8 py-5">المشروع</th>
                      <th className="px-8 py-5 text-center">المرحلة / البند</th>
                      <th className="px-8 py-5">الوصف والبيان</th>
                      <th className="px-8 py-5">المبلغ المصروف</th>
                      <th className="px-8 py-5">التاريخ</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                   {filteredExpenditures.length === 0 ? (
                     <tr>
                       <td colSpan={5} className="px-8 py-20 text-center text-gray-400 font-black text-lg italic">لا توجد بيانات مطابقة لعملية البحث</td>
                     </tr>
                   ) : (
                     filteredExpenditures
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((exp, idx) => (
                        <tr key={idx} className="hover:bg-gray-50 transition-colors group">
                           <td className="px-8 py-6 font-black text-gray-900">{projects.find(p => p.id === exp.projectId)?.name || exp.projectName}</td>
                           <td className="px-8 py-6 text-center">
                              <div className="flex flex-col gap-1 items-center">
                                 {exp.phase && <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg font-black text-[10px]">{exp.phase}</span>}
                                 {exp.itemClause && <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg font-black text-[10px]">{exp.itemClause}</span>}
                                 {!exp.phase && !exp.itemClause && <span className="text-gray-300">---</span>}
                              </div>
                           </td>
                           <td className="px-8 py-6 text-gray-500 font-bold max-w-xs truncate">{exp.description}</td>
                           <td className="px-8 py-6 font-black text-indigo-600 font-sans text-base">{exp.amount.toLocaleString()}</td>
                           <td className="px-8 py-6 text-gray-400 font-sans tracking-tighter">{exp.date}</td>
                        </tr>
                      ))
                   )}
                </tbody>
             </table>
          </div>
       </div>

       <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
          <h3 className="font-black text-xl mb-8 flex items-center gap-3 text-gray-900 border-r-4 border-indigo-500 pr-4">تحليل استهلاك ميزانيات المشاريع القائمة</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
             {projects.map((p, idx) => {
               const pExp = expenditures.filter(e => e.projectId === p.id).reduce((acc, curr) => acc + curr.amount, 0);
               const percentage = Math.min(100, (pExp / p.budget) * 100);
               return (
                 <div key={idx} className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 hover:bg-gray-100/50 transition-colors">
                    <div className="flex justify-between items-start mb-6">
                       <div>
                          <span className="font-black text-xl text-gray-900 block mb-1">{p.name}</span>
                          <div className="flex gap-4 text-[10px] font-bold text-gray-400 px-1">
                             <span className="flex items-center gap-1"><DollarSign size={12} /> ميزانية: {p.budget.toLocaleString()}</span>
                             <span className="flex items-center gap-1"><TrendingUp size={12} /> مصروف: {pExp.toLocaleString()}</span>
                          </div>
                       </div>
                       <span className={`text-xl font-black font-sans px-4 py-2 rounded-2xl ${percentage > 90 ? 'bg-rose-100 text-rose-600 shadow-sm' : 'bg-indigo-100 text-indigo-600 shadow-sm'}`}>%{percentage.toFixed(1)}</span>
                    </div>
                    <div className="h-4 bg-gray-200 rounded-full overflow-hidden shadow-inner p-1">
                       <motion.div 
                         initial={{ width: 0 }}
                         animate={{ width: `${percentage}%` }}
                         className={`h-full rounded-full transition-all duration-1000 ${percentage > 90 ? 'bg-rose-500' : 'bg-gradient-to-l from-indigo-600 to-blue-500 shadow-lg'}`}
                       ></motion.div>
                    </div>
                    <div className="mt-6 flex justify-between text-xs font-black uppercase">
                       <div className="flex flex-col">
                          <span className="text-gray-400">السيولة المتبقية بحساب المشروع</span>
                          <span className="text-gray-900 font-sans">{(p.budget - pExp).toLocaleString()} د.ل</span>
                       </div>
                    </div>
                 </div>
               );
             })}
          </div>
       </div>
    </div>
  );

  const renderAssetsReport = () => {
    // Calculate total days for active rentals to show "Expected Revenue"
    const calculateRentalRevenue = (rental: AssetRental) => {
      const start = new Date(rental.startDate);
      const end = rental.actualEndDate ? new Date(rental.actualEndDate) : new Date();
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)));
      return days * rental.dailyRate;
    };

    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Profitability Report */}
            <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
               <h3 className="font-black text-xl mb-8 flex items-center gap-3"><TrendingUp className="text-emerald-500" /> صافي ربحية رأس المال (الأصول)</h3>
               <div className="space-y-6">
                  {assets.map((asset, idx) => {
                    const revenue = assetRentals
                      .filter(r => r.assetId === asset.id)
                      .reduce((acc, curr) => acc + calculateRentalRevenue(curr), 0);
                    
                    const cost = assetMaintenance
                      .filter(m => m.assetId === asset.id)
                      .reduce((acc, curr) => acc + curr.partsCost + curr.laborCost, 0);
                    
                    const profit = revenue - cost;
                    const roi = asset.purchaseValue > 0 ? (profit / asset.purchaseValue) * 100 : 0;

                    return (
                      <div key={idx} className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                         <div className="flex justify-between items-start mb-4">
                            <div>
                               <span className="font-black text-gray-900 block">{asset.name}</span>
                               <span className="text-[10px] font-bold text-gray-400 font-sans tracking-widest uppercase">#{asset.code}</span>
                            </div>
                            <div className="text-left">
                               <span className={`text-lg font-black font-sans ${profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {profit.toLocaleString()} د.ل
                               </span>
                               <span className="block text-[10px] font-black text-gray-400 italic">عائد الاستثمار: {roi.toFixed(1)}%</span>
                            </div>
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div className="px-4 py-2 bg-white rounded-xl border border-gray-100">
                               <span className="block text-[10px] font-black text-emerald-400">إجمالي الإيراد</span>
                               <span className="font-black text-xs font-sans text-gray-600">{revenue.toLocaleString()}</span>
                            </div>
                            <div className="px-4 py-2 bg-white rounded-xl border border-gray-100">
                               <span className="block text-[10px] font-black text-rose-400">إجمالي الصيانة</span>
                               <span className="font-black text-xs font-sans text-gray-600">{cost.toLocaleString()}</span>
                            </div>
                         </div>
                      </div>
                    );
                  })}
               </div>
            </div>

            {/* Overdue Receivables Report */}
            <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 h-fit">
               <h3 className="font-black text-xl mb-8 flex items-center gap-3"><AlertCircle className="text-rose-500" /> الذمم المدينة المتأخرة (عقود الإيجار)</h3>
               <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                     <thead className="bg-gray-50 text-gray-400 font-black uppercase tracking-widest border-b border-gray-100">
                        <tr>
                           <th className="px-6 py-4">المستأجر</th>
                           <th className="px-6 py-4">الأصل</th>
                           <th className="px-6 py-4 text-left">المبلغ المستحق</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                        {assetRentals.filter(r => r.status === 'active' || (r.status === 'completed' && r.totalInvoiced === 0)).map((r, idx) => {
                          const unpaid = calculateRentalRevenue(r) - r.totalInvoiced;
                          if (unpaid <= 0) return null;
                          return (
                            <tr key={idx} className="hover:bg-rose-50/30 transition-colors">
                               <td className="px-6 py-4 font-black">{r.customerName}</td>
                               <td className="px-6 py-4 text-gray-500 font-bold">{r.assetName}</td>
                               <td className="px-6 py-4 text-left font-black text-rose-600 font-sans">{unpaid.toLocaleString()}</td>
                            </tr>
                          );
                        })}
                        {assetRentals.length === 0 && (
                          <tr><td colSpan={3} className="px-6 py-10 text-center text-gray-300 italic">لا توجد مبالغ متأخرة حالياً</td></tr>
                        )}
                     </tbody>
                  </table>
               </div>
               <div className="mt-8 p-6 bg-rose-50 rounded-3xl border border-rose-100">
                  <p className="text-xs font-bold text-rose-400 mb-1 tracking-tight">إجمالي المستحقات غير المحصلة</p>
                  <h4 className="text-3xl font-black text-rose-600 font-sans">
                     {assetRentals.reduce((acc, r) => acc + (calculateRentalRevenue(r) - r.totalInvoiced), 0).toLocaleString()} <span className="text-sm">د.ل</span>
                  </h4>
               </div>
            </div>
         </div>
      </div>
    );
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto overflow-x-hidden">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2">إدارة منظومة التقارير</h1>
          <p className="text-gray-500 font-bold">مركز التحكم والتحليل والرقابة الشاملة على كافة مفاصل المؤسسة</p>
        </div>
        <div className="flex gap-4">
           <div className="flex bg-white/50 p-1.5 rounded-2xl border border-gray-100 self-start">
             {tabs.map((tab) => (
               <button
                 key={tab.id}
                 onClick={() => {
                   setActiveTab(tab.id as ReportTab);
                   setSearchTerm('');
                 }}
                 className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-black transition-all ${
                   activeTab === tab.id 
                   ? 'bg-gray-900 text-white shadow-lg shadow-gray-200' 
                   : 'text-gray-500 hover:bg-gray-100'
                 }`}
               >
                 <tab.icon size={18} />
                 <span className="hidden lg:inline">{tab.label}</span>
               </button>
             ))}
           </div>
           <button 
             onClick={() => window.print()}
             className="px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-xl shadow-emerald-50 hover:bg-emerald-700 transition-all flex items-center gap-2"
           >
             <Download size={20} />
             طباعة التقرير
           </button>
        </div>
      </div>

      <div className="mt-8 border-t border-gray-100 pt-8">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'financial' && renderFinancial()}
          {activeTab === 'inventory' && renderInventory()}
          {activeTab === 'hr' && renderHR()}
          {activeTab === 'manufacturing' && renderManufacturing()}
          {activeTab === 'contracting' && renderContracting()}
          {activeTab === 'assets' && renderAssetsReport()}
        </AnimatePresence>
      </div>

      {/* Audit Log Accent */}
      <div className="mt-12 p-8 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
         <div className="flex items-center gap-4 text-gray-400 font-black text-sm uppercase tracking-widest mb-6">
            <History size={20} />
            سجل التدقيق الرقمي الأخير
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stockMovements.slice(0, 3).map((mv, i) => (
              <div key={i} className="flex gap-4 items-start bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                 <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center shrink-0">
                    <Package className="text-gray-400" size={18} />
                 </div>
                 <div>
                    <p className="font-black text-xs text-gray-900 mb-0.5">{mv.productName}</p>
                    <p className="text-[10px] text-gray-400 font-bold italic line-clamp-1">{mv.reason}</p>
                    <div className="flex items-center justify-between mt-2">
                       <span className="text-[10px] font-sans text-gray-300 font-black">{mv.date}</span>
                       <span className="text-[9px] px-2 py-0.5 bg-gray-50 text-gray-400 rounded-full font-black">AUDIT_OK</span>
                    </div>
                 </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}
