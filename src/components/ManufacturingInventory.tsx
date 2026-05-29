import React, { useState, useMemo } from 'react';
import { 
  Package, 
  Layers, 
  Plus, 
  Search, 
  ArrowLeftRight, 
  ClipboardCheck, 
  MapPin, 
  Tag, 
  Barcode, 
  Trash2, 
  DollarSign, 
  ShieldAlert, 
  CheckCircle2, 
  FileText
} from 'lucide-react';
import { Product, StockMovement } from '../types';
import { Warehouse, StockTransfer } from '../manufacturingTypes';
import { PrintAndArchiveModal } from './PrintAndArchiveManager';
import { Printer } from 'lucide-react';

interface InventoryProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  warehouses: Warehouse[];
  setWarehouses: React.Dispatch<React.SetStateAction<Warehouse[]>>;
  stockMovements: StockMovement[];
  setStockMovements: React.Dispatch<React.SetStateAction<StockMovement[]>>;
  selectedActivityId?: string;
}

export function ManufacturingInventory({
  products,
  setProducts,
  warehouses,
  setWarehouses,
  stockMovements,
  setStockMovements,
  selectedActivityId
}: InventoryProps) {
  const [subTab, setSubTab] = useState<'products' | 'warehouses' | 'transfers' | 'audit'>('products');
  const [productFilter, setProductFilter] = useState<'all' | 'finished' | 'raw' | 'semi'>('all');
  
  // Printing and Archiving states
  const [printIsOpen, setPrintIsOpen] = useState(false);
  const [printType, setPrintType] = useState<'bom' | 'order' | 'profit_report' | 'quality_check' | 'inventory'>('inventory');
  const [printData, setPrintData] = useState<any>(null);

  // Modals / Form toggles
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isTransferringStock, setIsTransferringStock] = useState(false);
  const [isAuditingStock, setIsAuditingStock] = useState(false);

  // Search input
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Add Product State Form
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'مواد خام',
    price: 0,
    cost: 0,
    stock: 0,
    minStock: 10,
    unit: 'كجم',
    isProduced: false,
    barcode: '',
    imagePlaceholder: '📦'
  });

  // 2. Stock Transfer State Form
  const [newTransfer, setNewTransfer] = useState({
    productId: '',
    fromWhId: '',
    toWhId: '',
    qty: 1
  });

  // 3. Stock Audit State Form
  const [auditProductId, setAuditProductId] = useState('');
  const [auditActualQty, setAuditActualQty] = useState<number>(0);

  // Intercept Products and calculate custom types
  const parsedProducts = useMemo(() => {
    return products.map(p => {
      // Determine type based on cost/price or customized property
      let type: 'finished' | 'raw' | 'semi' = 'raw';
      if (p.isProduced) {
        type = 'finished';
      } else if (p.price > 0 && p.cost > 0 && p.price > p.cost * 1.5) {
        type = 'semi'; // semi-finished
      }
      return { ...p, type };
    });
  }, [products]);

  // Filter products by activityId, search, and type
  const filteredProducts = useMemo(() => {
    return parsedProducts.filter(p => {
      const matchesActivity = selectedActivityId === 'all' || !p.activityId || p.activityId === selectedActivityId;
      const matchesQuery = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           (p.id && p.id.toString() === searchQuery) ||
                           (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesType = productFilter === 'all' || 
                          (productFilter === 'finished' && p.type === 'finished') ||
                          (productFilter === 'raw' && p.type === 'raw') ||
                          (productFilter === 'semi' && p.type === 'semi');

      return matchesActivity && matchesQuery && matchesType;
    });
  }, [parsedProducts, searchQuery, productFilter, selectedActivityId]);

  // Submit Product
  const submitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || newProduct.cost < 0) return alert('يرجى ملء الاسم والتكلفة');
    
    const id = (products.length + Date.now()).toString();
    const productItem: Product = {
      id,
      name: newProduct.name,
      category: newProduct.category,
      price: Number(newProduct.price),
      cost: Number(newProduct.cost),
      stock: Number(newProduct.stock),
      minStock: Number(newProduct.minStock),
      unit: newProduct.unit,
      isProduced: newProduct.isProduced || newProduct.category === 'منتج تام',
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };

    setProducts(prev => [...prev, productItem]);
    
    // Add raw movement if initial stock exists
    if (productItem.stock > 0) {
      const move: StockMovement = {
        id: `MOV-INIT-${Date.now()}`,
        productId: id,
        productName: productItem.name,
        type: 'in',
        quantity: productItem.stock,
        reason: 'رصيد مخزون افتتاحي للمنتج الجديد',
        date: new Date().toLocaleDateString('ar-EG'),
        userName: 'النظام',
        activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
      };
      setStockMovements(prev => [move, ...prev]);
    }

    setIsAddingProduct(false);
    setNewProduct({
      name: '',
      category: 'مواد خام',
      price: 0,
      cost: 0,
      stock: 0,
      minStock: 10,
      unit: 'كجم',
      isProduced: false,
      barcode: '',
      imagePlaceholder: '📦'
    });
  };

  // Submit Inter-Warehouse Transfer
  const submitTransfer = () => {
    const { productId, fromWhId, toWhId, qty } = newTransfer;
    if (!productId || !fromWhId || !toWhId || qty <= 0) {
      alert('يرجى تعبئة كافة الحقول بشكل صحيح');
      return;
    }
    if (fromWhId === toWhId) {
      alert('مستودع المصدر ومستودع الهدف متطابقان');
      return;
    }

    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    if (prod.stock < qty) {
      alert(`الرصيد غير كافٍ في مستودع المصدر. الرصيد الحالي: ${prod.stock} ${prod.unit}`);
      return;
    }

    // Since this is a localized transfer, record it in stock movements logs
    const outMove: StockMovement = {
      id: `MOV-TR-${Date.now()}-OUT`,
      productId,
      productName: prod.name,
      type: 'out',
      quantity: qty,
      reason: `تحويل مخزني صادر من (${warehouses.find(w => w.id === fromWhId)?.name}) إلى (${warehouses.find(w => w.id === toWhId)?.name})`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: 'أمين المستودعات',
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };

    const inMove: StockMovement = {
      id: `MOV-TR-${Date.now()}-IN`,
      productId,
      productName: prod.name,
      type: 'in',
      quantity: qty,
      reason: `تحويل مخزني وارد من (${warehouses.find(w => w.id === fromWhId)?.name}) إلى (${warehouses.find(w => w.id === toWhId)?.name})`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: 'أمين المستودعات',
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };

    // Note: Local transfers within activities do not change external total amount, but we track audit log
    setStockMovements(prev => [inMove, outMove, ...prev]);
    setIsTransferringStock(false);
    setNewTransfer({ productId: '', fromWhId: '', toWhId: '', qty: 1 });
    
    // Save to local transfers list for simulated report
    const savedTransfers: StockTransfer[] = JSON.parse(localStorage.getItem('mfg_transfers') || '[]');
    const transObj: StockTransfer = {
      id: `TR-${Date.now().toString().slice(-5)}`,
      productId,
      productName: prod.name,
      fromWarehouseId: fromWhId,
      fromWarehouseName: warehouses.find(w => w.id === fromWhId)?.name || '',
      toWarehouseId: toWhId,
      toWarehouseName: warehouses.find(w => w.id === toWhId)?.name || '',
      quantity: qty,
      date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      performedBy: 'أمين المستودعات الفني'
    };
    localStorage.setItem('mfg_transfers', JSON.stringify([transObj, ...savedTransfers]));
  };

  // Submit Inventory Audit Checking
  const submitAudit = () => {
    if (!auditProductId || auditActualQty < 0) return alert('البيانات المُدخلة للتدقيق غير صالحة');
    const prod = products.find(p => p.id === auditProductId);
    if (!prod) return;

    const diff = auditActualQty - prod.stock;
    if (diff === 0) {
      alert('الكمية الفعلية تطابق الكمية بالنظام تماماً!');
      setIsAuditingStock(false);
      return;
    }

    // Adjust product qty directly
    setProducts(products.map(p => p.id === auditProductId ? { ...p, stock: auditActualQty } : p));

    // Record adjustment movement
    const adjustmentMove: StockMovement = {
      id: `MOV-AUD-${Date.now()}`,
      productId: auditProductId,
      productName: prod.name,
      type: 'adjustment',
      quantity: Math.abs(diff),
      reason: `تسوية جردية - ${diff > 0 ? 'زيادة جردية' : 'عجز جرد تم معادلته'} (القيمة نظاماً: ${prod.stock}، الجرد الفعلي: ${auditActualQty})`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: 'لجنة جرد وتدقيق المخازن',
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };

    setStockMovements(prev => [adjustmentMove, ...prev]);
    setIsAuditingStock(false);
    setAuditProductId('');
    setAuditActualQty(0);
    alert('تم تعديل الكميات نظامياً وحفظ القيد وتثبيته في حركات المخزون بنجاح!');
  };

  // Delete product helper
  const deleteProduct = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المنتج نهائياً من مستودعات المصنع؟')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  // Local transfers history fetcher
  const transfersHistory: StockTransfer[] = useMemo(() => {
    return JSON.parse(localStorage.getItem('mfg_transfers') || '[]');
  }, [isTransferringStock]);

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      {/* Dynamic Sub Tabs selection */}
      <div className="flex border-b border-gray-150/55 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl p-2 gap-2 shadow-sm">
        <button 
          onClick={() => setSubTab('products')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'products' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100'}`}
        >
          <Package size={16} />
          دليل المنتجات والمواد الخام
        </button>
        <button 
          onClick={() => setSubTab('warehouses')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'warehouses' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100'}`}
        >
          <MapPin size={16} />
          هيكلة المخازن المتعددة
        </button>
        <button 
          onClick={() => setSubTab('transfers')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'transfers' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100'}`}
        >
          <ArrowLeftRight size={16} />
          التحويل بين المخازن
        </button>
        <button 
          onClick={() => setSubTab('audit')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'audit' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100'}`}
        >
          <ClipboardCheck size={16} />
          جرد وتدقيق المخزون
        </button>
      </div>

      {subTab === 'products' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setProductFilter('all')}
                className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-colors ${productFilter === 'all' ? 'bg-blue-50 text-blue-700' : 'bg-white border text-gray-500 hover:bg-gray-50'}`}
              >
                الكل ({parsedProducts.length})
              </button>
              <button 
                onClick={() => setProductFilter('finished')}
                className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-colors ${productFilter === 'finished' ? 'bg-green-50 text-green-700' : 'bg-white border text-gray-500 hover:bg-gray-50'}`}
              >
                المنتجات النهائية ({parsedProducts.filter(p=>p.type==='finished').length})
              </button>
              <button 
                onClick={() => setProductFilter('raw')}
                className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-colors ${productFilter === 'raw' ? 'bg-indigo-50 text-indigo-700' : 'bg-white border text-gray-500 hover:bg-gray-50'}`}
              >
                المواد الخام ({parsedProducts.filter(p=>p.type==='raw').length})
              </button>
              <button 
                onClick={() => setProductFilter('semi')}
                className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-colors ${productFilter === 'semi' ? 'bg-amber-50 text-amber-700' : 'bg-white border text-gray-500 hover:bg-gray-50'}`}
              >
                المنتجات نصف المصنعة ({parsedProducts.filter(p=>p.type==='semi').length})
              </button>
            </div>

            <div className="flex gap-3 w-full md:w-auto">
              <div className="bg-white border border-gray-150/40 p-3 rounded-xl flex items-center gap-2 flex-1 md:w-64 shadow-sm">
                <Search size={16} className="text-gray-400" />
                <input 
                  type="text" 
                  placeholder="بحث عن منتج، باركود، تصنيف..."
                  className="outline-none text-[11px] font-bold w-full bg-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button 
                onClick={() => {
                  setPrintType('inventory');
                  setPrintData(products);
                  setPrintIsOpen(true);
                }}
                className="px-4 py-2 text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold rounded-xl flex items-center gap-1.5 border border-rose-200 cursor-pointer shadow-sm shadow-rose-50 font-sans"
                title="معاينة وطباعة كشف جرد المستودع العام مع ختم الرقابة المالية"
              >
                <Printer size={15} /> طباعة كشف الجرد
              </button>
              <button 
                onClick={() => setIsAddingProduct(true)}
                className="px-4 py-2 text-xs bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl flex items-center gap-1 shrink-0 cursor-pointer shadow-md shadow-blue-100"
              >
                <Plus size={16} /> المنتج / الخام
              </button>
            </div>
          </div>

          {/* Grid list of Products */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map(p => (
              <div key={p.id} className="bg-white border p-5 rounded-3xl space-y-4 hover:shadow-md transition-shadow group relative">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-xl shadow-inner">
                    {p.type === 'finished' ? '⭐' : p.type === 'semi' ? '⚙️' : '🪵'}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded ${
                      p.type === 'finished' ? 'bg-green-50 text-green-700' :
                      p.type === 'semi' ? 'bg-amber-50 text-amber-700' :
                      'bg-indigo-50 text-indigo-700'
                    }`}>
                      {p.type === 'finished' ? 'تام الصنع' : p.type === 'semi' ? 'نصف مصنّع' : 'خامة أساسية'}
                    </span>
                    <span className="text-[9px] font-semibold text-gray-400 font-sans">{p.category}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-extrabold text-sm text-gray-900 line-clamp-1">{p.name}</h4>
                  <div className="flex items-center gap-1.5 text-gray-400 text-[10px] mt-1 font-bold">
                    <Barcode size={12} />
                    <span className="font-sans">BR-{(p.id || '00').slice(-4)}293</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t text-[11px] font-bold text-gray-500">
                  <div>
                    <span>رصيد المستودع:</span>
                    <p className={`text-xs mt-0.5 font-black font-sans ${p.stock <= p.minStock ? 'text-red-500 animate-pulse' : 'text-gray-800'}`}>
                      {p.stock} {p.unit}
                      {p.stock <= p.minStock && <span className="text-[8px] bg-red-100 text-red-700 font-extrabold px-1 rounded mr-1">شبه نافذ!</span>}
                    </p>
                  </div>
                  <div>
                    <span>تكلفة الإنتاج/الشراء:</span>
                    <p className="text-xs mt-0.5 font-black font-sans text-blue-600">{p.cost.toLocaleString()} د.ع</p>
                  </div>
                </div>

                <div className="pt-2 flex justify-between items-center text-[10px] font-bold text-gray-400">
                  <span>حد الأمان: {p.minStock} {p.unit}</span>
                  <button 
                    onClick={() => deleteProduct(p.id)}
                    className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}

            {filteredProducts.length === 0 && (
              <div className="col-span-full bg-gray-50 border border-dashed text-center p-12 rounded-3xl">
                <Package className="mx-auto text-gray-300 mb-2" size={32} />
                <p className="text-xs font-black text-gray-400">لا توجد مواد أو منتجات تطابق شروط البحث الحالية</p>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'warehouses' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-l from-indigo-700 to-blue-600 text-white p-6 rounded-[2rem] shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-bold">بنية سلسلة الإمداد الداخلي</span>
              <h2 className="text-lg font-black mt-2">إدارة مخازن المصنع المتعددة وتدفق المواد الخام</h2>
              <p className="text-xs text-white/80 mt-1">تتبع مستودعات المدخلات، الأجزاء البديلة، والمنتجات النهائية المصنعة تحت سقف واحد</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setIsTransferringStock(true)}
                className="px-4 py-2.5 bg-white text-blue-700 hover:bg-gray-50 font-black rounded-xl text-xs flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ArrowLeftRight size={14} /> نقل شحنة
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {warehouses.map(w => (
              <div key={w.id} className="bg-white border p-6 rounded-3xl space-y-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-1.5 bg-indigo-500" />
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <MapPin size={22} />
                  </div>
                  <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold">عمليات نشطة</span>
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-gray-900">{w.name}</h3>
                  <p className="text-[10px] text-gray-400 mt-1 font-bold">الموقع: {w.location}</p>
                </div>
                <div className="pt-3 border-t text-[11px] font-bold text-gray-500 flex justify-between">
                  <span>سعة التخزين المستهلكة:</span>
                  <span className="text-gray-800 font-sans">{w.capacity}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'transfers' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white border p-6 rounded-3xl space-y-4 shadow-sm">
              <div className="pb-3 border-b border-gray-50 flex items-center gap-2">
                <ArrowLeftRight size={20} className="text-blue-600" />
                <h3 className="font-extrabold text-sm text-gray-900">أمر تحويل مواد ومخزون</h3>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">اختر المادة المراد نقلها</label>
                  <select 
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                    value={newTransfer.productId}
                    onChange={(e) => setNewTransfer({ ...newTransfer, productId: e.target.value })}
                  >
                    <option value="">-- اختر مادة خام أو منتج --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (المتاح: {p.stock} {p.unit})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">المستودع المصدر</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                      value={newTransfer.fromWhId}
                      onChange={(e) => setNewTransfer({ ...newTransfer, fromWhId: e.target.value })}
                    >
                      <option value="">-- المصدر --</option>
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">المستودع المستهدف</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                      value={newTransfer.toWhId}
                      onChange={(e) => setNewTransfer({ ...newTransfer, toWhId: e.target.value })}
                    >
                      <option value="">-- المستهدف --</option>
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">الكمية للنقل</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newTransfer.qty || ''}
                    onChange={(e) => setNewTransfer({ ...newTransfer, qty: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>

                <button 
                  onClick={submitTransfer}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs cursor-pointer shadow-md transition-colors"
                >
                  ترحيل نقل الكمية نظامياً
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white border rounded-3xl shadow-sm overflow-hidden flex flex-col">
              <div className="p-6 border-b border-gray-50">
                <h3 className="font-extrabold text-sm text-gray-900">أحدث عمليات التحويل والنقل الداخلي</h3>
                <p className="text-[10px] text-gray-400 font-bold">تتبع الحركات اللوجستية بين الأقسام ومخازن المواد للتصنيع</p>
              </div>
              <div className="overflow-x-auto flex-1 max-h-[360px]">
                <table className="w-full text-right border-collapse text-xs">
                  <thead className="bg-gray-50 font-bold text-gray-400">
                    <tr>
                      <th className="px-6 py-3">رقم العملية</th>
                      <th className="px-6 py-3">المادة</th>
                      <th className="px-6 py-3">من مخزن</th>
                      <th className="px-6 py-3">إلى مخزن</th>
                      <th className="px-6 py-3 font-sans">الكمية المنقولة</th>
                      <th className="px-6 py-3">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-bold text-gray-600">
                    {transfersHistory.map((tr) => (
                      <tr key={tr.id} className="hover:bg-gray-50/40">
                        <td className="px-6 py-3 text-gray-400 font-mono">{tr.id}</td>
                        <td className="px-6 py-3 text-gray-900">{tr.productName}</td>
                        <td className="px-6 py-3 text-red-500">{tr.fromWarehouseName}</td>
                        <td className="px-6 py-3 text-green-600">{tr.toWarehouseName}</td>
                        <td className="px-6 py-3 text-indigo-600 font-sans">{tr.quantity}</td>
                        <td className="px-6 py-3 text-gray-400 font-sans">{tr.date}</td>
                      </tr>
                    ))}
                    {transfersHistory.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-gray-400 font-bold">
                          لم يتم ترحيل أي حركات تحويل من هذا القبيل في الجلسة الحالية
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'audit' && (
        <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-6">
          <div className="pb-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-extrabold text-sm text-gray-900">تسوية ومعادلة جرد المخزونات السنوية والدورية</h3>
              <p className="text-[11px] text-gray-400 font-bold">مقارنة وتصحيح انحرافات الكمية بين القيد الدفتري والعد الفعلي للمخازن</p>
            </div>
            <button 
              onClick={() => setIsAuditingStock(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black cursor-pointer shadow-sm"
            >
              تسجيل تسوية جردية جديدة
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h4 className="font-extrabold text-xs text-gray-900">سجل تسويات انحرافات المخزونات الأخير</h4>
              <div className="border rounded-2.5rem overflow-hidden bg-gray-50/10">
                <table className="w-full text-right border-collapse text-[11px]">
                  <thead className="bg-gray-50 font-black text-gray-405">
                    <tr>
                      <th className="px-4 py-3">المنتج الخاضع للجرد</th>
                      <th className="px-4 py-3">نوع الحركة الجردية</th>
                      <th className="px-4 py-3">تاريخ التوثيق</th>
                      <th className="px-4 py-3">المشرف المسؤول</th>
                      <th className="px-4 py-3 font-sans">النتيجة والقياس</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-bold text-gray-600">
                    {stockMovements.filter(m => m.type === 'adjustment' || m.reason.includes('جرد')).map((m, idx) => (
                      <tr key={idx} className="bg-white">
                        <td className="px-4 py-3 text-gray-900">{m.productName}</td>
                        <td className="px-4 py-3 text-blue-600">تسوية فروقات الجرد</td>
                        <td className="px-4 py-3 text-gray-400 font-sans">{m.date}</td>
                        <td className="px-4 py-3 text-gray-500">{m.userName}</td>
                        <td className="px-4 py-3 text-gray-400 leading-relaxed max-w-[200px]">{m.reason}</td>
                      </tr>
                    ))}
                    {stockMovements.filter(m => m.type === 'adjustment' || m.reason.includes('جرد')).length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-gray-400 font-bold">
                          لم يسجل النظام أي تسويات جردية استثنائية بعد. الكميات الحالية نظامية.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-1 bg-amber-50/40 p-5 rounded-3xl border border-amber-100 flex flex-col justify-between space-y-4">
              <div className="flex gap-2">
                <ShieldAlert className="text-amber-600 shrink-0" size={20} />
                <div>
                  <h4 className="text-xs font-black text-amber-900">ملاحظات لجنة الرقابة والتدقيق</h4>
                  <p className="text-[10px] text-amber-700 leading-relaxed mt-2 font-bold">
                    عمليات الجرد تؤدي تلقائياً إلى تحديث الكميات في قاعدة البيانات وتوليد تقارير فروقات الهالك لمعرفة الضرر المالي. يتم ترحيل التسويات لدفاتر المحاسبة الصناعية كأعباء مبررة أو غير مبررة للتشغيل.
                  </p>
                </div>
              </div>
              <div className="p-3 bg-amber-100/50 rounded-2xl flex justify-between items-center text-[11px] font-black text-amber-800">
                <span>إجمالي حركات الجرد الموثقة:</span>
                <span className="font-sans text-xs">{stockMovements.filter(m => m.type === 'adjustment' || m.reason.includes('جرد')).length} عمليات</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {isAddingProduct && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl">
            <h3 className="font-black text-lg text-gray-900 dark:text-white pb-3 border-b">إضافة منتج / مادة خام جديدة مخصصة</h3>
            <form onSubmit={submitProduct} className="space-y-4 mt-6">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-gray-400">اسم المنتج / المادة المخصصة</label>
                <input 
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs text-right"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="مثال: لوح أكريليك شفاف بقطر 12 مم"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-gray-400">التصنيف والنوع</label>
                  <select 
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                    value={newProduct.category}
                    onChange={(e) => {
                      const value = e.target.value;
                      setNewProduct({ 
                        ...newProduct, 
                        category: value, 
                        isProduced: value === 'منتج تام'
                      });
                    }}
                  >
                    <option value="مواد خام">مواد خام</option>
                    <option value="منتج تام">منتج تصنيعي تام الصنع</option>
                    <option value="مكونات ومستهلكات">مكونات ومصنعات جاهزة</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-gray-400">وحدة القياس للمخزون</label>
                  <input 
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs text-right"
                    value={newProduct.unit}
                    onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value })}
                    placeholder="مثال: كغم، متر، حبة، لتر"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-gray-400">تكلفة وحدة المنتج (د.ع)</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newProduct.cost || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, cost: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-gray-400">سعر البيع المقترح (د.ع)</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newProduct.price || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-gray-400">الكمية الافتتاحية للمخازن</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newProduct.stock || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-gray-400">الحد الأدنى للأمان (الطلب)</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newProduct.minStock || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, minStock: Number(e.target.value) })}
                    placeholder="10"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black cursor-pointer shadow-md"
                >
                  تأكيد وإدخال السلعة
                </button>
                <button 
                  type="button"
                  onClick={() => setIsAddingProduct(false)}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-xl text-xs font-black cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audit Check Modal */}
      {isAuditingStock && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl space-y-5">
            <h3 className="font-black text-lg text-gray-900 dark:text-white pb-3 border-b">تسجيل تسوية جردية جديدة للوحدة</h3>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400">المنتج الخاضع للجرد والمطابقة</label>
                <select 
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs text-right"
                  value={auditProductId}
                  onChange={(e) => {
                    setAuditProductId(e.target.value);
                    const current = products.find(p => p.id === e.target.value);
                    if (current) setAuditActualQty(current.stock);
                  }}
                >
                  <option value="">-- اختر البند المخزني --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (النظامي الحالي: {p.stock} {p.unit})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 font-sans">الكمية الفعلية التي تم حصرها بالجرد</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs text-center"
                  value={auditActualQty}
                  onChange={(e) => setAuditActualQty(Number(e.target.value))}
                  placeholder="أدخل العدد المحصى بالمعمل"
                />
              </div>

              {auditProductId && (
                <div className="bg-blue-50 p-4 rounded-2xl text-[10px] font-bold text-blue-800 leading-relaxed">
                  الفرق المقدر: <span className="font-sans font-black text-xs text-blue-700">{auditActualQty - (products.find(p => p.id === auditProductId)?.stock || 0)}</span> وحدات من المنتج بالمخزون.
                  سيتم ترحيل التسوية وتعديل رصيد المنتج فوراً.
                </div>
              )}

              <div className="flex gap-3 pt-3">
                <button 
                  onClick={submitAudit}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs cursor-pointer"
                >
                  اعتماد التسوية الجردية والمطابقة
                </button>
                <button 
                  onClick={() => setIsAuditingStock(false)}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-500 font-black rounded-xl text-xs cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unified Digital Printing & Archiving Center */}
      <PrintAndArchiveModal 
        isOpen={printIsOpen}
        onClose={() => setPrintIsOpen(false)}
        type={printType}
        data={printData}
        products={products}
        activeRole="أمين المستودعات"
      />
    </div>
  );
}
