import React, { useState } from 'react';
import { Tag, Ruler, Plus, Trash2, Edit2, Boxes } from 'lucide-react';
import { Category, Unit } from '../types';
import { motion } from 'motion/react';

interface DefinitionsProps {
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  units: Unit[];
  setUnits: React.Dispatch<React.SetStateAction<Unit[]>>;
}

export function Definitions({ categories, setCategories, units, setUnits }: DefinitionsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'categories' | 'units'>('categories');
  const [newValue, setNewValue] = useState('');

  const addItem = () => {
    if (!newValue.trim()) return;
    const id = Date.now().toString();
    if (activeSubTab === 'categories') {
      setCategories([...categories, { id, name: newValue }]);
    } else {
      setUnits([...units, { id, name: newValue }]);
    }
    setNewValue('');
  };

  const deleteItem = (id: string) => {
    if (activeSubTab === 'categories') {
      setCategories(categories.filter(c => c.id !== id));
    } else {
      setUnits(units.filter(u => u.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة الأصناف والبيانات</h1>
          <p className="text-gray-500 mt-1">تحديد الفئات ووحدات القياس المستخدمة في النظام</p>
        </div>
      </div>

      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveSubTab('categories')}
          className={`px-6 py-3 font-bold text-sm transition-colors relative ${
            activeSubTab === 'categories' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          الفئات (التصنيفات)
          {activeSubTab === 'categories' && (
            <motion.div layoutId="subtab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('units')}
          className={`px-6 py-3 font-bold text-sm transition-colors relative ${
            activeSubTab === 'units' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          وحدات القياس
          {activeSubTab === 'units' && (
            <motion.div layoutId="subtab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              {activeSubTab === 'categories' ? <Tag size={18} /> : <Ruler size={18} />}
              إضافة {activeSubTab === 'categories' ? 'فئة جديدة' : 'وحدة قياس'}
            </h3>
            <input
              type="text"
              className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none mb-4"
              placeholder={activeSubTab === 'categories' ? 'مثلاً: إلكترونيات' : 'مثلاً: كيلو، حبة'}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addItem()}
            />
            <button
              onClick={addItem}
              className="w-full py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-md shadow-blue-100 flex items-center justify-center gap-2"
            >
              <Plus size={18} />
              إضافة للقائمة
            </button>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">الاسم</th>
                  <th className="px-6 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(activeSubTab === 'categories' ? categories : units).map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-800">{item.name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => deleteItem(item.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(activeSubTab === 'categories' ? categories : units).length === 0 && (
                  <tr>
                    <td colSpan={2} className="px-6 py-12 text-center text-gray-400 italic">
                      القائمة فارغة، قم بإضافة عناصر جديدة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
