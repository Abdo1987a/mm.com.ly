import React, { useState, useMemo } from 'react';
import { 
  Wrench, 
  Settings, 
  Calendar, 
  Clock, 
  Activity, 
  Users, 
  UserCheck, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Sliders, 
  TrendingUp, 
  Zap, 
  AlertTriangle 
} from 'lucide-react';
import { Employee } from '../types';
import { Machine, MachineMaintenance, WorkforceAttendance } from '../manufacturingTypes';
import { filterEmployeesForManufacturing } from '../utils/roleMapper';

interface AssetsProps {
  machines: Machine[];
  setMachines: React.Dispatch<React.SetStateAction<Machine[]>>;
  maintenances: MachineMaintenance[];
  setMaintenances: React.Dispatch<React.SetStateAction<MachineMaintenance[]>>;
  employees: Employee[];
}

export function ManufacturingAssets({
  machines,
  setMachines,
  maintenances,
  setMaintenances,
  employees
}: AssetsProps) {
  const [subTab, setSubTab] = useState<'machines' | 'maintenance' | 'workforce'>('machines');
  
  // Modals / forms toggle state
  const [isAddingMachine, setIsAddingMachine] = useState(false);
  const [isAddingMaintenance, setIsAddingMaintenance] = useState(false);

  // Form State
  const [newMachine, setNewMachine] = useState({
    name: '',
    code: '',
    runningHours: 0,
    powerUsage: 0,
    status: 'operational' as any
  });

  const [newMaint, setNewMaint] = useState({
    machineId: '',
    type: 'preventive' as any,
    description: '',
    cost: 0,
    partsCost: 0,
    scheduledDate: ''
  });

  // Workforce Attendance local states (stored in localStorage)
  const [attendanceList, setAttendanceList] = useState<Record<string, 'present' | 'absent' | 'vacation'>>(() => {
    return JSON.parse(localStorage.getItem('mfg_attendance_daily') || '{}');
  });

  const [incentivesList, setIncentivesList] = useState<Record<string, number>>(() => {
    return JSON.parse(localStorage.getItem('mfg_workforce_incentives') || '{}');
  });

  // Submit Machine
  const submitMachine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMachine.name || !newMachine.code) return alert('يرجى ملء الحقول');

    const item: Machine = {
      id: `MCH-${Date.now().toString().slice(-4)}`,
      name: newMachine.name,
      code: newMachine.code,
      runningHours: Number(newMachine.runningHours),
      powerUsage: Number(newMachine.powerUsage),
      status: newMachine.status,
      lastMaintenanceDate: new Date().toLocaleDateString('ar-EG'),
      nextMaintenanceDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toLocaleDateString('ar-EG') // 60 days
    };

    setMachines([...machines, item]);
    setIsAddingMachine(false);
    setNewMachine({ name: '', code: '', runningHours: 0, powerUsage: 0, status: 'operational' });

    // log to system
    const savedLogs = JSON.parse(localStorage.getItem('mfg_system_logs') || '[]');
    localStorage.setItem('mfg_system_logs', JSON.stringify([{
      id: `LOG-MACH-${Date.now()}`,
      type: 'machine',
      message: `تم تعريف وترقيم آلة صناعية جديدة بالمعمل: ${item.name} (${item.code})`,
      date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG'),
      user: 'أمين الهندسة الفني',
      severity: 'info'
    }, ...savedLogs]));
  };

  // Submit Maintenance
  const submitMaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMaint.machineId || !newMaint.description || !newMaint.scheduledDate) {
      alert('يرجى ملء الاسم والوصف وتاريخ الجدولة');
      return;
    }

    const mach = machines.find(m => m.id === newMaint.machineId);
    if (!mach) return;

    const item: MachineMaintenance = {
      id: `MX-${Date.now().toString().slice(-3)}`,
      machineId: newMaint.machineId,
      machineName: mach.name,
      type: newMaint.type,
      description: newMaint.description,
      cost: Number(newMaint.cost),
      partsCost: Number(newMaint.partsCost),
      scheduledDate: newMaint.scheduledDate.replace(/-/g, '/'),
      status: 'scheduled'
    };

    setMaintenances([item, ...maintenances]);
    setIsAddingMaintenance(false);
    setNewMaint({ machineId: '', type: 'preventive', description: '', cost: 0, partsCost: 0, scheduledDate: '' });

    // Mark machine as under maintenance if it is corrective
    if (item.type === 'corrective') {
      setMachines(machines.map(m => m.id === item.machineId ? { ...m, status: 'maintenance' } : m));
    }
  };

  // Approve Maintenance Completion
  const completeMaint = (maintId: string) => {
    const list = maintenances.map(m => {
      if (m.id === maintId) {
        // Also restore machine to operational
        setMachines(prevMachines => prevMachines.map(mac => 
          mac.id === m.machineId ? { ...mac, status: 'operational', lastMaintenanceDate: new Date().toLocaleDateString('ar-EG') } : mac
        ));
        return { ...m, status: 'completed' as any, completionDate: new Date().toLocaleDateString('ar-EG') };
      }
      return m;
    });
    setMaintenances(list);
    alert('تم إنهاء الصيانة وإعادتها للخدمة التشغيلية بنجاح!');
  };

  // Toggle Workforce Attendance
  const toggleAttendance = (empId: string, status: 'present' | 'absent' | 'vacation') => {
    const updated = { ...attendanceList };
    updated[empId] = status;
    setAttendanceList(updated);
    localStorage.setItem('mfg_attendance_daily', JSON.stringify(updated));
  };

  // Update Incentives
  const updateIncentive = (empId: string, value: number) => {
    const updated = { ...incentivesList };
    updated[empId] = value;
    setIncentivesList(updated);
    localStorage.setItem('mfg_workforce_incentives', JSON.stringify(updated));
  };

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      {/* Sub Tabs selector */}
      <div className="flex border-b border-gray-150 bg-white p-2 rounded-2xl gap-2 shadow-sm">
        <button 
          onClick={() => setSubTab('machines')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'machines' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Settings size={16} />
          دليل وإحصائيات الماكينات
        </button>
        <button 
          onClick={() => setSubTab('maintenance')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'maintenance' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Wrench size={16} />
          شؤون الصيانة الوقائية والطارئة
        </button>
        <button 
          onClick={() => setSubTab('workforce')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${subTab === 'workforce' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Users size={16} />
          إنتاجية العمال والورديات
        </button>
      </div>

      {subTab === 'machines' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-gray-950">تجهيزات خطوط التشغيل والماكينات</h3>
              <p className="text-[10px] text-gray-400 font-bold">راقب جاهزية المعدات الثقيلة، تآكل التروس، وقوة استهلاك طاقة المعامل</p>
            </div>
            <button 
              onClick={() => setIsAddingMachine(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer"
            >
              <Plus size={16} /> إضافة آلة مصنع
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {machines.map(m => (
              <div key={m.id} className="bg-white border p-5 rounded-3xl space-y-4 relative overflow-hidden group">
                <div className="absolute top-0 right-0 left-0 h-1 bg-indigo-600" />
                <div className="flex justify-between items-start">
                  <span className="text-[9px] bg-indigo-50 text-indigo-700 font-mono px-2 py-0.5 rounded font-bold">{m.code}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                    m.status === 'operational' ? 'bg-green-100 text-green-700' :
                    m.status === 'maintenance' ? 'bg-amber-100 text-amber-700 animate-pulse' :
                    'bg-red-105 text-red-700'
                  }`}>
                    {m.status === 'operational' ? 'جاهز للتشغيل' :
                     m.status === 'maintenance' ? 'تحت الصيانة' : 'متوقفة الكترونياً'}
                  </span>
                </div>

                <div>
                  <h4 className="font-extrabold text-xs text-gray-950 line-clamp-1">{m.name}</h4>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold mt-1.5">
                    <Calendar size={12} />
                    <span>الصيانة القادمة: {m.nextMaintenanceDate}</span>
                  </div>
                </div>

                <div className="pt-3 border-t grid grid-cols-2 gap-2 text-[10px] font-semibold text-gray-400">
                  <div>
                    <span>ساعات الدوران:</span>
                    <p className="font-mono text-xs font-black text-gray-800">{m.runningHours} H</p>
                  </div>
                  <div>
                    <span>معدل الطاقة:</span>
                    <p className="font-mono text-xs font-black text-blue-600 font-sans">{m.powerUsage} kWh</p>
                  </div>
                </div>

                <div className="pt-2 flex justify-between items-center text-[10px] font-bold">
                  <span className="text-gray-400">آخر صيانة: {m.lastMaintenanceDate}</span>
                  <button 
                    onClick={() => setMachines(machines.filter(x => x.id !== m.id))}
                    className="p-1 px-2 text-gray-300 hover:text-red-500 hover:bg-gray-50 rounded-lg cursor-pointer"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'maintenance' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-gray-950">جدولة وإدارة تذاكر الصيانة الدورية</h3>
              <p className="text-[10px] text-gray-400 font-bold">برمج عمليات تدقيق السلامة وتغيير قطع الغيارات وتخفيف أعباء التشغيل</p>
            </div>
            <button 
              onClick={() => setIsAddingMaintenance(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer"
            >
              <Plus size={16} /> جدولة صيانة
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border rounded-3xl overflow-hidden shadow-sm">
              <table className="w-full text-right border-collapse text-xs">
                <thead className="bg-gray-50 font-bold text-gray-400">
                  <tr>
                    <th className="px-6 py-4">الرموز</th>
                    <th className="px-6 py-4">الآلة</th>
                    <th className="px-6 py-4">التشخيص والتوجيه الفني</th>
                    <th className="px-6 py-4">الكلفة المباشرة</th>
                    <th className="px-6 py-4">موعد الجدولة</th>
                    <th className="px-6 py-4">الحالة</th>
                    <th className="px-6 py-4 text-center">تكميل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150/40 font-bold text-gray-600">
                  {maintenances.map(m => (
                    <tr key={m.id} className="hover:bg-gray-50/40">
                      <td className="px-6 py-4 text-gray-400 font-mono">{m.id}</td>
                      <td className="px-6 py-4 text-gray-900">{m.machineName}</td>
                      <td className="px-6 py-4 text-gray-500 max-w-[150px] truncate" title={m.description}>{m.description}</td>
                      <td className="px-6 py-4 font-sans text-indigo-600">{(m.cost + m.partsCost).toLocaleString()} د.ع</td>
                      <td className="px-6 py-4 font-sans text-gray-400">{m.scheduledDate}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          m.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {m.status === 'completed' ? 'منتهية' : 'مجدولة فنية'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {m.status === 'scheduled' ? (
                          <button 
                            onClick={() => completeMaint(m.id)}
                            className="bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded text-[10px] font-black cursor-pointer"
                          >
                            تثبيت الإنجاز
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400">✓ مطبق</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-amber-50/30 border border-amber-100 p-6 rounded-3xl flex flex-col justify-between space-y-4">
              <div className="flex gap-2">
                <AlertTriangle className="text-amber-600 shrink-0" size={20} />
                <div>
                  <h4 className="text-xs font-black text-amber-900">سیاسة أمان الآلّات وتعديل الكلفة</h4>
                  <p className="text-[11px] text-amber-700 leading-relaxed font-bold mt-2">
                    يتم ترحيل كُل تكاليف الصيانة وقطع الغيار تلقائياً لمراكز تكلفة الأصول لحساب الاندثار وزيادة موثوقية المنتجات. صيانة الآلات المستمرة تقلل الهالك والفاقد بنسبة تقارب 40% في دورات الوردية.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'workforce' && (
        <div className="bg-white border p-6 rounded-3xl shadow-sm space-y-6">
          <div className="pb-4 border-b border-gray-100">
            <h3 className="font-extrabold text-sm text-gray-950">جدول حضور عمال الفترات واحتساب الحوافز العينية</h3>
            <p className="text-[10px] text-gray-400 font-bold">سجل حضور المهندسين والفنيين وحمّل أتعابهم مباشرة على موازنة المنتجات</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead className="bg-gray-50 font-bold text-gray-400">
                <tr>
                  <th className="px-6 py-3">الموظف</th>
                  <th className="px-6 py-3">المسمى الوظيفي</th>
                  <th className="px-6 py-3">الراتب الأساسي الساعاتي</th>
                  <th className="px-6 py-3">الحضور والانصراف</th>
                  <th className="px-6 py-3">قيمة الحوافز الصناعية المعيارية</th>
                  <th className="px-6 py-3 font-sans">الإنتاجية التقريبية الكلية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-bold text-gray-600">
                {filterEmployeesForManufacturing(employees).map(emp => {
                  const state = attendanceList[emp.id] || 'present';
                  const incBonus = incentivesList[emp.id] || 0;
                  return (
                    <tr key={emp.id} className="hover:bg-gray-50/40">
                      <td className="px-6 py-3 text-gray-900">{emp.name}</td>
                      <td className="px-6 py-3 text-gray-400">{emp.position}</td>
                      <td className="px-6 py-3 font-sans">{(emp.baseSalary / 180).toFixed(0)} د.ع / ساعة</td>
                      <td className="px-6 py-3">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => toggleAttendance(emp.id, 'present')}
                            className={`px-2 py-0.5 rounded text-[9px] cursor-pointer font-black ${state === 'present' ? 'bg-green-600 text-white shadow-sm' : 'bg-gray-100 hover:bg-gray-200 text-gray-500'}`}
                          >
                            حاضر
                          </button>
                          <button 
                            onClick={() => toggleAttendance(emp.id, 'absent')}
                            className={`px-2 py-0.5 rounded text-[9px] cursor-pointer font-black ${state === 'absent' ? 'bg-red-500 text-white shadow-sm' : 'bg-gray-100 hover:bg-gray-200 text-gray-500'}`}
                          >
                            غياب
                          </button>
                          <button 
                            onClick={() => toggleAttendance(emp.id, 'vacation')}
                            className={`px-2 py-0.5 rounded text-[9px] cursor-pointer font-black ${state === 'vacation' ? 'bg-amber-500 text-white shadow-sm' : 'bg-gray-100 hover:bg-gray-200 text-gray-500'}`}
                          >
                            إجازة
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-3">
                        <input 
                          type="number" 
                          className="w-24 px-2 py-1 font-sans text-xs border rounded bg-gray-50 text-center font-bold"
                          value={incBonus || ''}
                          onChange={(e) => updateIncentive(emp.id, Number(e.target.value))}
                          placeholder="0 د.ع"
                        />
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-1">
                          <div className="w-16 bg-gray-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-indigo-650 h-full" style={{ width: `85%` }} />
                          </div>
                          <span className="font-sans text-[10px]">85%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Machine Modal */}
      {isAddingMachine && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl">
            <h3 className="font-black text-lg pb-3 border-b">تعريف وترقيم آلة جديدة بالمعمل</h3>
            <form onSubmit={submitMachine} className="space-y-4 mt-6">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-extrabold">اسم الآلة أو خط الإنتاج</label>
                <input 
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                  placeholder="مثال: ذراع ميكانيكي هيدروليكي"
                  value={newMachine.name}
                  onChange={(e) => setNewMachine({ ...newMachine, name: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-extrabold">الباركود والرقم التعريفي</label>
                <input 
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-mono font-bold text-xs"
                  placeholder="MCH-CNC-50"
                  value={newMachine.code}
                  onChange={(e) => setNewMachine({ ...newMachine, code: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-extrabold">ساعات التشغيل البدئية</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newMachine.runningHours || ''}
                    onChange={(e) => setNewMachine({ ...newMachine, runningHours: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-extrabold">استهلاك الكهرباء المبدئي (kWh)</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newMachine.powerUsage || ''}
                    onChange={(e) => setNewMachine({ ...newMachine, powerUsage: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-xl text-xs cursor-pointer"
                >
                  حفظ الآلة وتثبيتها للتشغيل
                </button>
                <button 
                  type="button"
                  onClick={() => setIsAddingMachine(false)}
                  className="px-6 py-3 bg-gray-100 text-gray-500 font-black rounded-xl text-xs cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Maintenance Modal */}
      {isAddingMaintenance && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl">
            <h3 className="font-black text-lg pb-3 border-b">إصدار وجدولة تذكرة صيانة وقائية</h3>
            <form onSubmit={submitMaint} className="space-y-4 mt-6">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-extrabold">الآلة المستهدفة بالصيانة</label>
                <select 
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs text-right"
                  value={newMaint.machineId}
                  onChange={(e) => setNewMaint({ ...newMaint, machineId: e.target.value })}
                >
                  <option value="">-- اختر الآلة --</option>
                  {machines.map(m => (
                    <option key={m.id} value={m.id}>{m.name} [{m.code}]</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-extrabold">تصنيف الصيانة</label>
                  <select 
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                    value={newMaint.type}
                    onChange={(e) => setNewMaint({ ...newMaint, type: e.target.value as any })}
                  >
                    <option value="preventive">وقائية دورية</option>
                    <option value="corrective">طارئة علاجية</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-extrabold">موعد التنفيذ والجدولة</label>
                  <input 
                    type="date"
                    required
                    className="w-full px-3 py-2 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newMaint.scheduledDate}
                    onChange={(e) => setNewMaint({ ...newMaint, scheduledDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-extrabold">تكلفة قطع الغيار (إضافة)</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newMaint.partsCost || ''}
                    onChange={(e) => setNewMaint({ ...newMaint, partsCost: Number(e.target.value) })}
                    placeholder="0 د.ع"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-extrabold">تكلفة أجور الفني الخارجي د.ع</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newMaint.cost || ''}
                    onChange={(e) => setNewMaint({ ...newMaint, cost: Number(e.target.value) })}
                    placeholder="0 د.ع"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-extrabold">التوجيه الإنشائي للمشرف الصيانة</label>
                <textarea 
                  required
                  rows={2}
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs text-right"
                  value={newMaint.description}
                  onChange={(e) => setNewMaint({ ...newMaint, description: e.target.value })}
                  placeholder="مثال: تغيير سيور الضغط ومعالجة تسرّب هيدروليك الصمامات"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-xs cursor-pointer"
                >
                  تأكيد وحفظ تذكرة الصيانة
                </button>
                <button 
                  type="button"
                  onClick={() => setIsAddingMaintenance(false)}
                  className="px-6 py-3 bg-gray-100 text-gray-500 font-black rounded-xl text-xs cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
