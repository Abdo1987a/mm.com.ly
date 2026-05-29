import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Receipt, 
  Plus, 
  Search, 
  TrendingDown, 
  Filter, 
  ArrowDownCircle,
  Calendar,
  Building2,
  Trash2,
  PieChart as PieChartIcon,
  Wallet,
  Landmark,
  FileText
} from 'lucide-react';
import { 
  GeneralExpense, 
  GeneralReceipt,
  FinancialTransaction, 
  ChartAccount, 
  ContractingExpenditure, 
  PayrollRecord, 
  AssetMaintenance, 
  Treasury 
} from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface ExpensesProps {
  generalExpenses: GeneralExpense[];
  setGeneralExpenses: React.Dispatch<React.SetStateAction<GeneralExpense[]>>;
  generalReceipts: GeneralReceipt[];
  setGeneralReceipts: React.Dispatch<React.SetStateAction<GeneralReceipt[]>>;
  projectExpenditures: ContractingExpenditure[];
  payroll: PayrollRecord[];
  assetMaintenance: AssetMaintenance[];
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  selectedActivityId?: string;
  activities?: any[];
}

const EXPENSE_CATEGORIES = [
  'إيجارات',
  'كهرباء ومياه',
  'اتصالات وإنترنت',
  'تسويق وإعلان',
  'قرطاسية ومكتبية',
  'صيانة عامة',
  'رسوم حكومية',
  'نثريات',
  'أخرى'
];

const RECEIPT_CATEGORIES = [
  'دفعات عملاء',
  'تصفية سلف',
  'مبيعات نقدية',
  'استرداد مصروفات',
  'أخرى'
];

export function Expenses({
  generalExpenses: rawGeneralExpenses,
  setGeneralExpenses,
  generalReceipts: rawGeneralReceipts,
  setGeneralReceipts,
  projectExpenditures: rawProjectExpenditures,
  payroll: rawPayroll,
  assetMaintenance: rawAssetMaintenance,
  accounts,
  setAccounts,
  setFinancialTransactions,
  treasuries,
  setTreasuries,
  selectedActivityId = 'all',
  activities = []
}: ExpensesProps) {
  const generalExpenses = selectedActivityId !== 'all' ? rawGeneralExpenses.filter(e => e.activityId === selectedActivityId) : rawGeneralExpenses;
  const generalReceipts = selectedActivityId !== 'all' ? rawGeneralReceipts.filter(r => r.activityId === selectedActivityId) : rawGeneralReceipts;
  const projectExpenditures = selectedActivityId !== 'all' ? rawProjectExpenditures.filter(e => e.activityId === selectedActivityId) : rawProjectExpenditures;
  const payroll = selectedActivityId !== 'all' ? rawPayroll.filter(p => p.activityId === selectedActivityId) : rawPayroll;
  const assetMaintenance = selectedActivityId !== 'all' ? rawAssetMaintenance.filter(m => m.activityId === selectedActivityId) : rawAssetMaintenance;

  const [isAddMode, setIsAddMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'expenses' | 'receipts'>('expenses');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  const [newItem, setNewItem] = useState<{
    description: string;
    amount: number;
    date: string;
    category: string;
    paymentMethod: 'cash' | 'bank';
    treasuryId: string;
  }>({
    description: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    category: activeTab === 'expenses' ? 'نثريات' : 'أخرى',
    paymentMethod: 'cash',
    treasuryId: ''
  });

  const handleAddItem = () => {
    if (!newItem.description || !newItem.amount) return alert('يرجى إكمال البيانات');
    
    const amount = Number(newItem.amount);
    const id = Date.now().toString();

    // --- Financial Integration ---
    const cashAcc = newItem.treasuryId ? accounts.find(a => a.id === newItem.treasuryId) : accounts.find(a => a.id === 'acc_1');
    const bankAcc = accounts.find(a => a.id === 'acc_2');
    const expenseAcc = accounts.find(a => a.id === 'acc_10');
    const incomeAcc = accounts.find(a => a.id === 'acc_13'); // Other Income

    if ((!expenseAcc && activeTab === 'expenses') || (!incomeAcc && activeTab === 'receipts')) {
      return alert('خطأ: تعذر العثور على القيود النظامية. يرجى التأكد من تعريف الحسابات.');
    }

    const sourceAcc = newItem.paymentMethod === 'cash' ? (cashAcc || { id: 'acc_1', name: 'الخزينة (الصندوق)' }) : (bankAcc || { id: 'acc_2', name: 'البنك' });
    const isLinked = !!newItem.treasuryId || newItem.paymentMethod === 'bank';
    
    if (activeTab === 'expenses') {
      const expense: GeneralExpense = {
        id,
        date: newItem.date,
        description: newItem.description,
        amount,
        category: newItem.category,
        paymentMethod: newItem.paymentMethod,
        treasuryId: newItem.treasuryId || undefined,
        activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
      };

      const finTx: FinancialTransaction = {
        id: `gen-exp-${id}`,
        date: newItem.date,
        description: `مصروف: ${newItem.category} - ${newItem.description}`,
        referenceId: id,
        referenceType: 'general_expense',
        totalDebit: amount,
        totalCredit: amount,
        isLinked,
        treasuryId: isLinked && newItem.paymentMethod === 'cash' ? newItem.treasuryId : undefined,
        activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined,
        entries: [
          { accountId: expenseAcc!.id, accountName: expenseAcc!.name, debit: amount, credit: 0 },
          { accountId: sourceAcc.id, accountName: sourceAcc.name, debit: 0, credit: amount },
        ]
      };

      setFinancialTransactions(prev => [finTx, ...prev]);
      setAccounts(prev => prev.map(acc => {
        if (acc.id === expenseAcc!.id) return { ...acc, balance: acc.balance + amount };
        if (acc.id === sourceAcc.id) return { ...acc, balance: acc.balance - amount };
        return acc;
      }));
      if (isLinked && newItem.paymentMethod === 'cash' && newItem.treasuryId) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === newItem.treasuryId ? { ...tr, balance: tr.balance - amount } : tr
        ));
      }
      setGeneralExpenses(prev => [expense, ...prev]);
    } else {
      const receipt: GeneralReceipt = {
        id,
        date: newItem.date,
        description: newItem.description,
        amount,
        category: newItem.category,
        paymentMethod: newItem.paymentMethod,
        treasuryId: newItem.treasuryId || undefined,
        activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
      };

      const finTx: FinancialTransaction = {
        id: `gen-rec-${id}`,
        date: newItem.date,
        description: `قبض: ${newItem.category} - ${newItem.description}`,
        referenceId: id,
        referenceType: 'receipt',
        totalDebit: amount,
        totalCredit: amount,
        isLinked,
        treasuryId: isLinked && newItem.paymentMethod === 'cash' ? newItem.treasuryId : undefined,
        activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined,
        entries: [
          { accountId: sourceAcc.id, accountName: sourceAcc.name, debit: amount, credit: 0 },
          { accountId: incomeAcc!.id, accountName: incomeAcc!.name, debit: 0, credit: amount },
        ]
      };

      setFinancialTransactions(prev => [finTx, ...prev]);
      setAccounts(prev => prev.map(acc => {
        if (acc.id === sourceAcc.id) return { ...acc, balance: acc.balance + amount };
        if (acc.id === incomeAcc!.id) return { ...acc, balance: acc.balance + amount };
        return acc;
      }));
      if (isLinked && newItem.paymentMethod === 'cash' && newItem.treasuryId) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === newItem.treasuryId ? { ...tr, balance: tr.balance + amount } : tr
        ));
      }
      setGeneralReceipts(prev => [receipt, ...prev]);
    }

    setIsAddMode(false);
    setNewItem({ 
      description: '', 
      amount: 0, 
      date: new Date().toISOString().split('T')[0], 
      category: activeTab === 'expenses' ? 'نثريات' : 'أخرى', 
      paymentMethod: 'cash',
      treasuryId: ''
    });
  };

  const deleteItem = (id: string) => {
    if (confirm('هل أنت متأكد؟ (لن يتم حذف القيد المالي)')) {
      if (activeTab === 'expenses') {
        setGeneralExpenses(rawGeneralExpenses.filter(e => e.id !== id));
      } else {
        setGeneralReceipts(rawGeneralReceipts.filter(r => r.id !== id));
      }
    }
  };

  // Aggregated Data
  const totalGeneralExpenses = generalExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalGeneralReceipts = generalReceipts.reduce((sum, r) => sum + r.amount, 0);
  const totalProjectExpenses = projectExpenditures.reduce((sum, e) => sum + e.amount, 0);
  const totalPayrollExpenses = payroll.reduce((sum, r) => sum + r.netSalary, 0);
  const totalMaintenanceExpenses = assetMaintenance.reduce((sum, m) => sum + (m.partsCost + m.laborCost), 0);
  
  const totalAllExpenses = totalGeneralExpenses + totalProjectExpenses + totalPayrollExpenses + totalMaintenanceExpenses;

  const chartData = [
    { name: 'مصاريف عامة', value: totalGeneralExpenses, color: '#3b82f6' },
    { name: 'مصاريف مشاريع', value: totalProjectExpenses, color: '#10b981' },
    { name: 'رواتب وأجور', value: totalPayrollExpenses, color: '#8b5cf6' },
    { name: 'صيانة آليات', value: totalMaintenanceExpenses, color: '#f59e0b' },
    { name: 'مقبوضات عامة', value: totalGeneralReceipts, color: '#14b8a6' },
  ].filter(d => d.value > 0);

  const listItems = activeTab === 'expenses' ? generalExpenses : generalReceipts;
  const filteredItems = listItems.filter(e => {
    const matchesSearch = e.description.includes(searchTerm) || e.category.includes(searchTerm);
    const matchesCategory = selectedCategory === 'all' || e.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">سندات القبض والصرف</h1>
          <p className="text-gray-500 font-bold">إدارة المصاريف التشغيلية والمقبوضات النثرية</p>
        </div>
        <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl w-fit">
           <button 
             onClick={() => { setActiveTab('expenses'); setSelectedCategory('all'); }}
             className={`px-6 py-2 rounded-xl font-black text-sm transition-all ${activeTab === 'expenses' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
           >
             مصروفات (صرف)
           </button>
           <button 
             onClick={() => { setActiveTab('receipts'); setSelectedCategory('all'); }}
             className={`px-6 py-2 rounded-xl font-black text-sm transition-all ${activeTab === 'receipts' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
           >
             مقبوضات (قبض)
           </button>
        </div>
        <button 
          onClick={() => {
            setNewItem({ 
              description: '', 
              amount: 0, 
              date: new Date().toISOString().split('T')[0], 
              category: activeTab === 'expenses' ? 'نثريات' : 'أخرى', 
              paymentMethod: 'cash',
              treasuryId: ''
            });
            setIsAddMode(true);
          }}
          className={`flex items-center gap-2 px-6 py-3 text-white rounded-2xl font-black transition-all shadow-lg ${activeTab === 'expenses' ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-100' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'}`}
        >
          <Plus size={20} /> {activeTab === 'expenses' ? 'تسجيل مصروف جديد' : 'تسجيل قبض جديد'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -5 }} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><ArrowDownCircle size={24} /></div>
            <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">إجمالي المقبوضات</span>
          </div>
          <div className="text-2xl font-black text-gray-900 font-sans">{totalGeneralReceipts.toLocaleString()}</div>
          <p className="text-xs text-gray-400 font-bold mt-1">سندات القبض</p>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl"><TrendingDown size={24} /></div>
            <span className="text-[10px] font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">إجمالي المصروفات</span>
          </div>
          <div className="text-2xl font-black text-gray-900 font-sans">{totalAllExpenses.toLocaleString()}</div>
          <p className="text-xs text-gray-400 font-bold mt-1">كافة النشاطات</p>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><Receipt size={24} /></div>
            <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">رصيد الخزينة</span>
          </div>
          <div className="text-2xl font-black text-gray-900 font-sans">{accounts.find(a => a.id === 'acc_1')?.balance.toLocaleString() || 0}</div>
          <p className="text-xs text-gray-400 font-bold mt-1">الصندوق الحالي</p>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl"><Plus size={24} /></div>
            <span className="text-[10px] font-black text-purple-600 bg-purple-50 px-2 py-1 rounded-lg">أخرى</span>
          </div>
          <div className="text-2xl font-black text-gray-900 font-sans">{(totalPayrollExpenses + totalMaintenanceExpenses).toLocaleString()}</div>
          <p className="text-xs text-gray-400 font-bold mt-1">رواتب وصيانة</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50/30">
               <div className="relative w-full md:w-80">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="بحث..."
                    className="w-full pr-12 pl-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none font-bold text-sm focus:ring-2 focus:ring-blue-500/20"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
               <div className="flex gap-2">
                  <select 
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none font-bold text-xs"
                  >
                    <option value="all">كل التصنيفات</option>
                    {(activeTab === 'expenses' ? EXPENSE_CATEGORIES : RECEIPT_CATEGORIES).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
               </div>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-right">
                  <thead className="bg-gray-50 text-gray-400 font-black text-[10px] uppercase tracking-widest">
                     <tr>
                        <th className="px-8 py-4">{activeTab === 'expenses' ? 'المصروف' : 'القبض'}</th>
                        <th className="px-8 py-4">التصنيف</th>
                        <th className="px-8 py-4">التاريخ</th>
                        <th className="px-8 py-4">الخزينة/الحساب</th>
                        <th className="px-8 py-4">المبلغ</th>
                        <th className="px-8 py-4"></th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                     {filteredItems.map(item => (
                       <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-8 py-5">
                             <span className="block font-black text-gray-900">{item.description}</span>
                          </td>
                          <td className="px-8 py-5 text-sm font-bold text-gray-500">
                             <span className={`px-3 py-1 rounded-lg ${activeTab === 'expenses' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>{item.category}</span>
                          </td>
                          <td className="px-8 py-5 font-sans text-xs text-gray-400">{item.date}</td>
                          <td className="px-8 py-5">
                             <div className="flex items-center gap-2 text-xs font-black">
                                {item.paymentMethod === 'cash' ? (
                                  <><Wallet size={14} className="text-emerald-500" /> الخزينة</>
                                ) : (
                                  <><Landmark size={14} className="text-blue-500" /> البنك</>
                                )}
                             </div>
                          </td>
                          <td className={`px-8 py-5 font-sans font-black ${activeTab === 'expenses' ? 'text-rose-600' : 'text-emerald-600'}`}>{item.amount.toLocaleString()}</td>
                          <td className="px-8 py-5">
                             <button onClick={() => deleteItem(item.id)} className="p-2 text-gray-300 hover:text-rose-500 transition-colors">
                                <Trash2 size={18} />
                             </button>
                          </td>
                       </tr>
                     ))}
                     {filteredItems.length === 0 && (
                       <tr>
                         <td colSpan={6} className="px-8 py-12 text-center text-gray-400 font-bold">لا توجد سجلات مسجلة تطابق البحث</td>
                       </tr>
                     )}
                  </tbody>
               </table>
            </div>
          </div>
        </div>

        {/* Charts & Analytics */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="font-black text-lg mb-6 flex items-center gap-2"><PieChartIcon className="text-rose-500" /> هيكلية الماليات</h3>
            <div className="h-64">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${value.toLocaleString()} د.ل`, 'القيمة']}
                      contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', textAlign: 'right' }}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400 font-bold">لا توجد بيانات كافية</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {isAddMode && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden">
            <div className={`p-8 border-b border-gray-50 flex items-center justify-between ${activeTab === 'expenses' ? 'bg-rose-600' : 'bg-emerald-600'} text-white`}>
              <h3 className="font-black text-2xl">{activeTab === 'expenses' ? 'تسجيل مصروف' : 'تسجيل مقبوض'}</h3>
               <button onClick={() => setIsAddMode(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><Plus size={24} className="rotate-45" /></button>
            </div>
            <div className="p-8 space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-black text-gray-400">البيان / الوصف</label>
                <input 
                  type="text"
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold placeholder:text-gray-300"
                  placeholder={activeTab === 'expenses' ? 'مثال: فاتورة كهرباء' : 'مثال: دفعة من العميل محمد'}
                  value={newItem.description}
                  onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">المبلغ</label>
                  <input 
                    type="number"
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-sans font-black text-lg"
                    placeholder="0.00"
                    value={newItem.amount || ''}
                    onChange={(e) => setNewItem({...newItem, amount: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">التاريخ</label>
                  <input 
                    type="date"
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                    value={newItem.date}
                    onChange={(e) => setNewItem({...newItem, date: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">التصنيف</label>
                  <select 
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                    value={newItem.category}
                    onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                  >
                    {(activeTab === 'expenses' ? EXPENSE_CATEGORIES : RECEIPT_CATEGORIES).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">الخزينة/الحساب</label>
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2 h-[45px]">
                       <button 
                         onClick={() => setNewItem({...newItem, paymentMethod: 'cash'})}
                         className={`flex-1 rounded-xl font-black text-[10px] transition-all ${newItem.paymentMethod === 'cash' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-gray-50 text-gray-400 border border-gray-100'}`}
                       >
                          الخزينة (نقدي)
                       </button>
                       <button 
                         onClick={() => setNewItem({...newItem, paymentMethod: 'bank', treasuryId: ''})}
                         className={`flex-1 rounded-xl font-black text-[10px] transition-all ${newItem.paymentMethod === 'bank' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-gray-50 text-gray-400 border border-gray-100'}`}
                       >
                          حساب بنكي
                       </button>
                    </div>
                    {newItem.paymentMethod === 'cash' && (
                      <select 
                        value={newItem.treasuryId}
                        onChange={(e) => setNewItem({...newItem, treasuryId: e.target.value})}
                        className={`w-full px-4 py-2 bg-gray-50 border rounded-xl text-xs font-bold font-sans outline-none ${!newItem.treasuryId ? 'border-red-200 text-red-500' : 'border-gray-100 font-sans'}`}
                      >
                        <option value="">-- اتركها معلقة لربطها لاحقاً --</option>
                        {treasuries.map(tr => (
                          <option key={tr.id} value={tr.id}>{tr.name} ({tr.balance.toLocaleString()})</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="p-8 bg-gray-50">
              <button 
                onClick={handleAddItem}
                className={`w-full py-4 text-white rounded-2xl font-black shadow-xl transition-all ${activeTab === 'expenses' ? 'bg-rose-600 shadow-rose-100 hover:bg-rose-700' : 'bg-emerald-600 shadow-emerald-100 hover:bg-emerald-700'}`}
              >
                تأكيد وتسجيل العملية
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
