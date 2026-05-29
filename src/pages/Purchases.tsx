import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  Search, 
  Printer,
  Trash2,
  FileBox
} from 'lucide-react';
import { Product, Purchase, StockMovement, ChartAccount, FinancialTransaction, Treasury, Supplier } from '../types';

interface PurchasesProps {
  purchases: Purchase[];
  setPurchases: React.Dispatch<React.SetStateAction<Purchase[]>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setStockMovements: React.Dispatch<React.SetStateAction<StockMovement[]>>;
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  selectedActivityId?: string;
  activities?: any[];
}

export function Purchases({ 
  purchases, setPurchases, products, setProducts, setStockMovements,
  accounts, setAccounts, setFinancialTransactions, treasuries, setTreasuries,
  suppliers, setSuppliers,
  selectedActivityId = 'all',
  activities = []
}: PurchasesProps) {
  const [isAddMode, setIsAddMode] = useState(false);
  const [purchaseItems, setPurchaseItems] = useState<{product: Product, quantity: number, cost: number}[]>([]);
  const [supplierName, setSupplierName] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');
  const [paymentType, setPaymentType] = useState<'cash' | 'credit'>('cash');
  const [selectedTreasuryId, setSelectedTreasuryId] = useState<string>('');
  const [searchProduct, setSearchProduct] = useState('');
  const [purchaseActivityId, setPurchaseActivityId] = useState<string>('');

  const filteredPurchases = selectedActivityId !== 'all'
    ? purchases.filter(p => (p as any).activityId === selectedActivityId)
    : purchases;

  const addToPurchase = (product: Product) => {
    const existing = purchaseItems.find(item => item.product.id === product.id);
    if (existing) {
      setPurchaseItems(purchaseItems.map(item => 
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setPurchaseItems([...purchaseItems, { product, quantity: 1, cost: product.cost }]);
    }
  };

  const completePurchase = () => {
    const finalSuppName = selectedSupplierId
      ? (suppliers.find(s => s.id === selectedSupplierId)?.name || supplierName)
      : supplierName;

    if (purchaseItems.length === 0 || !finalSuppName) return alert('يرجى اختيار المورد والمنتجات');
    
    const finalActivityId = selectedActivityId !== 'all' ? selectedActivityId : (purchaseActivityId || undefined);
    if (selectedActivityId === 'all' && activities.length > 0 && !purchaseActivityId) {
      return alert('الرجاء اختيار الفرع/النشاط المسئول عن المشتريات لتوزيع التكلفة بشكل سليم');
    }

    const totalAmount = purchaseItems.reduce((sum, item) => sum + (item.cost * item.quantity), 0);
    const purchaseId = (purchases.length + 1).toString();
    const newPurchase: Purchase = {
      id: purchaseId,
      date: new Date().toLocaleDateString('ar-EG'),
      supplierId: selectedSupplierId || undefined,
      supplierName: finalSuppName,
      items: purchaseItems.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        cost: item.cost
      })),
      totalAmount,
      treasuryId: paymentType === 'cash' ? (selectedTreasuryId || undefined) : undefined,
      paymentType,
      ...({ activityId: finalActivityId } as any)
    };

    // --- Financial Integration ---
    const cashAcc = selectedTreasuryId ? accounts.find(a => a.id === selectedTreasuryId) : accounts.find(a => a.id === 'acc_1');
    const apAcc = accounts.find(a => a.id === 'acc_5');
    const inventoryAcc = accounts.find(a => a.id === 'acc_3');

    if (!apAcc || !inventoryAcc) {
      console.error('Missing system accounts for purchases');
    } else {
      const isLinked = paymentType === 'cash' ? !!selectedTreasuryId : true;
      const targetAccId = paymentType === 'cash' ? (cashAcc?.id || 'acc_1') : apAcc.id;
      const targetAccName = paymentType === 'cash' ? (cashAcc?.name || 'الخزينة (الصندوق)') : apAcc.name;

      const finTx: FinancialTransaction = {
        id: `purch-${purchaseId}-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        description: `فاتورة مشتريات #${purchaseId} - ${finalSuppName}`,
        referenceId: purchaseId,
        referenceType: 'purchase',
        totalDebit: totalAmount,
        totalCredit: totalAmount,
        isLinked,
        treasuryId: isLinked && paymentType === 'cash' ? selectedTreasuryId : undefined,
        entries: [
          { accountId: inventoryAcc.id, accountName: inventoryAcc.name, debit: totalAmount, credit: 0 },
          { accountId: targetAccId, accountName: targetAccName, debit: 0, credit: totalAmount },
        ]
      };

      setFinancialTransactions(prev => [finTx, ...prev]);

      // Update account balances
      setAccounts(prev => prev.map(acc => {
        if (acc.id === inventoryAcc.id) return { ...acc, balance: acc.balance + totalAmount };
        if (acc.id === targetAccId) {
          if (acc.type === 'asset') return { ...acc, balance: acc.balance - totalAmount };
          return { ...acc, balance: acc.balance + totalAmount }; // Liability increases
        }
        return acc;
      }));

      if (isLinked && paymentType === 'cash' && selectedTreasuryId) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === selectedTreasuryId ? { ...tr, balance: tr.balance - totalAmount } : tr
        ));
      }

      if (paymentType === 'credit' && selectedSupplierId) {
        setSuppliers(prev => prev.map(s => 
          s.id === selectedSupplierId ? { ...s, balance: s.balance + totalAmount } : s
        ));
      }
    }
    // ----------------------------

    // Increase stock levels
    const updatedProducts = products.map(p => {
      const pItem = purchaseItems.find(item => item.product.id === p.id);
      if (pItem) {
        return { ...p, stock: p.stock + pItem.quantity };
      }
      return p;
    });

    setProducts(updatedProducts);
    setPurchases([newPurchase, ...purchases]);

    // Record stock movements
    const movements: StockMovement[] = purchaseItems.map(item => ({
      id: `MOV-${Date.now()}-${item.product.id}`,
      productId: item.product.id,
      productName: item.product.name,
      type: 'in',
      quantity: item.quantity,
      reason: `شراء من ${finalSuppName} (فاتورة #${newPurchase.id})`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: 'المدير العام'
    }));
    setStockMovements(prev => [...movements, ...prev]);

    setPurchaseItems([]);
    setIsAddMode(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-sans">مسيرة المشتريات</h1>
          <p className="text-gray-500 mt-1">تتبع الوارد للمخازن. إجمالي العمليات: {filteredPurchases.length}</p>
        </div>
        <button 
          onClick={() => setIsAddMode(!isAddMode)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors shadow-sm"
        >
          {isAddMode ? 'رجوع للسجل' : 'عملية شراء (توريد) جديدة'}
        </button>
      </div>

      {isAddMode ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
           <h2 className="text-xl font-bold mb-6">تسجيل توريد منتجات</h2>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6 text-right">
                <div className="p-4 border border-red-100 bg-red-50/30 rounded-2xl min-h-[200px]">
                    <h3 className="font-bold flex items-center gap-2 mb-4 text-red-800">
                       <FileBox size={18} />
                       الأصناف الموردة ({purchaseItems.length})
                    </h3>
                    {purchaseItems.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 italic">
                         لا يوجد منتجات مختارة للتوريد
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {purchaseItems.map(item => (
                          <div key={item.product.id} className="flex items-center justify-between bg-white p-3 rounded-xl border border-red-50">
                             <div>
                               <p className="font-bold">{item.product.name}</p>
                               <span className="text-xs text-gray-500">الكمية: {item.quantity} | التكلفة: {item.cost} د.ل</span>
                             </div>
                             <div className="flex items-center gap-4">
                                <input 
                                  type="number" 
                                  className="w-16 p-1 border rounded text-center text-sm" 
                                  value={item.quantity}
                                  onChange={(e) => setPurchaseItems(purchaseItems.map(i => i.product.id === item.product.id ? {...i, quantity: Number(e.target.value)} : i))}
                                />
                                <button onClick={() => setPurchaseItems(purchaseItems.filter(i => i.product.id !== item.product.id))} className="text-red-505"><Trash2 size={16} /></button>
                             </div>
                          </div>
                        ))}
                      </div>
                    )}
                </div>

                <div className="space-y-4">
                   <div className="relative">
                      <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input 
                        type="text" 
                        placeholder="البحث عن منتج بالاسم..."
                        className="w-full pr-10 pl-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-red-100"
                        value={searchProduct}
                        onChange={(e) => setSearchProduct(e.target.value)}
                      />
                   </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-40 overflow-y-auto">
                      {products.filter(p => p.name.includes(searchProduct)).map(p => (
                        <button key={p.id} onClick={() => addToPurchase(p)} className="p-3 border rounded-xl hover:bg-red-50 text-right text-sm font-bold flex justify-between items-center transition-all hover:border-red-300">
                          <span>{p.name}</span>
                          <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-500">{p.stock} متوفر</span>
                        </button>
                      ))}
                   </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-gray-50 p-6 rounded-2xl space-y-4 text-right">
                   <h3 className="font-bold">بيانات المورد والشحن</h3>
                   <div className="space-y-2">
                     <label className="text-xs text-gray-400 font-bold block">اسم المورد المسجل (اختياري)</label>
                     <select 
                       value={selectedSupplierId}
                       onChange={(e) => {
                         const val = e.target.value;
                         setSelectedSupplierId(val);
                         if (val) {
                           const found = suppliers.find(s => s.id === val);
                           if (found) setSupplierName(found.name);
                         }
                       }}
                       className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm mb-2"
                     >
                       <option value="">-- مورد نقدي عام / كتابة يدوية --</option>
                       {suppliers.map(s => (
                         <option key={s.id} value={s.id}>{s.name} ({s.phone || 'بدون هاتف'})</option>
                       ))}
                     </select>
                     <label className="text-xs text-gray-450 font-bold block">اسم المورد اليدوي</label>
                     <input 
                      type="text" 
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm" 
                      placeholder="اسم المورد..."
                      value={supplierName}
                      onChange={(e) => setSupplierName(e.target.value)}
                     />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs text-gray-500 font-bold block">نوع الدفع</label>
                      <select 
                       value={paymentType}
                       onChange={(e) => setPaymentType(e.target.value as 'cash' | 'credit')}
                       className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm"
                      >
                        <option value="cash">نقدي (Cash)</option>
                        <option value="credit">آجل (On Credit)</option>
                      </select>
                    </div>
                    {paymentType === 'cash' && (
                      <div className="space-y-2">
                        <label className="text-xs text-red-600 font-black block italic">الصرف من خزينة (اختياري)</label>
                        <select 
                          value={selectedTreasuryId}
                          onChange={(e) => setSelectedTreasuryId(e.target.value)}
                          className={`w-full px-4 py-2 bg-white border rounded-lg text-sm outline-none transition-all ${!selectedTreasuryId ? 'border-red-200 bg-red-50/20 shadow-sm shadow-red-100' : 'border-gray-200 focus:border-red-500'}`}
                        >
                          <option value="">-- اتركها معلقة --</option>
                          {treasuries.map(tr => (
                            <option key={tr.id} value={tr.id}>{tr.name} ({tr.balance.toLocaleString()} د.ل)</option>
                          ))}
                        </select>
                        {!selectedTreasuryId && <p className="text-[10px] text-red-500 font-black italic">! ستُرك العملية معلقة في الجرس لربطها لاحقاً</p>}
                      </div>
                    )}
                    {selectedActivityId === 'all' && activities.length > 0 && (
                      <div className="space-y-2">
                        <label className="text-xs text-gray-500 font-black block text-red-600">تسجيل توريد لحساب فرع</label>
                        <select
                          value={purchaseActivityId}
                          onChange={(e) => setPurchaseActivityId(e.target.value)}
                          className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-red-100 outline-none"
                        >
                          <option value="">-- اختر الفرع المستورد --</option>
                          {activities.map(act => (
                            <option key={act.id} value={act.id}>
                              {act.type === 'retail' ? '🏬' : act.type === 'workshop' ? '🔧' : '📦'} {act.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                   <div className="pt-4 border-t border-gray-200 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>إجمالي التكلفة</span>
                        <span className="font-bold text-red-600">{purchaseItems.reduce((sum, item) => sum + (item.cost * item.quantity), 0).toLocaleString()} د.ل</span>
                      </div>
                   </div>
                   <button 
                    onClick={completePurchase}
                    className="w-full py-3.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-shadow transition-colors shadow-lg shadow-red-100"
                   >
                      تأكيد التوريد وتحديث المخزن
                   </button>
                </div>
              </div>
           </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden text-right">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                  <th className="px-6 py-4 text-right">رقم العملية</th>
                  <th className="px-6 py-4 text-right">المورد</th>
                  <th className="px-6 py-4 text-right">الفرع المورد إليه</th>
                  <th className="px-6 py-4 text-right">التاريخ</th>
                  <th className="px-6 py-4 text-right">المبلغ الإجمالي</th>
                  <th className="px-6 py-4 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-sans">
                 {filteredPurchases.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic text-lg">
                        لا توجد عمليات شراء مسجلة في هذا الفرع
                      </td>
                    </tr>
                 ) : (
                    filteredPurchases.map(p => (
                       <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-bold">#P-{p.id}</td>
                          <td className="px-6 py-4">{p.supplierName}</td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-1 bg-red-50 text-red-700 dark:bg-slate-800 dark:text-red-300 rounded-lg text-xs font-black">
                              {activities.find(a => a.id === (p as any).activityId)?.name || 'عام / مجمع'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-500">{p.date}</td>
                          <td className="px-6 py-4 font-bold text-red-600">{p.totalAmount.toLocaleString()} د.ل</td>
                          <td className="px-6 py-4 text-center">
                             <button className="p-2 text-gray-400 hover:text-blue-600 rounded-lg">
                                <Printer size={16} />
                             </button>
                          </td>
                       </tr>
                    ))
                 )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
