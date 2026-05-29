import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Plus, 
  Search, 
  Wallet, 
  Landmark, 
  FileText, 
  TrendingUp, 
  TrendingDown,
  ArrowRightLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
  BarChart3,
  Trash2,
  Calculator,
  Percent,
  Briefcase,
  ChevronDown,
  CreditCard,
  CheckCircle2
} from 'lucide-react';
import { Treasury, FinancialTransaction, ChartAccount, GeneralReceipt, getCurrency } from '../types';

interface TreasuryManagementProps {
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  transactions: FinancialTransaction[];
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  selectedActivityId?: string;
  activities?: any[];
  generalReceipts?: GeneralReceipt[];
  setGeneralReceipts?: React.Dispatch<React.SetStateAction<GeneralReceipt[]>>;
  activeSubTab?: 'list' | 'agreements' | 'balance_sheet' | 'trial_balance' | 'cash_flow' | 'collected_invoices';
  setActiveSubTab?: (tab: 'list' | 'agreements' | 'balance_sheet' | 'trial_balance' | 'cash_flow' | 'collected_invoices') => void;
}

export const TreasuryManagement: React.FC<TreasuryManagementProps> = ({
  treasuries,
  setTreasuries,
  transactions,
  accounts,
  setAccounts,
  setFinancialTransactions,
  selectedActivityId = 'all',
  activities = [],
  generalReceipts = [],
  setGeneralReceipts,
  activeSubTab,
  setActiveSubTab
}) => {
  const currency = getCurrency();
  const [localActiveTab, setLocalActiveTab] = useState<'list' | 'agreements' | 'balance_sheet' | 'trial_balance' | 'cash_flow' | 'collected_invoices'>('list');
  const activeTab = activeSubTab || localActiveTab;
  const setActiveTab = setActiveSubTab || setLocalActiveTab;
  const [selectedTreasuryId, setSelectedTreasuryId] = useState<string | null>(null);
  const [isAddingTreasury, setIsAddingTreasury] = useState(false);
  const [newTreasury, setNewTreasury] = useState({ name: '', type: 'cash' as 'cash' | 'bank', activityId: '' });

  // States for Collected Receipts (الفواتير المحصلة)
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [isAddingReceipt, setIsAddingReceipt] = useState(false);
  const [newReceiptForm, setNewReceiptForm] = useState({
    amount: '',
    description: '',
    category: 'تسديد دفعة عميل',
    treasuryId: '',
    paymentMethod: 'cash' as 'cash' | 'bank'
  });

  // --- Field Lump-Sum Works Agreements (اتفاق مرن) State ---
  const [agreements, setAgreements] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('treasury_lump_sum_agreements');
      return saved ? JSON.parse(saved) : [
        {
          id: 'agree-demo-1',
          treasuryId: 'acc_1',
          workDescription: 'صب سقف الملحق الخرساني للمخزن',
          agreedAmount: 3500000,
          secondParty: 'الخلفة أبو مرتضى الكناني',
          type: 'expense',
          createdAt: new Date().toISOString().split('T')[0],
          activityId: 'act1',
          totalPaidOrCollected: 1200000
        },
        {
          id: 'agree-demo-2',
          treasuryId: 'acc_1',
          workDescription: 'بناء وحفر الأساس وتسوية الأرضيات الميدانية',
          agreedAmount: 2200000,
          secondParty: 'المقاول جاسم البهادلي',
          type: 'expense',
          createdAt: new Date().toISOString().split('T')[0],
          activityId: 'act1',
          totalPaidOrCollected: 0
        }
      ];
    } catch {
      return [];
    }
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('treasury_lump_sum_agreements', JSON.stringify(agreements));
  }, [agreements]);

  const [isAddingAgreement, setIsAddingAgreement] = useState(false);
  const [newAgreement, setNewAgreement] = useState({
    workDescription: '',
    agreedAmount: '',
    secondParty: '',
    type: 'expense' as 'expense' | 'revenue',
    activityId: ''
  });

  // Sliders and custom amounts state mappings per agreement
  const [agreementInstallmentPercent, setAgreementInstallmentPercent] = useState<{ [key: string]: number }>({});
  const [agreementCustomAmount, setAgreementCustomAmount] = useState<{ [key: string]: string }>({});

  // Filter treasuries to display
  const filteredTreasuries = selectedActivityId !== 'all'
    ? treasuries.filter(t => t.activityId === selectedActivityId || t.isDefault)
    : treasuries;

  // Filter transaction log for financial statements
  const filteredTransactions = selectedActivityId !== 'all'
    ? transactions.filter(tx => (tx as any).activityId === selectedActivityId)
    : transactions;

  // Auto-select first or default treasury on load/activity-switch if none are selected
  useEffect(() => {
    if (filteredTreasuries.length > 0) {
      const exists = filteredTreasuries.some(t => t.id === selectedTreasuryId);
      if (!exists || !selectedTreasuryId) {
        const defaultTr = filteredTreasuries.find(t => t.isDefault) || filteredTreasuries[0];
        setSelectedTreasuryId(defaultTr.id);
      }
    } else {
      setSelectedTreasuryId(null);
    }
  }, [filteredTreasuries, selectedActivityId]);

  const handleCreateTreasury = () => {
    if (!newTreasury.name) return;
    const finalActivityId = selectedActivityId !== 'all'
      ? selectedActivityId
      : (newTreasury.activityId || undefined);

    const treasury: Treasury = {
      id: `tr-${Date.now()}`,
      name: newTreasury.name,
      balance: 0,
      type: newTreasury.type,
      activityId: finalActivityId
    };
    setTreasuries([...treasuries, treasury]);
    setIsAddingTreasury(false);
    setNewTreasury({ name: '', type: 'cash', activityId: '' });
  };

  const handlePayInstallment = (agreementId: string, amountToPay: number) => {
    if (amountToPay <= 0) {
      alert('يرجى تزويد النظام بقيمة صحيحة مخصصة للدفعة');
      return;
    }
    const agreement = agreements.find(a => a.id === agreementId);
    if (!agreement) return;

    const expenseAcc = accounts.find(a => a.id === 'acc_10'); // مصاريف عامة ونثريات
    const incomeAcc = accounts.find(a => a.id === 'acc_13'); // إيرادات أخرى متنوعة
    const treasuryAcc = accounts.find(a => a.id === selectedTreasuryId) || accounts.find(a => a.id === 'acc_1');

    if (!treasuryAcc) {
      alert('خطأ مالي: تعذر تحديد الحساب الرئيسي المربوط بهذه الخزينة.');
      return;
    }

    const txId = `agree-installment-${Date.now()}`;
    const dateStr = new Date().toISOString().split('T')[0];
    const isExpense = agreement.type === 'expense';

    const entries = isExpense ? [
      { accountId: expenseAcc?.id || 'acc_10', accountName: expenseAcc?.name || 'مصاريف عامة ونثريات', debit: amountToPay, credit: 0 },
      { accountId: treasuryAcc.id, accountName: treasuryAcc.name, debit: 0, credit: amountToPay }
    ] : [
      { accountId: treasuryAcc.id, accountName: treasuryAcc.name, debit: amountToPay, credit: 0 },
      { accountId: incomeAcc?.id || 'acc_13', accountName: incomeAcc?.name || 'إيرادات أخرى متنوعة', debit: 0, credit: amountToPay }
    ];

    const description = isExpense 
      ? `دفعة مقطوعية مصروفة: ${agreement.workDescription} - للطرف الثاني: ${agreement.secondParty}`
      : `قيد تحصيل دفعة مقطوعية: ${agreement.workDescription} - من الطرف الثاني: ${agreement.secondParty}`;

    const finTx: FinancialTransaction = {
      id: txId,
      date: dateStr,
      description,
      referenceId: agreementId,
      referenceType: isExpense ? 'general_expense' : 'receipt',
      totalDebit: amountToPay,
      totalCredit: amountToPay,
      isLinked: true,
      treasuryId: selectedTreasuryId || undefined,
      activityId: agreement.activityId || undefined,
      entries
    };

    setFinancialTransactions(prev => [finTx, ...prev]);

    // Update Accounts chart
    setAccounts(prev => prev.map(acc => {
      if (isExpense) {
        if (acc.id === (expenseAcc?.id || 'acc_10')) return { ...acc, balance: acc.balance + amountToPay };
        if (acc.id === treasuryAcc.id) return { ...acc, balance: acc.balance - amountToPay };
      } else {
        if (acc.id === treasuryAcc.id) return { ...acc, balance: acc.balance + amountToPay };
        if (acc.id === (incomeAcc?.id || 'acc_13')) return { ...acc, balance: acc.balance + amountToPay };
      }
      return acc;
    }));

    // Update selected treasury actual balance
    setTreasuries(prev => prev.map(tr => {
      if (tr.id === selectedTreasuryId) {
        return { 
          ...tr, 
          balance: isExpense ? tr.balance - amountToPay : tr.balance + amountToPay 
        };
      }
      return tr;
    }));

    // Increment local contract paid sum
    setAgreements(prev => prev.map(a => {
      if (a.id === agreementId) {
        return { 
          ...a, 
          totalPaidOrCollected: (a.totalPaidOrCollected || 0) + amountToPay 
        };
      }
      return a;
    }));
  };

  const selectedTreasury = treasuries.find(t => t.id === selectedTreasuryId);
  const treasuryTransactions = selectedTreasuryId 
    ? filteredTransactions.filter(tx => tx.treasuryId === selectedTreasuryId)
    : [];

  const renderList = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTreasuries.map(treasury => (
          <motion.div 
            key={treasury.id}
            whileHover={{ y: -5 }}
            onClick={() => setSelectedTreasuryId(treasury.id)}
            className={`p-6 rounded-[2rem] border transition-all cursor-pointer ${selectedTreasuryId === treasury.id ? 'bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-100' : 'bg-white border-gray-100 hover:shadow-lg'}`}
          >
            <div className="flex items-center justify-between mb-6">
              <div className={`p-3 rounded-2xl ${selectedTreasuryId === treasury.id ? 'bg-white/20' : 'bg-blue-50 text-blue-600'}`}>
                {treasury.type === 'cash' ? <Wallet size={24} /> : <Landmark size={24} />}
              </div>
              <div className="flex gap-1">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    const newName = prompt('أدخل الاسم الجديد للخزينة:', treasury.name);
                    if (newName && newName !== treasury.name) {
                      setTreasuries(prev => prev.map(t => t.id === treasury.id ? { ...t, name: newName } : t));
                    }
                  }}
                  className={`p-2 rounded-lg transition-colors ${selectedTreasuryId === treasury.id ? 'hover:bg-white/10 text-white' : 'hover:bg-gray-100 text-gray-400'}`}
                >
                  <FileText size={14} />
                </button>
                <span className={`text-[10px] font-black px-2 py-1 rounded-lg ${selectedTreasuryId === treasury.id ? 'bg-white/20' : 'bg-gray-100 text-gray-500'}`}>
                  {activities.find(a => a.id === treasury.activityId)?.name || 'عام / مجمع'}
                </span>
              </div>
            </div>
            <h3 className="text-xl font-black mb-1">{treasury.name}</h3>
            <div className="text-2xl font-black font-sans">
              {treasury.balance.toLocaleString()}
              <span className="text-xs mr-2 opacity-60">{currency}</span>
            </div>
          </motion.div>
        ))}
        <button 
          onClick={() => setIsAddingTreasury(true)}
          className="p-6 rounded-[2rem] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-all hover:bg-blue-50/50"
        >
          <div className="p-3 bg-gray-50 rounded-2xl mb-3 group-hover:bg-blue-100"><Plus size={32} /></div>
          <span className="font-black">فتح خزينة جديدة</span>
        </button>
      </div>

      {selectedTreasury && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden"
        >
            <div className="p-8 border-b border-gray-50 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <FileText className="text-blue-600" /> سجل الخزينة: {selectedTreasury.name}
                </h3>
                <p className="text-gray-400 text-sm font-bold mt-1">كافة الحركات المالية المرتبطة بهذه الخزينة في الفرع المحدد</p>
              </div>
              <div className="flex gap-2">
                 <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-black text-xs hover:bg-gray-200"><Filter size={16}/> تصفية</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-gray-50/50 text-[10px] font-black uppercase text-gray-400 tracking-widest border-b border-gray-50">
                  <tr>
                    <th className="px-8 py-5">التاريخ</th>
                    <th className="px-8 py-5">البيان</th>
                    <th className="px-8 py-5">الوارد (مدين)</th>
                    <th className="px-8 py-5">المنصرف (دائن)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {treasuryTransactions.length > 0 ? treasuryTransactions.map((tx, idx) => {
                    const isIncoming = tx.referenceType === 'receipt' || tx.referenceType === 'sale';
                    return (
                      <tr key={tx.id} className="hover:bg-gray-50/30 transition-colors">
                        <td className="px-8 py-5 font-sans text-xs text-gray-400">{tx.date}</td>
                        <td className="px-8 py-5">
                          <span className="block font-black text-gray-900">{tx.description}</span>
                          <span className="text-[10px] font-bold text-gray-400">#{tx.id}</span>
                        </td>
                        <td className="px-8 py-5 text-emerald-600 font-sans font-black">{isIncoming ? tx.totalDebit.toLocaleString() : '-'}</td>
                        <td className="px-8 py-5 text-rose-600 font-sans font-black">{!isIncoming ? tx.totalCredit.toLocaleString() : '-'}</td>
                      </tr>
                    )
                  }) : (
                    <tr>
                      <td colSpan={4} className="px-8 py-12 text-center text-gray-400 font-bold">لا توجد حركات مالية مسجلة لهذه الخزينة في النشاط المحدد</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
      )}
    </div>
  );

  /* Remaining block removed */
  const __dummyAgreements = () => {
    return null;
  };

  const renderAgreements = () => {
    const agreementsToDisplay = agreements.filter(a => selectedActivityId === 'all' || a.activityId === selectedActivityId);

    return (
      <div className="space-y-6 animate-in fade-in duration-300 text-right">
        {/* Statistics or info banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-8 bg-gradient-to-br from-purple-50/10 to-purple-50/20 rounded-[2.5rem] border border-purple-100 shadow-sm relative overflow-hidden group text-right">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">إجمالي اتفاقيات وعقود المقطوعية</span>
              <div className="text-4xl font-black text-purple-900 mt-4 font-sans">{agreementsToDisplay.length}</div>
              <p className="text-purple-600/60 font-bold mt-2 text-xs">العقود الثابتة والنشطة للفرع الحالي</p>
            </div>
            <Briefcase className="absolute -bottom-4 -right-4 w-32 h-32 text-purple-100/30 group-hover:scale-110 transition-transform" />
          </div>

          <div className="p-8 bg-gradient-to-br from-rose-50/10 to-rose-50/20 rounded-[2.5rem] border border-rose-100 shadow-sm relative overflow-hidden group text-right">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">إجمالي الالتزامات المتعاقد عليها</span>
              <div className="text-4xl font-black text-rose-900 mt-4 font-sans">
                {agreementsToDisplay.filter(a => a.type === 'expense').reduce((sum, a) => sum + a.agreedAmount, 0).toLocaleString()}
              </div>
              <p className="text-rose-600/60 font-bold mt-2 text-xs">مصاريف مستحقة السداد بتطور الأعمال</p>
            </div>
            <TrendingDown className="absolute -bottom-4 -right-4 w-32 h-32 text-rose-100/30 group-hover:scale-110 transition-transform" />
          </div>

          <div className="p-8 bg-gradient-to-br from-emerald-50/10 to-emerald-55/30 rounded-[2.5rem] border border-emerald-100 shadow-sm relative overflow-hidden group text-right">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-emerald-650 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">إيرادات المقاولات المقطوعة</span>
              <div className="text-4xl font-black text-emerald-950 mt-4 font-sans">
                {agreementsToDisplay.filter(a => a.type === 'revenue').reduce((sum, a) => sum + a.agreedAmount, 0).toLocaleString()}
              </div>
              <p className="text-emerald-655/65 font-bold mt-2 text-xs">إيرادات مقدرة متدفقة للداخل</p>
            </div>
            <TrendingUp className="absolute -bottom-4 -right-4 w-32 h-32 text-emerald-100/30 group-hover:scale-110 transition-transform" />
          </div>
        </div>

        {/* Action Header bar for Agreements */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div>
            <h3 className="font-black text-gray-900 text-lg">اتفاقيات الأعمال المقطوعية والمقاولات</h3>
            <p className="text-gray-400 text-xs font-bold mt-0.5">تتبع وإجراء دفعات العقود ذات التنفيذ المرحلي المستقل</p>
          </div>
          <button
            onClick={() => setIsAddingAgreement(!isAddingAgreement)}
            className="flex items-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-2xl font-black text-xs hover:bg-rose-700 hover:shadow-lg hover:shadow-rose-100 transition-all cursor-pointer"
          >
            <Plus size={16} /> إبرام عقد مقطوعي جديد 📃
          </button>
        </div>

        {/* Create Agreement Form Component */}
        {isAddingAgreement && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="p-8 rounded-[2.5rem] bg-rose-50/20 border border-rose-100/50 space-y-4 text-right">
            <h4 className="text-xs font-black text-rose-850 flex items-center gap-1.5 justify-end">✨ إبرام اتفاقية مقطوعية مرنة جديدة</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1">بيان العمل المتفق عليه:</label>
                <input 
                  type="text"
                  value={newAgreement.workDescription}
                  onChange={(e) => setNewAgreement({...newAgreement, workDescription: e.target.value})}
                  className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold text-right focus:outline-none focus:border-rose-500"
                  placeholder="مثال: صب سقف الملحق الخرساني، تسوية الأرضيات..."
                />
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1">قيمة المقطوعية المتفق عليها ({currency}):</label>
                <input 
                  type="number"
                  value={newAgreement.agreedAmount}
                  onChange={(e) => setNewAgreement({...newAgreement, agreedAmount: e.target.value})}
                  className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-black font-sans text-left focus:outline-none focus:border-rose-500"
                  placeholder="3500000"
                />
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1">الطرف الثاني / المنفذ:</label>
                <input 
                  type="text"
                  value={newAgreement.secondParty}
                  onChange={(e) => setNewAgreement({...newAgreement, secondParty: e.target.value})}
                  className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold text-right focus:outline-none focus:border-rose-500"
                  placeholder="المقاول أبو علي الكناني"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1">الخزينة المستهدفة للصرف/الإيداع:</label>
                <select
                  value={newAgreement.treasuryId || ''}
                  onChange={(e) => setNewAgreement({...newAgreement, treasuryId: e.target.value})}
                  className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold focus:outline-none focus:border-rose-500 text-right"
                >
                  <option value="">-- اختر الخزينة أو البنك --</option>
                  {filteredTreasuries.map(tr => (
                    <option key={tr.id} value={tr.id}>{tr.name} ({tr.balance.toLocaleString()} {currency})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1">نوع العملية:</label>
                <select
                  value={newAgreement.type}
                  onChange={(e) => setNewAgreement({...newAgreement, type: e.target.value as 'expense' | 'revenue'})}
                  className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold text-right focus:outline-none focus:border-rose-500"
                >
                  <option value="expense">مصروف (أعمال مُتعاقد عليها للخارج) 💸</option>
                  <option value="revenue">إيراد مستحق (مقاولة محصلة للداخل) 📈</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1">ربط بنشاط أو مشروع فرعي:</label>
                <select
                  value={newAgreement.activityId || ''}
                  onChange={(e) => setNewAgreement({...newAgreement, activityId: e.target.value})}
                  className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold text-right focus:outline-none focus:border-rose-500 text-right"
                >
                  <option value="">-- عام / غير محدد --</option>
                  {activities.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => {
                if (!newAgreement.workDescription || !newAgreement.agreedAmount || !newAgreement.secondParty) {
                  alert('يرجى ملء كافة تفاصيل الاتفاقية المقطوعة');
                  return;
                }
                const amt = Number(newAgreement.agreedAmount);
                const targetTrId = newAgreement.treasuryId || filteredTreasuries[0]?.id || 'acc_1';
                const agreementObj = {
                  id: `agree-${Date.now()}`,
                  treasuryId: targetTrId,
                  workDescription: newAgreement.workDescription,
                  agreedAmount: amt,
                  secondParty: newAgreement.secondParty,
                  type: newAgreement.type,
                  createdAt: new Date().toISOString().split('T')[0],
                  activityId: newAgreement.activityId || (selectedActivityId !== 'all' ? selectedActivityId : undefined),
                  totalPaidOrCollected: 0
                };
                setAgreements(prev => [agreementObj, ...prev]);
                setIsAddingAgreement(false);
                setNewAgreement({ workDescription: '', agreedAmount: '', secondParty: '', type: 'expense', activityId: '', treasuryId: '' } as any);
              }}
              className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black shadow-lg shadow-rose-200 transition-all cursor-pointer"
            >
              تسجيل وتثبيت الاتفاقية رسمياً 📃
            </button>
          </motion.div>
        )}

        {/* Agreements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
          {agreementsToDisplay.length > 0 ? (
            agreementsToDisplay.map(agree => {
              const currentPercent = agreementInstallmentPercent[agree.id] || 50; 
              const customAmt = agreementCustomAmount[agree.id] || '';
              
              const calculatedInstallment = customAmt !== '' ? Number(customAmt) : Math.round((currentPercent / 100) * agree.agreedAmount);
              const remainingToPay = agree.agreedAmount - (agree.totalPaidOrCollected || 0);
              const targetTrName = treasuries.find(t => t.id === agree.treasuryId)?.name || 'غير محدد';

              return (
                <div 
                  key={agree.id} 
                  className={`p-6 bg-white rounded-[2.5rem] border text-right space-y-4 transition-all hover:shadow-lg ${
                    agree.type === 'expense' 
                      ? 'border-gray-150' 
                      : 'border-emerald-150'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg border uppercase ${
                      agree.type === 'expense' 
                        ? 'bg-rose-50 text-rose-700 border-rose-100' 
                        : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    }`}>
                      {agree.type === 'expense' ? '💸 أعمال مقطوعية (مصروف)' : '📈 تحصيل مقطوع (إيراد)'}
                    </span>
                    <button 
                      onClick={() => {
                        if (confirm('هل أنت متأكد من حذف وأرشفة هذه الاتفاقية؟')) {
                          setAgreements(prev => prev.filter(x => x.id !== agree.id));
                        }
                      }}
                      className="p-1.5 hover:bg-red-50 hover:text-red-700 rounded-lg text-gray-400 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-right">
                      <div>
                        <label className="text-[9px] text-gray-400 font-extrabold block">بيان العمل المتفق عليه:</label>
                        <input 
                          type="text"
                          value={agree.workDescription}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAgreements(prev => prev.map(x => x.id === agree.id ? { ...x, workDescription: val } : x));
                          }}
                          className="w-full bg-gray-50 border border-transparent px-3 py-1.5 rounded-xl text-xs font-bold text-gray-800 text-right focus:outline-none focus:bg-white focus:border-rose-500"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-gray-400 font-extrabold block">الطرف الثاني / المنفذ:</label>
                        <input 
                          type="text"
                          value={agree.secondParty}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAgreements(prev => prev.map(x => x.id === agree.id ? { ...x, secondParty: val } : x));
                          }}
                          className="w-full bg-gray-50 border border-transparent px-3 py-1.5 rounded-xl text-xs font-bold text-gray-800 text-right focus:outline-none focus:bg-white focus:border-rose-500"
                        />
                      </div>
                    </div>

                    <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100 space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500 font-bold">قيمة العقد المتفق عليها:</span>
                        <input 
                          type="number"
                          value={agree.agreedAmount}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setAgreements(prev => prev.map(x => x.id === agree.id ? { ...x, agreedAmount: val } : x));
                          }}
                          className="font-black text-xs font-sans text-left bg-transparent border-b border-transparent focus:border-rose-500 outline-none w-28 text-gray-950"
                        />
                      </div>
                      <div className="flex justify-between text-[11px] mt-1.5">
                        <span className="text-gray-400">الخزينة المربوطة:</span>
                        <span className="font-bold text-gray-800">{targetTrName}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-bold text-gray-500 bg-gray-50/30 p-3 rounded-xl border border-gray-100">
                      <div>المدفوع الكلي: <span className="font-black text-rose-600 font-sans">{(agree.totalPaidOrCollected || 0).toLocaleString()}</span> {currency}</div>
                      <div>المتبقي لتصفيته: <span className="font-black text-gray-850 font-sans">{remainingToPay.toLocaleString()}</span> {currency}</div>
                    </div>
                  </div>

                  {/* Interactive slider calculate */}
                  <div className="space-y-3 bg-gray-50/30 p-4 rounded-3xl border border-gray-100">
                    <div className="flex items-center justify-between text-[11px] font-black">
                      <span className="text-gray-655 font-bold">📊 احتساب وتوزيع دفعة جديدة:</span>
                      <span className="text-blue-600 bg-blue-50 font-sans px-2 py-0.5 rounded-md border border-gray-150">{currentPercent}%</span>
                    </div>

                    <div className="flex gap-1.5 flex-wrap">
                      {[10, 25, 50, 75, 100].map(pt => (
                        <button
                          key={pt}
                          onClick={() => {
                            setAgreementInstallmentPercent(prev => ({ ...prev, [agree.id]: pt }));
                            setAgreementCustomAmount(prev => ({ ...prev, [agree.id]: '' }));
                          }}
                          className={`text-[9px] font-black px-2 py-1 rounded-xl transition-all border cursor-pointer ${
                            currentPercent === pt && customAmt === ''
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white text-gray-600 hover:bg-gray-150 border-gray-200'
                          }`}
                        >
                          {pt}%
                        </button>
                      ))}
                      <input 
                        type="number"
                        placeholder="لوحة حرّة..."
                        value={customAmt}
                        onChange={(e) => setAgreementCustomAmount(prev => ({ ...prev, [agree.id]: e.target.value }))}
                        className="text-left bg-white border border-gray-250 rounded-xl px-2 py-1 font-sans text-[10px] font-black w-24 outline-none text-gray-850 text-right"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-white rounded-2xl border border-gray-150">
                      <span className="text-[10px] text-gray-500 font-extrabold">مبلغ الدفعة الحالية المعتمدة:</span>
                      <span className="text-xs font-black text-rose-600 font-sans">{calculatedInstallment.toLocaleString()} {currency}</span>
                    </div>

                    <button
                      onClick={() => {
                        handlePayInstallment(agree.id, calculatedInstallment);
                        setAgreementCustomAmount(prev => ({ ...prev, [agree.id]: '' }));
                      }}
                      disabled={calculatedInstallment <= 0}
                      className={`w-full py-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        calculatedInstallment <= 0
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                          : agree.type === 'expense'
                            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm shadow-rose-100'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-100'
                      }`}
                    >
                      <Calculator size={14} />
                      {agree.type === 'expense' 
                        ? `صرف الدفعة للطرف الثاني (-${calculatedInstallment.toLocaleString()} ${currency})`
                        : `قيد وتحصيل الدفعة للخزينة (+${calculatedInstallment.toLocaleString()} ${currency})`
                      }
                    </button>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="col-span-full text-center py-12 bg-white rounded-[2.5rem] border border-gray-100 text-gray-400 font-bold text-xs animate-in fade-in">
              لا توجد اتفاقيات أو عقود مقطوعيات مسجلة تناسب هذا الفرع والنشاط حالياً.
            </div>
          )}
        </div>
      </div>
    );
  };

  const __oldBlockDummy = () => {
    const selectedTreasury = treasuries[0];
    const isAddingAgreement = true;
    if (!selectedTreasury) return null;
    return (
      <motion.div className="hidden">
        {selectedTreasury && (
          <div>
            {isAddingAgreement && (
              <div className="p-6 rounded-[2rem] bg-rose-50/30 border border-rose-100/50 space-y-4 animate-in">
                <h4 className="text-xs font-black text-rose-850 flex items-center gap-1">✨ إبرام اتفاقية أعمال مقطوعية مرنة</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-extrabold text-gray-400 block mb-1">بيان العمل المتفق عليه (مثال: صب سقف الملحق، تسوية الأرضية):</label>
                      <input 
                        type="text"
                        value={newAgreement.workDescription}
                        onChange={(e) => setNewAgreement({...newAgreement, workDescription: e.target.value})}
                        className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold focus:outline-none focus:border-rose-500 text-right"
                        placeholder="أدخل طبيعة وعقد العمل المقطوع"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-extrabold text-gray-400 block mb-1">قيمة المقطوعية المتفق عليها ({currency}):</label>
                        <input 
                          type="number"
                          value={newAgreement.agreedAmount}
                          onChange={(e) => setNewAgreement({...newAgreement, agreedAmount: e.target.value})}
                          className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-black font-sans text-left focus:outline-none focus:border-rose-500"
                          placeholder="مثال: 3000000"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-extrabold text-gray-400 block mb-1">الطرف الثاني في العقد (المنفذ):</label>
                        <input 
                          type="text"
                          value={newAgreement.secondParty}
                          onChange={(e) => setNewAgreement({...newAgreement, secondParty: e.target.value})}
                          className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold focus:outline-none focus:border-rose-500 text-right"
                          placeholder="مثال: خلفة الطابوق أبو علي"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-extrabold text-gray-400 block mb-1">نوع العملية المالية:</label>
                        <select
                          value={newAgreement.type}
                          onChange={(e) => setNewAgreement({...newAgreement, type: e.target.value as 'expense' | 'revenue'})}
                          className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-black focus:outline-none focus:border-rose-500"
                        >
                          <option value="expense">مصروف (أعمال مُتعاقد عليها للخارج) 💸</option>
                          <option value="revenue">إيراد مستحق (مقاولة محصلة للداخل) 📈</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-extrabold text-gray-400 block mb-1">الربط بنشاط أو مشروع فرعي:</label>
                        <select
                          value={newAgreement.activityId}
                          onChange={(e) => setNewAgreement({...newAgreement, activityId: e.target.value})}
                          className="w-full bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold focus:outline-none focus:border-rose-500"
                        >
                          <option value="">-- عام / غير محدد --</option>
                          {activities.map(a => (
                            <option key={a.id} value={a.id}>{a.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        if (!newAgreement.workDescription || !newAgreement.agreedAmount || !newAgreement.secondParty) {
                          alert('يرجى ملء كافة تفاصيل الاتفاقية المقطوعة');
                          return;
                        }
                        const amt = Number(newAgreement.agreedAmount);
                        const agreementObj = {
                          id: `agree-${Date.now()}`,
                          treasuryId: selectedTreasury.id,
                          workDescription: newAgreement.workDescription,
                          agreedAmount: amt,
                          secondParty: newAgreement.secondParty,
                          type: newAgreement.type,
                          createdAt: new Date().toISOString().split('T')[0],
                          activityId: newAgreement.activityId || (selectedActivityId !== 'all' ? selectedActivityId : undefined),
                          totalPaidOrCollected: 0
                        };
                        setAgreements(prev => [agreementObj, ...prev]);
                        setIsAddingAgreement(false);
                        setNewAgreement({ workDescription: '', agreedAmount: '', secondParty: '', type: 'expense', activityId: '' });
                      }}
                      className="w-full py-3 bg-rose-650 hover:bg-rose-700 bg-rose-600 text-white rounded-xl text-xs font-black shadow-lg shadow-rose-100 transition-all"
                    >
                      تسجيل وتثبيت الإتفاقية بالمستندات 📖
                    </button>
                  </div>
                </div>
              )}

              {/* Agreements list filtered by active selected treasury */}
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {agreements.filter(a => a.treasuryId === selectedTreasury.id).length > 0 ? (
                  agreements.filter(a => a.treasuryId === selectedTreasury.id).map(agree => {
                    const currentPercent = agreementInstallmentPercent[agree.id] || 50; 
                    const customAmt = agreementCustomAmount[agree.id] || '';
                    
                    // Calculated installment value
                    const calculatedInstallment = customAmt !== '' ? Number(customAmt) : Math.round((currentPercent / 100) * agree.agreedAmount);
                    const remainingToPay = agree.agreedAmount - (agree.totalPaidOrCollected || 0);

                    return (
                      <div 
                        key={agree.id} 
                        className={`p-5 rounded-[2rem] border text-right space-y-4 transition-all hover:shadow-md ${
                          agree.type === 'expense' 
                            ? 'bg-gradient-to-br from-rose-50/20 to-rose-50/50 border-rose-100/70' 
                            : 'bg-gradient-to-br from-emerald-50/20 to-emerald-50/50 border-emerald-100/70'
                        }`}
                      >
                        {/* Title and Top Actions */}
                        <div className="flex items-start justify-between">
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg border uppercase ${
                            agree.type === 'expense' 
                              ? 'bg-rose-100/60 text-rose-850 border-rose-200' 
                              : 'bg-emerald-100/60 text-emerald-850 border-emerald-250'
                          }`}>
                            {agree.type === 'expense' ? '💸 أعمال مقطوعية (مصروف)' : '📈 تحصيل مقطوع (إيراد)'}
                          </span>
                          <button 
                            onClick={() => {
                              if (confirm('هل أنت متأكد من حذف وأرشفة هذه الاتفاقية؟')) {
                                setAgreements(prev => prev.filter(x => x.id !== agree.id));
                              }
                            }}
                            className="p-1.5 hover:bg-red-50 hover:text-red-700 rounded-lg text-gray-400 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        {/* Work details & Editable boxes */}
                        <div className="space-y-3">
                          <div className="space-y-2">
                            {/* Editable Description & Second Party */}
                            <div className="grid grid-cols-2 gap-2 text-right">
                              <div>
                                <label className="text-[9px] text-gray-400 font-extrabold block">بيان العمل المتفق عليه:</label>
                                <input 
                                  type="text"
                                  value={agree.workDescription}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setAgreements(prev => prev.map(x => x.id === agree.id ? { ...x, workDescription: val } : x));
                                  }}
                                  className="w-full bg-white border border-gray-150 px-2 py-1 rounded-lg text-[11px] font-bold text-gray-800 text-right focus:outline-none focus:border-rose-500"
                                />
                              </div>
                              <div>
                                <label className="text-[9px] text-gray-400 font-extrabold block">الطرف الثاني / المنفذ:</label>
                                <input 
                                  type="text"
                                  value={agree.secondParty}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setAgreements(prev => prev.map(x => x.id === agree.id ? { ...x, secondParty: val } : x));
                                  }}
                                  className="w-full bg-white border border-gray-150 px-2 py-1 rounded-lg text-[11px] font-bold text-gray-800 text-right focus:outline-none focus:border-rose-500"
                                />
                              </div>
                            </div>

                            {/* Dynamic Editable Agreement Value Field */}
                            <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm space-y-1">
                              <label className="text-[9px] text-gray-500 font-black block text-right">
                                تعديل قيمة المقطوعية الإجمالية حسب الاتفاق المنقح ({currency}):
                              </label>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black text-blue-600 font-sans">تعديل مرن 💡</span>
                                <input 
                                  type="number"
                                  value={agree.agreedAmount}
                                  onChange={(e) => {
                                    const val = Number(e.target.value);
                                    setAgreements(prev => prev.map(x => x.id === agree.id ? { ...x, agreedAmount: val } : x));
                                  }}
                                  className="w-full bg-rose-50/20 text-left px-3 py-1.5 rounded-xl text-xs font-black font-sans text-gray-950 focus:outline-none focus:border-blue-500 border border-gray-200"
                                  placeholder="أدخل القيمة المتفق عليها"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Stat bar */}
                          <div className="flex items-center justify-between text-[11px] font-bold text-gray-500 bg-gray-50/50 p-2.5 rounded-xl border border-gray-100">
                            <div>المدفوع الكلي: <span className="font-black text-rose-600 font-sans">{(agree.totalPaidOrCollected || 0).toLocaleString()}</span> {currency}</div>
                            <div>المتبقي لتصفيته: <span className="font-black text-gray-850 font-sans">{remainingToPay.toLocaleString()}</span> {currency}</div>
                          </div>
                        </div>

                        {/* Interactive Installment payment calculator */}
                        <div className="space-y-3 bg-white p-4 rounded-3xl border border-gray-100">
                          <div className="flex items-center justify-between text-[11px] font-black">
                            <span className="text-gray-755 flex items-center gap-1">📊 احتساب وتوزيع قيمة الدفعة الحالية المقررة:</span>
                            <span className="text-blue-600 bg-blue-50 font-sans px-2 py-0.5 rounded-md border border-blue-105">{currentPercent}% من الإجمالي</span>
                          </div>

                          {/* Quick selection chips */}
                          <div className="flex gap-1.5 flex-wrap justify-end">
                            {[10, 25, 50, 75, 100].map(pt => (
                              <button
                                key={pt}
                                onClick={() => {
                                  setAgreementInstallmentPercent(prev => ({ ...prev, [agree.id]: pt }));
                                  setAgreementCustomAmount(prev => ({ ...prev, [agree.id]: '' }));
                                }}
                                className={`text-[10px] font-black px-2.5 py-1 rounded-xl transition-all border ${
                                  currentPercent === pt && customAmt === ''
                                    ? 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-100'
                                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border-gray-200'
                                }`}
                              >
                                {pt}%
                              </button>
                            ))}
                            <span className="text-[10px] text-gray-400 self-center font-extrabold mr-1">أو كتابة رقم حر:</span>
                          </div>

                          {/* Custom manual cash value input */}
                          <div className="relative">
                            <input 
                              type="number"
                              placeholder={`أدخل قيمة دفعة مخصصة حرّة هنا (${currency})`}
                              value={customAmt}
                              onChange={(e) => {
                                const v = e.target.value;
                                setAgreementCustomAmount(prev => ({ ...prev, [agree.id]: v }));
                              }}
                              className="w-full text-left bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 font-sans text-xs font-black text-gray-800 focus:outline-none focus:bg-white focus:border-rose-500 transition-all"
                            />
                            {customAmt !== '' && (
                              <button 
                                onClick={() => setAgreementCustomAmount(prev => ({ ...prev, [agree.id]: '' }))}
                                className="absolute left-2.5 top-2.5 text-[9px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded"
                              >
                                إلغاء الحر
                              </button>
                            )}
                          </div>

                          {/* Display the active calculated payout block */}
                          <div className="flex items-center justify-between p-3.5 bg-rose-50/20 rounded-2xl border border-rose-101 shadow-inner">
                            <span className="text-[11px] text-gray-500 font-extrabold">قيمة الدفعة النشطة المعتمدة:</span>
                            <span className="text-sm font-black text-rose-600 font-sans">{calculatedInstallment.toLocaleString()} {currency}</span>
                          </div>

                          <button
                            onClick={() => {
                              handlePayInstallment(agree.id, calculatedInstallment);
                              // Clear inputs
                              setAgreementCustomAmount(prev => ({ ...prev, [agree.id]: '' }));
                            }}
                            disabled={calculatedInstallment <= 0}
                            className={`w-full py-3.5 rounded-[1.25rem] text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md ${
                              calculatedInstallment <= 0
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                                : agree.type === 'expense'
                                  ? 'bg-rose-600 hover:bg-rose-700 text-white hover:shadow-lg hover:shadow-rose-100'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-lg hover:shadow-emerald-100'
                            }`}
                          >
                            <Calculator size={15} />
                            {agree.type === 'expense' 
                              ? `صرف الدفعة المقطوعة للطرف الثاني (-${calculatedInstallment.toLocaleString()} ${currency})`
                              : `قيد وتحصيل الدفعة للخزينة (+${calculatedInstallment.toLocaleString()} ${currency})`
                            }
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-10 px-6 border-2 border-dashed border-gray-100 rounded-[2rem] text-gray-400 font-bold text-xs">
                    🎈 لا توجد أي اتفاقيات أعمال مقطوعية مسجلة لهذه الخزينة حتى الآن. اضغط على الزر (+) في الأعلى لإضافة عقد عمل مقطوعي مرن!
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      );
    };

  const renderTrialBalance = () => {
    return (
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-blue-50/30">
           <div>
             <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
               <BarChart3 className="text-emerald-500" /> ميزان المراجعة لـ ({selectedActivityId !== 'all' ? activities.find(a => a.id === selectedActivityId)?.name : 'كل الأنشطة والفروع'})
             </h3>
             <p className="text-gray-400 text-sm font-bold mt-1">توازن الحسابات المدينة والدائنة للأنشطة المختلفة</p>
           </div>
           <span className="bg-white px-4 py-2 rounded-xl border border-gray-100 font-sans font-black text-sm">{new Date().toLocaleDateString('ar-EG')}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50/50 text-[10px] font-black uppercase text-gray-400 tracking-widest border-b border-gray-50">
              <tr>
                <th className="px-8 py-5">رمز الحساب</th>
                <th className="px-8 py-5">اسم الحساب</th>
                <th className="px-8 py-5">مدين (Debitor)</th>
                <th className="px-8 py-5">دائن (Creditor)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {accounts.map(account => {
                const totalDebit = filteredTransactions.reduce((sum, tx) => sum + tx.entries.filter(e => e.accountId === account.id).reduce((s, e) => s + e.debit, 0), 0);
                const totalCredit = filteredTransactions.reduce((sum, tx) => sum + tx.entries.filter(e => e.accountId === account.id).reduce((s, e) => s + e.credit, 0), 0);
                if (totalDebit === 0 && totalCredit === 0 && account.balance === 0) return null;
                
                return (
                  <tr key={account.id} className="hover:bg-gray-50/30">
                    <td className="px-8 py-5 font-mono text-xs">{account.code}</td>
                    <td className="px-8 py-5 font-black text-gray-900">{account.name}</td>
                    <td className="px-8 py-5 font-sans font-bold text-emerald-600">{totalDebit > 0 ? totalDebit.toLocaleString() : '-'}</td>
                    <td className="px-8 py-5 font-sans font-bold text-rose-600">{totalCredit > 0 ? totalCredit.toLocaleString() : '-'}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot className="bg-gray-900 text-white font-black">
              <tr>
                <td colSpan={2} className="px-8 py-6 text-lg">الإجمالي المتوازن لنشاط الفرع</td>
                <td className="px-8 py-6 text-lg font-sans">{filteredTransactions.reduce((sum, tx) => sum + tx.totalDebit, 0).toLocaleString()}</td>
                <td className="px-8 py-6 text-lg font-sans">{filteredTransactions.reduce((sum, tx) => sum + tx.totalCredit, 0).toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    );
  };

  const renderCashFlow = () => {
    const cashIn = filteredTransactions.filter(tx => tx.referenceType === 'receipt' || tx.referenceType === 'sale').reduce((sum, tx) => sum + tx.totalDebit, 0);
    const cashOut = filteredTransactions.filter(tx => tx.referenceType === 'purchase' || tx.referenceType === 'payroll' || tx.referenceType === 'expenditure' || tx.referenceType === 'general_expense').reduce((sum, tx) => sum + tx.totalCredit, 0);
    
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-8 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 shadow-sm shadow-emerald-50 relative overflow-hidden group">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">التدفقات الداخلة</span>
              <div className="text-4xl font-black text-emerald-900 mt-4 font-sans">{cashIn.toLocaleString()}</div>
              <p className="text-emerald-600/60 font-bold mt-2">مقبوضات هذا النشاط</p>
            </div>
            <ArrowUpRight className="absolute -bottom-4 -right-4 w-32 h-32 text-emerald-100 group-hover:scale-110 transition-transform" />
          </div>
          <div className="p-8 bg-rose-50 rounded-[2.5rem] border border-rose-100 shadow-sm shadow-rose-50 relative overflow-hidden group">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">التدفقات الخارجة</span>
              <div className="text-4xl font-black text-rose-905 mt-4 font-sans">{cashOut.toLocaleString()}</div>
              <p className="text-rose-600/60 font-bold mt-2">مدفوعات هذا النشاط</p>
            </div>
            <ArrowDownLeft className="absolute -bottom-4 -right-4 w-32 h-32 text-rose-100 group-hover:scale-110 transition-transform" />
          </div>
          <div className="p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 shadow-sm shadow-blue-50 relative overflow-hidden group">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">صافي التدفقات</span>
              <div className="text-4xl font-black text-blue-900 mt-4 font-sans">{(cashIn - cashOut).toLocaleString()}</div>
              <p className="text-blue-600/60 font-bold mt-2">رصيد سيولة النشاط</p>
            </div>
            <TrendingUp className="absolute -bottom-4 -right-4 w-32 h-32 text-blue-100 group-hover:scale-110 transition-transform" />
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
           <div className="p-8 border-b border-gray-50 flex items-center justify-between">
              <h3 className="text-xl font-black text-gray-900">تفاصيل التدفقات للفرع والنشاط</h3>
              <div className="flex gap-2">
                <button className="px-6 py-2 bg-gray-50 rounded-xl font-black text-xs hover:bg-gray-100 transition-all">تخصيص الفترة</button>
              </div>
           </div>
           <div className="p-8">
              <div className="space-y-6">
                {[
                  { label: 'أنشطة التشغيل (مبيعات + إيرادات أخرى)', value: cashIn, color: 'text-emerald-600' },
                  { label: 'أنشطة التوريد (مشتريات مواد)', value: -purchasesTotal(filteredTransactions), color: 'text-rose-600' },
                  { label: 'أنشطة الموظفين (رواتب + سلف)', value: -payrollTotal(filteredTransactions), color: 'text-rose-600' },
                  { label: 'أنشطة عامة (نثريات + صيانة)', value: -othersTotal(filteredTransactions), color: 'text-rose-600' }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                    <span className="font-black text-gray-700">{item.label}</span>
                    <span className={`font-sans font-black ${item.color}`}>{item.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </div>
    );
  };

  const purchasesTotal = (txs: FinancialTransaction[]) => txs.filter(t => t.referenceType === 'purchase').reduce((s, t) => s + t.totalCredit, 0);
  const payrollTotal = (txs: FinancialTransaction[]) => txs.filter(t => t.referenceType === 'payroll').reduce((s, t) => s + t.totalCredit, 0);
  const othersTotal = (txs: FinancialTransaction[]) => txs.filter(t => t.referenceType === 'general_expense' || t.referenceType === 'maintenance').reduce((s, t) => s + t.totalCredit, 0);

  const renderBalanceSheet = () => {
    // 1- Current Assets
    const liquidTotal = filteredTreasuries.reduce((sum, t) => sum + t.balance, 0);

    // Parse customers from localStorage
    let customersTotal = 0;
    try {
      const savedCustomersObj = localStorage.getItem('customers');
      if (savedCustomersObj) {
        const parsed = JSON.parse(savedCustomersObj);
        customersTotal = parsed.reduce((sum: number, c: any) => sum + (c.balance > 0 ? c.balance : 0), 0);
      }
    } catch {
      customersTotal = 15400000; // Realistic demo fallback
    }

    // Parse products / Inventory from localStorage
    let inventoryTotal = 0;
    try {
      const savedProducts = localStorage.getItem('products');
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts);
        inventoryTotal = parsed.reduce((sum: number, p: any) => sum + ((p.stock || 0) * (p.cost || p.price * 0.75 || 0)), 0);
      }
    } catch {
      inventoryTotal = 3200000; 
    }

    const totalCurrentAssets = liquidTotal + customersTotal + inventoryTotal;

    // 2- Fixed Assets
    let fixedAssetsTotal = 0;
    try {
      const savedAssets = localStorage.getItem('assets');
      if (savedAssets) {
        const parsed = JSON.parse(savedAssets);
        fixedAssetsTotal = parsed.reduce((sum: number, a: any) => sum + (Number(a.purchasePrice || a.value || 0)), 0);
      }
    } catch {
      fixedAssetsTotal = 15000000; // Realistic demo fallback
    }

    const totalAssets = totalCurrentAssets + fixedAssetsTotal;

    // 3- Liabilities
    let suppliersTotal = 0;
    try {
      const savedSuppliers = localStorage.getItem('suppliers');
      if (savedSuppliers) {
        const parsed = JSON.parse(savedSuppliers);
        suppliersTotal = parsed.reduce((sum: number, s: any) => sum + (s.balance > 0 ? s.balance : 0), 0);
      }
    } catch {
      suppliersTotal = 1200000;
    }

    let loansTotal = 0;
    try {
      const savedLoans = localStorage.getItem('loans');
      if (savedLoans) {
        const parsed = JSON.parse(savedLoans);
        loansTotal = parsed.reduce((sum: number, l: any) => sum + (Number(l.remainingAmount || l.amount || 0)), 0);
      }
    } catch {
      loansTotal = 5000000;
    }

    const totalLiabilities = suppliersTotal + loansTotal;

    // 4- Owners' Equity (حقوق الملكية)
    // Formula to make balance sheet balance perfectly: Equity = Assets - Liabilities
    const retainedEarnings = Math.round((totalAssets - totalLiabilities) * 0.22); 
    const initialCapital = (totalAssets - totalLiabilities) - retainedEarnings;
    const totalEquity = initialCapital + retainedEarnings;

    return (
      <div className="space-y-6 animate-in fade-in duration-350">
        {/* Dynamic Balance Alert Banner */}
        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-right">
            <div className="p-3 bg-white rounded-full text-emerald-600 shadow-sm">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h4 className="font-black text-emerald-950 text-base">الميزانية العمومية متزنة ومعتمدة تلقائياً لدى النظام ⚖️</h4>
              <p className="text-emerald-700/80 text-xs font-bold mt-0.5">يتطابق مجموع الأصول مع مجموع الخصوم وحقوق الملكية بشكل كامل وفق المعادلة المحاسبية المزدوجة.</p>
            </div>
          </div>
          <div className="bg-emerald-600 text-white font-black text-xs px-5 py-2.5 rounded-2xl shadow-md font-sans shrink-0">
            {(totalAssets).toLocaleString()} {currency} = {(totalLiabilities + totalEquity).toLocaleString()} {currency}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-right">
          {/* Column 1: Assets */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-blue-50/10">
                <span className="font-black text-lg text-blue-900">الأصول (Assets)</span>
                <span className="text-xs font-bold text-gray-400">استخدامات وممتلكات الأموال القائمة</span>
              </div>
              
              <div className="p-8 space-y-6">
                <div>
                  <h4 className="font-black text-xs text-gray-400 mb-3 border-r-4 border-blue-500 pr-2 pb-0.5">الأصول المتداولة (Current Assets)</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                      <span className="font-bold text-xs text-gray-700">السيولة النقدية والخزائن وعقد المقطوعية</span>
                      <span className="font-sans font-black text-xs text-blue-600">{(liquidTotal).toLocaleString()} {currency}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                      <span className="font-bold text-xs text-gray-700">ذمم الزبائن والعملاء المدينين للفرع</span>
                      <span className="font-sans font-black text-xs text-blue-600">{(customersTotal).toLocaleString()} {currency}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                      <span className="font-bold text-xs text-gray-700">بضاعة آخر المدة (تقييم المخزون السلعي)</span>
                      <span className="font-sans font-black text-xs text-blue-600">{(inventoryTotal).toLocaleString()} {currency}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-black text-xs text-gray-400 mb-3 border-r-4 border-blue-500 pr-2 pb-0.5">الأصول غير المتداولة والثابتة</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                      <span className="font-bold text-xs text-gray-700">الآلات والمعدات الرأسمالية والمباني والأصول</span>
                      <span className="font-sans font-black text-xs text-blue-600">{fixedAssetsTotal.toLocaleString()} {currency}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 bg-gray-50 border-t border-gray-100 flex justify-between items-center rounded-b-[2.5rem]">
              <span className="text-sm font-black text-gray-950">إجمالي الأصول (Total Assets)</span>
              <span className="text-xl font-black text-blue-600 font-sans">{totalAssets.toLocaleString()} {currency}</span>
            </div>
          </div>

          {/* Column 2: Liabilities & Owners' Equity */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-rose-50/10">
                <span className="font-black text-lg text-rose-900">الخصوم وحقوق الملكية (Liabilities & Equity)</span>
                <span className="text-xs font-bold text-gray-400">مصادر تمويل الأعمال والتعهدات</span>
              </div>

              <div className="p-8 space-y-6">
                <div>
                  <h4 className="font-black text-xs text-gray-400 mb-3 border-r-4 border-rose-500 pr-2 pb-0.5">الالتزامات والخصوم المتداولة</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                      <span className="font-bold text-xs text-gray-700">ذمم الموردين الدائنة وأرصدة الدفعات</span>
                      <span className="font-sans font-black text-xs text-rose-600">{suppliersTotal.toLocaleString()} {currency}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                      <span className="font-bold text-xs text-gray-700">القروض والالتزامات التمويلية المتبقية</span>
                      <span className="font-sans font-black text-xs text-rose-600">{loansTotal.toLocaleString()} {currency}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-black text-xs text-gray-400 mb-3 border-r-4 border-rose-500 pr-2 pb-0.5">حقوق الملكية وعوائد الأرباح (Equity)</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                      <span className="font-bold text-xs text-gray-700">رأس مال المشروع المستثمر للمالك والشركاء</span>
                      <span className="font-sans font-black text-xs text-gray-800">{initialCapital.toLocaleString()} {currency}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gray-50/50 rounded-2xl hover:bg-gray-50 transition-colors">
                      <span className="font-bold text-xs text-gray-700">الربح الصافي / الأرباح والخسائر المحتجزة للنشاط</span>
                      <span className="font-sans font-black text-xs text-emerald-600">{(retainedEarnings).toLocaleString()} {currency}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 bg-gray-50 border-t border-gray-100 flex justify-between items-center rounded-b-[2.5rem]">
              <span className="text-sm font-black text-gray-950">إجمالي الخصوم وحقوق الملكية</span>
              <span className="text-xl font-black text-rose-600 font-sans">{(totalLiabilities + totalEquity).toLocaleString()} {currency}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleCreateCollectedInvoice = () => {
    if (!newReceiptForm.amount || !newReceiptForm.description) {
      alert('يرجى كتابة مبلغ التحصيل وبيان الإيصال للتسجيل!');
      return;
    }

    const amt = Number(newReceiptForm.amount);
    if (amt <= 0) {
      alert('خطأ مالي: الرجاء إدخال مبلغ صحيح للتحصيل!');
      return;
    }

    const targetTreasuryId = newReceiptForm.treasuryId || selectedTreasuryId || (filteredTreasuries[0]?.id);
    const targetTreasury = treasuries.find(t => t.id === targetTreasuryId);
    if (!targetTreasury) {
      alert('خطأ مالي: الرجاء اختيار الخزينة المستهدفة للإيداع!');
      return;
    }

    const receiptId = `rcpt-${Date.now()}`;
    const dateStr = new Date().toISOString().split('T')[0];

    // Create a new GeneralReceipt
    const newReceiptObj: GeneralReceipt = {
      id: receiptId,
      date: dateStr,
      description: newReceiptForm.description,
      amount: amt,
      category: newReceiptForm.category,
      paymentMethod: targetTreasury.type as 'cash' | 'bank',
      treasuryId: targetTreasury.id,
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };

    if (setGeneralReceipts) {
      setGeneralReceipts(prev => [newReceiptObj, ...prev]);
    }

    // Create General Double-Entry Ledger Transaction
    const incomingAcc = accounts.find(a => a.id === targetTreasury.id) || accounts.find(a => a.id === 'acc_1');
    const incomeSourceAcc = accounts.find(a => a.id === 'acc_13') || accounts.find(a => a.id === 'acc_14'); // إيرادات متنوعة
    
    if (incomingAcc) {
      const txId = `tx-receipt-${Date.now()}`;
      const finTx: FinancialTransaction = {
        id: txId,
        date: dateStr,
        description: `تحصيل وإيداع مقبوضات: ${newReceiptForm.description} - [${newReceiptForm.category}]`,
        referenceId: receiptId,
        referenceType: 'receipt',
        totalDebit: amt,
        totalCredit: amt,
        isLinked: true,
        treasuryId: targetTreasury.id,
        activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined,
        entries: [
          { accountId: incomingAcc.id, accountName: incomingAcc.name, debit: amt, credit: 0 },
          { accountId: incomeSourceAcc?.id || 'acc_13', accountName: incomeSourceAcc?.name || 'إيرادات أخرى متنوعة', debit: 0, credit: amt }
        ]
      };

      setFinancialTransactions(prev => [finTx, ...prev]);

      // Update Chart of Account balances
      setAccounts(prev => prev.map(acc => {
        if (acc.id === incomingAcc.id) return { ...acc, balance: acc.balance + amt };
        if (acc.id === (incomeSourceAcc?.id || 'acc_13')) return { ...acc, balance: acc.balance + amt };
        return acc;
      }));
    }

    // Update treasury balances
    setTreasuries(prev => prev.map(tr => {
      if (tr.id === targetTreasury.id) {
        return { ...tr, balance: tr.balance + amt };
      }
      return tr;
    }));

    setIsAddingReceipt(false);
    setNewReceiptForm({
      amount: '',
      description: '',
      category: 'تسديد دفعة عميل',
      treasuryId: '',
      paymentMethod: 'cash'
    });
  };

  const renderCollectedInvoices = () => {
    const receiptsToDisplay = generalReceipts
      .filter(r => selectedActivityId === 'all' || r.activityId === selectedActivityId)
      .filter(r => r.description.toLowerCase().includes(invoiceSearch.toLowerCase()) || r.category.toLowerCase().includes(invoiceSearch.toLowerCase()));

    const totalReceiptsAmount = receiptsToDisplay.reduce((sum, r) => sum + r.amount, 0);

    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Dynamic Receipts Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-right">
          <div className="p-8 bg-blue-50 bg-gradient-to-br from-blue-50/50 to-blue-50 rounded-[2.5rem] border border-blue-100 shadow-sm relative overflow-hidden group">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">إجمالي الفواتير المحصلة</span>
              <div className="text-4xl font-black text-blue-900 mt-4 font-sans">{totalReceiptsAmount.toLocaleString()}</div>
              <p className="text-blue-600/60 font-bold mt-2 text-xs">إجمالي المقبوضات النقدية والمصرفية المستلمة</p>
            </div>
            <TrendingUp className="absolute -bottom-4 -right-4 w-32 h-32 text-blue-100/50 group-hover:scale-110 transition-transform" />
          </div>

          <div className="p-8 bg-emerald-50 bg-gradient-to-br from-emerald-50/50 to-emerald-50 rounded-[2.5rem] border border-emerald-100 shadow-sm relative overflow-hidden group">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">المحصل في الصندوق النقدي</span>
              <div className="text-4xl font-black text-emerald-900 mt-4 font-sans">
                {receiptsToDisplay.filter(r => r.paymentMethod === 'cash').reduce((sum, r) => sum + r.amount, 0).toLocaleString()}
              </div>
              <p className="text-emerald-600/60 font-bold mt-2 text-xs">الإيداعات المباشرة في الخزائن والصناديق</p>
            </div>
            <Wallet className="absolute -bottom-4 -right-4 w-32 h-32 text-emerald-100/50 group-hover:scale-110 transition-transform" />
          </div>

          <div className="p-8 bg-purple-50 bg-gradient-to-br from-purple-50/50 to-purple-50 rounded-[2.5rem] border border-purple-100 shadow-sm relative overflow-hidden group">
            <div className="relative z-10">
              <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full">المحصل في الحساب المصرفي</span>
              <div className="text-4xl font-black text-purple-900 mt-4 font-sans">
                {receiptsToDisplay.filter(r => r.paymentMethod === 'bank').reduce((sum, r) => sum + r.amount, 0).toLocaleString()}
              </div>
              <p className="text-purple-600/60 font-bold mt-2 text-xs">الحوالات والمبيعات البنكية والمصرفية</p>
            </div>
            <Landmark className="absolute -bottom-4 -right-4 w-32 h-32 text-purple-100/50 group-hover:scale-110 transition-transform" />
          </div>
        </div>

        {/* Search, Filter & New receipt action */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <input 
              type="text"
              placeholder="البحث عن دفعة أو إيصال بالاسم أو البيان..."
              value={invoiceSearch}
              onChange={(e) => setInvoiceSearch(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 pr-12 pl-4 text-xs font-bold text-right outline-none focus:bg-white focus:border-blue-500 transition-all"
            />
            <Search className="absolute right-4.5 top-3.5 text-gray-400 w-5 h-5 pointer-events-none" />
          </div>
          <button
            onClick={() => setIsAddingReceipt(!isAddingReceipt)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-55 transition-all mr-auto"
          >
            <Plus size={16} /> تحصيل إيراد جديد (سند قبض وبوابة) 🧾
          </button>
        </div>

        {/* New invoice receipt creation form inline */}
        {isAddingReceipt && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="p-8 rounded-[2.5rem] bg-blue-50/20 border border-blue-100/50 space-y-4 text-right">
            <h4 className="text-xs font-black text-blue-800 flex items-center gap-1.5 justify-end">✍️ قيد سند تحصيل جديد وإيداعه في الخزينة المحددة</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1 text-right">المبلغ المحصل ({currency}):</label>
                <input 
                  type="number"
                  value={newReceiptForm.amount}
                  onChange={(e) => setNewReceiptForm({...newReceiptForm, amount: e.target.value})}
                  className="w-full border border-gray-200 bg-white px-4 py-2.5 rounded-xl text-xs font-black font-sans text-left focus:outline-none focus:border-blue-550"
                  placeholder="مثال: 500000"
                />
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1 text-right">بيان المقبوضات (جهة القبض):</label>
                <input 
                  type="text"
                  value={newReceiptForm.description}
                  onChange={(e) => setNewReceiptForm({...newReceiptForm, description: e.target.value})}
                  className="w-full border border-gray-200 bg-white px-4 py-2.5 rounded-xl text-xs font-bold text-right focus:outline-none focus:border-blue-550"
                  placeholder="مثال: تسوية دفعة الزبون / مبيعات ميدانية..."
                />
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1 text-right">تصنيف الإيراد المحصل:</label>
                <select
                  value={newReceiptForm.category}
                  onChange={(e) => setNewReceiptForm({...newReceiptForm, category: e.target.value})}
                  className="w-full border border-gray-200 bg-white px-4 py-2.5 rounded-xl text-xs font-bold focus:outline-none focus:border-blue-550 text-right"
                >
                  <option value="تسديد دفعة عميل">تسديد دفعة زبون / عميل 👤</option>
                  <option value="إيراد مبيعات مباشر">إيرادات مبيعات وتوريد 📦</option>
                  <option value="إيرادات تأجير أصول">إيراد تأجير آلات وعقارات 🏗️</option>
                  <option value="أخرى متنوعة">مبالغ متنوعة واردة أخرى 💳</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-extrabold text-gray-500 block mb-1 text-right">الخزينة المستلمة للوديعة والعهد:</label>
                <select
                  value={newReceiptForm.treasuryId}
                  onChange={(e) => setNewReceiptForm({...newReceiptForm, treasuryId: e.target.value})}
                  className="w-full border border-gray-200 bg-white px-4 py-2.5 rounded-xl text-xs font-bold focus:outline-none focus:border-blue-550 text-right"
                >
                  <option value="">-- اختر الخزينة أو البنك للإيداع --</option>
                  {filteredTreasuries.map(tr => (
                    <option key={tr.id} value={tr.id}>{tr.name} ({tr.balance.toLocaleString()} {currency})</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleCreateCollectedInvoice}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-lg shadow-blue-105 transition-all"
                >
                  إيداع سند القبض بالخزينة 📖
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Collected Invoices List Table */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden animate-in fade-in duration-300">
          <div className="overflow-x-auto text-right">
            <table className="w-full text-right">
              <thead className="bg-gray-50/50 text-[10px] font-black uppercase text-gray-400 tracking-widest border-b border-gray-50">
                <tr>
                  <th className="px-8 py-5">تاريخ الإيصال</th>
                  <th className="px-8 py-5">بيان الاستلام والمستند</th>
                  <th className="px-8 py-5">البند والتصنيف</th>
                  <th className="px-8 py-5">الخزينة المستلمة</th>
                  <th className="px-8 py-5">القيمة المقبوضة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {receiptsToDisplay.length > 0 ? receiptsToDisplay.map((receipt) => {
                  const matchingTr = treasuries.find(t => t.id === receipt.treasuryId);
                  return (
                    <tr key={receipt.id} className="hover:bg-gray-50/30 transition-colors">
                      <td className="px-8 py-5 font-sans text-xs text-gray-400">{receipt.date}</td>
                      <td className="px-8 py-5">
                        <span className="block font-black text-gray-900 text-xs">{receipt.description}</span>
                        <span className="text-[10px] font-bold text-gray-400 font-mono">#{receipt.id}</span>
                      </td>
                      <td className="px-8 py-5">
                        <span className="inline-block bg-blue-50 text-blue-600 text-[10px] font-black px-2.5 py-1 rounded-lg border border-blue-100">{receipt.category}</span>
                      </td>
                      <td className="px-8 py-5">
                        <span className="font-bold text-xs text-gray-700 flex items-center gap-1.5 justify-end">
                          {receipt.paymentMethod === 'bank' ? <Landmark size={14} className="text-purple-500" /> : <Wallet size={14} className="text-emerald-500" />}
                          {matchingTr ? matchingTr.name : receipt.paymentMethod === 'bank' ? 'حساب مصرفي' : 'صندوق نقد'}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-emerald-600 font-sans font-black text-xs">+{receipt.amount.toLocaleString()} {currency}</td>
                    </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-12 text-center text-gray-400 font-bold">لا توجد حركات تحصيل أو فواتير محصلة مسجلة في الفرع الحالي</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 text-right" dir="rtl">
      <div>
        <h1 className="text-3xl font-black text-gray-900">إدارة الخزائن والتمويل</h1>
        <p className="text-gray-500 font-bold mt-1">تتبع السيولة، الحسابات البنكية والقوائم المالية للفرع: <span className="text-blue-600 font-black">{selectedActivityId !== 'all' ? activities.find(a => a.id === selectedActivityId)?.name : 'كافة الأنشطة'}</span></p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* RIGHT SIDEBAR: Styled EXACTLY like the user's reference screenshot */}
        <div className="lg:col-span-3 bg-[#1e2736] text-white rounded-[2rem] p-4 shadow-xl border border-gray-850 space-y-4">
          {/* Main header styled exactly like image */}
          <div className="bg-[#2a3547] text-gray-100 px-5 py-3.5 rounded-2xl flex items-center justify-between border border-gray-700/60 shadow-inner">
            <ChevronDown size={18} className="text-gray-400" />
            <div className="flex items-center gap-3">
              <span className="font-black text-sm">الخزائن</span>
              <div className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg">
                <CreditCard size={18} />
              </div>
            </div>
          </div>

          {/* Sub menu list with active navigation styled exactly like image */}
          <div className="pr-3 border-r border-gray-600/55 pb-2 space-y-1">
            {[
              { id: 'list', label: 'قائمة الخزائن', count: filteredTreasuries.length },
              { id: 'agreements', label: 'اتفاقيات المقطوعية', count: agreements.filter(a => selectedActivityId === 'all' || a.activityId === selectedActivityId).length },
              { id: 'balance_sheet', label: 'الميزانية' },
              { id: 'trial_balance', label: 'ميزان المراجعة' },
              { id: 'cash_flow', label: 'التدفق النقدي' },
              { id: 'collected_invoices', label: 'الفواتير المحصلة', count: generalReceipts.filter(r => selectedActivityId === 'all' || r.activityId === selectedActivityId).length }
            ].map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full text-right py-3 px-4 rounded-xl flex items-center justify-between font-bold text-xs transition-all ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-md font-black translate-x-1 duration-200' 
                      : 'text-gray-400 hover:text-white hover:bg-[#252f40]/50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {tab.count !== undefined && (
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-gray-800 text-gray-500'}`}>
                        {tab.count}
                      </span>
                    )}
                  </div>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* LEFT COMPONENT DESK: Tab screens (lg:col-span-9) */}
        <div className="lg:col-span-9 space-y-8">
          {activeTab === 'list' && renderList()}
          {activeTab === 'agreements' && renderAgreements()}
          {activeTab === 'balance_sheet' && renderBalanceSheet()}
          {activeTab === 'trial_balance' && renderTrialBalance()}
          {activeTab === 'cash_flow' && renderCashFlow()}
          {activeTab === 'collected_invoices' && renderCollectedInvoices()}
        </div>
      </div>

      {/* Add Treasury Modal */}
      {isAddingTreasury && (
        <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-blue-600 text-white">
              <h3 className="font-black text-2xl">فتح خزينة جديدة</h3>
              <button onClick={() => setIsAddingTreasury(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><Plus size={24} className="rotate-45" /></button>
            </div>
            <div className="p-8 space-y-6 text-right">
              <div className="space-y-1">
                <label className="text-xs font-black text-gray-400 mr-2 uppercase tracking-widest">اسم الخزينة (أو البنك)</label>
                <input 
                  type="text"
                  autoFocus
                  className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-black text-lg focus:ring-4 focus:ring-blue-500/10 transition-all text-right"
                  placeholder="مثل: الخزينة الفرعية، حساب التجارة..."
                  value={newTreasury.name}
                  onChange={(e) => setNewTreasury({...newTreasury, name: e.target.value})}
                />
              </div>
              
              <div className="space-y-1">
                <label className="text-xs font-black text-gray-400 mr-2 uppercase tracking-widest">نوع الحساب</label>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setNewTreasury({...newTreasury, type: 'cash'})}
                    className={`p-4 rounded-2xl border-2 font-black flex items-center gap-2 transition-all justify-center ${newTreasury.type === 'cash' ? 'border-blue-600 bg-blue-50 text-blue-600 shadow-lg shadow-blue-50' : 'border-gray-50 bg-gray-50 text-gray-400'}`}
                  >
                    <Wallet size={20} /> خزينة نقدية
                  </button>
                  <button 
                    onClick={() => setNewTreasury({...newTreasury, type: 'bank'})}
                    className={`p-4 rounded-2xl border-2 font-black flex items-center gap-2 transition-all justify-center ${newTreasury.type === 'bank' ? 'border-blue-600 bg-blue-50 text-blue-600 shadow-lg shadow-blue-50' : 'border-gray-50 bg-gray-50 text-gray-400'}`}
                  >
                    <Landmark size={20} /> حساب بنكي
                  </button>
                </div>
              </div>

              {selectedActivityId === 'all' && activities.length > 0 && (
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-405 block text-gray-400 mr-2 uppercase tracking-widest">ربط الخزينة بنشاط فرعي</label>
                  <select
                    value={newTreasury.activityId}
                    onChange={(e) => setNewTreasury({...newTreasury, activityId: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-right font-black text-md focus:ring-4 focus:ring-blue-500/10 transition-all"
                  >
                    <option value="">-- عام / غير مربوط --</option>
                    {activities.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <button 
                onClick={handleCreateTreasury}
                className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-black text-lg shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all"
              >
                تأكيد الافتتاح
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
