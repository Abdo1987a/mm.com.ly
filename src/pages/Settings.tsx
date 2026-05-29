import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  UserPlus, 
  Shield, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  CreditCard,
  Trash2,
  Lock,
  Edit2,
  Check,
  X,
  UserCheck,
  Activity,
  Store,
  Wrench,
  Package,
  Plus,
  Briefcase
} from 'lucide-react';
import { User, BusinessProfile, BusinessActivity } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsProps {
  activeSubTab: 'profile' | 'users' | 'security' | 'activities';
  setActiveSubTab: (tab: 'profile' | 'users' | 'security' | 'activities') => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  businessProfile: BusinessProfile;
  setBusinessProfile: React.Dispatch<React.SetStateAction<BusinessProfile>>;
  activities: BusinessActivity[];
  setActivities: React.Dispatch<React.SetStateAction<BusinessActivity[]>>;
}

export function Settings({ 
  activeSubTab, 
  setActiveSubTab, 
  users, 
  setUsers, 
  businessProfile, 
  setBusinessProfile,
  activities,
  setActivities
}: SettingsProps) {
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [tempProfile, setTempProfile] = useState<BusinessProfile>(businessProfile);
  
  const [newUser, setNewUser] = useState<Partial<User>>({
    name: '',
    username: '',
    email: '',
    role: 'cashier',
    status: 'active'
  });

  const [editingPermissionsUser, setEditingPermissionsUser] = useState<User | null>(null);
  const [userPermissions, setUserPermissions] = useState<Required<NonNullable<User['permissions']>>>({
    dashboard: true,
    partners: true,
    partners_customers_view: true,
    partners_customers_add: true,
    partners_customers_delete: true,
    partners_suppliers_view: true,
    partners_suppliers_add: true,
    partners_suppliers_delete: true,
    general_inventory: true,
    inventory_view: true,
    inventory_adjust: true,
    financial_management: true,
    financial_view: true,
    financial_journal_add: true,
    treasury: true,
    treasury_view: true,
    treasury_transfer: true,
    expenses: true,
    expenses_view: true,
    expenses_add: true,
    assets: true,
    assets_view: true,
    assets_add_property: true,
    assets_agreed_leases: true,
    reports: true,
    reports_view: true,
    sales_management: true,
    sales_inventory_view: true,
    sales_pos_invoice: true,
    sales_pos_refund: true,
    sales_purchase_invoice: true,
    hr: true,
    hr_employees_view: true,
    hr_employees_add: true,
    hr_loans_manage: true,
    hr_payroll_generate: true,
    manufacturing: true,
    manufacturing_bom_view: true,
    manufacturing_bom_add: true,
    manufacturing_orders_manage: true,
    contracting: true,
    contracting_projects_view: true,
    contracting_projects_add: true,
    contracting_properties_lease: true,
    contracting_supervisors_manage: true,
    contracting_petty_cash_disburse: true,
    contracting_reports_view: true,
    settings: true,
    settings_profile: true,
    settings_activities: true,
    settings_users: true
  });

  const startEditingPermissions = (user: User) => {
    setEditingPermissionsUser(user);
    const isAdmin = user.role === 'admin';
    const isManager = user.role === 'manager';

    setUserPermissions({
      dashboard: user.permissions?.dashboard ?? true,
      
      partners: user.permissions?.partners ?? true,
      partners_customers_view: user.permissions?.partners_customers_view ?? true,
      partners_customers_add: user.permissions?.partners_customers_add ?? (isAdmin || isManager),
      partners_customers_delete: user.permissions?.partners_customers_delete ?? (isAdmin),
      partners_suppliers_view: user.permissions?.partners_suppliers_view ?? (isAdmin || isManager),
      partners_suppliers_add: user.permissions?.partners_suppliers_add ?? (isAdmin || isManager),
      partners_suppliers_delete: user.permissions?.partners_suppliers_delete ?? (isAdmin),

      general_inventory: user.permissions?.general_inventory ?? (isAdmin || isManager),
      inventory_view: user.permissions?.inventory_view ?? (isAdmin || isManager),
      inventory_adjust: user.permissions?.inventory_adjust ?? (isAdmin || isManager),

      financial_management: user.permissions?.financial_management ?? (isAdmin),
      financial_view: user.permissions?.financial_view ?? (isAdmin),
      financial_journal_add: user.permissions?.financial_journal_add ?? (isAdmin),

      treasury: user.permissions?.treasury ?? (isAdmin || isManager),
      treasury_view: user.permissions?.treasury_view ?? (isAdmin || isManager),
      treasury_transfer: user.permissions?.treasury_transfer ?? (isAdmin || isManager),

      expenses: user.permissions?.expenses ?? (isAdmin || isManager),
      expenses_view: user.permissions?.expenses_view ?? (isAdmin || isManager),
      expenses_add: user.permissions?.expenses_add ?? (isAdmin || isManager),

      assets: user.permissions?.assets ?? (isAdmin),
      assets_view: user.permissions?.assets_view ?? (isAdmin),
      assets_add_property: user.permissions?.assets_add_property ?? (isAdmin),
      assets_agreed_leases: user.permissions?.assets_agreed_leases ?? (isAdmin),

      reports: user.permissions?.reports ?? (isAdmin || isManager),
      reports_view: user.permissions?.reports_view ?? (isAdmin || isManager),

      sales_management: user.permissions?.sales_management ?? true,
      sales_inventory_view: user.permissions?.sales_inventory_view ?? true,
      sales_pos_invoice: user.permissions?.sales_pos_invoice ?? true,
      sales_pos_refund: user.permissions?.sales_pos_refund ?? (isAdmin || isManager),
      sales_purchase_invoice: user.permissions?.sales_purchase_invoice ?? (isAdmin || isManager),

      hr: user.permissions?.hr ?? (isAdmin),
      hr_employees_view: user.permissions?.hr_employees_view ?? (isAdmin),
      hr_employees_add: user.permissions?.hr_employees_add ?? (isAdmin),
      hr_loans_manage: user.permissions?.hr_loans_manage ?? (isAdmin),
      hr_payroll_generate: user.permissions?.hr_payroll_generate ?? (isAdmin),

      manufacturing: user.permissions?.manufacturing ?? (isAdmin || isManager),
      manufacturing_bom_view: user.permissions?.manufacturing_bom_view ?? (isAdmin || isManager),
      manufacturing_bom_add: user.permissions?.manufacturing_bom_add ?? (isAdmin || isManager),
      manufacturing_orders_manage: user.permissions?.manufacturing_orders_manage ?? (isAdmin || isManager),

      contracting: user.permissions?.contracting ?? (isAdmin),
      contracting_projects_view: user.permissions?.contracting_projects_view ?? (isAdmin),
      contracting_projects_add: user.permissions?.contracting_projects_add ?? (isAdmin),
      contracting_properties_lease: user.permissions?.contracting_properties_lease ?? (isAdmin),
      contracting_supervisors_manage: user.permissions?.contracting_supervisors_manage ?? (isAdmin),
      contracting_petty_cash_disburse: user.permissions?.contracting_petty_cash_disburse ?? (isAdmin),
      contracting_reports_view: user.permissions?.contracting_reports_view ?? (isAdmin),

      settings: user.permissions?.settings ?? (isAdmin),
      settings_profile: user.permissions?.settings_profile ?? (isAdmin),
      settings_activities: user.permissions?.settings_activities ?? (isAdmin),
      settings_users: user.permissions?.settings_users ?? (isAdmin)
    });
  };

  const handleSavePermissions = () => {
    if (!editingPermissionsUser) return;
    setUsers(prev => prev.map(u => 
      u.id === editingPermissionsUser.id 
        ? { ...u, permissions: userPermissions }
        : u
    ));
    setEditingPermissionsUser(null);
  };

  const handleSaveProfile = () => {
    setBusinessProfile(tempProfile);
    setEditingProfile(false);
  };

  const handleAddUser = () => {
    if (!newUser.name || !newUser.username) return;

    const isAdmin = newUser.role === 'admin';
    const isManager = newUser.role === 'manager';

    // Set default permissions based on role
    const defaultPermissions = {
      dashboard: true,
      
      partners: true,
      partners_customers_view: true,
      partners_customers_add: isAdmin || isManager,
      partners_customers_delete: isAdmin,
      partners_suppliers_view: isAdmin || isManager,
      partners_suppliers_add: isAdmin || isManager,
      partners_suppliers_delete: isAdmin,

      general_inventory: isAdmin || isManager,
      inventory_view: isAdmin || isManager,
      inventory_adjust: isAdmin || isManager,

      financial_management: isAdmin,
      financial_view: isAdmin,
      financial_journal_add: isAdmin,

      treasury: isAdmin || isManager,
      treasury_view: isAdmin || isManager,
      treasury_transfer: isAdmin || isManager,

      expenses: isAdmin || isManager,
      expenses_view: isAdmin || isManager,
      expenses_add: isAdmin || isManager,

      assets: isAdmin,
      assets_view: isAdmin,
      assets_add_property: isAdmin,
      assets_agreed_leases: isAdmin,

      reports: isAdmin || isManager,
      reports_view: isAdmin || isManager,

      sales_management: true,
      sales_inventory_view: true,
      sales_pos_invoice: true,
      sales_pos_refund: isAdmin || isManager,
      sales_purchase_invoice: isAdmin || isManager,

      hr: isAdmin,
      hr_employees_view: isAdmin,
      hr_employees_add: isAdmin,
      hr_loans_manage: isAdmin,
      hr_payroll_generate: isAdmin,

      manufacturing: isAdmin || isManager,
      manufacturing_bom_view: isAdmin || isManager,
      manufacturing_bom_add: isAdmin || isManager,
      manufacturing_orders_manage: isAdmin || isManager,

      contracting: isAdmin,
      contracting_projects_view: isAdmin,
      contracting_projects_add: isAdmin,
      contracting_properties_lease: isAdmin,
      contracting_supervisors_manage: isAdmin,
      contracting_petty_cash_disburse: isAdmin,
      contracting_reports_view: isAdmin,

      settings: isAdmin,
      settings_profile: isAdmin,
      settings_activities: isAdmin,
      settings_users: isAdmin
    };

    const user: User = {
      id: Date.now().toString(),
      name: newUser.name!,
      username: newUser.username!,
      email: newUser.email || '',
      role: newUser.role as any,
      status: 'active',
      createdAt: new Date().toLocaleDateString('ar-EG'),
      permissions: defaultPermissions
    };
    setUsers([...users, user]);
    setIsAddingUser(false);
    setNewUser({ name: '', username: '', email: '', role: 'cashier' });
  };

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
    if (!newActivity.name) return;
    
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
    setActivities(prev => prev.filter(act => act.id !== id));
  };

  const handleToggleActivityStatus = (id: string) => {
    setActivities(prev => prev.map(act => 
      act.id === id ? { ...act, status: act.status === 'active' ? 'inactive' : 'active' } : act
    ));
  };

  const deleteUser = (id: string) => {
    if (id === '1') return alert('لا يمكن حذف المدير العام');
    setUsers(users.filter(u => u.id !== id));
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إعدادات النظام</h1>
          <p className="text-gray-500 mt-1">تخصيص بيانات المنشأة الصلاحيات والمستخدمين</p>
        </div>
      </div>

      <div className="flex border-b border-gray-200 bg-white rounded-t-2xl px-4 overflow-x-auto">
        <button 
          onClick={() => setActiveSubTab('profile')}
          className={`px-6 py-4 font-bold text-sm transition-colors relative flex items-center gap-2 whitespace-nowrap ${activeSubTab === 'profile' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Building2 size={18} />
          الملف التجاري
          {activeSubTab === 'profile' && <motion.div layoutId="setting-tab" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" />}
        </button>
        <button 
          onClick={() => setActiveSubTab('users')}
          className={`px-6 py-4 font-bold text-sm transition-colors relative flex items-center gap-2 whitespace-nowrap ${activeSubTab === 'users' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Shield size={18} />
          إدارة المستخدمين
          {activeSubTab === 'users' && <motion.div layoutId="setting-tab" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" />}
        </button>
      </div>

      <div className="animate-in fade-in slide-in-from-top-2 duration-300">
        {activeSubTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-xl flex items-center gap-2">
                    <Activity size={24} className="text-blue-600" />
                    بيانات النشاط التجاري
                  </h3>
                  {!editingProfile ? (
                    <button 
                      onClick={() => {
                        setTempProfile(businessProfile);
                        setEditingProfile(true);
                      }}
                      className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-100 transition-colors"
                    >
                      <Edit2 size={16} />
                      تعديل البيانات
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button 
                        onClick={handleSaveProfile}
                        className="px-4 py-2 bg-green-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-green-700 transition-colors"
                      >
                        <Check size={16} />
                        حفظ التغييرات
                      </button>
                      <button 
                        onClick={() => setEditingProfile(false)}
                        className="px-4 py-2 bg-gray-100 text-gray-500 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                      >
                        <X size={16} />
                        إلغاء
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400">اسم النشاط / الشركة</label>
                    {editingProfile ? (
                      <input 
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 ring-blue-100 font-bold"
                        value={tempProfile.name}
                        onChange={(e) => setTempProfile({...tempProfile, name: e.target.value})}
                      />
                    ) : (
                      <p className="text-lg font-black text-gray-900">{businessProfile.name}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400">نوع النشاط</label>
                    {editingProfile ? (
                      <input 
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 ring-blue-100 font-bold"
                        value={tempProfile.activityType}
                        onChange={(e) => setTempProfile({...tempProfile, activityType: e.target.value})}
                      />
                    ) : (
                      <p className="text-lg font-black text-gray-900">{businessProfile.activityType}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 flex items-center gap-1"><Phone size={12}/> رقم الهاتف</label>
                    {editingProfile ? (
                      <input 
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-bold font-sans"
                        value={tempProfile.phone}
                        onChange={(e) => setTempProfile({...tempProfile, phone: e.target.value})}
                      />
                    ) : (
                      <p className="text-lg font-bold text-gray-700 font-sans">{businessProfile.phone}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 flex items-center gap-1"><Mail size={12}/> البريد الإلكتروني</label>
                    {editingProfile ? (
                      <input 
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-bold font-sans"
                        value={tempProfile.email}
                        onChange={(e) => setTempProfile({...tempProfile, email: e.target.value})}
                      />
                    ) : (
                      <p className="text-lg font-bold text-gray-700 font-sans">{businessProfile.email}</p>
                    )}
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-gray-400 flex items-center gap-1"><MapPin size={12}/> العنوان</label>
                    {editingProfile ? (
                      <input 
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-bold"
                        value={tempProfile.address}
                        onChange={(e) => setTempProfile({...tempProfile, address: e.target.value})}
                      />
                    ) : (
                      <p className="text-lg font-bold text-gray-700 leading-relaxed">{businessProfile.address}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-blue-600 p-8 rounded-3xl shadow-xl shadow-blue-100 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                   <h4 className="text-xl font-black mb-1">العملة الافتراضية</h4>
                   <p className="text-blue-100 text-sm">يتم اعتماد هذه العملة في جميع العمليات المالية والمخزنية</p>
                </div>
                <div className="flex gap-2">
                  {editingProfile ? (
                    <div className="flex gap-2 items-center flex-wrap">
                      <select 
                        className="bg-white text-blue-900 border border-blue-200 rounded-xl px-4 py-2 font-bold focus:ring-2 focus:ring-blue-300"
                        value={['د.ل', 'د.ع', 'ر.س', 'د.إ', '$', '€'].includes(tempProfile.currency) ? tempProfile.currency : 'custom'}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val !== 'custom') {
                            setTempProfile({...tempProfile, currency: val});
                          } else {
                            setTempProfile({...tempProfile, currency: ''});
                          }
                        }}
                      >
                        <option value="د.ل">دينار ليبي (د.ل)</option>
                        <option value="د.ع">دينار عراقي (د.ع)</option>
                        <option value="ر.س">ريال سعودي (ر.س)</option>
                        <option value="د.إ">درهم إماراتي (د.إ)</option>
                        <option value="$">دولار أمريكي ($)</option>
                        <option value="€">يورو (€)</option>
                        <option value="custom">عملة مخصصة...</option>
                      </select>
                      
                      {!['د.ل', 'د.ع', 'ر.س', 'د.إ', '$', '€'].includes(tempProfile.currency) && (
                        <input
                          type="text"
                          className="bg-white text-blue-900 border border-blue-200 rounded-xl px-4 py-2 font-bold w-24 text-center placeholder-gray-400"
                          placeholder="الرمز"
                          value={tempProfile.currency}
                          onChange={(e) => setTempProfile({...tempProfile, currency: e.target.value})}
                        />
                      )}
                    </div>
                  ) : (
                    <div className="bg-white/20 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20">
                       <span className="text-3xl font-black">{businessProfile.currency}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6">
               <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm text-center space-y-4">
                  <div className="w-24 h-24 bg-gray-50 rounded-3xl mx-auto flex items-center justify-center border-2 border-dashed border-gray-200 overflow-hidden group hover:border-blue-300 transition-colors cursor-pointer capitalize">
                     {businessProfile.logo ? (
                       <img src={businessProfile.logo} className="w-full h-full object-cover" />
                     ) : (
                       <Globe size={32} className="text-gray-300 group-hover:text-blue-300" />
                     )}
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900">شعار المنشأة</h4>
                    <p className="text-xs text-gray-400 mt-1">يظهر في الفواتير والتقارير</p>
                  </div>
                  <button className="text-sm font-bold text-blue-600 hover:underline">رفع صورة جديدة</button>
               </div>

               <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 space-y-4">
                  <div className="flex items-center gap-3 text-amber-700">
                     <Lock size={20} />
                     <h4 className="font-black">تنبيه أمني</h4>
                  </div>
                  <p className="text-xs text-amber-600 leading-relaxed font-bold">
                    بيانات النشاط التجاري حساسة جداً، أي تعديل هنا سيؤثر بشكل فوري على شكل الفواتير والمستندات الرسمية الصادرة من النظام.
                  </p>
               </div>
            </div>
          </div>
        )}

        {activeSubTab === 'users' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                      <UserCheck size={28} />
                   </div>
                   <div>
                      <h3 className="text-xl font-black">مستخدمي النظام</h3>
                      <p className="text-sm text-gray-500 font-bold">يوجد حالياً {users.length} مستخدمين نشطين</p>
                   </div>
                </div>
                <button 
                  onClick={() => setIsAddingUser(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black flex items-center gap-2 hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all"
                >
                  <UserPlus size={20} />
                  إضافة مستخدم جديد
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map(user => (
                <div key={user.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm group hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between min-h-[250px]">
                   <div>
                      <div className="flex items-start justify-between mb-4">
                         <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                           <Lock size={28} />
                         </div>
                         <div className="flex flex-col items-end">
                           <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black tracking-wide uppercase ${
                             user.role === 'admin' 
                               ? 'bg-red-50 text-red-655 border border-red-100' 
                               : user.role === 'manager' 
                                 ? 'bg-amber-50 text-amber-655 border border-amber-100' 
                                 : 'bg-blue-50 text-blue-655 border border-blue-100'
                           }`}>
                              {user.role === 'admin' ? 'مدير كلي 👑' : user.role === 'manager' ? 'مدير مخازن 📦' : 'كاشير مبيعات 🏬'}
                           </span>
                           <span className="text-[10px] text-gray-400 mt-2 font-sans">{user.createdAt}</span>
                         </div>
                      </div>
                      <h4 className="font-black text-lg text-gray-900 mb-1">{user.name}</h4>
                      <p className="text-sm text-gray-400 font-bold mb-4 font-sans">@{user.username}</p>
                   </div>
                   
                   <div className="space-y-4 pt-4 border-t border-gray-50">
                      {/* Active simulation and detail customization action */}
                      <button
                        onClick={() => startEditingPermissions(user)}
                        className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                      >
                        <Shield size={14} className="animate-pulse" />
                        صلاحيات المستخدم التفصيلية
                      </button>

                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${user.status === 'active' ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <span className="text-xs font-bold text-gray-400">{user.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                         </div>
                         {user.id !== '1' && (
                           <button 
                             onClick={() => deleteUser(user.id)}
                             className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                           >
                              <Trash2 size={18} />
                           </button>
                         )}
                      </div>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'activities' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm gap-4">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 rounded-2xl">
                      <Store size={28} />
                   </div>
                   <div>
                      <h3 className="text-xl font-black text-gray-900 dark:text-white">إدار الأنشطة والفروع والورش</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-bold">تحديد ومتابعة جميع منافذ البيع، ورش التصنيع والإنتاج، ومحلات المواد الغذائية والخدمية</p>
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
                         className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${act.status === 'active' ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/20 dark:text-amber-400' : 'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-950/20 dark:text-green-400'}`}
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
          </div>
        )}
      </div>

      {/* User Add Modal */}
      <AnimatePresence>
        {isAddingUser && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                   <h3 className="font-black text-2xl">مستخدم جديد</h3>
                   <button onClick={() => setIsAddingUser(false)} className="p-2 text-gray-400 hover:bg-gray-50 rounded-full"><X size={24} /></button>
                </div>
                <div className="p-8 space-y-5">
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 pr-2">الاسم الكامل</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 ring-blue-100 font-bold"
                        placeholder="أدخل اسم المستخدم"
                        value={newUser.name}
                        onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                      />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 pr-2 text-right">اسم الدخول</label>
                          <input 
                            type="text" 
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans text-right"
                            placeholder="username"
                            value={newUser.username}
                            onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                          />
                      </div>
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 pr-2">الدور</label>
                          <select 
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm"
                            value={newUser.role}
                            onChange={(e) => setNewUser({...newUser, role: e.target.value as any})}
                          >
                             <option value="admin">مدير كلي</option>
                             <option value="manager">مدير مخازن</option>
                             <option value="cashier">مبيعات / كاشير</option>
                          </select>
                      </div>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 pr-2">كلمة المرور المؤقتة</label>
                      <div className="relative">
                        <input 
                          type="password" 
                          className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-sans"
                          placeholder="••••••••"
                        />
                        <Lock size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" />
                      </div>
                   </div>
                </div>
                <div className="p-8 bg-gray-50 flex gap-4">
                   <button 
                    onClick={handleAddUser}
                    className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all"
                   >
                      إنشاء الحساب
                   </button>
                   <button 
                    onClick={() => setIsAddingUser(false)}
                    className="px-8 py-4 bg-white border border-gray-200 text-gray-500 rounded-2xl font-black"
                   >
                      إلغاء
                   </button>
                </div>
             </motion.div>
          </div>
        )}

        {isAddingActivity && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden text-right"
               dir="rtl"
             >
                <div className="p-8 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                   <h3 className="font-black text-2xl text-gray-900 dark:text-white">
                     {editingActivity ? 'تعديل بيانات النشاط التجاري' : 'إضافة نشاط تجاري / فرع جديد'}
                   </h3>
                   <button onClick={() => setIsAddingActivity(false)} className="p-2 text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-855 rounded-full"><X size={24} /></button>
                </div>
                
                <div className="p-8 space-y-5 max-h-[60vh] overflow-y-auto">
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 pr-2">اسم النشاط / الفرع / الورشة</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 ring-blue-100 dark:ring-blue-900 font-bold"
                        placeholder="مثال: ورشة تصنيع الهياكل الحديدية، أو سوبرماركت البركة"
                        value={newActivity.name}
                        onChange={(e) => setNewActivity({...newActivity, name: e.target.value})}
                      />
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 pr-2">نوع النشاط</label>
                          <select 
                            className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-bold text-sm text-right"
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
                            className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-bold"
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
                        className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-sans font-semibold text-right"
                        placeholder="077XXXXXXXX"
                        value={newActivity.phone}
                        onChange={(e) => setNewActivity({...newActivity, phone: e.target.value})}
                      />
                   </div>

                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 pr-2">العنوان / الموقع الجغرافي</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-bold"
                        placeholder="العراق، البصرة - المنطقة الصناعية"
                        value={newActivity.address}
                        onChange={(e) => setNewActivity({...newActivity, address: e.target.value})}
                      />
                   </div>

                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 pr-2">الحالة التشغيلية</label>
                      <select 
                        className="w-full px-5 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-150 dark:border-slate-700 rounded-2xl outline-none font-bold text-sm text-right"
                        value={newActivity.status}
                        onChange={(e) => setNewActivity({...newActivity, status: e.target.value as any})}
                      >
                         <option value="active">نشط ويعمل</option>
                         <option value="inactive">متوقف مؤقتاً</option>
                      </select>
                   </div>
                </div>

                <div className="p-8 bg-gray-50 dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex gap-4">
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

        {/* Detailed User Permissions Management Modal */}
        {editingPermissionsUser && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden text-right cursor-default flex flex-col h-[90vh]"
               dir="rtl"
             >
                <div className="p-8 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between shrink-0 font-sans">
                   <div>
                     <h3 className="font-black text-2xl text-gray-900 dark:text-white">تعديل صلاحيات الوصول والوظائف</h3>
                     <p className="text-xs text-gray-400 dark:text-gray-500 font-bold mt-1">
                       تحديد دقيق للأقسام والوظائف التشغيلية المسموح بها للمستخدم: <span className="text-blue-600 dark:text-blue-400 font-extrabold">@{editingPermissionsUser.username}</span> ({editingPermissionsUser.name})
                     </p>
                   </div>
                   <button onClick={() => setEditingPermissionsUser(null)} className="p-2 text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-full cursor-pointer"><X size={24} /></button>
                </div>

                <div className="p-8 space-y-6 overflow-y-auto flex-1">
                   {/* Standard presets helper */}
                   <div className="p-5 bg-blue-50/40 dark:bg-slate-800/30 rounded-3xl border border-blue-100/20 flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans">
                     <div>
                       <span className="text-xs font-black text-[#3b2d7d] dark:text-blue-400 block mb-1">تطبيق سريع لإعدادات الوظيفة</span>
                       <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold block">تطبيق الصلاحيات النموذجية الموصى بها لهذا المسمى الوظيفي بكبسة زر واحدة</span>
                     </div>
                     <div className="flex gap-2 flex-wrap">
                       <button 
                         onClick={() => setUserPermissions({
                           dashboard: true,
                           partners: true, partners_customers_view: true, partners_customers_add: true, partners_customers_delete: true, partners_suppliers_view: true, partners_suppliers_add: true, partners_suppliers_delete: true,
                           general_inventory: true, inventory_view: true, inventory_adjust: true,
                           financial_management: true, financial_view: true, financial_journal_add: true,
                           treasury: true, treasury_view: true, treasury_transfer: true,
                           expenses: true, expenses_view: true, expenses_add: true,
                           assets: true, assets_view: true, assets_add_property: true, assets_agreed_leases: true,
                           reports: true, reports_view: true,
                           sales_management: true, sales_inventory_view: true, sales_pos_invoice: true, sales_pos_refund: true, sales_purchase_invoice: true,
                           hr: true, hr_employees_view: true, hr_employees_add: true, hr_loans_manage: true, hr_payroll_generate: true,
                           manufacturing: true, manufacturing_bom_view: true, manufacturing_bom_add: true, manufacturing_orders_manage: true,
                           contracting: true, contracting_projects_view: true, contracting_projects_add: true, contracting_properties_lease: true, contracting_supervisors_manage: true, contracting_petty_cash_disburse: true, contracting_reports_view: true,
                           settings: true, settings_profile: true, settings_activities: true, settings_users: true
                         })}
                         className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-655 dark:bg-red-955/20 dark:text-red-300 rounded-2xl text-xs font-black transition-all cursor-pointer border border-red-100/30"
                       >
                         👑 رئيسي كلي
                       </button>
                       <button 
                         onClick={() => setUserPermissions({
                           dashboard: true,
                           partners: true, partners_customers_view: true, partners_customers_add: true, partners_customers_delete: false, partners_suppliers_view: true, partners_suppliers_add: true, partners_suppliers_delete: false,
                           general_inventory: true, inventory_view: true, inventory_adjust: true,
                           financial_management: false, financial_view: false, financial_journal_add: false,
                           treasury: true, treasury_view: true, treasury_transfer: true,
                           expenses: true, expenses_view: true, expenses_add: true,
                           assets: false, assets_view: false, assets_add_property: false, assets_agreed_leases: false,
                           reports: true, reports_view: true,
                           sales_management: true, sales_inventory_view: true, sales_pos_invoice: true, sales_pos_refund: true, sales_purchase_invoice: true,
                           hr: false, hr_employees_view: false, hr_employees_add: false, hr_loans_manage: false, hr_payroll_generate: false,
                           manufacturing: true, manufacturing_bom_view: true, manufacturing_bom_add: true, manufacturing_orders_manage: true,
                           contracting: false, contracting_projects_view: false, contracting_projects_add: false, contracting_properties_lease: false, contracting_supervisors_manage: false, contracting_petty_cash_disburse: false, contracting_reports_view: false,
                           settings: false, settings_profile: false, settings_activities: false, settings_users: false
                         })}
                         className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-655 dark:bg-amber-955/20 dark:text-amber-300 rounded-2xl text-xs font-black transition-all cursor-pointer border border-amber-100/30"
                       >
                         📦 مدير مخازن
                       </button>
                       <button 
                         onClick={() => setUserPermissions({
                           dashboard: true,
                           partners: true, partners_customers_view: true, partners_customers_add: false, partners_customers_delete: false, partners_suppliers_view: false, partners_suppliers_add: false, partners_suppliers_delete: false,
                           general_inventory: false, inventory_view: false, inventory_adjust: false,
                           financial_management: false, financial_view: false, financial_journal_add: false,
                           treasury: false, treasury_view: false, treasury_transfer: false,
                           expenses: false, expenses_view: false, expenses_add: false,
                           assets: false, assets_view: false, assets_add_property: false, assets_agreed_leases: false,
                           reports: false, reports_view: false,
                           sales_management: true, sales_inventory_view: true, sales_pos_invoice: true, sales_pos_refund: false, sales_purchase_invoice: false,
                           hr: false, hr_employees_view: false, hr_employees_add: false, hr_loans_manage: false, hr_payroll_generate: false,
                           manufacturing: false, manufacturing_bom_view: false, manufacturing_bom_add: false, manufacturing_orders_manage: false,
                           contracting: false, contracting_projects_view: false, contracting_projects_add: false, contracting_properties_lease: false, contracting_supervisors_manage: false, contracting_petty_cash_disburse: false, contracting_reports_view: false,
                           settings: false, settings_profile: false, settings_activities: false, settings_users: false
                         })}
                         className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-655 dark:bg-blue-955/20 dark:text-blue-300 rounded-2xl text-xs font-black transition-all cursor-pointer border border-blue-100/30"
                       >
                         🏬 كاشير مبيعات
                       </button>
                     </div>
                   </div>

                   {/* Grouped detailed permissions */}
                   <div className="space-y-6">
                     {[
                       {
                         title: "📊 لوحة التحكم والإحصائيات العامة",
                         perms: [
                           { key: 'dashboard', label: 'دخول لوحة التحكم الأساسية', desc: 'مشاهدة ملخص العمليات، رسومات الأداء البيانية، والمبيعات والتحليلات العامة.' }
                         ]
                       },
                       {
                         title: "🤝 إدارة الزبائن والموردين والشركاء (CRM)",
                         perms: [
                           { key: 'partners', label: 'ظهور قسم الشركاء الرئيسي بالكامل', desc: 'دخول وسائط التبويب الخاص بإدارة الحسابات للعملاء والموردين.' },
                           { key: 'partners_customers_view', label: 'رؤية وتصفح سجل الزبائن', desc: 'تصفح قائمة العملاء، فحص ديونهم وجداول السحب النقدي.' },
                           { key: 'partners_customers_add', label: 'إضافة وتعديل بيانات زبون', desc: 'حق تسجيل بطاقات العملاء وتعيين الخصومات الخاصة بهم.' },
                           { key: 'partners_customers_delete', label: 'حذف عميل من النظام', desc: 'القدرة على شطب عملاء نهائياً (يتطلب حذر شديد).' },
                           { key: 'partners_suppliers_view', label: 'رؤية وتصفح سجل الموردين', desc: 'تصفح حسابات الشركات الموردة وكشوف دفع ذمم السلع والخدمات.' },
                           { key: 'partners_suppliers_add', label: 'إضافة وتعديل بيانات مورد', desc: 'حق تحديث معلومات المورد وصياغة تفاصيل وتسهيلات الدفع.' },
                           { key: 'partners_suppliers_delete', label: 'حذف مورد من النظام', desc: 'القدرة على حذف سجل مورد بالكامل من قاعدة المنظومة.' }
                         ]
                       },
                       {
                         title: "📦 المخازن العامة والتسويات الجردية الكبرى",
                         perms: [
                           { key: 'general_inventory', label: 'عرض قسم المخازن والشركات الشريكة', desc: 'استعراض التبويب الشامل للجرد المخزني وعمليات الفرز الأساسية.' },
                           { key: 'inventory_view', label: 'تصفح وأرشفة كميات المنتجات الكلية', desc: 'صلاحية البحث والاستعلام بالباركود داخل فروع ومخازن المنشأة.' },
                           { key: 'inventory_adjust', label: 'إجراء تسويات المواد جردياً (+/-)', desc: 'حق تعديل ومعايرة فروقات الأعداد بشكل يدوي وشطب البواقي والتالف.' }
                         ]
                       },
                       {
                         title: "🏛️ الإدارة المالية، الخزائن والمصاريف النثرية",
                         perms: [
                           { key: 'financial_management', label: 'تبويب القيود والأستاذ العام', desc: 'عرض شاشة الإدارة المالية ودفاتر اليومية والتوازنات.' },
                           { key: 'financial_view', label: 'مراجعة القيود المحاسبية الختامية', desc: 'تصفح القيود المنشأة واستيراد كشوفاتها التفصيلية.' },
                           { key: 'financial_journal_add', label: 'إنشاء قيد محاسبي يدوي جديد', desc: 'كتابة وتسجيل قيود مركبة من حساب مدين مباشر إلى دائن.' },
                           { key: 'treasury', label: 'قسم خزائن الأموال والتحويلات المادية', desc: 'دخول تبويب البنوك وصناديق النقد والعملات المتنوعة.' },
                           { key: 'treasury_view', label: 'استعلام حسابي عن أرصدة الصناديق', desc: 'معرفة الحجم المالي النقدي المتاح الفعلي داخل الخزائن وصناديق الفروع.' },
                           { key: 'treasury_transfer', label: 'إصدار أوامر التحويل البيني للأموال', desc: 'تسهيل وإجراء الصرف والنقل النقدي من خزينة إلى أخرى والمقاصة.' },
                           { key: 'expenses', label: 'بوابة هيكلة بنود الصرف والمصاريف', desc: 'إتاحة مراقبة تدفق مبالغ الصرف والمسالك التشغيلية.' },
                           { key: 'expenses_view', label: 'رؤية سجل كشوفات المصاريف التلقائية', desc: 'معاينة النثريات والمصروفات المستهلكة من الفترات السابقة.' },
                           { key: 'expenses_add', label: 'صرف نقدية وسند قيد مصاريف نثرية', desc: 'تسجيل فواتير البنزين، فواتير المشتريات المباشرة، الصيانة، ورواتب الطوارئ.' }
                         ]
                       },
                       {
                         title: "🛒 المبيعات، مرتجعات الكاشير وسجلات المحل الميداني (POS)",
                         perms: [
                           { key: 'sales_management', label: 'وصول تبويب المبيعات ونقاط البيع الكلي', desc: 'إتاحة قائمة المبيعات وإصدار السندات وطباعة الكاشير.' },
                           { key: 'sales_inventory_view', label: 'تصفح مخزون نقاط البيع الفرعية والسلع', desc: 'معاينة البضائع الجاهزة والمرفقة بطقس المحل ونقلها للرف.' },
                           { key: 'sales_pos_invoice', label: 'تحرير فواتير المبيعات وتحصيل مبالغها', desc: 'السماح بتمرير بضائع على جهاز الباركود وتحرير وصل العميل فورياً.' },
                           { key: 'sales_pos_refund', label: 'إصدار سندات وإرجاع سلع تالفة للعملاء', desc: 'الحق في رد المبيعات وإرجاع الأموال من خزينة الفرع.' },
                           { key: 'sales_purchase_invoice', label: 'تسجيل فواتير المشتريات الموردة لنقطة البيع', desc: 'ضخ منتجات جديدة قادمة من المورد مباشرة في رفوف بيع المحل.' }
                         ]
                       },
                       {
                         title: "🏢 إدارة الأصول وإيجار العقارات الاستثمارية للشركات",
                         perms: [
                           { key: 'assets', label: 'دخول تبويب سجل الأصول الثابتة العام', desc: 'فحص ممتلكات المؤسسة من أسطول النقل والمباني الكبرى.' },
                           { key: 'assets_view', label: 'استعراض الاندثار والإهتلاكات الدورية', desc: 'رؤية تآكل قيمة الآلات وصافي القوة الدفترية للأصول.' },
                           { key: 'assets_add_property', label: 'أرشفة وتسجيل أجزاء أصول استثمارية جديدة', desc: 'حق إضافة قطع عقارات وأراضي جديدة في سجلات الشركة المالية.' },
                           { key: 'assets_agreed_leases', label: 'إدارة وإبرام عقود الإيجار وتحصيلها', desc: 'سلطة تفويض العقارات وقبض جباية الإيجار من كادر المستثمرين.' }
                         ]
                       },
                       {
                         title: "👥 الموارد البشرية، ضبط الموظفين وسجل الأجور والرواتب",
                         perms: [
                           { key: 'hr', label: 'تبويب الموارد البشرية وشؤون الموظفين (HR)', desc: 'عرض الكادر وتنسيب سجلات الموارد والمهن ببيانات كاملة.' },
                           { key: 'hr_employees_view', label: 'معاينة وتفتيش ملفات وعقود كادر الموظفين', desc: 'الاستعلام عن البيانات الشخصية، التأمينات ومواعيد الكادر.' },
                           { key: 'hr_employees_add', label: 'تسجيل وتوظيف وتعديل بيانات موظف جديد', desc: 'صلاحية فتح البطاقة الوظيفية للموظف ونسب الراتب البدئي والعمل.' },
                           { key: 'hr_loans_manage', label: 'دراسة واعتماد وتنزيل السلف والقروض وكشوفاتها', desc: 'تقييد وقائع الصرف المسبق وجدولة خصمها تلقائياً بالراتب.' },
                           { key: 'hr_payroll_generate', label: 'توليد وترحيل وصرف الأجر النهائي الشهري', desc: 'إنهاء جداول البدلات وساعات الغياب لترحيل قيمة الرواتب لصناديق الصرف.' }
                         ]
                       },
                       {
                         title: "🏭 التصنيع، الوصفات الفنية وقوائم المواد الخام BOM",
                         perms: [
                           { key: 'manufacturing', label: 'دخول تبويب خط إنتاج معامل التصنيع', desc: 'إشراك وتنسيق شاشات التحويل الكيميائي والمادي للمواد.' },
                           { key: 'manufacturing_bom_view', label: 'عرض قوائم مواد ومعايير التصنيع الفنية', desc: 'قراءة الوصفة القياسية وتركيباتها اللازمة لخلق منتجات مكتملة.' },
                           { key: 'manufacturing_bom_add', label: 'تأليف وصياغة وصفات إنتاج BOM جديدة', desc: 'حق التحكم بنسب المقاصة واستبدال المواد الأولية بالوصفة.' },
                           { key: 'manufacturing_orders_manage', label: 'إصدار والتوقيع على أوامر الإنتاج بالورش', desc: 'حق توجيه الورش بإنتاج بضائع وتحديث كميات الخام.' }
                         ]
                       },
                       {
                         title: "🏗️ قطاع العقارات، المقاولات، المشرفين والعهدة الميدانية",
                         perms: [
                           { key: 'contracting', label: 'دخول شاشة المقاولات وهندسة الأبنية', desc: 'الولوج لقائمة المشاريع والاطلاع العهدي للمشاريع المستحدثة.' },
                           { key: 'contracting_projects_view', label: 'معاينة المشاريع الإنشائية ونسب الإنجاز الفنية', desc: 'مراجعة المخططات ومستشاري الأرصفة وكُلف الصد والبناء.' },
                           { key: 'contracting_projects_add', label: 'تأسيس مشروع إنشائي وتعيين فروع له', desc: 'حق توليد مشاريع ومخططات عمرانية جديدة وإضافة بياناتها.' },
                           { key: 'contracting_properties_lease', label: 'إدارة وتأجير ومطالبة دفع الشقق والمستأجرين', desc: 'إصدار عقود تأجير تابعة وتفعيل المتابعة والضمانات.' },
                           { key: 'contracting_supervisors_manage', label: 'تسجيل وتحوير بطاقات المهندسين والمشرفين', desc: 'حق اختيار وضبط مهندسي الموقع المشرفين وجداول زياراتهم.' },
                           { key: 'contracting_petty_cash_disburse', label: 'موافقة وصرف العهد لتموينات المشاريع وتسويتها', desc: 'صلاحية تغذية أموال العهد بالسيولة وصرفها لمهندسي الميدان.' },
                           { key: 'contracting_reports_view', label: 'تصفح التقارير المالية والربع سنوية للكُلفة', desc: 'المحاسبة التحليلية لقطاعات ورصف الخرسانات ومطابقة الحسابات.' }
                         ]
                       },
                       {
                         title: "⚙️ إعدادات النظام الرئيسية وحوكمة الأمن والسرية والأدوار",
                         perms: [
                           { key: 'settings', label: 'عرض شاشة الإعدادات العامة للمؤسسة', desc: 'الدخول للإعدادات المركزية للملف التجاري والفروع.' },
                           { key: 'settings_profile', label: 'تعديل السجل القانوني والهوية البصرية للمنشأة', desc: 'صلاحية تغيير الاسم التجاري، الهاتف، الرابط البريدي وشعار المطبوعات.' },
                           { key: 'settings_activities', label: 'إنشاء وضبط فروع المنشأة والأنشطة والورش التابعة', desc: 'تفويض فروع بيع جينية جديدة لتوزيع النشاط الجغرافي للشركة.' },
                           { key: 'settings_users', label: 'تثبيت مستخدمين جدد وتعديل مصفوفة الصلاحيات', desc: 'إشراك وإعطاء حق الدخول، حذف مستخدم، والتحكم بالصلاحيات.' }
                         ]
                       }
                     ].map((g, index) => (
                       <div key={index} className="space-y-3 bg-gray-50/40 dark:bg-slate-800/20 p-6 rounded-[2rem] border border-gray-150/40 dark:border-slate-800/45 font-sans">
                         <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200/50 dark:border-slate-800/50">
                           <span className="font-sans font-black text-sm text-[15px] text-gray-900 dark:text-white">{g.title}</span>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {g.perms.map(p => {
                             const isChecked = !!(userPermissions as any)[p.key];
                             return (
                               <div 
                                 key={p.key} 
                                 onClick={() => setUserPermissions(prev => ({ ...prev, [p.key]: !isChecked }))}
                                 className={`p-4 rounded-3xl border text-right transition-all cursor-pointer flex items-start gap-3 select-none ${
                                   isChecked 
                                     ? 'bg-blue-550/5 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/40 text-[#453582] dark:text-blue-300 animate-none' 
                                     : 'bg-white border-gray-150 hover:border-gray-200 dark:bg-slate-800 dark:border-slate-700 text-gray-700 dark:text-gray-300'
                                 }`}
                               >
                                 <input 
                                   type="checkbox" 
                                   checked={isChecked}
                                   onChange={() => {}} // handled by div onClick
                                   className="mt-1 w-4.5 h-4.5 text-blue-600 bg-gray-100 border-gray-300 rounded-lg focus:ring-blue-500 cursor-pointer"
                                 />
                                 <div>
                                   <span className="block text-xs font-black">{p.label}</span>
                                   <span className="text-[10px] text-gray-400 dark:text-gray-500 leading-relaxed font-bold block mt-1">{p.desc}</span>
                                 </div>
                               </div>
                             );
                           })}
                         </div>
                       </div>
                     ))}
                   </div>
                </div>

                <div className="p-8 bg-gray-50 dark:bg-slate-900 border-t border-gray-150 dark:border-slate-800 flex gap-4 shrink-0 font-sans">
                   <button 
                    onClick={handleSavePermissions}
                    className="flex-1 py-4.5 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 dark:shadow-none transition-all cursor-pointer text-sm"
                   >
                     حفظ وإسناد تفاصيل الصلاحيات للـمـستـخـدم
                   </button>
                   <button 
                    onClick={() => setEditingPermissionsUser(null)}
                    className="px-8 py-4.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-300 rounded-2xl font-black cursor-pointer text-sm"
                   >
                     إلغاء والتراجع
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
