import React, { useState, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  Plus, 
  Minus, 
  DollarSign, 
  CreditCard, 
  Printer, 
  Trash2, 
  Search,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Briefcase,
  X,
  Wallet,
  Calendar,
  AlertCircle,
  FileText,
  Target,
  Clock,
  Package,
  Calculator
} from 'lucide-react';
import { 
  Employee, 
  PayrollRecord, 
  Adjustment, 
  Loan, 
  Supervisor, 
  PettyCash, 
  Project, 
  ProductionOrder, 
  ChartAccount, 
  FinancialTransaction,
  Treasury
} from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ERP_PRESET_POSITIONS, 
  guessSystemsByPosition, 
  getEmployeeAssignedSystems, 
  saveEmployeeAssignedSystems, 
  getSystemModuleNameArabic, 
  ERP_SYSTEM_MODULE,
  SALARY_TYPES,
  getSalaryTypeDetails,
  SalaryType
} from '../utils/roleMapper';

interface HRProps {
  activeSubTab: 'employees' | 'payroll' | 'loans';
  setActiveSubTab: (tab: 'employees' | 'payroll' | 'loans') => void;
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  payroll: PayrollRecord[];
  setPayroll: React.Dispatch<React.SetStateAction<PayrollRecord[]>>;
  loans: Loan[];
  setLoans: React.Dispatch<React.SetStateAction<Loan[]>>;
  supervisors: Supervisor[];
  pettyCash: PettyCash[];
  projects: Project[];
  productionOrders: ProductionOrder[];
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  selectedActivityId?: string;
  activities?: any[];
}

const ADJUSTMENT_CATEGORIES = [
  { id: 'bonus', name: 'مكافأة التشجيع', type: 'addition' },
  { id: 'overtime', name: 'أوفر تايم (ساعات إضافية)', type: 'addition' },
  { id: 'allowance', name: 'علاوة سكن/نقل', type: 'addition' },
  { id: 'insurance', name: 'تأمين صحي', type: 'deduction' },
  { id: 'tax', name: 'ضريبة دخل', type: 'deduction' },
  { id: 'penalty', name: 'خصم غياب/تأخير', type: 'deduction' },
  { id: 'other', name: 'أخرى', type: 'both' },
] as const;

export function HR({ 
  activeSubTab, 
  setActiveSubTab, 
  employees, 
  setEmployees, 
  payroll, 
  setPayroll, 
  loans, 
  setLoans,
  supervisors,
  pettyCash,
  projects,
  productionOrders,
  accounts,
  setAccounts,
  setFinancialTransactions,
  treasuries,
  setTreasuries,
  selectedActivityId = 'all',
  activities = []
}: HRProps) {
  const filteredEmployees = selectedActivityId !== 'all'
    ? employees.filter(e => e.activityId === selectedActivityId)
    : employees;

  const filteredLoans = selectedActivityId !== 'all'
    ? loans.filter(l => l.activityId === selectedActivityId)
    : loans;

  const filteredPayroll = selectedActivityId !== 'all'
    ? payroll.filter(p => p.activityId === selectedActivityId)
    : payroll;
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [isProcessingPayroll, setIsProcessingPayroll] = useState(false);
  const [isAddingLoan, setIsAddingLoan] = useState(false);

  // System-wide Dynamic Role Mapping States
  const [selectedSystems, setSelectedSystems] = useState<ERP_SYSTEM_MODULE[]>([]);
  const [activeSystemFilter, setActiveSystemFilter] = useState<ERP_SYSTEM_MODULE | 'all'>('all');
  const [showPresetList, setShowPresetList] = useState(false);
  
  // New Employee State
  const [newEmployee, setNewEmployee] = useState<Partial<Employee>>({
    name: '',
    position: '',
    phone: '',
    baseSalary: 0,
    salaryType: 'monthly',
    salaryRateDescription: '',
    bankName: '',
    accountNumber: ''
  });

  // Loan State
  const [newLoan, setNewLoan] = useState<Partial<Loan>>({
    employeeId: '',
    totalAmount: 0,
    installmentAmount: 0,
    type: 'advance',
    description: '',
    treasuryId: ''
  });

  // Payroll Processing State
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [additions, setAdditions] = useState<Adjustment[]>([]);
  const [deductions, setDeductions] = useState<Adjustment[]>([]);
  const [loanDeduction, setLoanDeduction] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank'>('cash');
  const [selectedTreasuryId, setSelectedTreasuryId] = useState<string>('');

  // Interactive Compensation Calculators for Field, Piece-rate and Lump-Sum (مقطوعية) Salaries
  const [calcLumpSumPercent, setCalcLumpSumPercent] = useState<number>(100);
  const [calcMetersCount, setCalcMetersCount] = useState<number>(10);
  const [calcWorkingDays, setCalcWorkingDays] = useState<number>(26);
  const [calcNetProfit, setCalcNetProfit] = useState<number>(1000000);
  const [calcCustomLumpSumVal, setCalcCustomLumpSumVal] = useState<number>(50000);
  const [calcCustomLumpSumLabel, setCalcCustomLumpSumLabel] = useState<string>('مقطوعية تقديرية لصب أو تركيب');

  // Modal Adjustment Form State
  const [showAdjForm, setShowAdjForm] = useState<{ type: 'addition' | 'deduction' } | null>(null);
  const [tempAdj, setTempAdj] = useState<Partial<Adjustment>>({ name: '', amount: 0, category: 'other' });

  // Calculate Employee Total Loan Remaining
  const getEmployeeActiveLoan = (empId: string) => {
    return loans
      .filter(l => l.employeeId === empId && l.status === 'active')
      .reduce((sum, l) => sum + l.remainingAmount, 0);
  };

  // Get suggested monthly installment for employee
  const getEmployeeInstallmentSuggestion = (empId: string) => {
    return loans
      .filter(l => l.employeeId === empId && l.status === 'active')
      .reduce((sum, l) => sum + l.installmentAmount, 0);
  };

  const addEmployee = () => {
    if (!newEmployee.name || !newEmployee.baseSalary) return alert('يرجى إكمال البيانات الأساسية');
    const finalActivityId = selectedActivityId !== 'all'
      ? selectedActivityId
      : (newEmployee.activityId || undefined);

    const employee: Employee = {
      id: Date.now().toString(),
      name: newEmployee.name!,
      position: newEmployee.position!,
      phone: newEmployee.phone!,
      baseSalary: Number(newEmployee.baseSalary),
      salaryType: newEmployee.salaryType || 'monthly',
      salaryRateDescription: newEmployee.salaryRateDescription || '',
      bankName: newEmployee.bankName,
      accountNumber: newEmployee.accountNumber,
      currentLoans: 0,
      activityId: finalActivityId
    };
    setEmployees([...employees, employee]);
    // Save employee systems mapping
    saveEmployeeAssignedSystems(employee.id, selectedSystems);
    setIsAddingEmployee(false);
    setNewEmployee({ name: '', position: '', phone: '', baseSalary: 0, salaryType: 'monthly', salaryRateDescription: '', bankName: '', accountNumber: '', activityId: '' });
    setSelectedSystems([]);
  };

  const submitLoan = () => {
    if (!newLoan.employeeId || !newLoan.totalAmount) return alert('يرجى إكمال البيانات');
    const emp = employees.find(e => e.id === newLoan.employeeId);
    const loanAmount = Number(newLoan.totalAmount);
    const loanId = Date.now().toString();
    const loan: Loan = {
      id: loanId,
      employeeId: newLoan.employeeId!,
      employeeName: emp?.name || '',
      totalAmount: loanAmount,
      remainingAmount: loanAmount,
      installmentAmount: Number(newLoan.installmentAmount || 0),
      date: new Date().toLocaleDateString('ar-EG'),
      type: newLoan.type as 'advance' | 'loan',
      status: 'active',
      description: newLoan.description || '',
      treasuryId: newLoan.treasuryId || undefined,
      activityId: emp?.activityId
    };

    // --- Financial Integration ---
    const cashAcc = newLoan.treasuryId ? accounts.find(a => a.id === newLoan.treasuryId) : accounts.find(a => a.id === 'acc_1');
    const loanAcc = accounts.find(a => a.id === 'acc_11');

    if (!loanAcc) {
      console.error('Missing system accounts for loans');
    } else {
      const isLinked = !!newLoan.treasuryId;
      const finTx: FinancialTransaction = {
        id: `loan-${loanId}-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        description: `صرف ${loan.type === 'advance' ? 'سلفة' : 'قرض'} للموظف: ${loan.employeeName}`,
        referenceId: loanId,
        referenceType: 'manual', 
        totalDebit: loanAmount,
        totalCredit: loanAmount,
        isLinked,
        treasuryId: isLinked ? newLoan.treasuryId : undefined,
        activityId: emp?.activityId,
        entries: [
          { accountId: loanAcc.id, accountName: loanAcc.name, debit: loanAmount, credit: 0 },
          { accountId: (cashAcc?.id || 'acc_1'), accountName: (cashAcc?.name || 'الخزينة (الصندوق)'), debit: 0, credit: loanAmount },
        ]
      };
      setFinancialTransactions(prev => [finTx, ...prev]);
      setAccounts(prev => prev.map(acc => {
        if (acc.id === loanAcc.id) return { ...acc, balance: acc.balance + loanAmount };
        if (acc.id === (cashAcc?.id || 'acc_1')) return { ...acc, balance: acc.balance - loanAmount };
        return acc;
      }));
      if (isLinked && newLoan.treasuryId) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === newLoan.treasuryId ? { ...tr, balance: tr.balance - loanAmount } : tr
        ));
      }
    }
    // ----------------------------

    setLoans([...loans, loan]);
    setIsAddingLoan(false);
    setNewLoan({ employeeId: '', totalAmount: 0, installmentAmount: 0, type: 'advance', description: '' });
  };

  const handleAddAdjustment = () => {
    if (!tempAdj.name || !tempAdj.amount) return;
    const adj: Adjustment = {
      id: Date.now().toString(),
      type: showAdjForm!.type,
      name: tempAdj.name!,
      amount: Number(tempAdj.amount),
      category: tempAdj.category as any
    };
    if (adj.type === 'addition') setAdditions([...additions, adj]);
    else setDeductions([...deductions, adj]);
    setShowAdjForm(null);
    setTempAdj({ name: '', amount: 0, category: 'other' });
  };

  const handleProcessPayroll = () => {
    if (!selectedEmployee) return alert('يرجى اختيار الموظف');
    
    const totalAdditions = additions.reduce((sum, a) => sum + a.amount, 0);
    const totalDeductions = deductions.reduce((sum, d) => sum + d.amount, 0) + loanDeduction;
    const netSalary = selectedEmployee.baseSalary + totalAdditions - totalDeductions;

    const recordId = Date.now().toString();
    const record: PayrollRecord = {
      id: recordId,
      employeeId: selectedEmployee.id,
      employeeName: selectedEmployee.name,
      month: new Date().toLocaleDateString('ar-EG', { month: 'long' }),
      year: new Date().getFullYear(),
      baseSalary: selectedEmployee.baseSalary,
      additions: [...additions],
      deductions: [...deductions],
      loanDeduction: loanDeduction,
      netSalary,
      paymentMethod,
      treasuryId: paymentMethod === 'cash' ? (selectedTreasuryId || undefined) : undefined,
      date: new Date().toLocaleDateString('ar-EG'),
      activityId: selectedEmployee.activityId
    };

    // --- Financial Integration ---
    const cashAcc = selectedTreasuryId ? accounts.find(a => a.id === selectedTreasuryId) : accounts.find(a => a.id === 'acc_1');
    const bankAcc = accounts.find(a => a.id === 'acc_2');
    const salaryExpAcc = accounts.find(a => a.id === 'acc_9');
    const loanReceivableAcc = accounts.find(a => a.id === 'acc_11');

    if (!salaryExpAcc || !loanReceivableAcc) {
      console.error('Missing system accounts for payroll');
    } else {
      const isLinked = paymentMethod === 'cash' ? !!selectedTreasuryId : true;
      const sourceAcc = paymentMethod === 'cash' ? (cashAcc || { id: 'acc_1', name: 'الخزينة (الصندوق)' }) : (bankAcc || { id: 'acc_2', name: 'البنك' });
      const totalSalaryExpense = selectedEmployee.baseSalary + totalAdditions - (totalDeductions - loanDeduction); 

      const finTx: FinancialTransaction = {
        id: `pay-${recordId}-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        description: `صرف مرتب شهر ${record.month} - ${selectedEmployee.name}`,
        referenceId: recordId,
        referenceType: 'payroll',
        totalDebit: totalSalaryExpense,
        totalCredit: totalSalaryExpense,
        isLinked,
        treasuryId: isLinked && paymentMethod === 'cash' ? selectedTreasuryId : undefined,
        activityId: selectedEmployee.activityId,
        entries: [
          { accountId: salaryExpAcc.id, accountName: salaryExpAcc.name, debit: totalSalaryExpense, credit: 0 },
          { accountId: sourceAcc.id, accountName: sourceAcc.name, debit: 0, credit: netSalary },
          { accountId: loanReceivableAcc.id, accountName: loanReceivableAcc.name, debit: 0, credit: loanDeduction },
        ]
      };
      setFinancialTransactions(prev => [finTx, ...prev]);
      setAccounts(prev => prev.map(acc => {
        if (acc.id === salaryExpAcc.id) return { ...acc, balance: acc.balance + totalSalaryExpense };
        if (acc.id === sourceAcc.id) return { ...acc, balance: acc.balance - netSalary };
        if (acc.id === loanReceivableAcc.id) return { ...acc, balance: acc.balance - loanDeduction };
        return acc;
      }));
      if (isLinked && paymentMethod === 'cash' && selectedTreasuryId) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === selectedTreasuryId ? { ...tr, balance: tr.balance - netSalary } : tr
        ));
      }
    }
    // ----------------------------

    // Update active loans if a deduction was made
    if (loanDeduction > 0) {
      let remainingToDeduct = loanDeduction;
      const updatedLoans = loans.map(l => {
        if (l.employeeId === selectedEmployee.id && l.status === 'active' && remainingToDeduct > 0) {
          if (l.remainingAmount <= remainingToDeduct) {
            const deductedFromThis = l.remainingAmount;
            remainingToDeduct -= deductedFromThis;
            return { ...l, status: 'paid' as const, remainingAmount: 0 };
          } else {
            const newVal = { ...l, remainingAmount: l.remainingAmount - remainingToDeduct };
            remainingToDeduct = 0;
            return newVal;
          }
        }
        return l;
      });
      setLoans(updatedLoans);
    }

    setPayroll([record, ...payroll]);
    setIsProcessingPayroll(false);
    
    setTimeout(() => {
        const title = paymentMethod === 'cash' ? 'إيصال صرف نقدي (مرتب)' : 'حافظة مصرفية (تحويل مرتب)';
        const header = `=== ${title} ===`;
        const content = `الموظف: ${selectedEmployee.name}\nالشهر: ${record.month} ${record.year}\nالمرتب الأساسي: ${selectedEmployee.baseSalary.toLocaleString()} د.ل\nالزيادات: ${totalAdditions.toLocaleString()} د.ل\nالخصومات: ${totalDeductions.toLocaleString()} د.ل\n----------------\nصافي المرتب: ${netSalary.toLocaleString()} د.ل\nالتاريخ: ${record.date}`;
        alert(`${header}\n${content}\n\n** تم إصدار الوثيقة بنجاح **`);
    }, 200);

    setSelectedEmployee(null);
    setAdditions([]);
    setDeductions([]);
    setLoanDeduction(0);
  };

  const displayedEmployees = useMemo(() => {
    if (activeSystemFilter === 'all') return filteredEmployees;
    return filteredEmployees.filter(emp => getEmployeeAssignedSystems(emp).includes(activeSystemFilter));
  }, [filteredEmployees, activeSystemFilter]);

  return (
    <div className="space-y-6 text-right" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة الموارد البشرية</h1>
          <p className="text-gray-500 mt-1">إدارة شؤون الموظفين، المرتبات، والسلف</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsAddingLoan(true)}
            className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700 transition-colors shadow-sm"
          >
            <Wallet size={20} />
            سلفة / قرض
          </button>
          <button 
            onClick={() => {
              setActiveSubTab('payroll');
              setIsProcessingPayroll(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors shadow-sm"
          >
            <DollarSign size={20} />
            صرف مرتبات
          </button>
          <button 
            onClick={() => setIsAddingEmployee(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-sm"
          >
            <UserPlus size={20} />
            موظف جديد
          </button>
        </div>
      </div>

      <div className="flex border-b border-gray-200">
        <button 
          onClick={() => setActiveSubTab('employees')}
          className={`px-6 py-3 font-bold text-sm transition-colors relative ${activeSubTab === 'employees' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          قائمة الموظفين
          {activeSubTab === 'employees' && <motion.div layoutId="subtab-hr" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveSubTab('loans')}
          className={`px-6 py-3 font-bold text-sm transition-colors relative ${activeSubTab === 'loans' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          السلف والقروض
          {activeSubTab === 'loans' && <motion.div layoutId="subtab-hr" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveSubTab('payroll')}
          className={`px-6 py-3 font-bold text-sm transition-colors relative ${activeSubTab === 'payroll' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          سجل المدفوعات
          {activeSubTab === 'payroll' && <motion.div layoutId="subtab-hr" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
      </div>

      {activeSubTab === 'employees' && (
        <div className="space-y-6">
          {/* Smart System Filter Tabs */}
          <div className="bg-white border border-gray-150 p-5 rounded-[2rem] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-black text-gray-900 block">تصنيف وتصفية الموظفين حسب الأنظمة التابعة</span>
              <p className="text-[10px] text-gray-400 font-bold">بناءً على المسمى الوظيفي، يظهر الموظف تلقائياً في الأنظمة والنشاطات المكلف بها.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setActiveSystemFilter('all')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeSystemFilter === 'all' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'bg-gray-100/70 hover:bg-gray-100 text-gray-600'}`}
              >
                الجميع ({employees.length})
              </button>
              <button 
                onClick={() => setActiveSystemFilter('manufacturing')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeSystemFilter === 'manufacturing' ? 'bg-amber-600 text-white shadow-md shadow-amber-100' : 'bg-amber-50 hover:bg-amber-100/70 text-amber-700'}`}
              >
                🛠️ التصنيع والمعامل ({employees.filter(e => getEmployeeAssignedSystems(e).includes('manufacturing')).length})
              </button>
              <button 
                onClick={() => setActiveSystemFilter('contracting')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeSystemFilter === 'contracting' ? 'bg-rose-600 text-white shadow-md shadow-rose-100' : 'bg-rose-50 hover:bg-rose-100/70 text-rose-700'}`}
              >
                🏗️ المقاولات والمشاريع ({employees.filter(e => getEmployeeAssignedSystems(e).includes('contracting')).length})
              </button>
              <button 
                onClick={() => setActiveSystemFilter('sales_inventory')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeSystemFilter === 'sales_inventory' ? 'bg-emerald-700 text-white shadow-md shadow-emerald-100' : 'bg-emerald-50 hover:bg-emerald-100/70 text-emerald-700'}`}
              >
                🛒 المبيعات والمخازن ({employees.filter(e => getEmployeeAssignedSystems(e).includes('sales_inventory')).length})
              </button>
              <button 
                onClick={() => setActiveSystemFilter('finance')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeSystemFilter === 'finance' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-indigo-50 hover:bg-indigo-100/70 text-indigo-700'}`}
              >
                💵 الحسابات والمالية ({employees.filter(e => getEmployeeAssignedSystems(e).includes('finance')).length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedEmployees.map(emp => {
               const assignedSystems = getEmployeeAssignedSystems(emp);
               return (
                  <div key={emp.id} className="bg-white p-6 rounded-[2rem] border border-gray-150 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
                     <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-l from-blue-500 to-indigo-500" />
                     
                     <div>
                        <div className="flex items-start justify-between mb-4">
                           <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                              <Users size={20} />
                           </div>
                           <button 
                             onClick={() => setEmployees(employees.filter(x => x.id !== emp.id))}
                             className="text-gray-300 hover:text-red-500 transition-colors cursor-pointer p-1"
                           >
                              <Trash2 size={16} />
                           </button>
                        </div>
                        
                        <h3 className="font-extrabold text-base text-gray-900 mb-1">{emp.name}</h3>
                        <p className="text-gray-500 text-xs mb-1.5 flex items-center gap-1.5 font-bold">
                          <Briefcase size={13} className="text-blue-500" />
                          {emp.position}
                        </p>
                        <p className="text-gray-400 text-[10px] mb-3 font-sans font-bold">
                          {emp.phone}
                        </p>

                        {/* Visually stunning tags for linked ERP subsystems with colors with human-readable labels */}
                        <div className="flex flex-wrap gap-1 mb-4 border-b pb-3.5 border-gray-50">
                           {assignedSystems.map(sys => {
                              if (sys === 'manufacturing') return <span key={sys} className="text-[9px] font-black bg-amber-50 text-amber-700 px-2 py-0.5 rounded-lg border border-amber-100">🛠️ معمل وتصنيع</span>;
                              if (sys === 'contracting') return <span key={sys} className="text-[9px] font-black bg-rose-50 text-rose-700 px-2 py-0.5 rounded-lg border border-rose-100">🏗️ مشاريع وموقع</span>;
                              if (sys === 'sales_inventory') return <span key={sys} className="text-[9px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-lg border border-emerald-100">🛒 مبيعات ومخازن</span>;
                              if (sys === 'finance') return <span key={sys} className="text-[9px] font-black bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-lg border border-indigo-100">💵 مالية وحسابات</span>;
                              return null;
                           })}
                        </div>
                     </div>

                     <div className="border-t border-gray-50 pt-3 space-y-2">
                        <div className="flex justify-between text-xs font-bold">
                           <span className="text-gray-405 font-bold">نظام الأجر:</span>
                           <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-lg border ${getSalaryTypeDetails(emp.salaryType).badgeColor}`}>
                             {getSalaryTypeDetails(emp.salaryType).label}
                           </span>
                        </div>
                        {emp.salaryType === 'lump_sum' ? (
                           <div className="bg-rose-50/40 p-3.5 rounded-2xl border border-rose-100/60 text-right space-y-2.5 animate-in fade-in zoom-in-95 duration-200">
                              <div className="flex items-center justify-between">
                                 <span className="text-[10px] font-black text-rose-800 flex items-center gap-1">
                                    🛠️ أعمال مقطوعية (اتفاق مرن)
                                 </span>
                                 <span className="text-[9px] bg-rose-100 text-rose-800 font-black px-1.5 py-0.5 rounded-lg border border-rose-200">النشاط الحالي</span>
                              </div>
                              <div className="space-y-2">
                                 <div>
                                    <label className="text-[9px] text-gray-500 font-extrabold block mb-1 text-right">قيمة المقطوعية المتفق عليها (د.ل):</label>
                                    <input 
                                      type="number"
                                      value={emp.baseSalary || ''}
                                      onChange={(e) => {
                                         const val = Number(e.target.value);
                                         setEmployees(prev => prev.map(x => x.id === emp.id ? { ...x, baseSalary: val } : x));
                                      }}
                                      className="w-full bg-white border border-gray-200 px-2.5 py-1.5 rounded-xl text-xs font-black font-sans focus:outline-none focus:border-rose-500 text-left transition-all"
                                      placeholder="أدخل قيمة المقاولة"
                                    />
                                 </div>
                                 <div>
                                    <label className="text-[9px] text-gray-500 font-extrabold block mb-1 text-right">بيان نوع العمل والنشاط الحالي:</label>
                                    <input 
                                      type="text"
                                      value={emp.salaryRateDescription || ''}
                                      onChange={(e) => {
                                         const text = e.target.value;
                                         setEmployees(prev => prev.map(x => x.id === emp.id ? { ...x, salaryRateDescription: text } : x));
                                      }}
                                      className="w-full bg-white border border-gray-250 px-2.5 py-1.5 rounded-xl text-xs font-bold focus:outline-none focus:border-rose-500 text-right text-gray-800 transition-all font-sans"
                                      placeholder="مثال: صب سقف الملحق، تسوية الأرضية"
                                    />
                                 </div>
                              </div>
                           </div>
                        ) : (
                           <>
                              <div className="flex justify-between text-xs font-bold">
                                 <span className="text-gray-400">المرتب الأساسي / التعرفة:</span>
                                 <span className="font-black text-blue-600 font-sans">{emp.baseSalary.toLocaleString()} د.ل</span>
                              </div>
                              {emp.salaryRateDescription && (
                                 <div className="text-[10px] text-gray-500 font-extrabold bg-gray-50/80 p-2.5 rounded-xl border border-gray-100 text-right leading-relaxed">
                                   💡 {emp.salaryRateDescription}
                                 </div>
                              )}
                           </>
                        )}
                        <div className="flex justify-between text-xs font-bold">
                           <span className="text-gray-400">السلف النشطة:</span>
                           <span className="font-black text-amber-600 font-sans">{getEmployeeActiveLoan(emp.id).toLocaleString()} د.ل</span>
                        </div>
                        
                        {/* General Assigned Tasks (e.g. Production) */}
                        <div className="mt-3 pt-3 border-t border-gray-50">
                           <div className="flex items-center gap-1.5 mb-2">
                              <Clock size={13} className="text-indigo-500" />
                              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-wider">أوامر الإنتاج المكلف بها</span>
                           </div>
                           
                           <div className="space-y-1.5">
                              {productionOrders.filter(po => po.assignedEmployeeId === emp.id && po.status !== 'completed' && po.status !== 'cancelled').map(po => (
                                 <div key={po.id} className="flex items-center justify-between bg-indigo-50/40 p-2 rounded-xl border border-indigo-100/55">
                                    <div className="flex items-center gap-1">
                                       <Package size={10} className="text-indigo-500" />
                                       <span className="text-[10px] font-bold text-indigo-700">{po.finishedProductName}</span>
                                    </div>
                                    <span className="text-[10px] font-black text-indigo-800 font-sans">{po.quantity} وحدة</span>
                                 </div>
                              ))}
                              
                              {productionOrders.filter(po => po.assignedEmployeeId === emp.id && po.status !== 'completed' && po.status !== 'cancelled').length === 0 && (
                                 <p className="text-[9px] text-gray-300 italic text-center py-0.5 font-bold">لا توجد أوامر تشغيلية معلقة حالياً</p>
                              )}
                           </div>
                        </div>

                        {/* Supervisor Specific Status */}
                        {supervisors.find(s => s.id === emp.id) && (
                           <div className="mt-3 pt-3 border-t border-dashed border-gray-100">
                              <div className="flex items-center gap-1.5 mb-2">
                                 <Target size={13} className="text-rose-500" />
                                 <span className="text-[10px] font-black text-rose-600 uppercase tracking-wider">مشاريع وعهد لعهدة المشرف</span>
                              </div>
                              
                              <div className="space-y-1.5">
                                 {projects.filter(p => p.supervisorId === emp.id).map(p => (
                                    <div key={p.id} className="flex items-center justify-between bg-rose-50/40 p-2 rounded-xl border border-rose-100/55">
                                       <span className="text-[10px] font-bold text-gray-800">{p.name}</span>
                                       <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                                       p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                                       }`}>
                                       {p.status === 'active' ? 'نشط' : 'مخطط'}
                                       </span>
                                    </div>
                                 ))}
                                 
                                 {pettyCash.filter(pc => pc.supervisorId === emp.id && pc.remainingAmount > 0).map(pc => (
                                    <div key={pc.id} className="flex items-center justify-between bg-blue-50/40 p-2 rounded-xl border border-blue-100/55">
                                       <span className="text-[10px] font-bold text-blue-700">العهدة: {pc.description || 'مصاريف'}</span>
                                       <span className="text-[10px] font-black text-blue-800 font-sans">{pc.remainingAmount.toLocaleString()} د.ل</span>
                                    </div>
                                 ))}

                                 {projects.filter(p => p.supervisorId === emp.id).length === 0 && 
                                 pettyCash.filter(pc => pc.supervisorId === emp.id && pc.remainingAmount > 0).length === 0 && (
                                    <p className="text-[9px] text-gray-350 italic text-center py-0.5 font-bold">لا توجد عهد مالية أو مشاريع جارية</p>
                                 )}
                              </div>
                           </div>
                        )}
                     </div>
                  </div>
               );
            })}
            {displayedEmployees.length === 0 && (
              <div className="col-span-full py-16 text-center text-gray-400 font-bold bg-white border rounded-[2rem]">
                 لا يوجد موظفون ينتمون لهذا التصنيف أو النشاط حالياً.
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'loans' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
           <table className="w-full text-right border-collapse">
              <thead className="bg-gray-50">
                 <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">الموظف</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">المبلغ الإجمالي</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">المتبقي</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">القسط</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">النوع</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">التاريخ</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">الحالة</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-sans">
                 {filteredLoans.map(loan => (
                    <tr key={loan.id} className="hover:bg-gray-50 transition-colors text-sm">
                       <td className="px-6 py-4 font-bold text-gray-900">{loan.employeeName}</td>
                       <td className="px-6 py-4 font-bold text-gray-600 font-sans">{loan.totalAmount.toLocaleString()} د.ل</td>
                       <td className="px-6 py-4 font-bold text-amber-600 font-sans">{loan.remainingAmount.toLocaleString()} د.ل</td>
                       <td className="px-6 py-4 font-bold text-blue-600 font-sans">
                          {loan.installmentAmount > 0 ? `${loan.installmentAmount.toLocaleString()} / شهر` : 'سداد كامل'}
                       </td>
                       <td className="px-6 py-4">
                          <span className="px-2 py-1 rounded-lg bg-gray-100 text-[10px] text-gray-600">
                             {loan.type === 'advance' ? 'سلفة' : 'قرض'}
                          </span>
                       </td>
                       <td className="px-6 py-4 text-gray-500 text-[10px]">{loan.date}</td>
                       <td className="px-6 py-4 text-center">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${loan.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                             {loan.status === 'active' ? 'نشط' : 'تم السداد'}
                          </span>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      )}

      {activeSubTab === 'payroll' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-right border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">الموظف</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">الفترة</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">طريقة الدفع</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">صافي المرتب</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPayroll.map(rec => (
                <tr key={rec.id} className="hover:bg-gray-50 text-sm">
                  <td className="px-6 py-4 font-bold">{rec.employeeName}</td>
                  <td className="px-6 py-4 text-gray-500">{rec.month} {rec.year}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${rec.paymentMethod === 'cash' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                      {rec.paymentMethod === 'cash' ? 'نقدي' : 'مصرفي'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-blue-600 font-sans">{rec.netSalary.toLocaleString()} د.ل</td>
                  <td className="px-6 py-4 text-center">
                    <button className="p-2 text-gray-400 hover:text-blue-600" title="طباعة">
                      <Printer size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Loan Management Modal */}
      <AnimatePresence>
        {isAddingLoan && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
             >
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                   <h3 className="font-bold text-lg">منح سلفة أو قرض</h3>
                   <button onClick={() => setIsAddingLoan(false)} className="text-gray-400"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                   <div className="space-y-1 text-right">
                      <label className="text-xs font-bold text-gray-500">الموظف</label>
                      <select 
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none"
                        value={newLoan.employeeId}
                        onChange={(e) => setNewLoan({...newLoan, employeeId: e.target.value})}
                      >
                         <option value="">-- اختر موظف --</option>
                         {filteredEmployees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                      </select>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-500">المبلغ الإجمالي</label>
                          <input 
                            type="number" 
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none font-sans" 
                            value={newLoan.totalAmount}
                            onChange={(e) => setNewLoan({...newLoan, totalAmount: Number(e.target.value)})}
                          />
                      </div>
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-500">القسط الشهري (اختياري)</label>
                          <input 
                            type="number" 
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none font-sans" 
                            placeholder="0 = سداد كامل"
                            value={newLoan.installmentAmount}
                            onChange={(e) => setNewLoan({...newLoan, installmentAmount: Number(e.target.value)})}
                          />
                      </div>
                   </div>
                   <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-500">النوع</label>
                          <select 
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none"
                            value={newLoan.type}
                            onChange={(e) => setNewLoan({...newLoan, type: e.target.value as any})}
                          >
                             <option value="advance">سلفة (خصم من المرتب التالي)</option>
                             <option value="loan">قرض (أقساط شهرية)</option>
                          </select>
                      </div>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500">البيان / ملاحظات</label>
                      <textarea 
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none h-24"
                        value={newLoan.description}
                        onChange={(e) => setNewLoan({...newLoan, description: e.target.value})}
                      />
                   </div>
                </div>
                <div className="p-6 bg-gray-50 flex gap-3">
                   <button 
                    onClick={submitLoan}
                    className="flex-1 py-2.5 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700"
                   >
                      صرف المبلغ
                   </button>
                   <button 
                    onClick={() => setIsAddingLoan(false)}
                    className="flex-1 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold"
                   >
                      إلغاء
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Payroll Modal */}
      <AnimatePresence>
        {isProcessingPayroll && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
             >
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                         <DollarSign size={24} />
                      </div>
                      <h3 className="font-black text-xl">صرف مرتب الموظف</h3>
                   </div>
                   <button onClick={() => setIsProcessingPayroll(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-gray-50/30">
                   <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div className="space-y-8">
                         {/* Selection & Base */}
                         <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                            <div className="space-y-2">
                               <label className="text-sm font-bold text-gray-900 block">الموظف المعني</label>
                               <select 
                                 className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 ring-blue-100 transition-all font-bold"
                                 value={selectedEmployee?.id || ''}
                                 onChange={(e) => {
                                   const emp = employees.find(emp => emp.id === e.target.value) || null;
                                   setSelectedEmployee(emp);
                                   if (emp) {
                                      const activeRemaining = getEmployeeActiveLoan(emp.id);
                                      const installment = getEmployeeInstallmentSuggestion(emp.id);
                                      // Suggest installment if exists, otherwise full amount if it's an advance
                                      setLoanDeduction(installment > 0 ? installment : activeRemaining);
                                   }
                                 }}
                               >
                                  <option value="">-- اختر من القائمة --</option>
                                  {filteredEmployees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                               </select>
                            </div>
                            {selectedEmployee && (
                              <div className="space-y-4 pt-2">
                               <div className="animate-in fade-in slide-in-from-top-2 flex justify-between items-center bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                                  <div>
                                     <p className="text-xs text-blue-500 font-bold">الأجر الأساسي / التعرفة المثبتة</p>
                                     <p className="text-xl font-black text-blue-700 font-sans">{selectedEmployee.baseSalary.toLocaleString()} د.ل</p>
                                     {selectedEmployee.salaryRateDescription && (
                                        <p className="text-[10px] text-gray-500 font-extrabold mt-1">💡 طريقة الدفع: {selectedEmployee.salaryRateDescription}</p>
                                     )}
                                  </div>
                                  <Briefcase className="text-blue-200" size={32} />
                               </div>

                               {/* Dynamic Compensation Calculator */}
                               <div className="bg-gradient-to-br from-gray-50 to-blue-50/40 p-4 rounded-xl border border-gray-150 space-y-3.5 text-right" dir="rtl">
                                 <div className="flex items-center gap-1.5 border-b border-gray-200/60 pb-2">
                                    <Calculator className="text-blue-600" size={16} />
                                    <p className="text-xs font-black text-gray-700">الاحتساب والتقدير الميداني الذكي ({getSalaryTypeDetails(selectedEmployee.salaryType).label})</p>
                                 </div>

                                 {/* LUMP SUM (المقطوعية) */}
                                 {selectedEmployee.salaryType === 'lump_sum' && (
                                    <div className="space-y-3">
                                       <p className="text-[10.5px] text-gray-500 leading-relaxed font-bold block">
                                          يجري احتساب الأجور كدفعة كاملة أو جزء من قيمة المقاولة المقطوعة الإجمالية المثبتة للموظف.
                                       </p>
                                       
                                       <div className="bg-white p-3 rounded-lg border border-gray-150 space-y-3">
                                          <p className="text-[11px] font-bold text-gray-700">الخيار أ: احتساب دفعة مئوية من قيمة المقاولة</p>
                                          <div className="flex items-center gap-3">
                                             <div className="flex-1">
                                                <span className="text-[10px] text-gray-400 font-bold">نسبة دفعة الإنجاز</span>
                                                <input 
                                                  type="range" 
                                                  min="5" 
                                                  max="100" 
                                                  step="5"
                                                  value={calcLumpSumPercent}
                                                  onChange={(e) => setCalcLumpSumPercent(Number(e.target.value))}
                                                  className="w-full accent-blue-600 cursor-pointer"
                                                />
                                                <span className="text-xs font-black text-blue-600">{calcLumpSumPercent}% من المقاولة</span>
                                             </div>
                                             <div className="text-left">
                                                <span className="text-[10px] text-gray-400 font-bold block">مبلغ الدفعة</span>
                                                <span className="text-xs font-sans font-black text-gray-800">
                                                   {( (calcLumpSumPercent / 100) * selectedEmployee.baseSalary ).toLocaleString()} د.ل
                                                </span>
                                             </div>
                                          </div>
                                          <button 
                                            type="button"
                                            onClick={() => {
                                               const val = (calcLumpSumPercent / 100) * selectedEmployee.baseSalary;
                                               const name = `دفعة إنجاز بمعدل ${calcLumpSumPercent}% من مقطوعية المقاولة`;
                                               setAdditions(prev => [...prev, {
                                                  id: `calc-lump-${Date.now()}`,
                                                  type: 'addition',
                                                  name,
                                                  amount: val,
                                                  category: 'bonus'
                                               }]);
                                            }}
                                            className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                                          >
                                             إدراج دفعة مئوية مخصصة للنظام
                                          </button>
                                       </div>

                                       <div className="bg-white p-3 rounded-lg border border-gray-150 space-y-2">
                                          <p className="text-[11px] font-bold text-gray-700">الخيار ب: إدراج عمل مقطوع إضافي (على الإنتاج)</p>
                                          <div className="grid grid-cols-2 gap-2">
                                             <div>
                                                <label className="text-[10px] text-gray-400 font-bold block">وصف العمل المنجز</label>
                                                <input 
                                                  type="text"
                                                  value={calcCustomLumpSumLabel}
                                                  onChange={(e) => setCalcCustomLumpSumLabel(e.target.value)}
                                                  className="w-full bg-gray-50 border border-gray-250 px-2.5 py-1.5 rounded-md text-[11px] font-bold focus:outline-none"
                                                  placeholder="..."
                                                />
                                             </div>
                                             <div>
                                                <label className="text-[10px] text-gray-400 font-bold block">المبلغ المقدر (د.ل)</label>
                                                <input 
                                                  type="number"
                                                  value={calcCustomLumpSumVal || ''}
                                                  onChange={(e) => setCalcCustomLumpSumVal(Number(e.target.value))}
                                                  className="w-full bg-gray-50 border border-gray-250 px-2.5 py-1.5 rounded-md text-[11px] font-bold focus:outline-none"
                                                  placeholder="المبلغ"
                                                />
                                             </div>
                                          </div>
                                          <button 
                                            type="button"
                                            onClick={() => {
                                               if (calcCustomLumpSumVal <= 0) return;
                                               setAdditions(prev => [...prev, {
                                                  id: `calc-custom-lump-${Date.now()}`,
                                                  type: 'addition',
                                                  name: calcCustomLumpSumLabel || 'أعمال مقطوعية إضافية',
                                                  amount: calcCustomLumpSumVal,
                                                  category: 'bonus'
                                               }]);
                                            }}
                                            className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                                          >
                                             إدراج العمل المقطوع المخصص (+{calcCustomLumpSumVal.toLocaleString()} د.ل)
                                          </button>
                                       </div>
                                    </div>
                                 )}

                                 {/* METERS BASED (حسب المتر النظير) */}
                                 {selectedEmployee.salaryType === 'meter' && (
                                    <div className="bg-white p-3 rounded-lg border border-gray-150 space-y-3">
                                       <p className="text-[10.5px] text-gray-500 font-bold leading-relaxed block">
                                          يتقاضى الموظف أجر تخصصي يقدر بـ <span className="text-blue-600 font-bold">{(selectedEmployee.baseSalary).toLocaleString()} د.ل</span> لكل متر مربع أو طولي من البناء/التصنيع.
                                       </p>
                                       <div className="flex gap-3 justify-between items-center bg-gray-50 p-2.5 rounded-lg">
                                          <div className="flex-1">
                                             <label className="text-[10px] text-gray-400 font-black block text-right">إجمالي عدد الأمتار المنجزة</label>
                                             <input 
                                               type="number"
                                               value={calcMetersCount}
                                               onChange={(e) => setCalcMetersCount(Number(e.target.value))}
                                               className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold w-full focus:outline-none font-sans"
                                             />
                                          </div>
                                          <div className="text-left font-sans text-right">
                                             <span className="text-[10px] text-gray-400 font-bold block">مجموع المستحقات المترية</span>
                                             <span className="text-xs font-sans font-black text-blue-600 uppercase">{(calcMetersCount * selectedEmployee.baseSalary).toLocaleString()} د.ل</span>
                                          </div>
                                       </div>
                                       <button 
                                         type="button"
                                         onClick={() => {
                                            const val = calcMetersCount * selectedEmployee.baseSalary;
                                            setAdditions(prev => [...prev, {
                                               id: `calc-meter-${Date.now()}`,
                                               type: 'addition',
                                               name: `احتساب إنتاجية الأمتار: ${calcMetersCount} متر مربع / طولي`,
                                               amount: val,
                                               category: 'bonus'
                                            }]);
                                         }}
                                         className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                                       >
                                          إدراج مستحقات الأمتار المنجزة كمستحقات رئيسية
                                       </button>
                                    </div>
                                 )}

                                 {/* DAILY BASED (أجر يومي) */}
                                 {selectedEmployee.salaryType === 'daily' && (
                                    <div className="bg-white p-3 rounded-lg border border-gray-150 space-y-3">
                                       <p className="text-[10.5px] text-gray-500 font-bold leading-relaxed block">
                                          أجر الموظف اليومي يبلغ <span className="text-amber-600 font-bold">{(selectedEmployee.baseSalary).toLocaleString()} د.ل</span> لليوم الواحد.
                                       </p>
                                       <div className="flex gap-4 justify-between items-center bg-gray-50 p-2.5 rounded-lg">
                                          <div className="flex-1">
                                             <label className="text-[10px] text-gray-400 font-black block text-right font-bold">عدد أيام العمل خلال الشهر</label>
                                             <input 
                                               type="number"
                                               value={calcWorkingDays}
                                               onChange={(e) => setCalcWorkingDays(Number(e.target.value))}
                                               className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold w-full focus:outline-none font-sans"
                                             />
                                          </div>
                                          <div className="text-left font-sans text-right">
                                             <span className="text-[10px] text-gray-400 font-bold block">مجموع أجرة اليومية</span>
                                             <span className="text-xs font-black text-amber-600 font-sans">{(calcWorkingDays * selectedEmployee.baseSalary).toLocaleString()} د.ل</span>
                                          </div>
                                       </div>
                                       <button 
                                         type="button"
                                         onClick={() => {
                                            const val = calcWorkingDays * selectedEmployee.baseSalary;
                                            setAdditions(prev => [...prev, {
                                               id: `calc-daily-${Date.now()}`,
                                               type: 'addition',
                                               name: `احتساب يومية: عمل ${calcWorkingDays} يوماً مستحقاً`,
                                               amount: val,
                                               category: 'bonus'
                                            }]);
                                         }}
                                         className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                                       >
                                          تثبيت أجر الأيام المنجزة لمجموع المرتب
                                       </button>
                                    </div>
                                 )}

                                 {/* PARTNERSHIP/PROFIT BASED (نصف المكسب أو ثلث المكسب) */}
                                 {(selectedEmployee.salaryType === 'half_profit' || selectedEmployee.salaryType === 'third_profit') && (
                                    <div className="bg-white p-3 rounded-lg border border-gray-150 space-y-3">
                                       <p className="text-[10.5px] text-gray-500 font-bold leading-relaxed block">
                                          الموظف يحصل على نسبة {selectedEmployee.salaryType === 'half_profit' ? '50%' : '33.3%'} من عائد أرباح العملية أو مشروع تم إنجازه.
                                       </p>
                                       <div className="bg-gray-50 p-2.5 rounded-lg space-y-2">
                                          <div>
                                             <label className="text-[10px] text-gray-450 font-black block text-right font-bold">قيمة صافي أرباح العملية أو الصفقة (د.ل)</label>
                                             <input 
                                               type="number"
                                               value={calcNetProfit}
                                               onChange={(e) => setCalcNetProfit(Number(e.target.value))}
                                               className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold w-full focus:outline-none font-sans"
                                             />
                                          </div>
                                          <div className="flex justify-between items-center px-1 font-sans">
                                             <span className="text-[10px] text-gray-400 font-bold">حصة الموظف المسحوبة:</span>
                                             <span className="text-xs font-black text-purple-700">
                                                {selectedEmployee.salaryType === 'half_profit'
                                                   ? (calcNetProfit * 0.5).toLocaleString()
                                                   : (Math.floor(calcNetProfit / 3)).toLocaleString()
                                                } د.ل
                                             </span>
                                          </div>
                                       </div>
                                       <button 
                                         type="button"
                                         onClick={() => {
                                            const fraction = selectedEmployee.salaryType === 'half_profit' ? 0.5 : (1/3);
                                            const val = Math.floor(calcNetProfit * fraction);
                                            const labelText = selectedEmployee.salaryType === 'half_profit' ? 'حصة مستحقة (50% من مكسب العملية)' : 'حصة مستحقة (بالثلث 33.3% من الأرباح)';
                                            setAdditions(prev => [...prev, {
                                               id: `calc-profit-${Date.now()}`,
                                               type: 'addition',
                                               name: `${labelText} - صافي أرباح: ${calcNetProfit.toLocaleString()} د.ل`,
                                               amount: val,
                                               category: 'bonus'
                                            }]);
                                         }}
                                         className="w-full py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                                       >
                                          إحالة الأرباح المسحوبة لقائمة مستحقات الدورة
                                       </button>
                                    </div>
                                 )}

                                 {/* STANDARD MONTHLY STILL GETS OPTION FOR AD-HOC LUMP-SUM WORKS! */}
                                 {selectedEmployee.salaryType === 'monthly' && (
                                    <div className="bg-white p-3 rounded-lg border border-gray-150 space-y-2.5 text-right">
                                       <p className="text-[10.5px] text-gray-500 font-bold leading-relaxed block">
                                          💡 هل على موظف الراتب الشهري أعمال مقطوعية/إنتاجية إضافية؟ مقدّر منجز ميدانياً:
                                       </p>
                                       <div className="grid grid-cols-2 gap-2">
                                          <div>
                                             <label className="text-[9.5px] text-gray-400 font-bold block">بيان العمل المنجز</label>
                                             <input 
                                               type="text"
                                               value={calcCustomLumpSumLabel}
                                               onChange={(e) => setCalcCustomLumpSumLabel(e.target.value)}
                                               className="w-full bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-md text-[10.5px] font-bold focus:outline-none"
                                               placeholder="تركيب أجزاء خاصة"
                                             />
                                          </div>
                                          <div>
                                             <label className="text-[9.5px] text-gray-400 font-bold block">القيمة المقدرة (د.ل)</label>
                                             <input 
                                               type="number"
                                               value={calcCustomLumpSumVal || ''}
                                               onChange={(e) => setCalcCustomLumpSumVal(Number(e.target.value))}
                                               className="w-full bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-md text-[10.5px] font-bold focus:outline-none"
                                               placeholder="أدخل الأجر"
                                             />
                                          </div>
                                       </div>
                                       <button 
                                         type="button"
                                         onClick={() => {
                                            if (calcCustomLumpSumVal <= 0) return;
                                            setAdditions(prev => [...prev, {
                                               id: `calc-monthly-lump-${Date.now()}`,
                                               type: 'addition',
                                               name: `${calcCustomLumpSumLabel} (مقطوعية إضافية مدمجة)`,
                                               amount: calcCustomLumpSumVal,
                                               category: 'bonus'
                                            }]);
                                         }}
                                         className="w-full py-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                                       >
                                          إدراج مستحق العمل المقطوع لحزمة الراتب (+{calcCustomLumpSumVal.toLocaleString()} د.ل)
                                       </button>
                                    </div>
                                 )}
                               </div>
                              </div>
                            )}
                         </section>

                         {/* Payment Method */}
                         <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                            <h4 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                               <CreditCard size={18} className="text-blue-500" />
                               طريقة التسليم
                            </h4>
                            <div className="flex gap-4">
                               <button 
                                 onClick={() => setPaymentMethod('cash')}
                                 className={`flex-1 p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${paymentMethod === 'cash' ? 'border-green-600 bg-green-50 text-green-700' : 'border-gray-50 bg-white text-gray-400'}`}
                               >
                                  <Wallet size={24} />
                                  <span className="font-black text-sm">نقدي (إيصال)</span>
                               </button>
                               <button 
                                 onClick={() => setPaymentMethod('bank')}
                                 className={`flex-1 p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${paymentMethod === 'bank' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-50 bg-white text-gray-400'}`}
                               >
                                  <FileText size={24} />
                                  <span className="font-black text-sm">مصرفي (حافظة)</span>
                               </button>
                            </div>
                         </section>

                         {/* Loans */}
                         {selectedEmployee && (
                           <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                              <div className="flex items-center justify-between">
                                 <h4 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                                    <TrendingDown size={18} className="text-amber-500" />
                                    تسديد السلف والديون
                                 </h4>
                                 <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                                    المجموع النشط: {getEmployeeActiveLoan(selectedEmployee.id).toLocaleString()} د.ل
                                 </span>
                              </div>
                              <div className="space-y-3">
                                 <p className="text-xs text-gray-500">أدخل المبلغ المراد استقطاعه من المرتب لسداد السلفة:</p>
                                 <div className="relative">
                                    <input 
                                      type="number" 
                                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 ring-amber-100 font-bold text-amber-700 font-sans"
                                      value={loanDeduction}
                                      onChange={(e) => setLoanDeduction(Math.min(Number(e.target.value), getEmployeeActiveLoan(selectedEmployee.id)))}
                                      max={getEmployeeActiveLoan(selectedEmployee.id)}
                                    />
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 text-xs font-bold">د.ل</div>
                                 </div>
                              </div>
                           </section>
                         )}
                      </div>

                      <div className="space-y-8">
                         {/* Additions */}
                         <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                            <div className="flex items-center justify-between">
                               <h4 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                                  <TrendingUp size={18} className="text-green-500" />
                                  الزيادات، المكافآت والعلاوات
                               </h4>
                               <button 
                                 onClick={() => setShowAdjForm({ type: 'addition' })}
                                 className="p-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-lg shadow-green-100"
                               >
                                  <Plus size={16} />
                               </button>
                            </div>
                            <div className="space-y-2 max-h-[180px] overflow-y-auto">
                               {additions.length === 0 && <p className="text-gray-300 text-center text-sm py-4 italic">لم يتم إضافة زيادات</p>}
                               {additions.map(adj => (
                                 <div key={adj.id} className="flex items-center justify-between bg-green-50/50 p-3 rounded-xl border border-green-100/50">
                                    <div>
                                       <p className="font-bold text-sm text-gray-800">{adj.name}</p>
                                       <p className="text-[10px] text-green-500 font-bold">{ADJUSTMENT_CATEGORIES.find(c => c.id === adj.category)?.name}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                       <p className="font-black text-green-700 font-sans">+{adj.amount.toLocaleString()}</p>
                                       <button onClick={() => setAdditions(additions.filter(a => a.id !== adj.id))} className="p-1.5 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                                          <Trash2 size={14} />
                                       </button>
                                    </div>
                                 </div>
                               ))}
                            </div>
                         </section>

                         {/* Deductions */}
                         <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                            <div className="flex items-center justify-between">
                               <h4 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                                  <TrendingDown size={18} className="text-red-500" />
                                  الخصميات والاستقطاعات
                               </h4>
                               <button 
                                 onClick={() => setShowAdjForm({ type: 'deduction' })}
                                 className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-100"
                               >
                                  <Plus size={16} />
                               </button>
                            </div>
                            <div className="space-y-2 max-h-[180px] overflow-y-auto">
                                {deductions.length === 0 && <p className="text-gray-300 text-center text-sm py-4 italic">لم يتم إضافة خصميات</p>}
                               {deductions.map(adj => (
                                 <div key={adj.id} className="flex items-center justify-between bg-red-50/50 p-3 rounded-xl border border-red-100/50">
                                    <div>
                                       <p className="font-bold text-sm text-gray-800">{adj.name}</p>
                                       <p className="text-[10px] text-red-500 font-bold">{ADJUSTMENT_CATEGORIES.find(c => c.id === adj.category)?.name}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                       <p className="font-black text-red-700 font-sans">-{adj.amount.toLocaleString()}</p>
                                       <button onClick={() => setDeductions(deductions.filter(d => d.id !== adj.id))} className="p-1.5 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                                          <Trash2 size={14} />
                                       </button>
                                    </div>
                                 </div>
                               ))}
                            </div>
                         </section>
                      </div>
                   </div>
                </div>

                {/* Summary & Actions */}
                <div className="p-8 bg-white border-t border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 sticky bottom-0 z-10 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
                   <div className="flex items-center gap-6">
                      <div className="text-right">
                         <p className="text-[10px] text-gray-500 font-bold mb-1">صافي المرتب المستحق</p>
                         <p className="text-4xl font-black text-blue-600 font-sans tracking-tight leading-none">
                           {(
                             (selectedEmployee?.baseSalary || 0) + 
                             additions.reduce((sum, a) => sum + a.amount, 0) - 
                             deductions.reduce((sum, d) => sum + d.amount, 0) -
                             loanDeduction
                           ).toLocaleString()} <span className="text-lg">د.ل</span>
                         </p>
                      </div>
                      <div className="w-px h-12 bg-gray-100" />
                      <div className="grid grid-cols-3 gap-6 text-center">
                         <div>
                            <p className="text-[10px] text-gray-400 font-bold">إجمالي الزيادات</p>
                            <p className="text-sm font-black text-green-600 font-sans">+{additions.reduce((sum, a) => sum + a.amount, 0).toLocaleString()}</p>
                         </div>
                         <div>
                            <p className="text-[10px] text-gray-400 font-bold">إجمالي الخصومات</p>
                            <p className="text-sm font-black text-red-600 font-sans">-{ (deductions.reduce((sum, d) => sum + d.amount, 0) + loanDeduction).toLocaleString()}</p>
                         </div>
                         <div>
                            <p className="text-[10px] text-gray-400 font-bold">سداد سلف</p>
                            <p className="text-sm font-black text-amber-600 font-sans">{loanDeduction.toLocaleString()}</p>
                         </div>
                      </div>
                   </div>
                   <div className="flex gap-4">
                      <button 
                        onClick={() => setIsProcessingPayroll(false)}
                        className="px-8 py-4 bg-white border border-gray-200 text-gray-500 rounded-2xl font-black hover:bg-gray-50 transition-all text-sm"
                      >
                         تجاهل العملية
                      </button>
                      <button 
                        onClick={handleProcessPayroll}
                        disabled={!selectedEmployee}
                        className="px-12 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-200 disabled:opacity-30 disabled:shadow-none transition-all text-sm flex items-center gap-3"
                      >
                         <Printer size={20} />
                         اعتماد وطباعة {paymentMethod === 'cash' ? 'إيصال' : 'حافظة'}
                      </button>
                   </div>
                </div>

                {/* Mini Modal for Adjustments */}
                <AnimatePresence>
                   {showAdjForm && (
                     <div className="fixed inset-0 bg-black/60 z-[120] flex items-center justify-center p-4 backdrop-blur-sm">
                        <motion.div 
                          initial={{ scale: 0.95, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.95, opacity: 0 }}
                          className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden"
                        >
                           <div className={`p-6 border-b border-gray-50 flex items-center gap-3 ${showAdjForm.type === 'addition' ? 'bg-green-50/50' : 'bg-red-50/50'}`}>
                              <div className={`p-2 rounded-xl ${showAdjForm.type === 'addition' ? 'text-green-600 bg-white' : 'text-red-600 bg-white'}`}>
                                 {showAdjForm.type === 'addition' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                              </div>
                              <h4 className="font-black text-gray-900">{showAdjForm.type === 'addition' ? 'إضافة زيادة / مكافأة' : 'إضافة استقطاع / خصم'}</h4>
                           </div>
                           <div className="p-8 space-y-5">
                              <div className="space-y-1">
                                 <label className="text-xs font-bold text-gray-400">التصنيف</label>
                                 <select 
                                   className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-bold text-sm"
                                   value={tempAdj.category}
                                   onChange={(e) => {
                                      const cat = ADJUSTMENT_CATEGORIES.find(c => c.id === e.target.value);
                                      setTempAdj({ ...tempAdj, category: e.target.value as any, name: cat?.name || '' });
                                   }}
                                 >
                                    <option value="">-- اختر التصنيف --</option>
                                    {ADJUSTMENT_CATEGORIES.filter(c => c.type === showAdjForm.type || c.type === 'both').map(c => (
                                      <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                 </select>
                              </div>
                              <div className="space-y-1">
                                 <label className="text-xs font-bold text-gray-400">الوصف (اختياري)</label>
                                 <input 
                                   type="text" 
                                   className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-bold text-sm"
                                   placeholder="مثلاً: مكافأة الأداء لشهر مايو"
                                   value={tempAdj.name}
                                   onChange={(e) => setTempAdj({ ...tempAdj, name: e.target.value })}
                                 />
                              </div>
                              <div className="space-y-1">
                                 <label className="text-xs font-bold text-gray-400">القيمة المالية</label>
                                 <div className="relative">
                                    <input 
                                      type="number" 
                                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-black text-xl font-sans"
                                      value={tempAdj.amount}
                                      onChange={(e) => setTempAdj({ ...tempAdj, amount: Number(e.target.value) })}
                                    />
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 font-bold">د.ل</div>
                                 </div>
                              </div>
                           </div>
                           <div className="p-6 bg-gray-50 flex gap-4">
                              <button 
                                onClick={handleAddAdjustment}
                                className={`flex-1 py-3 text-white rounded-2xl font-black shadow-lg transition-all ${showAdjForm.type === 'addition' ? 'bg-green-600 hover:bg-green-700 shadow-green-100' : 'bg-red-600 hover:bg-red-700 shadow-red-100'}`}
                              >
                                 إضافة للعملية
                              </button>
                              <button 
                                onClick={() => setShowAdjForm(null)}
                                className="px-6 py-3 bg-white border border-gray-200 text-gray-500 rounded-2xl font-black text-sm"
                              >
                                 إلغاء
                              </button>
                           </div>
                        </motion.div>
                     </div>
                   )}
                </AnimatePresence>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Employee Modal (Already exists but updated layout) */}
      <AnimatePresence>
        {isAddingEmployee && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden border border-gray-100"
             >
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-l from-blue-50/50 to-indigo-50/20">
                   <h3 className="font-extrabold text-lg text-gray-900">إضافة موظف جديد وقسم تشغيلي</h3>
                   <button onClick={() => setIsAddingEmployee(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                         <label className="text-xs font-black text-gray-400">الاسم الكامل للموظف</label>
                         <input 
                           type="text" 
                           className="w-full px-4 py-2.5 bg-gray-50 border border-gray-150 rounded-xl outline-none font-bold text-xs" 
                           value={newEmployee.name}
                           onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                         />
                      </div>
                      <div className="space-y-1">
                         <label className="text-xs font-black text-gray-400">رقم الهاتف</label>
                         <input 
                           type="text" 
                           className="w-full px-4 py-2.5 bg-gray-50 border border-gray-150 rounded-xl outline-none font-sans font-bold text-xs text-right" 
                           value={newEmployee.phone}
                           onChange={(e) => setNewEmployee({...newEmployee, phone: e.target.value})}
                         />
                      </div>
                   </div>

                   <div className="border border-gray-100 p-4 rounded-2xl bg-gray-50/50 space-y-3">
                      <div className="space-y-1">
                         <label className="text-xs font-black text-blue-800">اختر مسمى وظيفي مقترح (تلقائي الربط):</label>
                         <select 
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl font-bold text-xs"
                            onChange={(e) => {
                               const val = e.target.value;
                               if (val) {
                                  setNewEmployee({...newEmployee, position: val});
                                  setSelectedSystems(guessSystemsByPosition(val));
                               }
                            }}
                         >
                            <option value="">-- اختر مسمى وظيفي --</option>
                            {ERP_PRESET_POSITIONS.map(p => (
                               <option key={p.title} value={p.title}>{p.title} ({p.categoryLabel})</option>
                            ))}
                         </select>
                      </div>

                      <div className="space-y-1">
                         <label className="text-xs font-black text-gray-400">أو اكتب المسمى يدوياً:</label>
                         <input 
                           type="text" 
                           placeholder="مثال: فني صيانة عامة، بائع صالة"
                           className="w-full px-4 py-2.5 bg-white border border-gray-150 rounded-xl outline-none font-bold text-xs" 
                           value={newEmployee.position || ''}
                           onChange={(e) => {
                              const pos = e.target.value;
                              setNewEmployee({...newEmployee, position: pos});
                              setSelectedSystems(guessSystemsByPosition(pos));
                           }}
                         />
                      </div>
                   </div>

                   {/* ERP System Assignment Checkboxes */}
                   <div className="bg-blue-50/30 border border-blue-100 p-4 rounded-2xl space-y-3">
                      <span className="text-[10px] font-black text-blue-900 block">توزيع الصلاحيات على الأنظمة التابعة (اضبط حسب رغبتك):</span>
                      <div className="grid grid-cols-2 gap-2 text-[10px] font-extrabold text-gray-700">
                         {[
                           { id: 'manufacturing' as const, label: 'التصنيع والمعامل 🛠️' },
                           { id: 'contracting' as const, label: 'المقاولات والمشاريع 🏗️' },
                           { id: 'sales_inventory' as const, label: 'المبيعات والمخازن 🛒' },
                           { id: 'finance' as const, label: 'المالية والحسابات 💵' }
                         ].map(sys => {
                           const checked = selectedSystems.includes(sys.id);
                           return (
                             <label key={sys.id} className="flex items-center gap-2 bg-white px-3 py-2.5 border rounded-xl cursor-pointer hover:bg-gray-50 transition-all select-none border-gray-150">
                               <input 
                                 type="checkbox"
                                 className="rounded text-blue-600 focus:ring-0 w-4 h-4"
                                 checked={checked}
                                 onChange={() => {
                                   if (checked) {
                                     setSelectedSystems(selectedSystems.filter(x => x !== sys.id));
                                   } else {
                                     setSelectedSystems([...selectedSystems, sys.id]);
                                   }
                                 }}
                               />
                               <span>{sys.label}</span>
                             </label>
                           );
                         })}
                      </div>
                   </div>

                   <div className="space-y-1">
                      <label className="text-xs font-black text-gray-400">نظام دفع واحتساب أجر الموظف:</label>
                       <div className="grid grid-cols-2 lg:grid-cols-3 gap-1.5 mt-1.5 mb-3">
                          {SALARY_TYPES.map(s => {
                             const isSelected = (newEmployee.salaryType || 'monthly') === s.id;
                             return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => setNewEmployee({ ...newEmployee, salaryType: s.id as SalaryType })}
                                  className={`px-3 py-2 border rounded-xl font-bold text-[9.5px] text-center transition-all cursor-pointer ${
                                    isSelected 
                                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-105' 
                                      : 'bg-white text-gray-700 border-gray-150 hover:bg-gray-50'
                                  }`}
                                >
                                   {s.label}
                                </button>
                             );
                          })}
                       </div>

                       <label className="text-xs font-black text-gray-400 mt-2 block font-bold">شرح وإيضاح طريقة سداد الأجر (اختياري)</label>
                       <input 
                         type="text" 
                         placeholder="مثال: 5,000 د.ل لكل متر مربع مُنجز، أو نسبة 33% من أرباح المشروع"
                         className="w-full px-4 py-2.5 bg-gray-50 border border-gray-150 rounded-xl outline-none font-bold text-xs mt-1 mb-3" 
                         value={newEmployee.salaryRateDescription || ''}
                         onChange={(e) => setNewEmployee({...newEmployee, salaryRateDescription: e.target.value})}
                       />

                       <label className="text-xs font-black text-gray-400">{getSalaryTypeDetails(newEmployee.salaryType || 'monthly').placeholder} (د.ل / القيمة الافتراضية)</label>
                      <input 
                        type="number" 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-150 rounded-xl outline-none font-bold text-xs" 
                        value={newEmployee.baseSalary || ''}
                        onChange={(e) => setNewEmployee({...newEmployee, baseSalary: Number(e.target.value)})}
                      />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-500">البنك (اختياري)</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none" 
                            value={newEmployee.bankName}
                            onChange={(e) => setNewEmployee({...newEmployee, bankName: e.target.value})}
                          />
                      </div>
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-500">رقم الحساب</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg outline-none" 
                            value={newEmployee.accountNumber}
                            onChange={(e) => setNewEmployee({...newEmployee, accountNumber: e.target.value})}
                          />
                      </div>
                   </div>
                </div>
                <div className="p-6 bg-gray-50 flex gap-3">
                   <button 
                    onClick={addEmployee}
                    className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100"
                   >
                      حفظ البيانات
                   </button>
                   <button 
                    onClick={() => setIsAddingEmployee(false)}
                    className="flex-1 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold"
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
