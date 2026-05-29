import React, { useState } from 'react';
import { 
  Boxes, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  Search, 
  Plus, 
  History, 
  ShieldAlert,
  BarChart3,
  Filter,
  PackageCheck,
  TrendingDown
} from 'lucide-react';
import { Product, StockMovement, Category, Unit } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface GeneralInventoryProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: Category[];
  stockMovements: StockMovement[];
  setStockMovements: React.Dispatch<React.SetStateAction<StockMovement[]>>;
  selectedActivityId?: string;
  activities?: any[];
}

export function GeneralInventory({
  products: rawProducts,
  setProducts,
  categories,
  stockMovements: rawStockMovements,
  setStockMovements,
  selectedActivityId = 'all',
  activities = []
}: GeneralInventoryProps) {
  const products = selectedActivityId !== 'all' ? rawProducts.filter(p => p.activityId === selectedActivityId) : rawProducts;
  const stockMovements = selectedActivityId !== 'all' ? rawStockMovements.filter(m => m.activityId === selectedActivityId) : rawStockMovements;

  const [searchTerm, setSearchTerm] = useState('');
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [hideOutOfStock, setHideOutOfStock] = useState(true);
  const [newMovement, setNewMovement] = useState<Partial<StockMovement>>({
    type: 'adjustment',
    quantity: 0,
    reason: ''
  });

  const lowStockItems = products.filter(p => p.stock <= p.minStock);
  const totalValuation = products.reduce((acc, p) => acc + (p.stock * p.cost), 0);
  const totalItems = products.reduce((acc, p) => acc + p.stock, 0);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Hide produced items with 0 stock if toggle is on
    if (hideOutOfStock && p.isProduced && p.stock <= 0) return false;
    
    return matchesSearch;
  });

  const handleStockAdjustment = () => {
    if (!newMovement.productId || newMovement.quantity === undefined || !newMovement.type) return;

    const product = products.find(p => p.id === newMovement.productId);
    if (!product) return;

    const movement: StockMovement = {
      id: Date.now().toString(),
      productId: product.id,
      productName: product.name,
      type: newMovement.type as 'in' | 'out' | 'adjustment',
      quantity: Number(newMovement.quantity),
      reason: newMovement.reason || 'تعديل يدوي',
      date: new Date().toLocaleDateString('ar-EG'),
      userName: 'المدير العام',
      activityId: product.activityId
    };

    const updatedProducts = rawProducts.map(p => {
      if (p.id === product.id) {
        let newStock = p.stock;
        if (movement.type === 'in') newStock += movement.quantity;
        else if (movement.type === 'out') newStock -= movement.quantity;
        else if (movement.type === 'adjustment') newStock = movement.quantity;
        return { ...p, stock: Math.max(0, newStock) };
      }
      return p;
    });

    setProducts(updatedProducts);
    setStockMovements([movement, ...rawStockMovements]);
    setIsAdjusting(false);
    setNewMovement({ type: 'adjustment', quantity: 0, reason: '' });
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2">إدارة المخازن العامة</h1>
          <p className="text-gray-500 font-bold">نظام مركزي للتحكم في المخزون وحركة البضائع</p>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => setIsAdjusting(true)}
             className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
           >
             <RefreshCw size={20} />
             تسوية مخزنية
           </button>
        </div>
      </div>

      {/* Stats Cluster */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
             <Boxes size={24} />
           </div>
           <p className="text-gray-400 font-bold text-sm mb-1">إجمالي القطع بالمخزن</p>
           <h3 className="text-3xl font-black text-gray-900 font-sans">{totalItems.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
             <BarChart3 size={24} />
           </div>
           <p className="text-gray-400 font-bold text-sm mb-1">قيمة المخزون (بالتكلفة)</p>
           <h3 className="text-3xl font-black text-gray-900 font-sans">{totalValuation.toLocaleString()} <span className="text-xs">د.ل</span></h3>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-4">
             <ShieldAlert size={24} />
           </div>
           <p className="text-gray-400 font-bold text-sm mb-1">مواد قاربت على النفاذ</p>
           <h3 className="text-3xl font-black text-rose-600 font-sans">{lowStockItems.length}</h3>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
           <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
             <History size={24} />
           </div>
           <p className="text-gray-400 font-bold text-sm mb-1">حركات المخزن (اليوم)</p>
           <h3 className="text-3xl font-black text-gray-900 font-sans">{stockMovements.filter(m => m.date === new Date().toLocaleDateString('ar-EG')).length}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Stock Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
               <h3 className="font-black text-xl flex items-center gap-2">
                 <PackageCheck className="text-blue-500" />
                 جرد المواد والسلع
               </h3>
               <div className="flex gap-4">
                  <button 
                    onClick={() => setHideOutOfStock(!hideOutOfStock)}
                    className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition-all ${
                      hideOutOfStock ? 'bg-amber-50 border-amber-200 text-amber-700' : 'border-gray-100 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {hideOutOfStock ? 'إظهار المباع' : 'إخفاء المباع'}
                  </button>
                  <div className="relative w-64">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="بحث في المخزن..."
                    className="w-full pr-12 pl-4 py-3 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 font-bold"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
            </div>
          </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-gray-50/30">
                    <th className="px-8 py-5 text-gray-400 font-black text-xs uppercase tracking-wider">الصنف</th>
                    <th className="px-8 py-5 text-gray-400 font-black text-xs uppercase tracking-wider">الفئة</th>
                    <th className="px-8 py-5 text-gray-400 font-black text-xs uppercase tracking-wider text-center">الرصيد الحالي</th>
                    <th className="px-8 py-5 text-gray-400 font-black text-xs uppercase tracking-wider text-center">الحد الأدنى</th>
                    <th className="px-8 py-5 text-gray-400 font-black text-xs uppercase tracking-wider">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-5">
                         <div className="font-black text-gray-900">{product.name}</div>
                         <div className="text-[10px] text-gray-400 font-bold">ID: {product.id}</div>
                      </td>
                      <td className="px-8 py-5">
                         <span className="px-3 py-1 bg-gray-100 rounded-lg text-xs font-bold text-gray-600">{product.category}</span>
                      </td>
                      <td className="px-8 py-5 text-center">
                         <span className="text-lg font-black font-sans">{product.stock}</span>
                         <span className="text-[10px] mr-1 text-gray-400 font-bold">{product.unit}</span>
                      </td>
                      <td className="px-8 py-5 text-center font-bold text-gray-400 font-sans">
                         {product.minStock}
                      </td>
                      <td className="px-8 py-5">
                         {product.stock <= product.minStock ? (
                           <span className="flex items-center gap-1 text-rose-500 text-xs font-black">
                             <TrendingDown size={14} />
                             مخزون منخفض
                           </span>
                         ) : (
                           <span className="text-emerald-500 text-xs font-black">متوفر</span>
                         )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Movements Log */}
        <div className="space-y-6">
           <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 p-8">
              <h3 className="font-black text-xl mb-6 flex items-center gap-2">
                <History className="text-amber-500" />
                سجل الحركات الأخير
              </h3>
              <div className="space-y-4">
                {stockMovements.slice(0, 8).map((mv) => (
                  <div key={mv.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex justify-between items-start mb-2">
                      <div className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        mv.type === 'in' ? 'bg-emerald-100 text-emerald-700' : 
                        mv.type === 'out' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {mv.type === 'in' ? 'إضافة' : mv.type === 'out' ? 'صرف' : 'تسوية'}
                      </div>
                      <span className="text-[10px] text-gray-400 font-sans font-bold">{mv.date}</span>
                    </div>
                    <p className="font-black text-gray-800 text-sm mb-1">{mv.productName}</p>
                    <div className="flex justify-between items-center text-xs">
                       <span className="text-gray-500 font-bold">الكمية: <span className="font-sans text-gray-900">{mv.quantity}</span></span>
                       <span className="text-[10px] text-gray-400 italic">{mv.reason}</span>
                    </div>
                  </div>
                ))}
                {stockMovements.length === 0 && (
                  <div className="text-center py-12">
                     <History className="mx-auto text-gray-200 mb-4" size={48} />
                     <p className="text-gray-400 font-bold">لا توجد حركات مسجلة</p>
                  </div>
                )}
              </div>
           </div>
        </div>
      </div>

      {/* Adjustment Modal */}
      <AnimatePresence>
        {isAdjusting && (
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl border border-gray-100 overflow-hidden"
            >
               <div className="p-10 border-b border-gray-50 flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-black mb-1">تسوية مخزنية</h2>
                    <p className="text-gray-400 font-bold">تعديل أرصدة المخزن يدوياً</p>
                  </div>
                  <button onClick={() => setIsAdjusting(false)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gray-50 text-gray-500 hover:bg-gray-100 transition-colors">
                    <Plus className="rotate-45" size={24} />
                  </button>
               </div>
               
               <div className="p-10 space-y-6">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 pr-2 uppercase tracking-widest">اختر المنتج</label>
                    <select 
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-blue-500/20"
                      value={newMovement.productId || ''}
                      onChange={(e) => setNewMovement({ ...newMovement, productId: e.target.value })}
                    >
                      <option value="">-- اختر مادة من المخزن --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (متوفر: {p.stock} {p.unit})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="text-xs font-black text-gray-400 pr-2 uppercase tracking-widest">نوع الحركة</label>
                      <div className="flex bg-gray-50 p-1 rounded-2xl gap-1">
                         {(['in', 'out', 'adjustment'] as const).map((type) => (
                           <button 
                             key={type}
                             onClick={() => setNewMovement({ ...newMovement, type })}
                             className={`flex-1 py-3 px-2 rounded-xl text-xs font-black transition-all ${
                               newMovement.type === type ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'
                             }`}
                           >
                             {type === 'in' ? 'إدخال' : type === 'out' ? 'صرف' : 'ضبط رصيد'}
                           </button>
                         ))}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-black text-gray-400 pr-2 uppercase tracking-widest">
                        {newMovement.type === 'adjustment' ? 'الكمية الجديدة' : 'كمية الحركة'}
                      </label>
                      <input 
                        type="number"
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans focus:ring-2 focus:ring-blue-500/20"
                        placeholder="0"
                        value={newMovement.quantity || ''}
                        onChange={(e) => setNewMovement({ ...newMovement, quantity: Number(e.target.value) })}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 pr-2 uppercase tracking-widest">السبب / الملاحظات</label>
                    <textarea 
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold min-h-[100px] focus:ring-2 focus:ring-blue-500/20"
                      placeholder="مثلاً: جرد دوري، تلفيات، هدايا..."
                      value={newMovement.reason}
                      onChange={(e) => setNewMovement({ ...newMovement, reason: e.target.value })}
                    />
                  </div>

                  <button 
                    onClick={handleStockAdjustment}
                    className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-black text-lg hover:bg-gray-800 transition-all shadow-xl shadow-gray-200 mt-4 active:scale-[0.98]"
                  >
                    تأكيد الحركة المخزنية
                  </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
