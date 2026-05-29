import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Minus,
  Search, 
  ChevronRight, 
  ChevronLeft, 
  Printer,
  Calendar,
  User as UserIcon,
  Trash2,
  Barcode,
  ShoppingBag,
  Bell,
  MessageSquare,
  Check,
  Percent,
  RefreshCw,
  Clock,
  QrCode,
  FileCheck,
  ArrowRight
} from 'lucide-react';
import { Product, Sale, StockMovement, ChartAccount, FinancialTransaction, Treasury, Customer, getCurrency } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SalesProps {
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setStockMovements: React.Dispatch<React.SetStateAction<StockMovement[]>>;
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  selectedActivityId?: string;
  activities?: any[];
}

export function Sales({ 
  sales, setSales, products, setProducts, setStockMovements,
  accounts, setAccounts, setFinancialTransactions, treasuries, setTreasuries,
  customers, setCustomers,
  selectedActivityId = 'all',
  activities = []
}: SalesProps) {
  const currency = getCurrency();
  // Modes: 'pos' is the advanced checkout. 'history' is the completed bills log.
  const [viewMode, setViewMode] = useState<'pos' | 'history'>('pos');
  
  // Active state inputs trackers
  const [activeInput, setActiveInput] = useState<'barcode' | 'received' | 'discount'>('barcode');
  
  // States matching the uploaded layout
  const [cart, setCart] = useState<{product: Product, quantity: number}[]>([]);
  const [barcodeQuery, setBarcodeQuery] = useState('');
  const [discountInput, setDiscountInput] = useState('0');
  const [isPercentDiscount, setIsPercentDiscount] = useState(false);
  
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'mowicash' | 'taqseem' | 'onepay' | 'buserpay' | 'edfaley'>('cash');
  const [receivedAmount, setReceivedAmount] = useState('0');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customerName, setCustomerName] = useState('عميل نقدي عام');
  const [selectedTreasuryId, setSelectedTreasuryId] = useState<string>('');
  const [saleActivityId, setSaleActivityId] = useState<string>('');
  
  // Live ticking clock for dates
  const [currentTime, setCurrentTime] = useState(new Date());

  // Receipt modal representation
  const [activePrintedInvoice, setActivePrintedInvoice] = useState<Sale | null>(null);
  const [invoicePrintModalOpen, setInvoicePrintModalOpen] = useState(false);

  // References to input elements for real focusing
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const receivedInputRef = useRef<HTMLInputElement>(null);
  const discountInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync default treasury if not selected
  useEffect(() => {
    if (treasuries.length > 0 && !selectedTreasuryId) {
      const def = treasuries.find(t => t.isDefault) || treasuries[0];
      setSelectedTreasuryId(def.id);
    }
  }, [treasuries, selectedTreasuryId]);

  // Sync default activity if not selected
  useEffect(() => {
    if (activities.length > 0 && !saleActivityId) {
      setSaleActivityId(activities[0].id);
    }
  }, [activities, saleActivityId]);

  const filteredSales = selectedActivityId !== 'all'
    ? sales.filter(s => (s as any).activityId === selectedActivityId)
    : sales;

  // Formatted date text
  const dateFormatted = currentTime.toISOString().split('T')[0];
  const timeFormatted = currentTime.toTimeString().split(' ')[0].substring(0, 5).replace(':', '');

  // Add Item to sale cart
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert('المنتج المختار غير متوفر حالياً بالمخزن الاستراتيجي');
      return;
    }
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        alert(`عذراً! تجاوزت رصيد الجرد المتاح (${product.stock} ${product.unit})`);
        return;
      }
      setCart(cart.map(item => 
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const updateCartQty = (productId: string, delta: number) => {
    const item = cart.find(x => x.product.id === productId);
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    if (newQty > item.product.stock) {
      alert(`الكمية تفوق الرصيد الحالي بالمستودع: ${item.product.stock}`);
      return;
    }
    setCart(cart.map(x => x.product.id === productId ? { ...x, quantity: newQty } : x));
  };

  // Computations
  const subtotalAmount = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const totalCostOfCart = cart.reduce((sum, item) => sum + (item.product.cost * item.quantity), 0);

  const parsedDiscount = parseFloat(discountInput) || 0;
  const discountVal = isPercentDiscount 
    ? (subtotalAmount * parsedDiscount / 100) 
    : parsedDiscount;

  const finalTotalAmount = Math.max(0, subtotalAmount - discountVal);

  const parsedReceived = parseFloat(receivedAmount) || 0;
  // If payment is anything other than cash, assume paid total
  const actualAmountReceived = paymentMethod === 'cash' ? parsedReceived : finalTotalAmount;
  const remainingValue = Math.max(0, actualAmountReceived - finalTotalAmount);

  // Search product via scanner text box or tactile keys
  const handleBarcodeSearch = () => {
    if (!barcodeQuery.trim()) return;
    // Find product matching ID or parts of code or name
    const found = products.find(p => 
      p.id.toLowerCase() === barcodeQuery.toLowerCase().trim() ||
      p.name.toLowerCase().includes(barcodeQuery.toLowerCase().trim())
    );
    if (found) {
      addToCart(found);
      setBarcodeQuery('');
      // Vibrate if mobile supported for real scanner feeling
      if (navigator.vibrate) navigator.vibrate(60);
    } else {
      alert(`عذراً، لم يتم العثور على الباركود أو السلعة: "${barcodeQuery}"`);
    }
  };

  // Keyboard Click handler
  const handleKeypadPress = (key: string) => {
    if (activeInput === 'barcode') {
      if (key === 'Enter') {
        handleBarcodeSearch();
      } else if (key === 'C' || key === '00' && barcodeQuery === '') {
        setBarcodeQuery('');
      } else {
        setBarcodeQuery(prev => prev + key);
      }
    } else if (activeInput === 'received') {
      if (key === 'Enter') {
        // Blur or toggle back to barcode
        setActiveInput('barcode');
        barcodeInputRef.current?.focus();
      } else if (key === 'C') {
        setReceivedAmount('0');
      } else {
        setReceivedAmount(prev => {
          if (prev === '0' && key !== '.') return key;
          return prev + key;
        });
      }
    } else if (activeInput === 'discount') {
      if (key === 'Enter') {
        setActiveInput('barcode');
        barcodeInputRef.current?.focus();
      } else if (key === 'C') {
        setDiscountInput('0');
      } else {
        setDiscountInput(prev => {
          if (prev === '0' && key !== '.') return key;
          return prev + key;
        });
      }
    }
  };

  // Increment quick notes (+10 / +50)
  const handleQuickIncrement = (val: number) => {
    setReceivedAmount(prev => {
      const current = parseFloat(prev) || 0;
      return (current + val).toString();
    });
  };

  // Complete Active POS Sale
  const handleCompleteSale = (autoPrint = true) => {
    if (cart.length === 0) {
      alert('نقطة البيع فارغة! يرجى إدخال أو سحب سلع للبدء');
      return;
    }

    if (paymentMethod === 'cash' && parsedReceived < finalTotalAmount) {
      const confirmCredit = window.confirm(`المبلغ المستلم (${parsedReceived.toLocaleString()} ) أقل من المطلوب (${finalTotalAmount.toLocaleString()} ). هل ترغب في تسجيل الفاتورة كـ آجل المتبقي بالكامل ومتابعة المعاملة ماليًا؟`);
      if (!confirmCredit) return;
    }

    const finalActivityId = selectedActivityId !== 'all' ? selectedActivityId : (saleActivityId || undefined);
    const selectedCust = customers.find(c => c.id === selectedCustomerId);
    const finalCustName = selectedCust ? selectedCust.name : (customerName || 'عميل نقدي عام');

    const saleId = `INV-${Date.now().toString().slice(-6)}`;
    const newSale: Sale = {
      id: saleId,
      date: new Date().toLocaleDateString('ar-EG'),
      customerId: selectedCustomerId || undefined,
      customerName: finalCustName,
      items: cart.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price
      })),
      totalAmount: finalTotalAmount,
      treasuryId: paymentMethod === 'cash' ? (selectedTreasuryId || undefined) : undefined,
      paymentType: paymentMethod === 'cash' ? 'cash' : 'credit',
      ...({ 
        activityId: finalActivityId,
        discountValue: discountVal,
        receivedAmount: actualAmountReceived,
        changeAmount: remainingValue,
        paymentTag: paymentMethod
      } as any)
    };

    // --- Financial Account Integration ERP ---
    const cashAcc = selectedTreasuryId ? accounts.find(a => a.id === selectedTreasuryId) : accounts.find(a => a.id === 'acc_1');
    const arAcc = accounts.find(a => a.id === 'acc_4');
    const salesAcc = accounts.find(a => a.id === 'acc_7');
    const inventoryAcc = accounts.find(a => a.id === 'acc_3');
    const cogsAcc = accounts.find(a => a.id === 'acc_8');

    if (arAcc && salesAcc && inventoryAcc && cogsAcc) {
      const isLinked = paymentMethod === 'cash' ? !!selectedTreasuryId : true;
      const targetAccId = paymentMethod === 'cash' ? (cashAcc?.id || 'acc_1') : arAcc.id;
      const targetAccName = paymentMethod === 'cash' ? (cashAcc?.name || 'الخزينة (الصندوق)') : arAcc.name;

      const finTx: FinancialTransaction = {
        id: `sale-${saleId}-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        description: `فاتورة كاشير مبيعات سريعة #${saleId} - لـ ${finalCustName}`,
        referenceId: saleId,
        referenceType: 'sale',
        totalDebit: finalTotalAmount + totalCostOfCart,
        totalCredit: finalTotalAmount + totalCostOfCart,
        isLinked,
        treasuryId: isLinked && paymentMethod === 'cash' ? selectedTreasuryId : undefined,
        entries: [
          { accountId: targetAccId, accountName: targetAccName, debit: finalTotalAmount, credit: 0 },
          { accountId: salesAcc.id, accountName: salesAcc.name, debit: 0, credit: finalTotalAmount },
          { accountId: cogsAcc.id, accountName: cogsAcc.name, debit: totalCostOfCart, credit: 0 },
          { accountId: inventoryAcc.id, accountName: inventoryAcc.name, debit: 0, credit: totalCostOfCart },
        ]
      };

      setFinancialTransactions(prev => [finTx, ...prev]);

      // Adjust ledger accounts
      setAccounts(prev => prev.map(acc => {
        if (acc.id === targetAccId) return { ...acc, balance: acc.balance + finalTotalAmount };
        if (acc.id === salesAcc.id) return { ...acc, balance: acc.balance + finalTotalAmount };
        if (acc.id === cogsAcc.id) return { ...acc, balance: acc.balance + totalCostOfCart };
        if (acc.id === inventoryAcc.id) return { ...acc, balance: acc.balance - totalCostOfCart };
        return acc;
      }));

      if (isLinked && paymentMethod === 'cash' && selectedTreasuryId) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === selectedTreasuryId ? { ...tr, balance: tr.balance + finalTotalAmount } : tr
        ));
      }

      if (paymentMethod !== 'cash' && selectedCustomerId) {
        setCustomers(prev => prev.map(c => 
          c.id === selectedCustomerId ? { ...c, balance: c.balance + finalTotalAmount } : c
        ));
      }
    }

    // Update global products stock levels
    const updatedProducts = products.map(p => {
      const cartItem = cart.find(item => item.product.id === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
      }
      return p;
    });
    setProducts(updatedProducts);

    // Save sales
    const updatedSales = [newSale, ...sales];
    setSales(updatedSales);
    localStorage.setItem('sales', JSON.stringify(updatedSales));

    // Record warehouse stock movement log
    const movements: StockMovement[] = cart.map(item => ({
      id: `MOV-POS-${Date.now()}-${item.product.id}`,
      productId: item.product.id,
      productName: item.product.name,
      type: 'out',
      quantity: item.quantity,
      reason: `صرف مبيعات كاشير معتمد (فاتورة #${saleId})`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: 'أمين الصندوق'
    }));
    setStockMovements(prev => [...movements, ...prev]);

    // Track inside audit system logs
    const savedLogs = JSON.parse(localStorage.getItem('mfg_system_logs') || '[]');
    const newLog = {
      id: `LOG-POS-${Date.now()}`,
      type: 'finance',
      message: `تم إصدار فاتورة مبيعات كاشير وحوسبة ضرائب للعميل (${finalCustName}) بقيمة إجمالية (${finalTotalAmount.toLocaleString()} ) لعدد (${cart.length}) سلع.`,
      date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG'),
      user: 'الكاشير المناوب',
      severity: 'success'
    };
    localStorage.setItem('mfg_system_logs', JSON.stringify([newLog, ...savedLogs]));

    // Show Printable Cashier Receipt right away
    if (autoPrint) {
      setActivePrintedInvoice(newSale);
      setInvoicePrintModalOpen(true);
    }

    // Reset checkout forms
    setCart([]);
    setDiscountInput('0');
    setReceivedAmount('0');
    setBarcodeQuery('');
    setCustomerName('عميل نقدي عام');
    setSelectedCustomerId('');
  };

  const deleteSaleInvoice = (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الفاتورة وإلغاء قيودها المحاسبية؟')) return;
    const target = sales.find(s => s.id === id);
    if (!target) return;

    // Refund stocks
    const restoredProducts = products.map(p => {
      const returnedItem = target.items.find(item => item.productId === p.id);
      if (returnedItem) {
        return { ...p, stock: p.stock + returnedItem.quantity };
      }
      return p;
    });
    setProducts(restoredProducts);

    const filtered = sales.filter(s => s.id !== id);
    setSales(filtered);
    localStorage.setItem('sales', JSON.stringify(filtered));
  };

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      
      {/* Tab selection menu */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-white border border-gray-100 p-4 rounded-3xl gap-4 shadow-sm no-print">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <ShoppingCart size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900">نقطة البيع السريعة وسند المقابلة</h1>
            <p className="text-xs text-gray-405 font-bold mt-0.5">تحرير الفواتير للعملاء، الأرشفة، والربط بالخزينة وباركود المعرض</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button 
            onClick={() => setViewMode('pos')}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              viewMode === 'pos' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-100' 
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            📊 لوحة الكاشير POS
          </button>
          <button 
            onClick={() => setViewMode('history')}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              viewMode === 'history' 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-100' 
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            📜 سجل الفواتير والمرحلات
          </button>
        </div>
      </div>

      {viewMode === 'pos' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
          
          {/* ====================================================
              LEFT COLUMN - TOTALS, DISCOUNTS, PAYMENTS & CHECKOUT
             ==================================================== */}
          <div className="lg:col-span-5 bg-white border border-gray-100 rounded-[2.5rem] p-6 shadow-sm flex flex-col justify-between space-y-5">
            
            {/* Live date-time Header bar */}
            <div className="bg-slate-950 border text-white font-semibold rounded-2xl px-4 py-3 flex justify-between items-center text-xs">
              <span className="font-mono text-gray-300 font-bold">{dateFormatted}</span>
              <span className="bg-slate-800 text-blue-400 px-2 py-1 rounded font-mono font-bold tracking-widest flex items-center gap-1">
                <Clock size={12} />
                {timeFormatted}
              </span>
            </div>

            {/* Total Box */}
            <div className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-[2rem] p-5 text-center shadow-lg shadow-emerald-50 border-4 border-emerald-50 flex flex-col justify-center transition-all">
              <span className="text-xs font-black text-emerald-100 uppercase tracking-widest">الجمالي</span>
              <h2 className="text-3xl font-black mt-2 font-mono">
                {finalTotalAmount.toLocaleString()} <span className="text-xs font-bold text-emerald-100">{currency}</span>
              </h2>
            </div>

            {/* Discount Card */}
            <div className="bg-gray-50/75 border border-gray-200/65 rounded-2xl p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800">الخصم الممنوح</span>
                <div className="flex items-center gap-1.5 bg-white border px-2 py-1 rounded-lg">
                  <input 
                    type="checkbox" 
                    id="discount_percent_check" 
                    checked={isPercentDiscount}
                    onChange={(e) => setIsPercentDiscount(e.target.checked)}
                    className="w-3.5 h-3.5 text-blue-600 cursor-pointer rounded"
                  />
                  <label htmlFor="discount_percent_check" className="text-[10px] text-gray-450 font-black flex items-center gap-0.5 cursor-pointer select-none">نسبة مئوية %</label>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input 
                  type="text" 
                  ref={discountInputRef}
                  value={discountInput}
                  onFocus={() => {
                    setActiveInput('discount');
                    // auto select all text for easier typing on touch screen
                    discountInputRef.current?.select();
                  }}
                  onChange={(e) => setDiscountInput(e.target.value.replace(/[^0-9.]/g, ''))}
                  className={`w-full text-center font-mono font-black py-2.5 bg-white border rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-blue-100 ${
                    activeInput === 'discount' ? 'border-blue-600 ring-2 ring-blue-50' : 'border-gray-200'
                  }`}
                />
              </div>

              <div className="flex justify-between text-[10px] font-bold text-gray-400">
                <span>قيمة الخصم المطروح:</span>
                <span className="font-mono text-gray-650">{discountVal.toLocaleString()} {currency}</span>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="space-y-2">
              <span className="text-xs font-black text-slate-800 block">الدفع طريقة الدفع</span>
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2">
                <button 
                  onClick={() => setPaymentMethod('cash')}
                  className={`py-2 px-1 text-center rounded-xl text-[11px] font-black cursor-pointer border transition-all ${
                    paymentMethod === 'cash' 
                      ? 'bg-slate-950 border-slate-950 text-white shadow' 
                      : 'bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200'
                  }`}
                >
                  💵 نقدي
                </button>
                <button 
                  onClick={() => setPaymentMethod('edfaley')}
                  className={`py-2 px-1 text-center rounded-xl text-[11px] font-black cursor-pointer border transition-all ${
                    paymentMethod === 'edfaley' 
                      ? 'bg-slate-950 border-slate-950 text-white shadow' 
                      : 'bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200'
                  }`}
                >
                  ادفع لي
                </button>
                <button 
                  onClick={() => setPaymentMethod('mowicash')}
                  className={`py-2 px-1 text-center rounded-xl text-[11px] font-black cursor-pointer border transition-all ${
                    paymentMethod === 'mowicash' 
                      ? 'bg-slate-950 border-slate-950 text-white shadow' 
                      : 'bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200'
                  }`}
                >
                  موي كاش
                </button>
                <button 
                  onClick={() => setPaymentMethod('taqseem')}
                  className={`py-2 px-1 text-center rounded-xl text-[11px] font-black cursor-pointer border transition-all ${
                    paymentMethod === 'taqseem' 
                      ? 'bg-slate-950 border-slate-950 text-white shadow' 
                      : 'bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200'
                  }`}
                >
                  تحويل
                </button>
                <button 
                  onClick={() => setPaymentMethod('onepay')}
                  className={`py-2 px-1 text-center rounded-xl text-[11px] font-black cursor-pointer border transition-all ${
                    paymentMethod === 'onepay' 
                      ? 'bg-slate-950 border-slate-950 text-white shadow' 
                      : 'bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200'
                  }`}
                >
                  ون باي
                </button>
                <button 
                  onClick={() => setPaymentMethod('buserpay')}
                  className={`py-2 px-1 text-center rounded-xl text-[11px] font-black cursor-pointer border transition-all ${
                    paymentMethod === 'buserpay' 
                      ? 'bg-slate-950 border-slate-950 text-white shadow' 
                      : 'bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200'
                  }`}
                >
                  بسر باي
                </button>
                <button 
                  onClick={() => setPaymentMethod('card')}
                  className={`py-2 px-1 text-center rounded-xl text-[11px] font-black cursor-pointer border transition-all ${
                    paymentMethod === 'card' 
                      ? 'bg-slate-950 border-slate-950 text-white shadow' 
                      : 'bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200'
                  }`}
                >
                  💳 بطاقات
                </button>
              </div>

              {/* Division buttons */}
              <button className="w-full py-2 bg-slate-100 hover:bg-slate-150 text-[11px] font-bold text-slate-800 rounded-xl mt-1.5 transition-colors text-center border font-sans cursor-pointer no-print">
                تقسيم الدفع وطرق الدعم اللوجستي
              </button>
            </div>

            {/* Received Amount Block */}
            <div className="bg-gray-50/75 border rounded-2xl p-4 space-y-3.5">
              <span className="text-xs font-black text-slate-800 block">المبلغ المستلم</span>
              <input 
                type="text" 
                ref={receivedInputRef}
                value={receivedAmount}
                onFocus={() => {
                  setActiveInput('received');
                  receivedInputRef.current?.select();
                }}
                onChange={(e) => setReceivedAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                className={`w-full text-center font-mono font-black py-2.5 bg-white border rounded-xl text-xl focus:outline-none focus:ring-2 focus:ring-blue-105 ${
                  activeInput === 'received' ? 'border-blue-600 ring-2 ring-blue-50' : 'border-gray-200'
                }`}
              />
              
              {/* Quick increment buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => handleQuickIncrement(10)} 
                  className="py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl text-center text-xs transition-colors cursor-pointer"
                >
                  ثمّ +10 ({currency})
                </button>
                <button 
                  onClick={() => handleQuickIncrement(50)} 
                  className="py-2.5 bg-slate-700 hover:bg-slate-800 text-white font-extrabold rounded-xl text-center text-xs transition-colors cursor-pointer"
                >
                  ثمّ +50 ({currency})
                </button>
              </div>
            </div>

            {/* Change Remaining Box */}
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-3 text-center">
              <span className="text-[10px] font-black text-emerald-700">المتبقي</span>
              <h3 className="text-xl font-bold font-sans text-emerald-950 mt-1 font-mono">
                {remainingValue.toLocaleString()} <span className="text-[10px] font-bold">{currency}</span>
              </h3>
            </div>

            {/* Quick configuration: Customer & activity */}
            <div className="border border-dashed border-gray-200 pt-3 space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block font-bold">الزبون المسجل</label>
                  <select 
                    value={selectedCustomerId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedCustomerId(val);
                      if (val) {
                        const found = customers.find(c => c.id === val);
                        if (found) setCustomerName(found.name);
                      }
                    }}
                    className="w-full mt-1 px-2.5 py-1.5 bg-slate-50 border rounded-lg text-[10px] font-bold"
                  >
                    <option value="">زبون نقدي عام</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 block font-bold">تسجيل بالفرع / النشاط</label>
                  <select
                    value={saleActivityId}
                    onChange={(e) => setSaleActivityId(e.target.value)}
                    className="w-full mt-1 px-2.5 py-1.5 bg-slate-50 border rounded-lg text-[10px] font-bold"
                  >
                    {activities.map(act => (
                      <option key={act.id} value={act.id}>{act.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Action Checkout buttons */}
            <div className="grid grid-cols-12 gap-3 pt-2">
              <button 
                onClick={() => handleCompleteSale(true)}
                className="col-span-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs transition-shadow shadow hover:shadow-md cursor-pointer flex items-center justify-center gap-1.5 text-center"
              >
                <Check size={16} /> إتمام البيع 
              </button>
              <button 
                onClick={() => handleCompleteSale(true)}
                className="col-span-4 py-3.5 bg-white border border-gray-200 text-slate-800 rounded-2xl font-black text-xs hover:bg-gray-50 cursor-pointer flex items-center justify-center gap-1 transition-all"
                title="إتمام وطباعة الوصل للزبون"
              >
                <Printer size={15} /> طباعة
              </button>
            </div>

          </div>

          {/* ====================================================
              RIGHT COLUMN - PRODUCTS BASKET & INTERACTIVE KEYPAD
             ==================================================== */}
          <div className="lg:col-span-7 bg-white border border-gray-100 rounded-[2.5rem] p-6 shadow-sm flex flex-col justify-between space-y-5">
            
            {/* Basket list section */}
            <div className="space-y-3 flex-1 flex flex-col">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-sm font-black text-slate-900">المنتجات الفواتير</span>
                <span className="text-xs font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                  عدد المنتجات: <span className="font-mono">{cart.length}</span>
                </span>
              </div>

              {/* Basket list Table / empty illustration */}
              <div className="flex-1 min-h-[180px] max-h-[290px] overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-6 space-y-3.5">
                    <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center border border-slate-100 p-2 shadow-inner">
                      <ShoppingBag size={30} className="stroke-[1.5]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-800">لا توجد منتجات مضافة</h4>
                      <p className="text-[10px] text-gray-400 mt-1 font-bold">امسح كود المنتج أو اختر من القائمة لبدء البيع السريع</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 mt-1">
                    {cart.map((item) => (
                      <div key={item.product.id} className="flex items-center justify-between bg-slate-50/70 p-3 rounded-2xl border border-gray-100 text-xs">
                        <div className="flex-1 space-y-1">
                          <p className="font-extrabold text-slate-900">{item.product.name}</p>
                          <div className="flex items-center gap-1.5 text-[10px] text-gray-450">
                            <span className="font-mono font-bold bg-white border px-1.5 py-0.5 rounded text-gray-700">الكود: {item.product.id}</span>
                            <span className="font-mono">{item.product.price.toLocaleString()} {currency} / {item.product.unit}</span>
                          </div>
                        </div>

                        {/* Adjust qty & price */}
                        <div className="flex items-center gap-5">
                          <div className="flex items-center bg-white border rounded-xl overflow-hidden p-0.5 shadow-sm">
                            <button 
                              onClick={() => updateCartQty(item.product.id, -1)}
                              className="p-1 px-2 hover:bg-gray-100 text-gray-600 font-bold transition-colors cursor-pointer"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="font-mono font-black px-3 text-slate-900 text-xs">{item.quantity}</span>
                            <button 
                              onClick={() => updateCartQty(item.product.id, 1)}
                              className="p-1 px-2 hover:bg-gray-100 text-gray-600 font-bold transition-colors cursor-pointer"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          <span className="font-sans font-black text-slate-950 w-20 text-left font-mono">
                            {(item.product.price * item.quantity).toLocaleString()} {currency}
                          </span>

                          <button 
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-2 text-red-100 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all cursor-pointer shadow-sm"
                            title="إلغاء الخيار"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick touchscreen products select bar */}
            {products.length > 0 && (
              <div className="border-t border-dashed border-gray-200 pt-3 space-y-2">
                <span className="text-[10px] font-black text-gray-400 block pb-1">أو حدد باللمس سلع سريعة (Fast Selector)</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {products.slice(0, 4).map(p => (
                    <button 
                      key={p.id}
                      onClick={() => addToCart(p)}
                      className="p-2 border border-blue-50 bg-blue-50/10 hover:bg-blue-50/40 rounded-xl text-right text-[10px] font-black cursor-pointer transition-all hover:border-blue-200"
                    >
                      <div className="truncate text-slate-900">{p.name}</div>
                      <div className="font-mono text-blue-700 mt-0.5">{p.price.toLocaleString()} {currency}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Barcode scanner box "المسح أو الإدخال" */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3">
              <span className="text-[11px] font-black text-slate-800 flex items-center gap-1">
                <Barcode size={14} className="text-slate-900" />
                رقم كود المنتج الباركود
              </span>

              {/* Box mimicking picture's customized input */}
              <div className="relative">
                <input 
                  type="text" 
                  ref={barcodeInputRef}
                  value={barcodeQuery}
                  onFocus={() => {
                    setActiveInput('barcode');
                    barcodeInputRef.current?.select();
                  }}
                  onChange={(e) => setBarcodeQuery(e.target.value)}
                  placeholder="ضع مؤشر الباركود هنا للسحب التلقائي..."
                  onKeyDown={(e) => e.key === 'Enter' && handleBarcodeSearch()}
                  className={`w-full text-center pr-10 pl-4 py-3 bg-white border rounded-xl text-base font-bold font-sans tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-100 ${
                    activeInput === 'barcode' ? 'border-blue-600 ring-2 ring-blue-50' : 'border-gray-200'
                  }`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300">
                  ⚡
                </span>
                
                {barcodeQuery && (
                  <button 
                    onClick={() => setBarcodeQuery('')}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Action Buttons beneath scan area */}
              <div className="grid grid-cols-2 gap-3 font-sans text-xs">
                <button 
                  onClick={handleBarcodeSearch}
                  className="py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-black text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                >
                  <Search size={14} /> البحث الفوري
                </button>
                <button 
                  onClick={() => {
                    // Quick F2 trigger
                    if (products.length > 0) addToCart(products[0]);
                  }}
                  className="py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-black text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                >
                  بحث سريع F2
                </button>
              </div>
            </div>

            {/* Tactile Touch screen Numeric Keypad */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-gray-400 block px-1">لوحة المفاتيح الرقمية (Touch Screen Keypad)</span>
              <div className="grid grid-cols-3 gap-2 font-mono">
                {['9', '8', '7', '4', '5', '6', '1', '2', '3'].map((key) => (
                  <button 
                    key={key}
                    type="button"
                    onClick={() => handleKeypadPress(key)}
                    className="py-3 bg-gray-50 hover:bg-slate-100 text-slate-800 text-lg rounded-xl font-extrabold cursor-pointer border hover:shadow-xs transition-all active:scale-95"
                  >
                    {key}
                  </button>
                ))}
                
                {/* Special fourth row */}
                <button 
                  onClick={() => handleKeypadPress('C')}
                  className="py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 text-lg rounded-xl font-extrabold cursor-pointer border border-rose-150 transition-all active:scale-95 text-center"
                >
                  00 (مسح)
                </button>
                <button 
                  onClick={() => handleKeypadPress('.')}
                  className="py-3 bg-gray-50 hover:bg-slate-100 text-slate-800 text-lg rounded-xl font-extrabold cursor-pointer border transition-all active:scale-95"
                >
                  .
                </button>
                <button 
                  onClick={() => handleKeypadPress('Enter')}
                  className="py-3 bg-emerald-500 hover:bg-emerald-650 text-white text-base rounded-xl font-black cursor-pointer border border-emerald-600 transition-all active:scale-95 uppercase tracking-wide flex items-center justify-center gap-1"
                >
                  Enter 
                </button>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* ====================================================
            COMPLETED INVOICES LEDGER / HISTORY
           ==================================================== */
        <div className="bg-white border border-gray-100 rounded-[2.5rem] p-6 shadow-sm space-y-4 no-print">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-black text-slate-900">سجل مبيعات المعرض وفواتير الإقفال الصندوقي</h3>
            <span className="text-xs font-bold text-slate-500">إجمالي العمليات المسجلة بالذاكرة المحلية: {filteredSales.length}</span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b text-slate-800 font-black">
                  <th className="p-3 border">كود الفاتورة</th>
                  <th className="p-3 border">العميل</th>
                  <th className="p-3 border">نوع الدفع</th>
                  <th className="p-3 border text-center">التاريخ</th>
                  <th className="p-3 border text-center">عدد الأصناف</th>
                  <th className="p-3 border text-left">مبلغ الفاتورة الإجمالي</th>
                  <th className="p-3 border text-center font-sans">الإجراءات والطباعة المباشرة</th>
                </tr>
              </thead>
              <tbody className="divide-y font-bold text-gray-600">
                {filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-400 italic font-sans text-sm">
                      لا يوجد فواتير مسجلة فوتستات حالياً في هذا الفرع
                    </td>
                  </tr>
                ) : (
                  filteredSales.map(s => {
                    const tag = (s as any).paymentTag || 'cash';
                    return (
                      <tr key={s.id} className="hover:bg-gray-50/50">
                        <td className="p-3 border font-mono text-indigo-900">#{s.id}</td>
                        <td className="p-3 border text-slate-900">{s.customerName}</td>
                        <td className="p-3 border">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                            s.paymentType === 'cash' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {s.paymentType === 'cash' ? `نقدي (${tag.toUpperCase()})` : 'آجل'}
                          </span>
                        </td>
                        <td className="p-3 border text-center text-gray-500">{s.date}</td>
                        <td className="p-3 border text-center font-mono">{s.items.length}</td>
                        <td className="p-3 border text-left font-mono font-black text-blue-800">{(s.totalAmount).toLocaleString()} {currency}</td>
                        <td className="p-3 border text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => {
                                setActivePrintedInvoice(s);
                                setInvoicePrintModalOpen(true);
                              }}
                              className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-black cursor-pointer inline-flex items-center gap-1 border border-rose-100 shadow-xs"
                            >
                              <Printer size={12} /> طباعة السند السريع
                            </button>
                            <button 
                              onClick={() => deleteSaleInvoice(s.id)}
                              className="p-1 px-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg cursor-pointer transition-all"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}


      {/* ====================================================
          REAL THERMAL/LASER CASHIER RECEIPT PRINT MODAL
         ==================================================== */}
      <AnimatePresence>
        {invoicePrintModalOpen && activePrintedInvoice && (
          <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-[2rem] w-full max-w-md p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto flex flex-col justify-between relative text-right">
              
              {/* Close controls */}
              <button 
                onClick={() => {
                  setInvoicePrintModalOpen(false);
                  setActivePrintedInvoice(null);
                }}
                className="absolute top-4 left-4 p-2 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-full cursor-pointer no-print"
              >
                ×
              </button>

              {/* PRINT CONTROLS PANEL */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-gray-105 space-y-3 no-print">
                <div className="text-xs font-black text-slate-800">📤 مستند الإخراج الضريبي الصندوقي</div>
                <p className="text-[10px] text-gray-400 font-bold">هذا الملف مخصص للطباعة وعمليات الجرد المالي الدائم بموجب الحوسبة الموحدة.</p>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => window.print()}
                    className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow"
                  >
                    <Printer size={14} /> طباعة السند (80mm)
                  </button>
                  <button 
                    onClick={() => {
                      setInvoicePrintModalOpen(false);
                      setActivePrintedInvoice(null);
                    }}
                    className="py-2.5 bg-white border border-gray-200 text-gray-700 font-extrabold text-[11px] rounded-xl cursor-pointer"
                  >
                    إلغاء المعاينة
                  </button>
                </div>
              </div>

              {/* REALISTIC GRAPHIC THERMAL RECEIPT SHEET TO BE PRINTED */}
              <div className="border border-dashed border-gray-300 p-5 bg-white text-gray-900 rounded-xl space-y-4 print-receipt-sheet text-xs">
                
                {/* Header info */}
                <div className="text-center space-y-1 pb-4 border-b border-dashed">
                  <h3 className="text-sm font-black text-slate-900">مجموعة دجلة للصناعات المتكاملة</h3>
                  <p className="text-[10px] text-gray-500 font-bold">بوابة مبيعات معرض كربلاء وتجهيز الحجر والكلنكر</p>
                  <p className="text-[9px] text-gray-400 font-mono font-bold mt-1">الرقم الضريبي الموحد: IQ-493822-DIG</p>
                </div>

                {/* Sub Metadata details */}
                <div className="space-y-1 text-[10px] font-bold text-gray-600">
                  <div className="flex justify-between">
                    <span>رقم الوصل المتسلسل :</span>
                    <span className="font-mono text-slate-900 font-black">#{activePrintedInvoice.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>اسم العميل القائم :</span>
                    <span>{activePrintedInvoice.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>رقم مركز المبيعات :</span>
                    <span>معرض الألواح والسبائك الرئيس</span>
                  </div>
                  <div className="flex justify-between">
                    <span>التاريخ والوقت :</span>
                    <span className="font-mono">{activePrintedInvoice.date} | {timeFormatted}</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b">
                    <span>طريقة الدفع :</span>
                    <span className="font-black text-blue-800 bg-blue-50 px-1 rounded">
                      {activePrintedInvoice.paymentType === 'cash' ? 'نقدي سريـع' : 'آجل على الحساب'}
                    </span>
                  </div>
                </div>

                {/* Grid items */}
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-950 mb-2">📋 تفاصيل السلع والتسعير</h4>
                  <table className="w-full text-right border-collapse text-[10px]">
                    <thead>
                      <tr className="border-b border-dashed font-black text-slate-900">
                        <th className="py-1">الصنف والمواصفات</th>
                        <th className="py-1 text-center font-sans">الكمية</th>
                        <th className="py-1 text-left font-sans">الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dashed">
                      {activePrintedInvoice.items.map((item, id) => (
                        <tr key={id} className="py-1">
                          <td className="py-1.5 font-bold">
                            <div>{item.productName}</div>
                            <span className="text-[8px] text-gray-400 font-sans font-normal">{(item.price).toLocaleString()} {currency}</span>
                          </td>
                          <td className="py-1.5 text-center font-mono">{item.quantity}</td>
                          <td className="py-1.5 text-left font-mono font-bold font-sans">{(item.price * item.quantity).toLocaleString()} {currency}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals computation block */}
                <div className="border-t border-dashed pt-3 space-y-1.5 font-bold text-gray-650 text-[10px]">
                  <div className="flex justify-between">
                    <span>الإجمالي الفرعي للأصناف :</span>
                    <span className="font-mono">
                      {activePrintedInvoice.items.reduce((acc, i) => acc + (i.price * i.quantity), 0).toLocaleString()} {currency}
                    </span>
                  </div>
                  {(activePrintedInvoice as any).discountValue > 0 && (
                    <div className="flex justify-between text-red-650">
                      <span>الخصومات الحالية المطروحة :</span>
                      <span className="font-mono">-{((activePrintedInvoice as any).discountValue).toLocaleString()} {currency}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-900 font-extrabold text-sm border-t border-double pt-2">
                    <span>صافي قيمة المبلغ المطلوب :</span>
                    <span className="font-mono">{(activePrintedInvoice.totalAmount).toLocaleString()} {currency}</span>
                  </div>
                  
                  {activePrintedInvoice.paymentType === 'cash' && (
                    <>
                      <div className="flex justify-between text-gray-500 text-[9px] pt-1">
                        <span>قيمة المبلغ المستلم حياً :</span>
                        <span className="font-mono">{( (activePrintedInvoice as any).receivedAmount || activePrintedInvoice.totalAmount ).toLocaleString()} {currency}</span>
                      </div>
                      <div className="flex justify-between text-emerald-800 text-[9px]">
                        <span>الفائض والمتبقي المردود كاش :</span>
                        <span className="font-mono">{((activePrintedInvoice as any).changeAmount || 0).toLocaleString()} {currency}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* QR barcode and custom fiscal stamp for Libya */}
                <div className="pt-4 border-t border-dashed flex flex-col items-center space-y-1 text-center">
                  <div className="p-2 border bg-white rounded-lg inline-block">
                    {/* Simulated visual QR graphic */}
                    <QrCode size={50} className="text-slate-900" />
                  </div>
                  <span className="text-[8px] text-gray-400 font-mono">CODE-TAG: {activePrintedInvoice.id}-TIGRIS</span>
                  <div className="text-[8px] bg-slate-50 text-slate-500 font-bold px-2 py-1 rounded border border-gray-150 mt-1 max-w-xs leading-normal">
                    تمت المحاسبة والفوترة بمقتضى اللائحة الجمركية والتصريح الضريبي للمقر الرئيسي. شكراً لاختياركم مجموعة دجلة!
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
