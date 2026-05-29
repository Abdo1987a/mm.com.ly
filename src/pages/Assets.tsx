import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  Search, 
  Calendar, 
  Wrench, 
  ArrowRightLeft, 
  QrCode, 
  MapPin, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  MoreVertical,
  X,
  History,
  TrendingUp,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Asset, AssetRental, AssetMaintenance, Project, ChartAccount, FinancialTransaction, Treasury } from '../types';

interface AssetsProps {
  assets: Asset[];
  setAssets: React.Dispatch<React.SetStateAction<Asset[]>>;
  assetRentals: AssetRental[];
  setAssetRentals: React.Dispatch<React.SetStateAction<AssetRental[]>>;
  assetMaintenance: AssetMaintenance[];
  setAssetMaintenance: React.Dispatch<React.SetStateAction<AssetMaintenance[]>>;
  projects: Project[];
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  selectedActivityId?: string;
  activities?: any[];
}

type SubTab = 'inventory' | 'rentals' | 'maintenance';

export function Assets({ 
  assets: rawAssets, 
  setAssets, 
  assetRentals: rawAssetRentals, 
  setAssetRentals, 
  assetMaintenance: rawAssetMaintenance, 
  setAssetMaintenance,
  projects,
  accounts,
  setAccounts,
  setFinancialTransactions,
  treasuries,
  setTreasuries,
  selectedActivityId = 'all',
  activities = []
}: AssetsProps) {
  const assets = selectedActivityId !== 'all' ? rawAssets.filter(a => a.activityId === selectedActivityId) : rawAssets;
  const assetRentals = selectedActivityId !== 'all' ? rawAssetRentals.filter(r => r.activityId === selectedActivityId) : rawAssetRentals;
  const assetMaintenance = selectedActivityId !== 'all' ? rawAssetMaintenance.filter(m => m.activityId === selectedActivityId) : rawAssetMaintenance;

  const [activeSubTab, setActiveSubTab] = useState<SubTab>('inventory');
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [isAddingRental, setIsAddingRental] = useState(false);
  const [isAddingMaintenance, setIsAddingMaintenance] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTreasuryId, setSelectedTreasuryId] = useState<string>('');

  const [newAsset, setNewAsset] = useState<Partial<Asset>>({
    status: 'available',
    maintenanceType: 'date',
    maintenanceInterval: 30,
    currentValue: 0,
    lastMaintenanceValue: 0
  });

  const [newRental, setNewRental] = useState<Partial<AssetRental>>({
    startDate: new Date().toISOString().split('T')[0],
    status: 'active'
  });

  const [newMaintenance, setNewMaintenance] = useState<Partial<AssetMaintenance>>({
    startDate: new Date().toISOString().split('T')[0],
    type: 'preventive',
    status: 'open',
    partsCost: 0,
    laborCost: 0
  });

  const handleAddAsset = () => {
    if (!newAsset.name || !newAsset.code) return;
    const asset: Asset = {
      id: Math.random().toString(36).substr(2, 9),
      code: newAsset.code,
      name: newAsset.name,
      category: newAsset.category || 'عام',
      status: 'available',
      location: newAsset.location || 'المقر الرئيسي',
      purchaseDate: newAsset.purchaseDate || new Date().toISOString().split('T')[0],
      purchaseValue: newAsset.purchaseValue || 0,
      maintenanceType: newAsset.maintenanceType || 'date',
      maintenanceInterval: newAsset.maintenanceInterval || 0,
      lastMaintenanceValue: 0,
      currentValue: 0,
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };
    setAssets([...rawAssets, asset]);
    setIsAddingAsset(false);
    setNewAsset({ status: 'available', maintenanceType: 'date', maintenanceInterval: 30, currentValue: 0, lastMaintenanceValue: 0 });
  };

  const handleAddRental = () => {
    if (!newRental.assetId || !newRental.customerName) return;
    const asset = assets.find(a => a.id === newRental.assetId);
    if (!asset) return;

    if (asset.status === 'rented' || asset.status === 'maintenance') {
      alert('لا يمكن تأجير هذا الأصل لأنه مشغول أو تحت الصيانة حالياً');
      return;
    }

    const rental: AssetRental = {
      id: Math.random().toString(36).substr(2, 9),
      assetId: newRental.assetId,
      assetName: asset.name,
      customerId: newRental.customerId || 'external',
      customerName: newRental.customerName,
      startDate: newRental.startDate || '',
      expectedEndDate: newRental.expectedEndDate || '',
      dailyRate: newRental.dailyRate || 0,
      status: 'active',
      totalInvoiced: 0,
      activityId: asset.activityId
    };

    setAssetRentals([...rawAssetRentals, rental]);
    setAssets(rawAssets.map(a => a.id === asset.id ? { ...a, status: 'rented', location: newRental.customerName || 'موقع العميل' } : a));
    setIsAddingRental(false);
    setNewRental({ startDate: new Date().toISOString().split('T')[0], status: 'active' });
  };

  const handleAddMaintenance = () => {
    if (!newMaintenance.assetId) return;
    const asset = assets.find(a => a.id === newMaintenance.assetId);
    if (!asset) return;

    const maintenance: AssetMaintenance = {
      id: Math.random().toString(36).substr(2, 9),
      assetId: newMaintenance.assetId,
      assetName: asset.name,
      startDate: newMaintenance.startDate || '',
      type: newMaintenance.type || 'preventive',
      partsCost: 0,
      laborCost: 0,
      status: 'open',
      activityId: asset.activityId
    };

    setAssetMaintenance([...rawAssetMaintenance, maintenance]);
    setAssets(rawAssets.map(a => a.id === asset.id ? { ...a, status: 'maintenance' } : a));
    setIsAddingMaintenance(false);
    setNewMaintenance({ startDate: new Date().toISOString().split('T')[0], type: 'preventive', status: 'open', partsCost: 0, laborCost: 0 });
  };

  const closeMaintenance = (mId: string, report: string, parts: number, labor: number, treasuryId: string) => {
    const maintenance = rawAssetMaintenance.find(m => m.id === mId);
    if (!maintenance) return;

    const totalCost = parts + labor;
    const asset = rawAssets.find(a => a.id === maintenance.assetId);

    // --- Financial Integration ---
    const cashAcc = treasuryId ? accounts.find(a => a.id === treasuryId) : accounts.find(a => a.id === 'acc_1');
    const maintenanceExpAcc = accounts.find(a => a.id === 'acc_10'); // Using general expense for now

    if (totalCost > 0 && cashAcc && maintenanceExpAcc) {
      const isLinked = !!treasuryId;
      const finTx: FinancialTransaction = {
        id: `maint-${mId}-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        description: `صيانة أصل: ${maintenance.assetName} - ${report}`,
        referenceId: mId,
        referenceType: 'maintenance',
        totalDebit: totalCost,
        totalCredit: totalCost,
        isLinked,
        treasuryId: isLinked ? treasuryId : undefined,
        activityId: maintenance.activityId,
        entries: [
          { accountId: maintenanceExpAcc.id, accountName: maintenanceExpAcc.name, debit: totalCost, credit: 0 },
          { accountId: cashAcc.id, accountName: cashAcc.name, debit: 0, credit: totalCost },
        ]
      };
      setFinancialTransactions(prev => [finTx, ...prev]);
      setAccounts(prev => prev.map(acc => {
        if (acc.id === maintenanceExpAcc.id) return { ...acc, balance: acc.balance + totalCost };
        if (acc.id === cashAcc.id) return { ...acc, balance: acc.balance - totalCost };
        return acc;
      }));

      if (isLinked) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === treasuryId ? { ...tr, balance: tr.balance - totalCost } : tr
        ));
      }
    }
    // ----------------------------

    setAssetMaintenance(rawAssetMaintenance.map(m => 
      m.id === mId ? { ...m, status: 'closed', report, partsCost: parts, laborCost: labor, endDate: new Date().toISOString().split('T')[0] } : m
    ));
    setAssets(rawAssets.map(a => 
      a.id === maintenance.assetId ? { ...a, status: 'available', lastMaintenanceValue: a.currentValue } : a
    ));
  };

  const filteredAssets = assets.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Asset['status']) => {
    switch (status) {
      case 'available': return <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black flex items-center gap-1"><CheckCircle2 size={10} /> متاح</span>;
      case 'rented': return <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black flex items-center gap-1"><ArrowRightLeft size={10} /> مؤجر</span>;
      case 'maintenance': return <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black flex items-center gap-1"><Wrench size={10} /> تحت الصيانة</span>;
      case 'out_of_service': return <span className="px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-[10px] font-black flex items-center gap-1"><AlertCircle size={10} /> خارج الخدمة</span>;
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">إدارة الأصول والآليات</h1>
          <p className="text-gray-500 font-bold mt-1">تتبع، صيانة، وتأجير الأصول الثنائية والمعدات</p>
        </div>
        <div className="flex gap-2">
          {activeSubTab === 'inventory' && (
            <button 
              onClick={() => setIsAddingAsset(true)}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
            >
              <Plus size={20} /> إضافة أصل جديد
            </button>
          )}
          {activeSubTab === 'rentals' && (
            <button 
              onClick={() => setIsAddingRental(true)}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
            >
              <Plus size={20} /> تسجيل عقد تأجير
            </button>
          )}
          {activeSubTab === 'maintenance' && (
            <button 
              onClick={() => setIsAddingMaintenance(true)}
              className="flex items-center gap-2 px-6 py-3 bg-amber-600 text-white rounded-2xl font-black hover:bg-amber-700 transition-all shadow-lg shadow-amber-100"
            >
              <Wrench size={20} /> فتح أمر صيانة
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-white rounded-2xl border border-gray-100 w-fit shadow-sm">
        <button 
          onClick={() => setActiveSubTab('inventory')}
          className={`px-6 py-2.5 rounded-xl font-black transition-all ${activeSubTab === 'inventory' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          جرد الأصول
        </button>
        <button 
          onClick={() => setActiveSubTab('rentals')}
          className={`px-6 py-2.5 rounded-xl font-black transition-all ${activeSubTab === 'rentals' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          التأجير والتتبع
        </button>
        <button 
          onClick={() => setActiveSubTab('maintenance')}
          className={`px-6 py-2.5 rounded-xl font-black transition-all ${activeSubTab === 'maintenance' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          سجل الصيانة
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        {activeSubTab === 'inventory' && (
          <div className="p-0">
            <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50/30">
               <div className="relative w-full md:w-96 group">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-blue-600" size={18} />
                  <input 
                    type="text" 
                    placeholder="ابحث عن اسم الأصل أو الرقم التسلسلي..."
                    className="w-full pr-12 pl-4 py-3.5 bg-white border border-gray-100 rounded-2xl outline-none font-bold text-sm focus:ring-4 focus:ring-blue-50 transition-all shadow-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
               <div className="flex gap-3">
                  <div className="text-center px-6 py-2 bg-blue-50 rounded-2xl">
                     <span className="block text-[10px] font-black text-blue-400">إجمالي الأصول</span>
                     <span className="text-xl font-black text-blue-700 font-sans">{assets.length}</span>
                  </div>
                  <div className="text-center px-6 py-2 bg-emerald-50 rounded-2xl">
                     <span className="block text-[10px] font-black text-emerald-400">متاحة حالياً</span>
                     <span className="text-xl font-black text-emerald-700 font-sans">{assets.filter(a => a.status === 'available').length}</span>
                  </div>
               </div>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-right">
                  <thead className="bg-gray-50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b border-gray-100">
                     <tr>
                        <th className="px-8 py-5">الأصل والمواصفات</th>
                        <th className="px-8 py-5">الموقع الحالي</th>
                        <th className="px-8 py-5">الحالة التشغيلية</th>
                        <th className="px-8 py-5">الصيانة القادمة</th>
                        <th className="px-8 py-5">القيمة الدفترية</th>
                        <th className="px-8 py-5"></th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                     {filteredAssets.map(asset => {
                       const maintenanceProgress = asset.maintenanceInterval > 0 ? (asset.currentValue / asset.maintenanceInterval) * 100 : 0;
                       return (
                         <tr key={asset.id} className="hover:bg-gray-50/80 transition-colors group">
                            <td className="px-8 py-6">
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                     <Truck size={24} />
                                  </div>
                                  <div>
                                     <span className="block font-black text-gray-900 mb-0.5">{asset.name}</span>
                                     <span className="px-2 py-0.5 bg-gray-50 border border-gray-100 text-[10px] text-gray-500 rounded-lg font-bold font-sans">#{asset.code}</span>
                                  </div>
                               </div>
                            </td>
                            <td className="px-8 py-6">
                               <div className="flex items-center gap-2 text-gray-500 font-bold">
                                  <MapPin size={14} className="text-rose-500" />
                                  <span>{asset.location}</span>
                               </div>
                            </td>
                            <td className="px-8 py-6">
                               {getStatusBadge(asset.status)}
                            </td>
                            <td className="px-8 py-6">
                               <div className="w-32">
                                  <div className="flex justify-between text-[10px] font-black mb-1">
                                     <span className={maintenanceProgress > 90 ? 'text-rose-500' : 'text-gray-400'}>
                                        {asset.currentValue} / {asset.maintenanceInterval}
                                     </span>
                                     <span className="text-gray-300 font-sans">{asset.maintenanceType === 'hours' ? 'ساعة' : 'يوم'}</span>
                                  </div>
                                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                     <div 
                                       className={`h-full rounded-full transition-all ${maintenanceProgress > 90 ? 'bg-rose-500' : 'bg-blue-500'}`}
                                       style={{ width: `${Math.min(100, maintenanceProgress)}%` }}
                                     />
                                  </div>
                               </div>
                            </td>
                            <td className="px-8 py-6">
                               <span className="font-sans font-black text-gray-900">{asset.purchaseValue.toLocaleString()} <span className="text-[10px] text-gray-400">د.ل</span></span>
                            </td>
                            <td className="px-8 py-6">
                               <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400 hover:text-gray-900"><MoreVertical size={18} /></button>
                            </td>
                         </tr>
                       );
                     })}
                  </tbody>
               </table>
            </div>
          </div>
        )}

        {activeSubTab === 'rentals' && (
          <div className="p-0">
             <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-blue-50/30">
                <h3 className="font-black text-xl flex items-center gap-3"><ArrowRightLeft className="text-blue-600" /> متابعة عقود الإيجار والتشغيل</h3>
                <div className="flex gap-2">
                   <div className="px-4 py-2 bg-white rounded-xl border border-blue-100 text-blue-600 font-black text-sm">عقود نشطة ({assetRentals.filter(r => r.status === 'active').length})</div>
                </div>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-right">
                   <thead className="bg-gray-50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b border-gray-100">
                      <tr>
                         <th className="px-8 py-5">الأصل المستأجر</th>
                         <th className="px-8 py-5">المستأجر / المشروع</th>
                         <th className="px-8 py-5">تاريخ البدء</th>
                         <th className="px-8 py-5">التاريخ المتوقع</th>
                         <th className="px-8 py-5">الإيجار اليومي</th>
                         <th className="px-8 py-5">الحالة الفاتورة</th>
                         <th className="px-8 py-5"></th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                      {assetRentals.map(rental => (
                        <tr key={rental.id} className="hover:bg-gray-50/80 transition-colors group">
                           <td className="px-8 py-6 font-black text-gray-900">{rental.assetName}</td>
                           <td className="px-8 py-6 font-bold text-gray-600">{rental.customerName}</td>
                           <td className="px-8 py-6 font-sans text-gray-500">{rental.startDate}</td>
                           <td className="px-8 py-6 font-sans text-gray-500">{rental.expectedEndDate}</td>
                           <td className="px-8 py-6 font-sans font-black text-indigo-600">{rental.dailyRate.toLocaleString()}</td>
                           <td className="px-8 py-6">
                              {rental.status === 'active' ? (
                                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black">قيد التشغيل</span>
                              ) : (
                                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black">تم الإرجاع</span>
                              )}
                           </td>
                           <td className="px-8 py-6">
                              <button 
                                onClick={() => {
                                  const confirmed = window.confirm('هل تريد إنهاء عقد الإيجار وإعادة الأصل للمخزن؟');
                                  if (confirmed) {
                                    setAssetRentals(assetRentals.map(r => r.id === rental.id ? { ...r, status: 'completed', actualEndDate: new Date().toISOString().split('T')[0] } : r));
                                    setAssets(assets.map(a => a.id === rental.assetId ? { ...a, status: 'available' } : a));
                                  }
                                }}
                                className="px-4 py-2 bg-gray-50 group-hover:bg-blue-600 group-hover:text-white rounded-xl text-xs font-black transition-all"
                              >
                                إقفال العقد
                              </button>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}

        {activeSubTab === 'maintenance' && (
          <div className="p-0">
             <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-amber-50/30">
                <h3 className="font-black text-xl flex items-center gap-3"><Wrench className="text-amber-600" /> أوامر الصيانة المفتوحة</h3>
                <div className="px-4 py-2 bg-white rounded-xl border border-amber-100 text-amber-600 font-black text-sm">تحت الصيانة ({assetMaintenance.filter(m => m.status === 'open').length})</div>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-right">
                   <thead className="bg-gray-50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b border-gray-100">
                      <tr>
                         <th className="px-8 py-5">الأصل</th>
                         <th className="px-8 py-5">تاريخ الفتح</th>
                         <th className="px-8 py-5">النوع</th>
                         <th className="px-8 py-5">تقرير فني</th>
                         <th className="px-8 py-5">إجمالي التكلفة</th>
                         <th className="px-8 py-5">الحالة</th>
                         <th className="px-8 py-5"></th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                      {assetMaintenance.map(m => (
                        <tr key={m.id} className="hover:bg-gray-50/50 transition-colors">
                           <td className="px-8 py-6 font-black text-gray-900">{m.assetName}</td>
                           <td className="px-8 py-6 font-sans text-gray-500">{m.startDate}</td>
                           <td className="px-8 py-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black ${m.type === 'preventive' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'}`}>
                                 {m.type === 'preventive' ? 'دورية وقائية' : 'طارئة / إصلاح'}
                              </span>
                           </td>
                           <td className="px-8 py-6 font-bold text-gray-400 text-xs italic">
                              {m.report || 'في انتظار التقرير...'}
                           </td>
                           <td className="px-8 py-6 font-sans font-black text-gray-900">
                              {(m.partsCost + m.laborCost).toLocaleString()} د.ل
                           </td>
                           <td className="px-8 py-6 text-center">
                              {m.status === 'open' ? (
                                <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black animate-pulse">مفتوح</span>
                              ) : (
                                <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-lg text-[10px] font-black">مغلق</span>
                              )}
                           </td>
                           <td className="px-8 py-6">
                              {m.status === 'open' && (
                                <button 
                                  onClick={() => {
                                    const report = prompt('أدخل التقرير الفني المنجز:');
                                    const partsString = prompt('تكلفة قطع الغيار (د.ل):', '0');
                                    const laborString = prompt('أجور العمل (د.ل):', '0');
                                    
                                    const parts = Number(partsString);
                                    const labor = Number(laborString);
                                    
                                    if (report) {
                                      // Optional Treasury selection via prompt for simplicity or we should have a controlled modal
                                      // Since Assets is already complex, I'll add a simple selection logic here or just use a fixed one if I can't easily add UI inside a prompt
                                      // However, to be consistent with other pages, I should probably add a Treasury selector in a modal.
                                      // For now, let's just ask for treasury ID or leave it as standard
                                      const trId = prompt('أدخل معرف الخزينة للصرف (أو اتركه فارغاً للمعلقة):', '');
                                      closeMaintenance(m.id, report, parts, labor, trId || '');
                                    }
                                  }}
                                  className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-black shadow-lg shadow-amber-100 hover:bg-amber-700 transition-all"
                                >
                                   إغلاق وتسليم
                                </button>
                              )}
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}
      </div>

      {/* Add Asset Modal */}
      <AnimatePresence>
        {isAddingAsset && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-blue-600 text-white">
                   <h3 className="font-black text-2xl flex items-center gap-3">تسجيل أصل جديد</h3>
                   <button onClick={() => setIsAddingAsset(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
                </div>
                <div className="p-8 grid grid-cols-2 gap-5">
                   <div className="space-y-1 col-span-2">
                       <label className="text-xs font-black text-gray-400">اسم الأصل / الآلية</label>
                       <input 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                         placeholder="مثلاً: جرافة كوماتسو D65"
                         value={newAsset.name}
                         onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
                       />
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">الرقم التسلسلي / الكود</label>
                       <input 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                         placeholder="ASSET-001"
                         value={newAsset.code}
                         onChange={(e) => setNewAsset({...newAsset, code: e.target.value})}
                       />
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">الفئة</label>
                       <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                         value={newAsset.category}
                         onChange={(e) => setNewAsset({...newAsset, category: e.target.value})}
                       >
                         <option value="ثقيلة">آليات ثقيلة</option>
                         <option value="خفيفة">آليات خفيفة</option>
                         <option value="هياكل">هياكل معدنية</option>
                         <option value="معدات">معدات خاصة</option>
                       </select>
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">قيمة الشراء</label>
                       <input 
                         type="number"
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                         value={newAsset.purchaseValue || ''}
                         onChange={(e) => setNewAsset({...newAsset, purchaseValue: Number(e.target.value)})}
                       />
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">تاريخ الشراء</label>
                       <input 
                         type="date"
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                         value={newAsset.purchaseDate}
                         onChange={(e) => setNewAsset({...newAsset, purchaseDate: e.target.value})}
                       />
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">نوع جدولة الصيانة</label>
                       <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                         value={newAsset.maintenanceType}
                         onChange={(e) => setNewAsset({...newAsset, maintenanceType: e.target.value as any})}
                       >
                         <option value="hours">بالساعات التشغيلية</option>
                         <option value="date">بالأيام المتبقية</option>
                       </select>
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">دورية الصيانة (القيمة)</label>
                       <input 
                         type="number"
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                         value={newAsset.maintenanceInterval || ''}
                         onChange={(e) => setNewAsset({...newAsset, maintenanceInterval: Number(e.target.value)})}
                       />
                   </div>
                </div>
                <div className="p-8 bg-gray-50 flex gap-4">
                   <button 
                    onClick={handleAddAsset}
                    className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100"
                   >
                      تثبيت الأصل في السجل
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Rental Modal */}
      <AnimatePresence>
        {isAddingRental && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-emerald-600 text-white">
                   <h3 className="font-black text-2xl flex items-center gap-3">فتح عقد تشجير / تأجير</h3>
                   <button onClick={() => setIsAddingRental(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
                </div>
                <div className="p-8 grid grid-cols-2 gap-5">
                   <div className="space-y-1 col-span-2">
                       <label className="text-xs font-black text-gray-400">اختر الأصل (المتاح فقط)</label>
                       <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                         value={newRental.assetId}
                         onChange={(e) => setNewRental({...newRental, assetId: e.target.value})}
                       >
                         <option value="">اختر من القائمة...</option>
                         {assets.filter(a => a.status === 'available').map(a => (
                           <option key={a.id} value={a.id}>{a.name} (#{a.code})</option>
                         ))}
                       </select>
                   </div>
                   <div className="space-y-1 col-span-2">
                       <label className="text-xs font-black text-gray-400">المستأجر (عميل أو مشروع قائم)</label>
                       <div className="flex gap-2">
                          <select 
                            className="flex-1 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                            onChange={(e) => {
                              const proj = projects.find(p => p.id === e.target.value);
                              if (proj) setNewRental({...newRental, customerId: proj.id, customerName: proj.name});
                            }}
                          >
                            <option value="">اختر مشروع...</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                          <input 
                            className="flex-1 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                            placeholder="أو اكتب اسم العميل..."
                            onChange={(e) => setNewRental({...newRental, customerName: e.target.value, customerId: 'external'})}
                          />
                       </div>
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">تاريخ بدء الإيجار</label>
                       <input 
                         type="date"
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                         value={newRental.startDate}
                         onChange={(e) => setNewRental({...newRental, startDate: e.target.value})}
                       />
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">التاريخ المتوقع للإرجاع</label>
                       <input 
                         type="date"
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                         value={newRental.expectedEndDate}
                         onChange={(e) => setNewRental({...newRental, expectedEndDate: e.target.value})}
                       />
                   </div>
                   <div className="space-y-1 col-span-2">
                       <label className="text-xs font-black text-gray-400">سعر الإيجار اليومي</label>
                       <input 
                         type="number"
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-black font-sans text-xl"
                         placeholder="0.00"
                         value={newRental.dailyRate || ''}
                         onChange={(e) => setNewRental({...newRental, dailyRate: Number(e.target.value)})}
                       />
                   </div>
                </div>
                <div className="p-8 bg-gray-50 flex gap-4">
                   <button 
                    onClick={handleAddRental}
                    className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-xl shadow-emerald-100"
                   >
                      تفعيل العقد وتسليم الأصل
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Maintenance Modal */}
      <AnimatePresence>
        {isAddingMaintenance && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-amber-600 text-white">
                   <h3 className="font-black text-2xl flex items-center gap-3">فتح طلب صيانة</h3>
                   <button onClick={() => setIsAddingMaintenance(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
                </div>
                <div className="p-8 grid grid-cols-2 gap-5">
                   <div className="space-y-1 col-span-2">
                       <label className="text-xs font-black text-gray-400">ابحث عن الأصل / الآلية</label>
                       <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                         value={newMaintenance.assetId}
                         onChange={(e) => setNewMaintenance({...newMaintenance, assetId: e.target.value})}
                       >
                         <option value="">اختر الأصل...</option>
                         {assets.map(a => (
                           <option key={a.id} value={a.id}>{a.name} ({a.status})</option>
                         ))}
                       </select>
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">تاريخ الدخول للصيانة</label>
                       <input 
                         type="date"
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                         value={newMaintenance.startDate}
                         onChange={(e) => setNewMaintenance({...newMaintenance, startDate: e.target.value})}
                       />
                   </div>
                   <div className="space-y-1">
                       <label className="text-xs font-black text-gray-400">نوع الصيانة</label>
                       <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                         value={newMaintenance.type}
                         onChange={(e) => setNewMaintenance({...newMaintenance, type: e.target.value as any})}
                       >
                         <option value="preventive">صيانة وقائية</option>
                         <option value="corrective">صيانة إصلاحية (طارئة)</option>
                       </select>
                   </div>
                </div>
                <div className="p-8 bg-gray-50 flex gap-4">
                   <button 
                    onClick={handleAddMaintenance}
                    className="flex-1 py-4 bg-amber-600 text-white rounded-2xl font-black shadow-xl shadow-amber-100"
                   >
                      فتح أمر العمل وتغيير حالة الأصل
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
