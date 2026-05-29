import React, { useState } from 'react';
import { 
  Store, 
  Wrench, 
  Package, 
  Briefcase, 
  Plus, 
  Edit2, 
  Trash2, 
  X,
  Activity,
  Phone,
  MapPin,
  Users
} from 'lucide-react';
import { BusinessActivity } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ActivitiesTabProps {
  activities: BusinessActivity[];
  setActivities: React.Dispatch<React.SetStateAction<BusinessActivity[]>>;
}

export function ActivitiesTab({ activities, setActivities }: ActivitiesTabProps) {
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [editingActivity, setEditingActivity] = useState<BusinessActivity | null>(null);
  const [newActivity, setNewActivity] = useState<Partial<BusinessActivity>>({
    name: '',
    type: 'retail',
    phone: '',
    address: '',
    managerName: '',
    status: 'active'
  });

  const handleAddOrEditActivity = () => {
    if (!newActivity.name?.trim()) return;
    
    if (editingActivity) {
      setActivities(prev => prev.map(act => 
        act.id === editingActivity.id ? { 
          ...act, 
          name: newActivity.name!,
          type: newActivity.type as any,
          phone: newActivity.phone,
          address: newActivity.address,
          managerName: newActivity.managerName,
          status: newActivity.status as any
        } : act
      ));
      setEditingActivity(null);
    } else {
      const actId = 'act_' + Date.now();
      const actObj: BusinessActivity = {
        id: actId,
        name: newActivity.name!,
        type: newActivity.type as any || 'retail',
        phone: newActivity.phone || '',
        address: newActivity.address || '',
        managerName: newActivity.managerName || '',
        status: newActivity.status as any || 'active',
        createdAt: new Date().toLocaleDateString('ar-EG')
      };
      setActivities(prev => [...prev, actObj]);
    }

    setIsAddingActivity(false);
    setNewActivity({
      name: '',
      type: 'retail',
      phone: '',
      address: '',
      managerName: '',
      status: 'active'
    });
  };

  const handleDeleteActivity = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الفرع/النشاط؟')) {
      setActivities(prev => prev.filter(act => act.id !== id));
    }
  };

  const handleToggleActivityStatus = (id: string) => {
    setActivities(prev => prev.map(act => 
      act.id === id ? { ...act, status: act.status === 'active' ? 'inactive' : 'active' } : act
    ));
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Upper Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Store size={28} />
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white">إدار الأنشطة والفروع والورش</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-bold">تحديد ومتابعة جميع منافذ البيع، ورش التصنيع والإنتاج، ومحلات المواد والخدمات</p>
          </div>
        </div>
        <button 
          onClick={() => {
            setEditingActivity(null);
            setNewActivity({
              name: '',
              type: 'retail',
              phone: '',
              address: '',
              managerName: '',
              status: 'active'
            });
            setIsAddingActivity(true);
          }}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-blue-100 dark:shadow-none transition-all mr-auto sm:mr-0 whitespace-nowrap"
        >
          <Plus size={20} />
          إضافة منفذ / نشاط جديد
        </button>
      </div>

      {/* Activities summary counts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-5 flex items-center justify-between">
          <div>
            <span className="block text-xs font-bold text-gray-400">إجمالي الأنشطة</span>
            <span className="text-2xl font-black text-gray-900 dark:text-white">{activities.length} أنشطة</span>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-slate-800 rounded-2xl text-blue-600 dark:text-blue-400">
            <Briefcase size={22} />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-5 flex items-center justify-between">
          <div>
            <span className="block text-xs font-bold text-gray-400">محلات تجارية / بيع بالتجزئة</span>
            <span className="text-2xl font-black text-gray-900 dark:text-white">
              {activities.filter(a => a.type === 'retail').length} فروع
            </span>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/25 rounded-2xl text-emerald-600 dark:text-emerald-450">
            <Store size={22} />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-5 flex items-center justify-between">
          <div>
            <span className="block text-xs font-bold text-gray-400">ورش تصنيع وإنتاج</span>
            <span className="text-2xl font-black text-gray-900 dark:text-white">
              {activities.filter(a => a.type === 'workshop').length} ورش
            </span>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-955/20 rounded-2xl text-amber-600 dark:text-amber-450">
            <Wrench size={22} />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-5 flex items-center justify-between">
          <div>
            <span className="block text-xs font-bold text-gray-400">مخازن وخدمات إضافية</span>
            <span className="text-2xl font-black text-gray-900 dark:text-white">
              {activities.filter(a => a.type === 'storage' || a.type === 'other').length} وحدات
            </span>
          </div>
          <div className="p-3 bg-purple-50 dark:bg-purple-955/20 rounded-2xl text-purple-600 dark:text-purple-450">
            <Package size={22} />
          </div>
        </div>
      </div>

      {/* Activities Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {activities.map(act => {
          const getIcon = () => {
            switch (act.type) {
              case 'retail': return <Store size={26} className="text-blue-600 dark:text-blue-400" />;
              case 'workshop': return <Wrench size={26} className="text-emerald-600 dark:text-emerald-400" />;
              case 'storage': return <Package size={26} className="text-orange-600 dark:text-orange-450" />;
              default: return <Briefcase size={26} className="text-slate-600 dark:text-slate-400" />;
            }
          };

          const getColorClass = () => {
            switch (act.type) {
              case 'retail': return 'bg-blue-50 dark:bg-blue-950/20';
              case 'workshop': return 'bg-emerald-50 dark:bg-emerald-950/20';
              case 'storage': return 'bg-orange-50 dark:bg-orange-950/20';
              default: return 'bg-gray-100 dark:bg-slate-800';
            }
          };

          const getTypeName = () => {
            switch (act.type) {
              case 'retail': return 'منفذ مبيعات / محل أغذية ومواد';
              case 'workshop': return 'ورشة تصنيع وتشغيل وإنتاج';
              case 'storage': return 'مستودع تخزين / مخزن فرعي';
              default: return 'نشاط تجاري عام / خدمات إدارية';
            }
          };

          return (
            <div key={act.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3.5 rounded-2xl ${getColorClass()}`}>
                    {getIcon()}
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-gray-400 dark:text-gray-500 font-sans mb-1">{act.createdAt}</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-black ${act.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400' : 'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-gray-400'}`}>
                      {act.status === 'active' ? 'نشط ويعمل' : 'متوقف مؤقتاً'}
                    </span>
                  </div>
                </div>

                <h4 className="font-black text-xl text-gray-900 dark:text-white mb-1">{act.name}</h4>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-bold mb-4">{getTypeName()}</p>
                
                <div className="space-y-2.5 border-t border-b border-gray-50 dark:border-slate-800 py-4 mb-4">
                  {act.managerName && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <span className="text-gray-400 dark:text-gray-500 w-20 font-bold">المشرف:</span>
                      <span className="font-black text-gray-800 dark:text-gray-200">{act.managerName}</span>
                    </div>
                  )}
                  {act.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-650 dark:text-gray-350 font-sans">
                      <span className="text-gray-400 dark:text-gray-500 w-20 font-sans font-bold">الهاتف:</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">{act.phone}</span>
                    </div>
                  )}
                  {act.address && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <span className="text-gray-400 dark:text-gray-500 w-20 font-bold">العنوان:</span>
                      <span className="font-medium text-gray-700 dark:text-gray-200">{act.address}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button 
                  onClick={() => handleToggleActivityStatus(act.id)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${act.status === 'active' ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-955/20 dark:text-amber-400' : 'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-955/20 dark:text-green-400'}`}
                >
                  {act.status === 'active' ? 'تجميد النشاط' : 'تنشيط'}
                </button>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setEditingActivity(act);
                      setNewActivity({
                        name: act.name,
                        type: act.type,
                        phone: act.phone,
                        address: act.address,
                        managerName: act.managerName,
                        status: act.status
                      });
                      setIsAddingActivity(true);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all"
                    title="تعديل بيانات النشاط"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDeleteActivity(act.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all"
                    title="حذف النشاط"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Activity Modal */}
      <AnimatePresence>
        {isAddingActivity && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden text-right"
              dir="rtl"
            >
              <div className="p-8 border-b border-gray-105 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-black text-2xl text-gray-900 dark:text-white">
                  {editingActivity ? 'تعديل بيانات النشاط التجاري' : 'إضافة نشاط تجاري / فرع جديد'}
                </h3>
                <button onClick={() => setIsAddingActivity(false)} className="p-2 text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-855 rounded-full">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 space-y-5 max-h-[60vh] overflow-y-auto">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 pr-2">اسم النشاط / الفرع / الورشة</label>
                  <input 
                    type="text" 
                    className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 ring-blue-100 dark:ring-blue-900 font-bold text-gray-900 dark:text-white"
                    placeholder="مثال: ورشة تصنيع الهياكل الحديدية، أو سوبرماركت البركة"
                    value={newActivity.name}
                    onChange={(e) => setNewActivity({...newActivity, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 pr-2">نوع النشاط</label>
                    <select 
                      className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-bold text-sm text-right text-gray-900 dark:text-white"
                      value={newActivity.type}
                      onChange={(e) => setNewActivity({...newActivity, type: e.target.value as any})}
                    >
                      <option value="retail">منفذ مبيعات / محل أغذية بالتجزئة</option>
                      <option value="workshop">ورشة تصنيع وإنتاج للعملاء</option>
                      <option value="storage">مستودع لوجستي / مخزن بضائع</option>
                      <option value="other">أخرى / نشاط تجاري عام</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 pr-2">المشرف المسؤول</label>
                    <input 
                      type="text" 
                      className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-bold text-gray-900 dark:text-white"
                      placeholder="اسم مدير الفرع أو الورشة"
                      value={newActivity.managerName}
                      onChange={(e) => setNewActivity({...newActivity, managerName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-1 font-sans">
                  <label className="text-xs font-bold text-gray-400 pr-2">رقم هاتف النشاط</label>
                  <input 
                    type="text" 
                    className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-sans font-semibold text-right text-gray-900 dark:text-white"
                    placeholder="09XXXXXXXX"
                    value={newActivity.phone}
                    onChange={(e) => setNewActivity({...newActivity, phone: e.target.value})}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 pr-2">العنوان / الموقع الجغرافي</label>
                  <input 
                    type="text" 
                    className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-bold text-gray-900 dark:text-white"
                    placeholder="ليبيا، طرابلس - حي الأندلس"
                    value={newActivity.address}
                    onChange={(e) => setNewActivity({...newActivity, address: e.target.value})}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 pr-2">الحالة التشغيلية</label>
                  <select 
                    className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-bold text-sm text-right text-gray-900 dark:text-white"
                    value={newActivity.status}
                    onChange={(e) => setNewActivity({...newActivity, status: e.target.value as any})}
                  >
                    <option value="active">نشط ويعمل</option>
                    <option value="inactive">متوقف مؤقتاً</option>
                  </select>
                </div>
              </div>

              <div className="p-8 bg-gray-50 dark:bg-slate-900 border-t border-gray-105 dark:border-slate-800 flex gap-4">
                <button 
                  onClick={handleAddOrEditActivity}
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 dark:shadow-none transition-all"
                >
                  {editingActivity ? 'حفظ التعديلات' : 'بدء تشغيل النشاط'}
                </button>
                <button 
                  onClick={() => setIsAddingActivity(false)}
                  className="px-8 py-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-300 rounded-2xl font-black"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
