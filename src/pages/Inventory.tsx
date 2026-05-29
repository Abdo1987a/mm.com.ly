import React, { useState } from 'react';
import { Package, Plus, Search, Filter, MoreVertical, Edit2, Trash2, AlertCircle, X } from 'lucide-react';
import { Product, Category, Unit } from '../types';
import { motion } from 'motion/react';

interface InventoryProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: Category[];
  units: Unit[];
}

export function Inventory({ products, setProducts, categories, units }: InventoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    category: categories[0]?.name || '',
    price: 0,
    cost: 0,
    stock: 0,
    minStock: 5,
    unit: units[0]?.name || ''
  });

  const [hideOutOfStock, setHideOutOfStock] = useState(true);

  const handleAddProduct = () => {
    if (!newProduct.name || newProduct.price === 0) return alert('يرجى ملء البيانات الأساسية');
    
    const product: Product = {
      id: (products.length + 1).toString(),
      name: newProduct.name!,
      category: newProduct.category || categories[0]?.name || 'عام',
      price: Number(newProduct.price),
      cost: Number(newProduct.cost),
      stock: Number(newProduct.stock),
      minStock: Number(newProduct.minStock),
      unit: newProduct.unit || units[0]?.name || 'حبة'
    };

    setProducts([...products, product]);
    setShowModal(false);
    setNewProduct({ 
      name: '', 
      category: categories[0]?.name || '', 
      price: 0, 
      cost: 0, 
      stock: 0, 
      minStock: 5, 
      unit: units[0]?.name || '' 
    });
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    // As per user request: items from manufacturing (isProduced) disappear immediately when stock reaches 0
    if (p.isProduced && p.stock <= 0) return false;
    
    // Regular items respect the toggle
    if (hideOutOfStock && p.stock <= 0) return false;
    
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة المخازن</h1>
          <p className="text-gray-500 mt-1">إجمالي المنتجات: {products.length} صنف</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          إضافة منتج جديد
        </button>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
           <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
           >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                 <h3 className="font-bold text-lg">إضافة منتج جديد</h3>
                 <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <div className="p-6 space-y-4 text-right">
                 <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">اسم المنتج</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg focus:ring-2 focus:ring-blue-100 outline-none" 
                      placeholder="مثلاً: سماعات بلوتوث"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500">الفئة (التصنيف)</label>
                        <select 
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none text-sm"
                          value={newProduct.category}
                          onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                        >
                          {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500">وحدة القياس</label>
                        <select 
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none text-sm"
                          value={newProduct.unit}
                          onChange={(e) => setNewProduct({...newProduct, unit: e.target.value})}
                        >
                          {units.map(u => <option key={u.id} value={u.name}>{u.name}</option>)}
                        </select>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500">سعر البيع</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none"
                          value={newProduct.price}
                          onChange={(e) => setNewProduct({...newProduct, price: Number(e.target.value)})}
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500">التكلفة</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none"
                          value={newProduct.cost}
                          onChange={(e) => setNewProduct({...newProduct, cost: Number(e.target.value)})}
                        />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500">الكمية الافتتاحية</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none"
                          value={newProduct.stock}
                          onChange={(e) => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500">الحد الأدنى للطلب</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none"
                          value={newProduct.minStock}
                          onChange={(e) => setNewProduct({...newProduct, minStock: Number(e.target.value)})}
                        />
                    </div>
                 </div>
              </div>
              <div className="p-6 bg-gray-50 flex items-center gap-3">
                 <button 
                  onClick={handleAddProduct}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100"
                 >
                    حفظ المنتج
                 </button>
                 <button 
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50"
                 >
                    إلغاء
                 </button>
              </div>
           </motion.div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden text-right">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="البحث عن منتج بالاسم أو الفئة..."
              className="w-full pr-10 pl-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setHideOutOfStock(!hideOutOfStock)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition-all ${
              hideOutOfStock ? 'bg-amber-50 border-amber-200 text-amber-700' : 'border-gray-100 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {hideOutOfStock ? 'إظهار المباع (0)' : 'إخفاء المباع (0)'}
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-100 rounded-xl hover:bg-gray-50 text-gray-600 text-sm font-medium">
            <Filter size={18} />
            تصفية
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold">
                <th className="px-6 py-4 text-right">المنتج</th>
                <th className="px-6 py-4 text-right">الفئة</th>
                <th className="px-6 py-4 text-right">سعر البيع</th>
                <th className="px-6 py-4 text-right">التكلفة</th>
                <th className="px-6 py-4 text-right">المخزون</th>
                <th className="px-6 py-4 text-right">الحالة</th>
                <th className="px-6 py-4 text-right">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors text-sm">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">ID: {product.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-gray-100 rounded-full text-xs font-semibold text-gray-600">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold">{product.price.toLocaleString()} د.ل</td>
                  <td className="px-6 py-4 text-gray-500">{product.cost.toLocaleString()} د.ل</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{product.stock}</span>
                      <span className="text-gray-400 text-xs">{product.unit}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {product.stock <= product.minStock ? (
                      <span className="flex items-center gap-1.5 text-red-600 font-bold text-xs bg-red-50 px-2 py-1 rounded-full">
                        <AlertCircle size={14} />
                       منخفض
                      </span>
                    ) : (
                      <span className="text-green-600 font-bold text-xs bg-green-50 px-2 py-1 rounded-full">
                        متوفر
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
