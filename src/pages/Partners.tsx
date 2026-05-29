import React, { useState } from 'react';
import { 
  Users, 
  Truck, 
  Search, 
  Plus, 
  Trash2, 
  Edit3, 
  FileText, 
  DollarSign, 
  Coins, 
  Clock, 
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Calendar,
  X
} from 'lucide-react';
import { 
  Customer, 
  Supplier, 
  Sale, 
  Purchase, 
  ChartAccount, 
  FinancialTransaction, 
  Treasury, 
  GeneralReceipt, 
  GeneralExpense 
} from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface PartnersProps {
  activeSubTab: 'customers' | 'suppliers';
  setActiveSubTab: (sub: 'customers' | 'suppliers') => void;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  sales: Sale[];
  purchases: Purchase[];
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  generalReceipts: GeneralReceipt[];
  setGeneralReceipts: React.Dispatch<React.SetStateAction<GeneralReceipt[]>>;
  generalExpenses: GeneralExpense[];
  setGeneralExpenses: React.Dispatch<React.SetStateAction<GeneralExpense[]>>;
  financialTransactions: FinancialTransaction[];
}

export function Partners({
  activeSubTab,
  setActiveSubTab,
  customers,
  setCustomers,
  suppliers,
  setSuppliers,
  sales,
  purchases,
  accounts,
  setAccounts,
  setFinancialTransactions,
  treasuries,
  setTreasuries,
  generalReceipts,
  setGeneralReceipts,
  generalExpenses,
  setGeneralExpenses,
  financialTransactions
}: PartnersProps) {
  const [isAddMode, setIsAddMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItemForStatement, setSelectedItemForStatement] = useState<Customer | Supplier | null>(null);
  
  // Settle Debt states
  const [isSettling, setIsSettling] = useState(false);
  const [settleAmount, setSettleAmount] = useState<number>(0);
  const [settleDate, setSettleDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [settleTreasuryId, setSettleTreasuryId] = useState<string>('');
  const [settleNotes, setSettleNotes] = useState<string>('');

  // Form states for New Partner (Customer/Supplier)
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    initialBalance: 0
  });

  const totalDebts = customers.reduce((sum, c) => sum + (c.balance > 0 ? c.balance : 0), 0);
  const totalPayables = suppliers.reduce((sum, s) => sum + (s.balance > 0 ? s.balance : 0), 0);

  const resetForm = () => {
    setPartnerForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      initialBalance: 0
    });
  };

  const handleCreatePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerForm.name.trim()) return alert('يرجى إدخال الاسم على الأقل');

    if (activeSubTab === 'customers') {
      const newCust: Customer = {
        id: `cust-${Date.now()}`,
        name: partnerForm.name,
        phone: partnerForm.phone,
        email: partnerForm.email || undefined,
        address: partnerForm.address || undefined,
        balance: Number(partnerForm.initialBalance) || 0,
        createdAt: new Date().toLocaleDateString('ar-EG')
      };

      // --- Financial Integration for initial balance if any ---
      if (newCust.balance > 0) {
        const arAcc = accounts.find(a => a.id === 'acc_4'); // Accounts Receivable
        const equityAcc = accounts.find(a => a.id === 'acc_6'); // Capital / Retained Earnings
        if (arAcc && equityAcc) {
          const finTx: FinancialTransaction = {
            id: `init-cust-${newCust.id}-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            description: `رصيد افتتاحي للزبون: ${newCust.name}`,
            referenceType: 'manual',
            totalDebit: newCust.balance,
            totalCredit: newCust.balance,
            isLinked: true,
            entries: [
              { accountId: arAcc.id, accountName: arAcc.name, debit: newCust.balance, credit: 0 },
              { accountId: equityAcc.id, accountName: equityAcc.name, debit: 0, credit: newCust.balance }
            ]
          };
          setFinancialTransactions(prev => [finTx, ...prev]);
          setAccounts(prev => prev.map(acc => {
            if (acc.id === arAcc.id) return { ...acc, balance: acc.balance + newCust.balance };
            return acc;
          }));
        }
      }

      setCustomers(prev => [newCust, ...prev]);
    } else {
      const newSupp: Supplier = {
        id: `supp-${Date.now()}`,
        name: partnerForm.name,
        phone: partnerForm.phone,
        email: partnerForm.email || undefined,
        address: partnerForm.address || undefined,
        balance: Number(partnerForm.initialBalance) || 0,
        createdAt: new Date().toLocaleDateString('ar-EG')
      };

      // --- Financial Integration for initial balance if any ---
      if (newSupp.balance > 0) {
        const apAcc = accounts.find(a => a.id === 'acc_5'); // Accounts Payable
        const equityAcc = accounts.find(a => a.id === 'acc_6'); // Capital
        if (apAcc && equityAcc) {
          const finTx: FinancialTransaction = {
            id: `init-supp-${newSupp.id}-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            description: `رصيد افتتاحي للمورد: ${newSupp.name}`,
            referenceType: 'manual',
            totalDebit: newSupp.balance,
            totalCredit: newSupp.balance,
            isLinked: true,
            entries: [
              { accountId: equityAcc.id, accountName: equityAcc.name, debit: newSupp.balance, credit: 0 },
              { accountId: apAcc.id, accountName: apAcc.name, debit: 0, credit: newSupp.balance }
            ]
          };
          setFinancialTransactions(prev => [finTx, ...prev]);
          setAccounts(prev => prev.map(acc => {
            if (acc.id === apAcc.id) return { ...acc, balance: acc.balance + newSupp.balance };
            return acc;
          }));
        }
      }

      setSuppliers(prev => [newSupp, ...prev]);
    }

    resetForm();
    setIsAddMode(false);
  };

  const handleDeletePartner = (id: string, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف ${name}؟`)) return;

    if (activeSubTab === 'customers') {
      setCustomers(prev => prev.filter(c => c.id !== id));
    } else {
      setSuppliers(prev => prev.filter(s => s.id !== id));
    }
    if (selectedItemForStatement?.id === id) {
      setSelectedItemForStatement(null);
    }
  };

  // Recording Payment / Settling Balance
  const handleSettleBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForStatement) return;
    if (settleAmount <= 0) return alert('يرجى إدخال مبلغ صحيح');
    if (!settleTreasuryId) return alert('يرجى تحديد الخزينة/الحساب المالي');

    const amount = Number(settleAmount);
    const treasury = treasuries.find(tr => tr.id === settleTreasuryId);
    if (!treasury) return;

    if (activeSubTab === 'customers') {
      // Customer payment to us (Receipt / إيراد أو مقبوضات)
      const arAcc = accounts.find(a => a.id === 'acc_4'); // Accounts Receivable
      const cashAcc = accounts.find(a => a.id === settleTreasuryId);

      if (!arAcc || !cashAcc) {
        alert('حدث خطأ في الحسابات النظامية');
        return;
      }

      // 1. Create Financial Transaction
      const txId = `settle-cust-${selectedItemForStatement.id}-${Date.now()}`;
      const finTx: FinancialTransaction = {
        id: txId,
        date: settleDate,
        description: settleNotes || `دفعة مستلمة من الزبون ${selectedItemForStatement.name}`,
        referenceType: 'receipt',
        referenceId: txId,
        totalDebit: amount,
        totalCredit: amount,
        isLinked: true,
        treasuryId: settleTreasuryId,
        entries: [
          { accountId: cashAcc.id, accountName: cashAcc.name, debit: amount, credit: 0 }, // Debiting Cash (increases Asset)
          { accountId: arAcc.id, accountName: arAcc.name, debit: 0, credit: amount }      // Crediting AR (decreases Customer Debt)
        ]
      };

      // 2. Add dynamic general receipt for reports
      const newReceipt: GeneralReceipt = {
        id: `rec-${Date.now()}`,
        date: settleDate,
        description: settleNotes || `تسديد زبون: ${selectedItemForStatement.name}`,
        amount,
        category: 'تسديد ديون زبائن',
        paymentMethod: treasury.type,
        treasuryId: settleTreasuryId
      };

      // 3. Update States
      setFinancialTransactions(prev => [finTx, ...prev]);
      setGeneralReceipts(prev => [newReceipt, ...prev]);
      
      setCustomers(prev => prev.map(c => {
        if (c.id === selectedItemForStatement.id) {
          const updated = { ...c, balance: c.balance - amount };
          // Keep current view synchronized
          setSelectedItemForStatement(updated);
          return updated;
        }
        return c;
      }));

      setAccounts(prev => prev.map(acc => {
        if (acc.id === cashAcc.id) return { ...acc, balance: acc.balance + amount };
        if (acc.id === arAcc.id) return { ...acc, balance: acc.balance - amount };
        return acc;
      }));

      setTreasuries(prev => prev.map(tr => {
        if (tr.id === settleTreasuryId) return { ...tr, balance: tr.balance + amount };
        return tr;
      }));

    } else {
      // Payment to Supplier (Expense / مدفوعات)
      const apAcc = accounts.find(a => a.id === 'acc_5'); // Accounts Payable
      const cashAcc = accounts.find(a => a.id === settleTreasuryId);

      if (!apAcc || !cashAcc) {
        alert('حدث خطأ في الحسابات النظامية');
        return;
      }

      // 1. Create Financial Transaction
      const txId = `settle-supp-${selectedItemForStatement.id}-${Date.now()}`;
      const finTx: FinancialTransaction = {
        id: txId,
        date: settleDate,
        description: settleNotes || `دفعة مسددة للمورد ${selectedItemForStatement.name}`,
        referenceType: 'general_expense',
        referenceId: txId,
        totalDebit: amount,
        totalCredit: amount,
        isLinked: true,
        treasuryId: settleTreasuryId,
        entries: [
          { accountId: apAcc.id, accountName: apAcc.name, debit: amount, credit: 0 },  // Debiting AP (decreases Liability)
          { accountId: cashAcc.id, accountName: cashAcc.name, debit: 0, credit: amount } // Crediting Cash (decreases Asset)
        ]
      };

      // 2. Add general expense for reports
      const newExpense: GeneralExpense = {
        id: `exp-${Date.now()}`,
        date: settleDate,
        description: settleNotes || `تسديد حساب مورد: ${selectedItemForStatement.name}`,
        amount,
        category: 'تسديد حساب موردين',
        paymentMethod: treasury.type,
        treasuryId: settleTreasuryId
      };

      // 3. Update States
      setFinancialTransactions(prev => [finTx, ...prev]);
      setGeneralExpenses(prev => [newExpense, ...prev]);

      setSuppliers(prev => prev.map(s => {
        if (s.id === selectedItemForStatement.id) {
          const updated = { ...s, balance: s.balance - amount };
          // Keep current view synchronized
          setSelectedItemForStatement(updated);
          return updated;
        }
        return s;
      }));

      setAccounts(prev => prev.map(acc => {
        if (acc.id === cashAcc.id) return { ...acc, balance: acc.balance - amount };
        if (acc.id === apAcc.id) return { ...acc, balance: acc.balance - amount };
        return acc;
      }));

      setTreasuries(prev => prev.map(tr => {
        if (tr.id === settleTreasuryId) return { ...tr, balance: tr.balance - amount };
        return tr;
      }));
    }

    // Reset settle form
    setIsSettling(false);
    setSettleAmount(0);
    setSettleNotes('');
    alert('تم تسجيل العملية وتحديث الأرصدة والقيود المحاسبية بنجاح');
  };

  // Get Partner transactions list
  const getPartnerStatementHistory = () => {
    if (!selectedItemForStatement) return [];

    const list: {
      type: 'sale' | 'purchase' | 'receipt_settle' | 'expense_settle' | 'init' | 'other';
      label: string;
      date: string;
      amount: number;
      refId: string;
      notes?: string;
    }[] = [];

    // 1. Initial balance
    if (selectedItemForStatement.createdAt) {
      list.push({
        type: 'init',
        label: 'رصيد افتتاحي عند الإنشاء',
        date: selectedItemForStatement.createdAt,
        amount: 0, // already included in starting
        refId: 'init'
      });
    }

    if (activeSubTab === 'customers') {
      const custSales = sales.filter(s => s.customerId === selectedItemForStatement.id || s.customerName === selectedItemForStatement.name);
      custSales.forEach(s => {
        list.push({
          type: 'sale',
          label: `فاتورة مبيعات #${s.id} (${s.paymentType === 'credit' ? 'آجل' : 'نقدي'})`,
          date: s.date,
          amount: s.totalAmount,
          refId: s.id
        });
      });

      // Receipts that are linked to this customer settling
      // We look at generalReceipts that match "تسديد زبون" or contains the customer name
      generalReceipts.forEach(r => {
        if (r.description.includes(selectedItemForStatement.name) || r.category === 'تسديد ديون زبائن' && r.description.includes(selectedItemForStatement.name)) {
          list.push({
            type: 'receipt_settle',
            label: `دفعة مستلمة - ${r.description}`,
            date: r.date,
            amount: r.amount,
            refId: r.id
          });
        }
      });
    } else {
      const suppPurchases = purchases.filter(p => p.supplierId === selectedItemForStatement.id || p.supplierName === selectedItemForStatement.name);
      suppPurchases.forEach(p => {
        list.push({
          type: 'purchase',
          label: `فاتورة مشتريات #${p.id} (${p.paymentType === 'credit' ? 'آجل' : 'نقدي'})`,
          date: p.date,
          amount: p.totalAmount,
          refId: p.id
        });
      });

      // Expenses that are linked to supplier
      generalExpenses.forEach(e => {
        if (e.description.includes(selectedItemForStatement.name) || e.category === 'تسديد حساب موردين' && e.description.includes(selectedItemForStatement.name)) {
          list.push({
            type: 'expense_settle',
            label: `دفعة مسددة - ${e.description}`,
            date: e.date,
            amount: e.amount,
            refId: e.id
          });
        }
      });
    }

    // Sort by Date (newest first or oldest first. For statements, we usually show oldest first or newest first.)
    return list.sort((a,b) => new Date(b.date.replace(/\//g, '-')).getTime() - new Date(a.date.replace(/\//g, '-')).getTime());
  };

  const currentDataset = activeSubTab === 'customers' ? customers : suppliers;
  const filteredDataset = currentDataset.filter(item => 
    item.name.includes(searchTerm) || 
    (item.phone && item.phone.includes(searchTerm)) ||
    (item.address && item.address.includes(searchTerm))
  );

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">
            {activeSubTab === 'customers' ? 'إدارة الزبائن والمستحقات' : 'إدارة الموردين والالتزامات'}
          </h1>
          <p className="text-gray-500 mt-1">تتبع الحسابات والنشاطات التجارية والمالية المشتركة</p>
        </div>
        <button 
          onClick={() => {
            resetForm();
            setIsAddMode(true);
          }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
        >
          <Plus size={20} />
          <span>{activeSubTab === 'customers' ? 'إضافة زبون جديد' : 'إضافة مورد جديد'}</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-bold mb-1">عدد الجهات المسجلة</p>
            <h3 className="text-3xl font-black text-gray-800">{currentDataset.length}</h3>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            {activeSubTab === 'customers' ? <Users size={24} /> : <Truck size={24} />}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-bold mb-1">
              {activeSubTab === 'customers' ? 'إجمالي الديون المستحقة لنا' : 'إجمالي الديون المطلوبة علينا'}
            </p>
            <h3 className="text-3xl font-sans font-black text-emerald-600">
              {(activeSubTab === 'customers' ? totalDebts : totalPayables).toLocaleString()} د.ل
            </h3>
          </div>
          <div className={`p-3 rounded-2xl ${activeSubTab === 'customers' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            <Coins size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-bold mb-1">الرصيد الافتراضي المتاح</p>
            <h3 className="text-3xl font-sans font-black text-indigo-600">
              {treasuries.reduce((sum, t) => sum + t.balance, 0).toLocaleString()} د.ل
            </h3>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <DollarSign size={24} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 gap-2">
        <button 
          onClick={() => {
            setActiveSubTab('customers');
            setSelectedItemForStatement(null);
            setIsAddMode(false);
          }}
          className={`flex items-center gap-2 px-6 py-3 font-bold border-b-2 transition-all ${activeSubTab === 'customers' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
        >
          <Users size={18} />
          <span>الزبائن والعملاء</span>
        </button>
        <button 
          onClick={() => {
            setActiveSubTab('suppliers');
            setSelectedItemForStatement(null);
            setIsAddMode(false);
          }}
          className={`flex items-center gap-2 px-6 py-3 font-bold border-b-2 transition-all ${activeSubTab === 'suppliers' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
        >
          <Truck size={18} />
          <span>الموردون والمقاولون</span>
        </button>
      </div>

      {/* Content wrapper */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main List Column */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* SEARCH */}
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder={`البحث في قائمة ${activeSubTab === 'customers' ? 'الزبائن' : 'الموردين'} بالاسم أو رقم الهاتف...`}
              className="w-full pr-11 pl-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-gray-50/50 text-gray-400 text-xs font-bold whitespace-nowrap">
                    <th className="px-6 py-4">الجهة</th>
                    <th className="px-6 py-4">الاتصال وبما يتعلق</th>
                    <th className="px-6 py-4">الرصيد المالي</th>
                    <th className="px-6 py-4 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredDataset.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">
                        لا يوجد جهات مسجلة تطابق بحثك حالياً
                      </td>
                    </tr>
                  ) : (
                    filteredDataset.map(item => (
                      <tr 
                        key={item.id} 
                        className={`hover:bg-blue-50/20 cursor-pointer transition-colors ${selectedItemForStatement?.id === item.id ? 'bg-blue-50/40 font-bold' : ''}`}
                        onClick={() => setSelectedItemForStatement(item)}
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900 text-base">{item.name}</div>
                          <span className="text-[10px] bg-gray-100 text-gray-500 font-bold px-2 py-0.5 rounded">
                            {activeSubTab === 'customers' ? 'زبون' : 'مورد'}
                          </span>
                        </td>
                        <td className="px-6 py-4 space-y-1">
                          {item.phone && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <Phone size={12} className="text-gray-400" />
                              <span>{item.phone}</span>
                            </div>
                          )}
                          {item.address && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <MapPin size={12} className="text-gray-400" />
                              <span className="truncate max-w-[150px]">{item.address}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className={`text-base font-black font-sans ${item.balance > 0 ? (activeSubTab === 'customers' ? 'text-rose-600' : 'text-emerald-600') : 'text-gray-800'}`}>
                            {item.balance.toLocaleString()} د.ل
                          </div>
                          <p className="text-[10px] text-gray-400 font-bold">
                            {item.balance > 0 
                              ? (activeSubTab === 'customers' ? 'مدين (مستحق لنا)' : 'دائن (مستحق له)') 
                              : 'مخلص بالكامل'
                            }
                          </p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={() => setSelectedItemForStatement(item)}
                              title="عرض كشف الحساب والنشاط للجهة"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                            >
                              <FileText size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeletePartner(item.id, item.name)}
                              title="حذف"
                              className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Action Form / Statement Side Column */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {isAddMode ? (
              <motion.div 
                key="add-form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 text-right"
              >
                <div className="flex items-center justify-between pb-3 border-b">
                  <h3 className="font-black text-lg text-gray-900">
                    {activeSubTab === 'customers' ? 'إنشاء حساب زبون' : 'إنشاء حساب مورد'}
                  </h3>
                  <button onClick={() => setIsAddMode(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                    <X size={18} />
                  </button>
                </div>
                
                <form onSubmit={handleCreatePartner} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 block">الاسم الكامل *</label>
                    <input 
                      type="text"
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm"
                      required
                      placeholder={activeSubTab === 'customers' ? "أدخل اسم الزبون..." : "أدخل اسم المورد / الشركة..."}
                      value={partnerForm.name}
                      onChange={(e) => setPartnerForm({...partnerForm, name: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 block">رقم الهاتف</label>
                    <input 
                      type="text"
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm text-left"
                      placeholder="07xxxxxxxxx"
                      value={partnerForm.phone}
                      onChange={(e) => setPartnerForm({...partnerForm, phone: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 block">البريد الإلكتروني (اختياري)</label>
                    <input 
                      type="email"
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm text-left"
                      placeholder="example@mail.com"
                      value={partnerForm.email}
                      onChange={(e) => setPartnerForm({...partnerForm, email: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 block">العنوان</label>
                    <input 
                      type="text"
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm"
                      placeholder="المحافظة - الشارع الرئيسي"
                      value={partnerForm.address}
                      onChange={(e) => setPartnerForm({...partnerForm, address: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 block">الرصيد الافتتاحي (د.ل)</label>
                    <input 
                      type="number"
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm"
                      placeholder="0"
                      value={partnerForm.initialBalance || ''}
                      onChange={(e) => setPartnerForm({...partnerForm, initialBalance: Number(e.target.value)})}
                    />
                    <p className="text-[10px] text-gray-400 italic">رصيد ديون سابق لتسجيله وتوليد قيد تلقائي</p>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-md focus:outline-none"
                  >
                    حفظ الحساب والبيانات
                  </button>
                </form>
              </motion.div>
            ) : selectedItemForStatement ? (
              <motion.div 
                key="statement"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6 text-right"
              >
                {/* Header info */}
                <div className="pb-4 border-b">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] bg-blue-50 text-blue-800 font-bold px-2 py-1 rounded">الملخص التجاري والمالي</span>
                    <button onClick={() => setSelectedItemForStatement(null)} className="p-1 hover:bg-gray-100 rounded">
                      <X size={16} />
                    </button>
                  </div>
                  <h3 className="font-black text-xl text-gray-900">{selectedItemForStatement.name}</h3>
                  <div className="mt-2 space-y-1 text-xs text-gray-500 font-sans">
                    {selectedItemForStatement.phone && <p>الهاتف: {selectedItemForStatement.phone}</p>}
                    {selectedItemForStatement.email && <p>البريد: {selectedItemForStatement.email}</p>}
                    {selectedItemForStatement.address && <p>العنوان: {selectedItemForStatement.address}</p>}
                  </div>
                </div>

                {/* Balances */}
                <div className="bg-gray-50 p-4 rounded-2xl flex flex-col justify-between gap-1.5">
                  <span className="text-xs text-gray-500 font-bold">الرصيد الحالي للديون</span>
                  <div className="flex items-baseline justify-between">
                    <span className={`text-2xl font-black font-sans ${selectedItemForStatement.balance > 0 ? (activeSubTab === 'customers' ? 'text-rose-600' : 'text-emerald-600') : 'text-gray-800'}`}>
                      {selectedItemForStatement.balance.toLocaleString()} د.ل
                    </span>
                    <span className="text-xs text-gray-400">
                      {selectedItemForStatement.balance > 0 
                        ? (activeSubTab === 'customers' ? 'ديون في ذمته' : 'حق له علينا') 
                        : 'خالي الديون'
                      }
                    </span>
                  </div>
                </div>

                {/* Settlement Form Toggle */}
                {isSettling ? (
                  <form onSubmit={handleSettleBalance} className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 space-y-3">
                    <h4 className="text-xs font-black text-blue-900">
                      {activeSubTab === 'customers' ? 'تسجيل دفعة مستلمة (دائن)' : 'تسجيل سداد مستحقات (مدين)'}
                    </h4>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-500 font-bold block">المبلغ المدفوع (د.ل) *</label>
                      <input 
                        type="number"
                        required
                        className="w-full px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm font-sans font-black"
                        placeholder="0"
                        value={settleAmount || ''}
                        onChange={(e) => setSettleAmount(Number(e.target.value))}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-500 font-bold block">اختيار الصندوق/الخزينة المستهدفة *</label>
                      <select 
                        required
                        className="w-full px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm"
                        value={settleTreasuryId}
                        onChange={(e) => setSettleTreasuryId(e.target.value)}
                      >
                        <option value="">-- حدد الحساب --</option>
                        {treasuries.map(t => (
                          <option key={t.id} value={t.id}>{t.name} (رصيد: {t.balance.toLocaleString()} د.ل)</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-500 font-bold block">التاريخ</label>
                      <input 
                        type="date"
                        className="w-full px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm text-left"
                        value={settleDate}
                        onChange={(e) => setSettleDate(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-500 font-bold block">ملاحظات / البيان</label>
                      <input 
                        type="text"
                        className="w-full px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm"
                        placeholder="رقم الوصل أو بيان الدَفعة..."
                        value={settleNotes}
                        onChange={(e) => setSettleNotes(e.target.value)}
                      />
                    </div>

                    <div className="flex gap-2">
                      <button 
                        type="submit" 
                        className="flex-1 py-2 bg-emerald-600 font-bold text-white rounded-lg text-xs hover:bg-emerald-700"
                      >
                        تأكيد وتسجيل
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setIsSettling(false)}
                        className="px-3 py-2 bg-gray-200 font-bold text-gray-700 rounded-lg text-xs"
                      >
                        إلغاء
                      </button>
                    </div>
                  </form>
                ) : (
                  <button 
                    onClick={() => {
                      setSettleAmount(0);
                      setIsSettling(true);
                    }}
                    className={`w-full py-3 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${activeSubTab === 'customers' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                  >
                    <Coins size={16} />
                    <span>{activeSubTab === 'customers' ? 'تسجيل وصل استلام دفعة مالية' : 'تسجيل سداد دفعة مالية للمورد'}</span>
                  </button>
                )}

                {/* Account Statement log */}
                <div>
                  <h4 className="text-xs font-black text-gray-400 mb-3 block flex items-center gap-1.5 pb-2 border-b">
                    <Clock size={14} />
                    <span>سجل النشاط وحركات كشف الحساب</span>
                  </h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {getPartnerStatementHistory().length === 0 ? (
                      <p className="text-xs text-center text-gray-400 py-6 italic">لا يوجد فواتير أو دفعات مالية مسجلة للجهة</p>
                    ) : (
                      getPartnerStatementHistory().map(hist => (
                        <div key={hist.refId + hist.type} className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 space-y-1 text-xs">
                          <div className="flex items-center justify-between text-[11px] text-gray-400">
                            <span>{hist.date}</span>
                            <span className="font-bold font-sans">#{hist.refId}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-800">{hist.label}</span>
                            <span className={`font-black font-sans text-sm ${
                              hist.type === 'sale' ? 'text-rose-500' :
                              hist.type === 'purchase' ? 'text-indigo-500' :
                              hist.type === 'receipt_settle' ? 'text-emerald-600 font-bold' :
                              hist.type === 'expense_settle' ? 'text-rose-600 font-bold' : 'text-gray-500'
                            }`}>
                              {hist.amount > 0 ? `${hist.amount.toLocaleString()} د.ل` : '-'}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-gray-50/50 p-8 rounded-3xl border border-dashed border-gray-200 text-center text-gray-400 italic"
              >
                يرجى النقر على أي {activeSubTab === 'customers' ? 'زبون' : 'مورد'} لعرض كشف حسابه الكامل والتفصيلي وإجراء عمليات السداد
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
