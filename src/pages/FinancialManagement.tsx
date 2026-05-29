import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  Search, 
  FileText, 
  TrendingUp, 
  CreditCard,
  Building2,
  Trash2,
  Filter,
  ArrowRightLeft,
  ClipboardList,
  Sparkles
} from 'lucide-react';
import { ChartAccount, FinancialTransaction, AccountType, getCurrency } from '../types';

interface FinancialManagementProps {
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  transactions: FinancialTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
}

export const FinancialManagement: React.FC<FinancialManagementProps> = ({ 
  accounts, 
  setAccounts, 
  transactions, 
  setTransactions 
}) => {
  const currency = getCurrency();
  const [activeTab, setActiveTab] = useState<'overview' | 'accounts' | 'journal' | 'ledger_analysis'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [isAddingTransaction, setIsAddingTransaction] = useState(false);

  // Ledger & Reconciler Analysis State
  const [selectedLedgerAccountId, setSelectedLedgerAccountId] = useState<string>(accounts[0]?.id || '');
  const [reconciledEntries, setReconciledEntries] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('reconciledEntries');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const handleToggleReconciliation = (txId: string) => {
    const updated = { ...reconciledEntries, [txId]: !reconciledEntries[txId] };
    setReconciledEntries(updated);
    localStorage.setItem('reconciledEntries', JSON.stringify(updated));
  };

  // New Account State
  const [newAccount, setNewAccount] = useState<Partial<ChartAccount>>({
    type: 'asset',
    balance: 0
  });

  // Manual Transaction State
  const [newManualTx, setNewManualTx] = useState<{
    description: string;
    date: string;
    entries: { accountId: string; debit: number; credit: number }[];
  }>({
    description: '',
    date: new Date().toISOString().split('T')[0],
    entries: [
      { accountId: '', debit: 0, credit: 0 },
      { accountId: '', debit: 0, credit: 0 }
    ]
  });

  const handleAddAccount = () => {
    if (newAccount.name && newAccount.code) {
      const account: ChartAccount = {
        id: Date.now().toString(),
        code: newAccount.code as string,
        name: newAccount.name as string,
        type: newAccount.type as AccountType,
        balance: Number(newAccount.balance) || 0,
        description: newAccount.description,
        isSystem: false
      };
      setAccounts([...accounts, account]);
      setNewAccount({ type: 'asset', balance: 0 });
      setIsAddingAccount(false);
    }
  };

  const handleAddManualTransaction = () => {
    const totalDebit = newManualTx.entries.reduce((sum, e) => sum + e.debit, 0);
    const totalCredit = newManualTx.entries.reduce((sum, e) => sum + e.credit, 0);

    if (totalDebit !== totalCredit) {
      alert('مجموع المدين يجب أن يساوي مجموع الدائن');
      return;
    }

    if (totalDebit === 0) {
      alert('يجب إدخال مبالغ');
      return;
    }

    const transaction: FinancialTransaction = {
      id: `man-${Date.now()}`,
      date: newManualTx.date,
      description: newManualTx.description,
      referenceType: 'manual',
      totalDebit,
      totalCredit,
      isLinked: true,
      entries: newManualTx.entries.map(e => ({
        accountId: e.accountId,
        accountName: accounts.find(a => a.id === e.accountId)?.name || 'غير معروف',
        debit: e.debit,
        credit: e.credit
      }))
    };

    // Update account balances
    const updatedAccounts = accounts.map(account => {
      const entry = newManualTx.entries.find(e => e.accountId === account.id);
      if (entry) {
        let balanceChange = 0;
        if (['asset', 'expense'].includes(account.type)) {
          balanceChange = entry.debit - entry.credit;
        } else {
          balanceChange = entry.credit - entry.debit;
        }
        return { ...account, balance: account.balance + balanceChange };
      }
      return account;
    });

    setAccounts(updatedAccounts);
    setTransactions([transaction, ...transactions]);
    setNewManualTx({
      description: '',
      date: new Date().toISOString().split('T')[0],
      entries: [{ accountId: '', debit: 0, credit: 0 }, { accountId: '', debit: 0, credit: 0 }]
    });
    setIsAddingTransaction(false);
  };

  const deleteTransaction = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا القيد؟ سيؤثر هذا على الأرصدة.')) {
      const txToDelete = transactions.find(t => t.id === id);
      if (!txToDelete) return;

      // Reverse account balances
      const updatedAccounts = accounts.map(account => {
        const entry = txToDelete.entries.find(e => e.accountId === account.id);
        if (entry) {
          let balanceChange = 0;
          if (['asset', 'expense'].includes(account.type)) {
            balanceChange = entry.credit - entry.debit; // Inverse
          } else {
            balanceChange = entry.debit - entry.credit; // Inverse
          }
          return { ...account, balance: account.balance + balanceChange };
        }
        return account;
      });

      setAccounts(updatedAccounts);
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const getAccountTypeLabel = (type: AccountType) => {
    const labels: Record<AccountType, string> = {
      asset: 'أصول',
      liability: 'خصوم (التزامات)',
      equity: 'حقوق ملكية',
      revenue: 'إيرادات',
      expense: 'مصاريف'
    };
    return labels[type];
  };

  const totalAssets = accounts.filter(a => a.type === 'asset').reduce((sum, a) => sum + a.balance, 0);
  const totalLiabilities = accounts.filter(a => a.type === 'liability').reduce((sum, a) => sum + a.balance, 0);
  const totalEquity = accounts.filter(a => a.type === 'equity').reduce((sum, a) => sum + a.balance, 0);
  const totalRevenue = accounts.filter(a => a.type === 'revenue').reduce((sum, a) => sum + a.balance, 0);
  const totalExpense = accounts.filter(a => a.type === 'expense').reduce((sum, a) => sum + a.balance, 0);
  const netIncome = totalRevenue - totalExpense;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الإدارة المالية</h1>
          <p className="text-gray-500">مراقبة الحسابات، القيود المحاسبية، والتقارير المالية</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsAddingTransaction(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            إضافة قيد يدوي
          </button>
          <button 
            onClick={() => setIsAddingAccount(true)}
            className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Building2 size={20} />
            إضافة حساب جديد
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-50 p-2 rounded-lg text-green-600">
              <TrendingUp size={24} />
            </div>
            <span className="text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">الأرباح</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{netIncome.toLocaleString()} {currency}</div>
          <p className="text-sm text-gray-500 mt-1">صافي الدخل الحالي</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
              <Wallet size={24} />
            </div>
            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">الأصول</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{totalAssets.toLocaleString()} {currency}</div>
          <p className="text-sm text-gray-500 mt-1">إجمالي الأصول المتداولة والثابتة</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-red-50 p-2 rounded-lg text-red-600">
              <ArrowDownLeft size={24} />
            </div>
            <span className="text-sm font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">الخصوم</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{totalLiabilities.toLocaleString()} {currency}</div>
          <p className="text-sm text-gray-500 mt-1">إجمالي الالتزامات المالية</p>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-50 p-2 rounded-lg text-purple-600">
              <Plus size={24} />
            </div>
            <span className="text-sm font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded-full">الملكية</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{totalEquity.toLocaleString()} {currency}</div>
          <p className="text-sm text-gray-500 mt-1">إجمالي حقوق الملكية المساهمة</p>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 gap-6 flex-wrap">
        <button 
          onClick={() => setActiveTab('overview')}
          className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'overview' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          نظرة عامة
          {activeTab === 'overview' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveTab('accounts')}
          className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'accounts' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          شجرة الحسابات
          {activeTab === 'accounts' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveTab('journal')}
          className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'journal' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          دفتر اليومية
          {activeTab === 'journal' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveTab('ledger_analysis')}
          className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'ledger_analysis' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          ⚖️ كشف الأستاذ ومطابقة الحسابات
          {activeTab === 'ledger_analysis' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
      </div>

      {activeTab === 'accounts' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="بحث عن حساب..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="all">كل الأنواع</option>
                <option value="asset">أصول</option>
                <option value="liability">خصوم</option>
                <option value="equity">ملكية</option>
                <option value="revenue">إيرادات</option>
                <option value="expense">مصاريف</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-gray-50 text-gray-600 text-sm">
                <tr>
                  <th className="px-6 py-3 font-medium">رمز الحساب</th>
                  <th className="px-6 py-3 font-medium">اسم الحساب</th>
                  <th className="px-6 py-3 font-medium">النوع</th>
                  <th className="px-6 py-3 font-medium">الرصيد الحالي</th>
                  <th className="px-6 py-3 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {accounts.filter(a => 
                  a.name.includes(searchTerm) || a.code.includes(searchTerm)
                ).map(account => (
                  <tr key={account.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-sm">{account.code}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{account.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        account.type === 'asset' ? 'bg-blue-50 text-blue-600' :
                        account.type === 'liability' ? 'bg-red-50 text-red-600' :
                        account.type === 'equity' ? 'bg-purple-50 text-purple-600' :
                        account.type === 'revenue' ? 'bg-green-50 text-green-600' :
                        'bg-orange-50 text-orange-600'
                      }`}>
                        {getAccountTypeLabel(account.type)}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold">{account.balance.toLocaleString()} {currency}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {!account.isSystem && (
                          <button 
                            onClick={() => {
                              if (confirm('هل أنت متأكد من حذف هذا الحساب؟')) {
                                setAccounts(accounts.filter(a => a.id !== account.id));
                              }
                            }}
                            className="p-1 text-red-500 hover:bg-red-50 rounded"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'journal' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900">سجل القيود اليومية</h3>
            <div className="flex gap-2">
              <button className="flex items-center gap-1 text-sm bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-50">
                <Filter size={16} /> تصفية
              </button>
              <button className="flex items-center gap-1 text-sm bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-50">
                <FileText size={16} /> تصدير PDF
              </button>
            </div>
          </div>
          
          <div className="space-y-3">
            {transactions.map(tx => (
              <div key={tx.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-3 bg-gray-50 flex items-center justify-between border-b border-gray-100">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-mono text-gray-500">#{tx.id}</span>
                    <span className="text-sm text-gray-600">{tx.date}</span>
                    <span className="font-medium text-gray-900">{tx.description}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      tx.referenceType === 'sale' ? 'bg-green-50 text-green-600' :
                      tx.referenceType === 'purchase' ? 'bg-blue-50 text-blue-600' :
                      tx.referenceType === 'manual' ? 'bg-gray-100 text-gray-600' :
                      'bg-purple-50 text-purple-600'
                    }`}>
                      {tx.referenceType === 'sale' ? 'مبيعات' :
                       tx.referenceType === 'purchase' ? 'مشتريات' :
                       tx.referenceType === 'manual' ? 'يدوي' : 'أخرى'}
                    </span>
                    <button 
                      onClick={() => deleteTransaction(tx.id)}
                      className="text-red-500 hover:bg-red-50 p-1 rounded"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="px-6 py-4">
                  <table className="w-full text-right text-sm">
                    <thead className="text-gray-500 border-b border-gray-50">
                      <tr>
                        <th className="pb-2 font-medium">اسم الحساب</th>
                        <th className="pb-2 font-medium">مدين (Debit)</th>
                        <th className="pb-2 font-medium">دائن (Credit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {tx.entries.map((entry, idx) => (
                        <tr key={idx} className={entry.credit > 0 ? "text-gray-600" : "text-gray-900"}>
                          <td className={`py-2 ${entry.credit > 0 ? "pr-8" : "font-medium"}`}>
                            {entry.accountName}
                          </td>
                          <td className="py-2">{entry.debit > 0 ? entry.debit.toLocaleString() : '-'}</td>
                          <td className="py-2">{entry.credit > 0 ? entry.credit.toLocaleString() : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-gray-100 font-bold bg-gray-50/50">
                        <td className="py-2">الإجمالي</td>
                        <td className="py-2 text-green-600">{tx.totalDebit.toLocaleString()}</td>
                        <td className="py-2 text-red-600">{tx.totalCredit.toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-gray-200">
                <FileText className="mx-auto text-gray-300 mb-3" size={48} />
                <p className="text-gray-500">لا توجد قيود مسجلة حالياً</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
              <TrendingUp className="text-green-600" />
              ميزان المراجعة (مختصر)
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">إجمالي الأصول</span>
                <span className="font-bold text-blue-600">{totalAssets.toLocaleString()} {currency}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">إجمالي الخصوم</span>
                <span className="font-bold text-red-600">{totalLiabilities.toLocaleString()} {currency}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">حقوق الملكية</span>
                <span className="font-bold text-purple-600">{totalEquity.toLocaleString()} {currency}</span>
              </div>
              <div className="h-px bg-gray-200 my-2" />
              <div className="flex justify-between items-center p-3 border-2 border-blue-100 rounded-lg font-bold">
                <span className="text-gray-950">المركز المالي (أصول - خصوم)</span>
                <span className="text-gray-950">{(totalAssets - totalLiabilities).toLocaleString()} {currency}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
              <ArrowRightLeft className="text-blue-600" />
              آخر النشاطات المالية
            </h3>
            <div className="space-y-4">
              {transactions.slice(0, 5).map(tx => (
                <div key={tx.id} className="flex items-center justify-between p-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 rounded transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      tx.referenceType === 'sale' ? 'bg-green-50 text-green-600' :
                      tx.referenceType === 'purchase' ? 'bg-blue-50 text-blue-600' :
                      'bg-gray-50 text-gray-600'
                    }`}>
                      {tx.referenceType === 'sale' ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{tx.description}</div>
                      <div className="text-xs text-gray-500">{tx.date}</div>
                    </div>
                  </div>
                  <div className="text-left font-bold text-gray-900">
                    {tx.totalDebit.toLocaleString()} {currency}
                  </div>
                </div>
              ))}
              {transactions.length === 0 && (
                <p className="text-center text-gray-500 py-4">لا توجد عمليات أخيرة</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ledger_analysis' && (() => {
        const selectedAccount = accounts.find(a => a.id === selectedLedgerAccountId);
        
        // Find entries
        const ledgerEntries = transactions
          .filter(tx => tx.entries.some(e => e.accountId === selectedLedgerAccountId))
          .map(tx => {
            const mainEntry = tx.entries.find(e => e.accountId === selectedLedgerAccountId)!;
            return {
              txId: tx.id,
              date: tx.date,
              description: tx.description,
              referenceType: tx.referenceType,
              debit: mainEntry.debit,
              credit: mainEntry.credit,
              isReconciled: !!reconciledEntries[tx.id],
            };
          })
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        // Cumulative rolling
        let rollingBal = 0;
        const isDebitIncreasing = selectedAccount ? ['asset', 'expense'].includes(selectedAccount.type) : true;
        
        const entriesWithRolling = ledgerEntries.map(entry => {
          if (isDebitIncreasing) {
            rollingBal += (entry.debit - entry.credit);
          } else {
            rollingBal += (entry.credit - entry.debit);
          }
          return {
            ...entry,
            runningBalance: rollingBal
          };
        }).reverse(); // newest first

        // Stats
        const totalDebitsForAcc = ledgerEntries.reduce((sum, e) => sum + e.debit, 0);
        const totalCreditsForAcc = ledgerEntries.reduce((sum, e) => sum + e.credit, 0);
        const reconciledCountValue = ledgerEntries.filter(e => e.isReconciled).length;
        const reconciliationPct = ledgerEntries.length > 0 
          ? Math.round((reconciledCountValue / ledgerEntries.length) * 100) 
          : 100;

        return (
          <div className="space-y-6 animate-in">
            {/* Control & Account picker */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-50 dark:bg-purple-950/20 text-purple-600 rounded-xl">
                  <ClipboardList size={22} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">تحليل حركات الحساب التفصيلية</h3>
                  <p className="text-gray-400 dark:text-gray-500 text-[11px] font-bold mt-0.5">افترز دفتر الأستاذ العام لأي حساب ومطابقة كشوف الأرصدة والبنك.</p>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap items-center">
                <span className="text-xs text-gray-400 font-bold">الحساب المستهدف:</span>
                <select
                  value={selectedLedgerAccountId}
                  onChange={(e) => setSelectedLedgerAccountId(e.target.value)}
                  className="bg-gray-50 dark:bg-slate-800 border border-gray-250 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-black outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 dark:text-white"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.code} - {acc.name} ({getAccountTypeLabel(acc.type)})</option>
                  ))}
                </select>

                <button 
                  onClick={() => {
                    window.print();
                  }}
                  className="px-3.5 py-2 text-xs font-black bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText size={14} /> طباعة الكشف
                </button>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm">
                <span className="block text-[10px] text-gray-400 font-black">الرصيد الدفتري الحالي</span>
                <div className="text-lg font-black text-blue-600 dark:text-blue-400 font-sans mt-1">
                  {(selectedAccount?.balance || 0).toLocaleString()} <span className="text-xs">{currency}</span>
                </div>
                <span className="text-[9px] text-gray-400 mt-1 block font-bold">طبيعة الحساب: md-دائري/مدين</span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm">
                <span className="block text-[10px] text-gray-400 font-black">إجمالي السحوبات (مدين)</span>
                <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-sans mt-1">
                  {totalDebitsForAcc.toLocaleString()} <span className="text-xs">{currency}</span>
                </div>
                <span className="text-[9px] text-gray-400 mt-1 block font-bold">مجموع حركات الأخذ</span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-gray-105 dark:border-slate-800 shadow-sm">
                <span className="block text-[10px] text-gray-400 font-black">إجمالي الإيداعات (دائن)</span>
                <div className="text-lg font-black text-rose-500 font-sans mt-1">
                  {totalCreditsForAcc.toLocaleString()} <span className="text-xs">{currency}</span>
                </div>
                <span className="text-[9px] text-gray-400 mt-1 block font-bold">مجموع حركات الإعطاء</span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm relative overflow-hidden">
                <span className="block text-[10px] text-gray-400 font-black">جاهزية مطابقتك البنكية</span>
                <div className="text-lg font-black text-purple-600 dark:text-purple-400 font-sans mt-1">
                  {reconciliationPct}%
                </div>
                <div className="w-full bg-gray-100 dark:bg-slate-800 h-1.5 rounded-full mt-2">
                  <div className="bg-purple-600 h-1.5 rounded-full transition-all" style={{ width: `${reconciliationPct}%` }} />
                </div>
                <span className="text-[9px] text-purple-600 dark:text-purple-400 font-black mt-1.5 block">({reconciledCountValue} من {ledgerEntries.length} قيداً مطابقة)</span>
              </div>
            </div>

            {/* Detailed Ledger table with reconcile option */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-105 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-4 bg-gray-50 dark:bg-slate-850 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                <h4 className="text-xs font-black text-gray-800 dark:text-white flex items-center gap-1.5">
                  <Sparkles size={11} className="text-purple-600" />
                  حركات دفتر الأستاذ التفصيلية والتسوية الذاتية لحساب: <span className="text-blue-600 dark:text-blue-400">{selectedAccount?.name}</span>
                </h4>
                <span className="text-[10px] bg-blue-100 dark:bg-slate-800 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-md font-bold font-sans">
                  {ledgerEntries.length} حركة مطابقة
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-gray-50/50 dark:bg-slate-850/50 text-gray-500 font-black border-b border-gray-100 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-3">رقم القيد</th>
                      <th className="px-6 py-3">التاريخ</th>
                      <th className="px-6 py-3">النوع</th>
                      <th className="px-6 py-3">البيان والوصف</th>
                      <th className="px-6 py-3">مدين (Debit)</th>
                      <th className="px-6 py-3">دائن (Credit)</th>
                      <th className="px-6 py-3">الرصيد التراكمي في حينه</th>
                      <th className="px-6 py-3 text-center">التسوية والمطابقة المالية</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-105 dark:divide-slate-800">
                    {entriesWithRolling.map((entry, idx) => (
                      <tr 
                        key={`${entry.txId}-${idx}`} 
                        className={`hover:bg-gray-50/70 dark:hover:bg-slate-800/20 transition-colors ${entry.isReconciled ? 'bg-emerald-55/10 dark:bg-emerald-950/20' : ''}`}
                      >
                        <td className="px-6 py-4 font-mono text-gray-400">#{entry.txId}</td>
                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400 whitespace-nowrap">{entry.date}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                            entry.referenceType === 'sale' ? 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400' :
                            entry.referenceType === 'purchase' ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400' :
                            entry.referenceType === 'payroll' ? 'bg-rose-50 dark:bg-rose-955/30 text-rose-700 dark:text-rose-400' :
                            'bg-gray-105 dark:bg-slate-800 text-gray-600 dark:text-gray-400'
                          }`}>
                            {entry.referenceType === 'sale' ? 'مبيعات' :
                             entry.referenceType === 'purchase' ? 'مشتريات' :
                             entry.referenceType === 'payroll' ? 'رواتب' :
                             entry.referenceType === 'expenditure' ? 'مقاولات' :
                             entry.referenceType === 'manual' ? 'قيد يدوي' : 'أخرى'}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-black text-gray-800 dark:text-white">{entry.description}</td>
                        <td className="px-6 py-4 font-sans text-emerald-650 dark:text-emerald-450 font-bold">{entry.debit > 0 ? entry.debit.toLocaleString() : '-'}</td>
                        <td className="px-6 py-4 font-sans text-rose-600 dark:text-rose-400 font-bold">{entry.credit > 0 ? entry.credit.toLocaleString() : '-'}</td>
                        <td className="px-6 py-4 font-sans font-extrabold text-gray-900 dark:text-white">{entry.runningBalance.toLocaleString()} {currency}</td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleToggleReconciliation(entry.txId)}
                            className={`px-3 py-1 rounded-xl text-[10px] font-black transition-all cursor-pointer ${
                              entry.isReconciled 
                                ? 'bg-emerald-500 text-white shadow-sm hover:bg-emerald-600' 
                                : 'bg-gray-105 dark:bg-slate-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {entry.isReconciled ? '✓ مطابقة محاسبية' : '⚙️ مطابقة مع البنك'}
                          </button>
                        </td>
                      </tr>
                    ))}

                    {entriesWithRolling.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-gray-400 dark:text-gray-500 font-black">
                          لا توجد أي حركات مالية مسجلة حالياً لهذا الحساب.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add Account Modal */}
      {isAddingAccount && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 text-right"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">إضافة حساب جديد</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">اسم الحساب</label>
                <input 
                  type="text" 
                  value={newAccount.name || ''}
                  onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="مثال: نقدية بالخزينة"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رمز الحساب</label>
                <input 
                  type="text" 
                  value={newAccount.code || ''}
                  onChange={(e) => setNewAccount({ ...newAccount, code: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="مثال: 101"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نوع الحساب</label>
                <select 
                  value={newAccount.type}
                  onChange={(e) => setNewAccount({ ...newAccount, type: e.target.value as AccountType })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="asset">أصول</option>
                  <option value="liability">خصوم</option>
                  <option value="equity">ملكية</option>
                  <option value="revenue">إيرادات</option>
                  <option value="expense">مصاريف</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الرصيد الافتتاحي</label>
                <input 
                  type="number" 
                  value={newAccount.balance || 0}
                  onChange={(e) => setNewAccount({ ...newAccount, balance: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button 
                onClick={handleAddAccount}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                إضافة
              </button>
              <button 
                onClick={() => setIsAddingAccount(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Add Manual Transaction Modal */}
      {isAddingTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 text-right overflow-y-auto max-h-[90vh]"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">إضافة قيد يدوي</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
                  <input 
                    type="date" 
                    value={newManualTx.date}
                    onChange={(e) => setNewManualTx({ ...newManualTx, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
                  <input 
                    type="text" 
                    value={newManualTx.description}
                    onChange={(e) => setNewManualTx({ ...newManualTx, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none"
                    placeholder="وصف القيد"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">بنود القيد</label>
                {newManualTx.entries.map((entry, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-6">
                      <select 
                        value={entry.accountId}
                        onChange={(e) => {
                          const newEntries = [...newManualTx.entries];
                          newEntries[idx].accountId = e.target.value;
                          setNewManualTx({ ...newManualTx, entries: newEntries });
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none text-sm"
                      >
                        <option value="">اختر الحساب...</option>
                        {accounts.map(a => (
                          <option key={a.id} value={a.id}>{a.code} - {a.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <input 
                        type="number" 
                        placeholder="مدين"
                        value={entry.debit === 0 ? '' : entry.debit}
                        onChange={(e) => {
                          const newEntries = [...newManualTx.entries];
                          newEntries[idx].debit = Number(e.target.value);
                          if (newEntries[idx].debit > 0) newEntries[idx].credit = 0;
                          setNewManualTx({ ...newManualTx, entries: newEntries });
                        }}
                        className="w-full px-2 py-2 border border-gray-200 rounded-lg outline-none text-sm"
                      />
                    </div>
                    <div className="col-span-2">
                      <input 
                        type="number" 
                        placeholder="دائن"
                        value={entry.credit === 0 ? '' : entry.credit}
                        onChange={(e) => {
                          const newEntries = [...newManualTx.entries];
                          newEntries[idx].credit = Number(e.target.value);
                          if (newEntries[idx].credit > 0) newEntries[idx].debit = 0;
                          setNewManualTx({ ...newManualTx, entries: newEntries });
                        }}
                        className="w-full px-2 py-2 border border-gray-200 rounded-lg outline-none text-sm"
                      />
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <button 
                        onClick={() => {
                          const newEntries = newManualTx.entries.filter((_, i) => i !== idx);
                          setNewManualTx({ ...newManualTx, entries: newEntries });
                        }}
                        className="text-red-500 hover:bg-red-50 p-1 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => setNewManualTx({
                    ...newManualTx,
                    entries: [...newManualTx.entries, { accountId: '', debit: 0, credit: 0 }]
                  })}
                  className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1"
                >
                  <Plus size={16} /> إضافة حساب آخر
                </button>
              </div>

              <div className="flex justify-between p-4 bg-gray-50 rounded-lg mt-4">
                <div className="text-sm">
                  إجمالي المدين: <span className="font-bold">{newManualTx.entries.reduce((sum, e) => sum + e.debit, 0).toLocaleString()}</span>
                </div>
                <div className="text-sm">
                  إجمالي الدائن: <span className="font-bold">{newManualTx.entries.reduce((sum, e) => sum + e.credit, 0).toLocaleString()}</span>
                </div>
                <div className={`text-sm font-bold ${
                  newManualTx.entries.reduce((sum, e) => sum + e.debit, 0) === newManualTx.entries.reduce((sum, e) => sum + e.credit, 0)
                  ? 'text-green-600' : 'text-red-600'
                }`}>
                  الفرق: {(newManualTx.entries.reduce((sum, e) => sum + e.debit, 0) - newManualTx.entries.reduce((sum, e) => sum + e.credit, 0)).toLocaleString()}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button 
                onClick={handleAddManualTransaction}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                disabled={newManualTx.entries.reduce((sum, e) => sum + e.debit, 0) !== newManualTx.entries.reduce((sum, e) => sum + e.credit, 0)}
              >
                حفظ القيد
              </button>
              <button 
                onClick={() => setIsAddingTransaction(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
