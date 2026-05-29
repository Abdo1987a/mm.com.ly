import React, { useState } from 'react';
import { 
  HardHat, 
  Construction, 
  Users, 
  Wallet, 
  PieChart, 
  Plus, 
  Search, 
  MapPin, 
  Building2, 
  Calendar, 
  DollarSign, 
  ArrowUpRight, 
  MoreVertical,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  X,
  FileBarChart,
  Target,
  Pencil,
  Trash2
} from 'lucide-react';
import { 
  Project, 
  Supervisor, 
  PettyCash, 
  ContractingExpenditure, 
  Employee, 
  ChartAccount, 
  FinancialTransaction,
  Treasury,
  LeaseProperty,
  LeaseAgreement,
  getCurrency
} from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { filterEmployeesForContracting } from '../utils/roleMapper';

interface ContractingProps {
  activeSubTab: 'projects' | 'properties' | 'supervisors' | 'petty_cash' | 'reports' | 'supervisor_portal';
  setActiveSubTab: (tab: 'projects' | 'properties' | 'supervisors' | 'petty_cash' | 'reports' | 'supervisor_portal') => void;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  supervisors: Supervisor[];
  setSupervisors: React.Dispatch<React.SetStateAction<Supervisor[]>>;
  pettyCash: PettyCash[];
  setPettyCash: React.Dispatch<React.SetStateAction<PettyCash[]>>;
  expenditures: ContractingExpenditure[];
  setExpenditures: React.Dispatch<React.SetStateAction<ContractingExpenditure[]>>;
  leaseProperties: LeaseProperty[];
  setLeaseProperties: React.Dispatch<React.SetStateAction<LeaseProperty[]>>;
  leaseAgreements: LeaseAgreement[];
  setLeaseAgreements: React.Dispatch<React.SetStateAction<LeaseAgreement[]>>;
  employees: Employee[];
  projectPhases: string[];
  setProjectPhases: React.Dispatch<React.SetStateAction<string[]>>;
  contractingItems: string[];
  setContractingItems: React.Dispatch<React.SetStateAction<string[]>>;
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  selectedActivityId?: string;
  activities?: any[];
}

export function Contracting({
  activeSubTab,
  setActiveSubTab,
  projects,
  setProjects,
  supervisors,
  setSupervisors,
  pettyCash,
  setPettyCash,
  expenditures,
  setExpenditures,
  leaseProperties,
  setLeaseProperties,
  leaseAgreements,
  setLeaseAgreements,
  employees,
  projectPhases,
  setProjectPhases,
  contractingItems,
  setContractingItems,
  accounts,
  setAccounts,
  setFinancialTransactions,
  treasuries,
  setTreasuries,
  selectedActivityId = 'all',
  activities = []
}: ContractingProps) {
  const currency = getCurrency();
  const filteredProjects = selectedActivityId !== 'all'
    ? projects.filter(p => p.activityId === selectedActivityId)
    : projects;

  const filteredSupervisors = selectedActivityId !== 'all'
    ? supervisors.filter(s => s.activityId === selectedActivityId)
    : supervisors;

  const filteredPettyCash = selectedActivityId !== 'all'
    ? pettyCash.filter(pc => pc.activityId === selectedActivityId)
    : pettyCash;

  const filteredExpenditures = selectedActivityId !== 'all'
    ? expenditures.filter(e => e.activityId === selectedActivityId)
    : expenditures;

  const filteredEmployees = selectedActivityId !== 'all'
    ? employees.filter(e => e.activityId === selectedActivityId)
    : employees;

  const [isAddingProject, setIsAddingProject] = useState(false);
  const [isAddingSupervisor, setIsAddingSupervisor] = useState(false);
  const [isEditingSupervisor, setIsEditingSupervisor] = useState(false);
  const [editingSupervisor, setEditingSupervisor] = useState<Supervisor | null>(null);
  const [isAddingPettyCash, setIsAddingPettyCash] = useState(false);
  const [isAddingExpenditure, setIsAddingExpenditure] = useState(false);
  const [isManagingLists, setIsManagingLists] = useState(false);
  
  // Real Estate Rental States
  const [isAddingProperty, setIsAddingProperty] = useState(false);
  const [isAddingAgreement, setIsAddingAgreement] = useState(false);
  const [isCollectingRent, setIsCollectingRent] = useState(false);
  const [isPayingOwner, setIsPayingOwner] = useState(false);
  
  const [selectedPropId, setSelectedPropId] = useState<string>('');
  const [selectedAgreeId, setSelectedAgreeId] = useState<string>('');
  const [selectedTreasury, setSelectedTreasury] = useState<string>('acc_1'); 
  const [transactionAmount, setTransactionAmount] = useState<number>(0);
  const [transactionNote, setTransactionNote] = useState<string>('');
  const [transactionDate, setTransactionDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const [newProp, setNewProp] = useState({
    name: '',
    address: '',
    type: 'company_owned' as 'company_owned' | 'subleased',
    projectId: '',
    clientCost: 0,
    tenantRevenue: 0,
    status: 'available' as 'available' | 'rented' | 'maintenance'
  });

  const [newAgree, setNewAgree] = useState({
    propertyId: '',
    tenantName: '',
    tenantPhone: '',
    rentalAmount: 0,
    periodType: 'monthly' as 'monthly' | 'yearly',
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  });

  const handleAddProperty = () => {
    if (!newProp.name || !newProp.address) return;
    const prop: LeaseProperty = {
      id: `prop-${Date.now()}`,
      name: newProp.name,
      address: newProp.address,
      type: newProp.type,
      projectId: newProp.type === 'subleased' ? newProp.projectId : undefined,
      clientCost: newProp.type === 'subleased' ? Number(newProp.clientCost) : undefined,
      tenantRevenue: Number(newProp.tenantRevenue),
      status: newProp.status,
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };
    
    setLeaseProperties([...leaseProperties, prop]);
    setIsAddingProperty(false);
    setNewProp({
      name: '',
      address: '',
      type: 'company_owned',
      projectId: '',
      clientCost: 0,
      tenantRevenue: 0,
      status: 'available'
    });
  };

  const handleAddAgreement = () => {
    if (!newAgree.propertyId || !newAgree.tenantName || !newAgree.rentalAmount) return;
    const property = leaseProperties.find(p => p.id === newAgree.propertyId);
    if (!property) return;

    const agreement: LeaseAgreement = {
      id: `agree-${Date.now()}`,
      propertyId: newAgree.propertyId,
      propertyName: property.name,
      tenantName: newAgree.tenantName,
      tenantPhone: newAgree.tenantPhone,
      rentalAmount: Number(newAgree.rentalAmount),
      periodType: newAgree.periodType,
      startDate: newAgree.startDate,
      endDate: newAgree.endDate || new Date(new Date(newAgree.startDate).setFullYear(new Date(newAgree.startDate).getFullYear() + 1)).toISOString().split('T')[0],
      status: 'active',
      totalCollected: 0,
      totalCostPaid: property.type === 'subleased' ? 0 : undefined,
      activityId: property.activityId
    };

    setLeaseAgreements([...leaseAgreements, agreement]);
    
    // Auto-update property status to rented
    setLeaseProperties(leaseProperties.map(p => p.id === property.id ? { ...p, status: 'rented' } : p));
    
    setIsAddingAgreement(false);
    setNewAgree({
      propertyId: '',
      tenantName: '',
      tenantPhone: '',
      rentalAmount: 0,
      periodType: 'monthly',
      startDate: new Date().toISOString().split('T')[0],
      endDate: ''
    });
  };

  const handleCollectRent = () => {
    if (!selectedAgreeId || !transactionAmount || !selectedTreasury) return;
    const agreement = leaseAgreements.find(a => a.id === selectedAgreeId);
    if (!agreement) return;

    const amount = Number(transactionAmount);
    
    // acc_14 is 'إيرادات تأجير عقارات'
    const revenueAcc = accounts.find(a => a.id === 'acc_14') || accounts.find(a => a.id === 'acc_13');
    const treasuryAcc = accounts.find(a => a.id === selectedTreasury);

    if (!revenueAcc || !treasuryAcc) {
      alert('نقص حسابات النظام الضرورية!');
      return;
    }

    const txId = `rent-${Date.now()}`;
    const finTx: FinancialTransaction = {
      id: txId,
      date: transactionDate,
      description: `تحصيل إيجار عقار: ${agreement.propertyName} من المستأجر: ${agreement.tenantName}. ملاحظة: ${transactionNote || 'إيراد دوري'}`,
      referenceId: agreement.id,
      referenceType: 'manual',
      totalDebit: amount,
      totalCredit: amount,
      isLinked: true,
      treasuryId: selectedTreasury,
      activityId: agreement.activityId,
      entries: [
        { accountId: treasuryAcc.id, accountName: treasuryAcc.name, debit: amount, credit: 0 },
        { accountId: revenueAcc.id, accountName: revenueAcc.name, debit: 0, credit: amount }
      ]
    };

    setFinancialTransactions(prev => [finTx, ...prev]);
    setAccounts(prev => prev.map(acc => {
      if (acc.id === treasuryAcc.id) return { ...acc, balance: acc.balance + amount };
      if (acc.id === revenueAcc.id) return { ...acc, balance: acc.balance + amount };
      return acc;
    }));
    
    setTreasuries(prev => prev.map(tr => 
      tr.id === selectedTreasury ? { ...tr, balance: tr.balance + amount } : tr
    ));

    setLeaseAgreements(leaseAgreements.map(a => 
      a.id === agreement.id ? { ...a, totalCollected: a.totalCollected + amount } : a
    ));

    setIsCollectingRent(false);
    setTransactionAmount(0);
    setTransactionNote('');
  };

  const handlePayOwnerCommitment = () => {
    if (!selectedAgreeId || !transactionAmount || !selectedTreasury) return;
    const agreement = leaseAgreements.find(a => a.id === selectedAgreeId);
    if (!agreement) return;

    const amount = Number(transactionAmount);

    // acc_15 is 'مصاريف استئجار عقارات من العملاء'
    const expenseAcc = accounts.find(a => a.id === 'acc_15') || accounts.find(a => a.id === 'acc_10');
    const treasuryAcc = accounts.find(a => a.id === selectedTreasury);

    if (!expenseAcc || !treasuryAcc) {
      alert('نقص حسابات النظام الضرورية!');
      return;
    }

    if (treasuryAcc.balance < amount) {
      alert('عفواً، رصيد الخزينة/البنك المحدد غير كافٍ لإتمام عملية الصرف!');
      return;
    }

    const txId = `payowner-${Date.now()}`;
    const finTx: FinancialTransaction = {
      id: txId,
      date: transactionDate,
      description: `دفع التزام إيجار لمالك العقار الأصلي: ${agreement.propertyName}. ملاحظة: ${transactionNote || 'قسط متفق عليه'}`,
      referenceId: agreement.id,
      referenceType: 'manual',
      totalDebit: amount,
      totalCredit: amount,
      isLinked: true,
      treasuryId: selectedTreasury,
      activityId: agreement.activityId,
      entries: [
        { accountId: expenseAcc.id, accountName: expenseAcc.name, debit: amount, credit: 0 },
        { accountId: treasuryAcc.id, accountName: treasuryAcc.name, debit: 0, credit: amount }
      ]
    };

    setFinancialTransactions(prev => [finTx, ...prev]);
    setAccounts(prev => prev.map(acc => {
      if (acc.id === treasuryAcc.id) return { ...acc, balance: acc.balance - amount };
      if (acc.id === expenseAcc.id) return { ...acc, balance: acc.balance + amount };
      return acc;
    }));

    setTreasuries(prev => prev.map(tr => 
      tr.id === selectedTreasury ? { ...tr, balance: tr.balance - amount } : tr
    ));

    setLeaseAgreements(leaseAgreements.map(a => 
      a.id === agreement.id ? { ...a, totalCostPaid: (a.totalCostPaid ?? 0) + amount } : a
    ));

    setIsPayingOwner(false);
    setTransactionAmount(0);
    setTransactionNote('');
  };
  
  const [isSupervisorLoginMode, setIsSupervisorLoginMode] = useState(false);
  const [loggedSupervisor, setLoggedSupervisor] = useState<Supervisor | null>(null);
  const [loginPasscode, setLoginPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [selectedTreasuryId, setSelectedTreasuryId] = useState<string>('');

  const [newProject, setNewProject] = useState<Partial<Project>>({
    name: '',
    client: '',
    location: '',
    budget: 0,
    status: 'planning',
    startDate: new Date().toISOString().split('T')[0]
  });

  const [newSupervisor, setNewSupervisor] = useState<Partial<Supervisor>>({
    name: '',
    phone: '',
    passcode: '',
  });

  const [newPettyCash, setNewPettyCash] = useState<Partial<PettyCash>>({
    supervisorId: '',
    amount: 0,
    description: '',
    date: new Date().toISOString().split('T')[0],
    treasuryId: ''
  });

  const [newExpenditure, setNewExpenditure] = useState<Partial<ContractingExpenditure>>({
    projectId: '',
    amount: 0,
    category: 'materials',
    phase: '',
    itemClause: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    quarter: 1,
    treasuryId: ''
  });

  const [projectSearch, setProjectSearch] = useState('');

  // Auto-activate login mode if using direct supervisor link
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'supervisor' && !loggedSupervisor) {
      setIsSupervisorLoginMode(true);
    }
  }, [loggedSupervisor]);

  const handleAddProject = () => {
    if (!newProject.name || !newProject.client) return;
    const supervisor = supervisors.find(s => s.id === newProject.supervisorId);
    const project: Project = {
      id: Date.now().toString(),
      name: newProject.name!,
      client: newProject.client!,
      location: newProject.location || '',
      budget: Number(newProject.budget),
      spent: 0,
      status: newProject.status as any,
      supervisorId: newProject.supervisorId,
      supervisorName: supervisor?.name,
      startDate: newProject.startDate || new Date().toISOString().split('T')[0],
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };
    setProjects([...projects, project]);
    setIsAddingProject(false);
    setNewProject({ name: '', client: '', location: '', budget: 0, status: 'planning' });
  };

  const handleAddSupervisor = () => {
    if (!newSupervisor.id || !newSupervisor.passcode) return;
    const employee = employees.find(e => e.id === newSupervisor.id);
    if (!employee) return;

    if (supervisors.find(s => s.id === employee.id)) {
      alert('هذا الموظف مُسجل بالفعل كمشرف!');
      return;
    }

    const supervisor: Supervisor = {
      id: employee.id,
      name: employee.name,
      phone: employee.phone,
      passcode: newSupervisor.passcode!,
      activityId: employee.activityId
    };

    // Send SMS Notification
    const appUrl = window.location.origin;
    const directLink = `${appUrl}?mode=supervisor`;
    const message = `مرحباً ${supervisor.name}، تم تفعيل حسابك كمشرف ميداني. يمكنك الدخول للمشاريع عبر الرابط المباشر: ${directLink} باستخدام رمز الدخول: ${supervisor.passcode}`;
    
    fetch('/api/send-sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: supervisor.phone, message })
    }).catch(err => console.error("Failed to send SMS:", err));

    setSupervisors([...supervisors, supervisor]);
    setIsAddingSupervisor(false);
    setNewSupervisor({ id: '', passcode: '' });
  };

  const handleUpdateSupervisor = () => {
    if (!editingSupervisor || !editingSupervisor.id || !editingSupervisor.passcode) return;
    
    setSupervisors(supervisors.map(s => 
      s.id === editingSupervisor.id ? editingSupervisor : s
    ));
    setIsEditingSupervisor(false);
    setEditingSupervisor(null);
  };

  const handleDeleteSupervisor = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المشرف؟ (لن يتم حذف بيانات الموظف الأساسية)')) {
      // Check if they have active projects or petty cash
      const hasActiveProjects = projects.some(p => p.supervisorId === id && p.status === 'active');
      const hasPettyCash = pettyCash.some(pc => pc.supervisorId === id && (pc.remainingAmount ?? pc.amount) > 0);
      
      if (hasActiveProjects || hasPettyCash) {
        alert('لا يمكن حذف المشرف لوجود مشاريع نشطة أو عهدة مالية متبقية بذمته!');
        return;
      }

      setSupervisors(supervisors.filter(s => s.id !== id));
    }
  };

  const handleAddPettyCash = () => {
    if (!newPettyCash.supervisorId || !newPettyCash.amount) return;
    const supervisor = supervisors.find(s => s.id === newPettyCash.supervisorId);
    const amount = Number(newPettyCash.amount);
    const pcId = Date.now().toString();
    const cash: PettyCash = {
      id: pcId,
      supervisorId: newPettyCash.supervisorId!,
      supervisorName: supervisor?.name || '',
      amount: amount,
      spentAmount: 0,
      remainingAmount: amount,
      status: 'pending',
      date: newPettyCash.date || new Date().toISOString().split('T')[0],
      description: newPettyCash.description || '',
      treasuryId: newPettyCash.treasuryId || undefined,
      activityId: supervisor?.activityId
    };

    // --- Financial Integration ---
    const cashAcc = newPettyCash.treasuryId ? accounts.find(a => a.id === newPettyCash.treasuryId) : accounts.find(a => a.id === 'acc_1');
    const fieldPettyAcc = accounts.find(a => a.id === 'acc_12');

    if (!fieldPettyAcc) {
      console.error('Missing system accounts for petty cash');
    } else {
      const isLinked = !!newPettyCash.treasuryId;
      const finTx: FinancialTransaction = {
        id: `pc-${pcId}-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        description: `تسليم عهدة ميدانية للمشرف: ${cash.supervisorName}`,
        referenceId: pcId,
        referenceType: 'manual',
        totalDebit: amount,
        totalCredit: amount,
        isLinked,
        treasuryId: isLinked ? newPettyCash.treasuryId : undefined,
        activityId: supervisor?.activityId,
        entries: [
          { accountId: fieldPettyAcc.id, accountName: fieldPettyAcc.name, debit: amount, credit: 0 },
          { accountId: (cashAcc?.id || 'acc_1'), accountName: (cashAcc?.name || 'الخزينة (الصندوق)'), debit: 0, credit: amount },
        ]
      };
      setFinancialTransactions(prev => [finTx, ...prev]);
      setAccounts(prev => prev.map(acc => {
        if (acc.id === fieldPettyAcc.id) return { ...acc, balance: acc.balance + amount };
        if (acc.id === (cashAcc?.id || 'acc_1')) return { ...acc, balance: acc.balance - amount };
        return acc;
      }));
      if (isLinked) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === newPettyCash.treasuryId ? { ...tr, balance: tr.balance - amount } : tr
        ));
      }
    }
    // ----------------------------

    setPettyCash([cash, ...pettyCash]);
    setIsAddingPettyCash(false);
    setNewPettyCash({ supervisorId: '', amount: 0, description: '' });
  };

  const handleAddExpenditure = () => {
    if (!newExpenditure.projectId || !newExpenditure.amount) return;
    
    const amount = Number(newExpenditure.amount);
    
    // If spending from petty cash, validate balance
    if (newExpenditure.pettyCashId) {
      const selectedPettyCash = pettyCash.find(pc => pc.id === newExpenditure.pettyCashId);
      const balance = selectedPettyCash ? (selectedPettyCash.remainingAmount ?? selectedPettyCash.amount) : 0;
      if (amount > balance) {
        alert(`المبلغ المدخل (${amount.toLocaleString()}) أكبر من الرصيد المتبقي في العهدة (${balance.toLocaleString()})!`);
        return;
      }
    }

    const project = projects.find(p => p.id === newExpenditure.projectId);
    const expId = Date.now().toString();
    const exp: ContractingExpenditure = {
      id: expId,
      projectId: newExpenditure.projectId!,
      projectName: project?.name || '',
      amount: amount,
      category: newExpenditure.category as any,
      phase: newExpenditure.phase,
      itemClause: newExpenditure.itemClause,
      description: newExpenditure.description || '',
      date: newExpenditure.date || new Date().toISOString().split('T')[0],
      quarter: Number(newExpenditure.quarter) as any,
      pettyCashId: newExpenditure.pettyCashId,
      treasuryId: !newExpenditure.pettyCashId ? (newExpenditure.treasuryId || undefined) : undefined,
      activityId: project?.activityId
    };

    // --- Financial Integration ---
    const fieldPettyAcc = accounts.find(a => a.id === 'acc_12');
    const cashAcc = newExpenditure.treasuryId ? accounts.find(a => a.id === newExpenditure.treasuryId) : accounts.find(a => a.id === 'acc_1'); 
    const expenseAcc = accounts.find(a => a.id === 'acc_10'); // General/Other Expense for now

    if (!expenseAcc || !fieldPettyAcc) {
      console.error('Missing system accounts for expenditure');
    } else {
      const isLinked = exp.pettyCashId ? true : !!newExpenditure.treasuryId;
      const sourceAccId = exp.pettyCashId ? fieldPettyAcc.id : (cashAcc?.id || 'acc_1');
      const sourceAccName = exp.pettyCashId ? fieldPettyAcc.name : (cashAcc?.name || 'الخزينة (الصندوق)');

      const finTx: FinancialTransaction = {
        id: `exp-${expId}-${Date.now()}`,
        date: exp.date,
        description: `مصروفات مشروع: ${exp.projectName} - ${exp.category} - ${exp.description}`,
        referenceId: expId,
        referenceType: 'manual',
        totalDebit: amount,
        totalCredit: amount,
        isLinked,
        treasuryId: isLinked && !exp.pettyCashId ? newExpenditure.treasuryId : undefined,
        activityId: project?.activityId,
        entries: [
          { accountId: expenseAcc.id, accountName: expenseAcc.name, debit: amount, credit: 0 },
          { accountId: sourceAccId, accountName: sourceAccName, debit: 0, credit: amount },
        ]
      };
      setFinancialTransactions(prev => [finTx, ...prev]);
      setAccounts(prev => prev.map(acc => {
        if (acc.id === expenseAcc.id) return { ...acc, balance: acc.balance + amount };
        if (acc.id === sourceAccId) return { ...acc, balance: acc.balance - amount };
        return acc;
      }));
      if (isLinked && !exp.pettyCashId && newExpenditure.treasuryId) {
        setTreasuries(prev => prev.map(tr => 
          tr.id === newExpenditure.treasuryId ? { ...tr, balance: tr.balance - amount } : tr
        ));
      }
    }
    // ----------------------------

    // Update project spent amount
    setProjects(projects.map(p => 
      p.id === exp.projectId ? { ...p, spent: (p.spent || 0) + exp.amount } : p
    ));

    // Update petty cash balance if linked
    if (exp.pettyCashId) {
      setPettyCash(pettyCash.map(pc => {
        if (pc.id === exp.pettyCashId) {
          const newSpent = pc.spentAmount + exp.amount;
          const newRemaining = pc.remainingAmount - exp.amount;
          return {
            ...pc,
            spentAmount: newSpent,
            remainingAmount: newRemaining,
            status: newRemaining <= 0 ? 'settled' : pc.status
          };
        }
        return pc;
      }));
    }

    setExpenditures([exp, ...expenditures]);
    setIsAddingExpenditure(false);
    setNewExpenditure({
      projectId: '',
      amount: 0,
      category: 'materials',
      phase: '',
      itemClause: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      quarter: 1
    });
  };

  const currentQuarter = Math.floor((new Date().getMonth() + 3) / 3);

  const getQuarterlyStats = (q: 1 | 2 | 3 | 4) => {
    return expenditures
      .filter(e => e.quarter === q)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const handleSupervisorLogin = () => {
    const supervisor = supervisors.find(s => s.passcode === loginPasscode);
    if (supervisor) {
      setLoggedSupervisor(supervisor);
      setIsSupervisorLoginMode(false);
      setLoginPasscode('');
      setLoginError('');
      // Force sub tab for supervisor
      setActiveSubTab('petty_cash');
    } else {
      setLoginError('رمز الدخول غير صحيح');
    }
  };

  const handleSupervisorLogout = () => {
    setLoggedSupervisor(null);
    setActiveSubTab('projects');
  };

  if (loggedSupervisor) {
    const activePettyCash = pettyCash.find(pc => pc.supervisorId === loggedSupervisor.id && (pc.remainingAmount ?? pc.amount) > 0);
    
    return (
      <div className="space-y-6 text-right" dir="rtl">
        <div className="flex justify-between items-center bg-gray-900 text-white p-6 rounded-3xl shadow-xl">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center font-black text-xl">
                {loggedSupervisor.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-black">{loggedSupervisor.name}</h2>
                <p className="text-xs text-blue-300 font-bold">بوابة المشرف الميداني</p>
              </div>
           </div>
           <button 
            onClick={handleSupervisorLogout}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-colors"
           >
             تسجيل الخروج
           </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col justify-center items-center text-center space-y-4">
              <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center">
                 <Wallet size={40} />
              </div>
              <div>
                 <p className="text-gray-400 font-bold text-sm">الرصيد المتاح حالياً</p>
                 <p className="text-4xl font-black font-sans text-gray-900">
                    {(activePettyCash ? (activePettyCash.remainingAmount ?? activePettyCash.amount) : 0).toLocaleString()}
                    <span className="text-sm mr-2 opacity-50">{currency}</span>
                 </p>
              </div>
              {!activePettyCash && (
                <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl flex items-center gap-2 text-sm font-bold">
                  <AlertCircle size={18} />
                  لا يوجد رصيد كافٍ في عهدتك حالياً
                </div>
              )}
           </div>

           <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-100 flex flex-col justify-between">
              <div>
                <h3 className="text-2xl font-black mb-2">تسجيل منصرف جديد</h3>
                <p className="text-blue-100 text-sm font-bold">قم بتعبئة بيانات الصرف من العهدة المباشرة</p>
              </div>
              <button 
                onClick={() => {
                  if (!activePettyCash) {
                    alert('لا يمكنك الصرف لعدم وجود رصيد متبقي في العهدة!');
                    return;
                  }
                  setNewExpenditure({ ...newExpenditure, pettyCashId: activePettyCash.id });
                  setIsAddingExpenditure(true);
                }}
                disabled={!activePettyCash}
                className="mt-8 w-full py-5 bg-white text-blue-600 rounded-2xl font-black text-xl shadow-lg hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:hover:scale-100"
              >
                بـدء عملية الصرف
              </button>
           </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
           <h3 className="text-xl font-black mb-6">آخر العمليات التي قمت بها</h3>
           <div className="space-y-4">
              {expenditures.filter(e => e.pettyCashId && pettyCash.find(pc => pc.id === e.pettyCashId)?.supervisorId === loggedSupervisor.id).length === 0 ? (
                <p className="text-center py-10 text-gray-400 font-bold italic">لا توجد عمليات صرف مسجلة بعد</p>
              ) : (
                expenditures
                  .filter(e => e.pettyCashId && pettyCash.find(pc => pc.id === e.pettyCashId)?.supervisorId === loggedSupervisor.id)
                  .map(exp => (
                    <div key={exp.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-rose-500 shadow-sm">
                             <ArrowUpRight size={20} />
                          </div>
                          <div>
                             <p className="font-black text-gray-900">{exp.description}</p>
                             <p className="text-xs text-gray-400 font-bold">{exp.projectName} • {exp.date}</p>
                          </div>
                       </div>
                       <p className="font-black font-sans text-rose-600 text-lg">-{exp.amount.toLocaleString()} <span className="text-[10px] opacity-60">{currency}</span></p>
                    </div>
                  ))
              )}
           </div>
        </div>
        
        {/* Modals needed for supervisor view */}
        <AnimatePresence>
          {isAddingExpenditure && (
            <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
               <motion.div 
                 initial={{ scale: 0.9, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 exit={{ scale: 0.9, opacity: 0 }}
                 className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
               >
                  <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-rose-600 text-white">
                     <h3 className="font-black text-2xl">تسجيل منصرف من العهدة</h3>
                     <button onClick={() => setIsAddingExpenditure(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
                  </div>
                  <div className="p-8 grid grid-cols-2 gap-5">
                     <div className="space-y-1 col-span-2">
                         <label className="text-xs font-bold text-gray-400">المشروع المستفيد</label>
                         <select 
                           className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                           value={newExpenditure.projectId}
                           onChange={(e) => setNewExpenditure({...newExpenditure, projectId: e.target.value})}
                         >
                           <option value="">اختر المشروع...</option>
                           {filteredProjects.map(p => (
                             <option key={p.id} value={p.id}>{p.name}</option>
                           ))}
                         </select>
                     </div>
                     
                     <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-400">المبلغ</label>
                        <input 
                          type="number"
                          className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                          value={newExpenditure.amount || ''}
                          onChange={(e) => setNewExpenditure({...newExpenditure, amount: Number(e.target.value)})}
                        />
                     </div>
                     <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-400">فئة المنصرف</label>
                        <select 
                                 className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                                 value={newExpenditure.category}
                                 onChange={(e) => setNewExpenditure({...newExpenditure, category: e.target.value as any})}
                              >
                                 <option value="materials">مواد بناء</option>
                                 <option value="labor">أجور عمال</option>
                                 <option value="equipment">تأجير معدات</option>
                                 <option value="other">أخرى</option>
                              </select>
                     </div>
                     <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-400">الربع المالي</label>
                        <select 
                           className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                           value={newExpenditure.quarter}
                           onChange={(e) => setNewExpenditure({...newExpenditure, quarter: Number(e.target.value) as any})}
                        >
                           <option value="1">الربع الأول Q1</option>
                           <option value="2">الربع الثاني Q2</option>
                           <option value="3">الربع الثالث Q3</option>
                           <option value="4">الربع الرابع Q4</option>
                        </select>
                     </div>
                     <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-400">التاريخ</label>
                        <input 
                          type="date"
                          className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                          value={newExpenditure.date}
                          onChange={(e) => setNewExpenditure({...newExpenditure, date: e.target.value})}
                        />
                     </div>
                     <div className="space-y-1 col-span-2">
                         <label className="text-xs font-bold text-gray-400">البيان / الوصـف</label>
                         <input 
                          className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                          value={newExpenditure.description}
                          onChange={(e) => setNewExpenditure({...newExpenditure, description: e.target.value})}
                        />
                     </div>
                  </div>
                  <div className="p-8 bg-gray-50 flex gap-4">
                     <button 
                      onClick={handleAddExpenditure}
                      className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-black"
                     >
                        تسجيل المصروف
                     </button>
                  </div>
               </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-right" dir="rtl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة المقاولات والمشاريع</h1>
          <p className="text-gray-500 mt-1">المتابعة الميدانية، إدارة العهد، ورقابة التكاليف الربعية</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsManagingLists(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold hover:bg-indigo-100 transition-colors shadow-sm"
          >
            إدارة البنود والمراحل
          </button>
          <button 
            onClick={() => setIsSupervisorLoginMode(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors shadow-sm"
          >
            <Target size={18} />
            بوابة المشرف
          </button>
          <button 
            onClick={() => setIsAddingExpenditure(true)}
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 transition-colors shadow-sm"
          >
            <DollarSign size={18} />
            تسجيل مصروفات
          </button>
          <button 
            onClick={() => setIsAddingProject(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Construction size={18} />
            مشروع جديد
          </button>
        </div>
      </div>

      <div className="flex border-b border-gray-200 bg-white rounded-t-2xl px-4 overflow-x-auto no-scrollbar">
        {[
          { id: 'projects', label: 'المشاريع والمقاولات', icon: Construction },
          { id: 'properties', label: 'إدارة وتأجير العقارات', icon: Building2 },
          { id: 'supervisors', label: 'المشرفين الميدانيين', icon: Users },
          { id: 'petty_cash', label: 'العهد المالية', icon: Wallet },
          { id: 'reports', label: 'التقارير المالية والتحليلية', icon: PieChart },
          { id: 'supervisor_portal', label: 'بوابة المشرفين', icon: Target }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-6 py-4 font-bold text-sm transition-colors relative flex items-center gap-2 whitespace-nowrap ${activeSubTab === tab.id ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <tab.icon size={18} />
            {tab.label}
            {activeSubTab === tab.id && <motion.div layoutId="contracting-tab" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" />}
          </button>
        ))}
      </div>

      <div className="animate-in fade-in slide-in-from-top-2 duration-300">
        {activeSubTab === 'projects' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
              <Search className="text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="بحث عن مشروع..." 
                className="flex-1 outline-none text-sm font-bold"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProjects.filter(p => p.name.includes(projectSearch)).map(project => (
                <div key={project.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm group hover:shadow-xl transition-all">
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                      <Construction size={24} />
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black ${
                      project.status === 'active' ? 'bg-green-100 text-green-700' :
                      project.status === 'planning' ? 'bg-amber-100 text-amber-700' :
                      project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {project.status === 'active' ? 'نشط' : 
                       project.status === 'planning' ? 'تخطيط' : 
                       project.status === 'completed' ? 'مكتمل' : 'متوقف'}
                    </span>
                  </div>
                  
                  <h3 className="font-black text-xl text-gray-900 mb-2">{project.name}</h3>
                  <p className="text-sm text-gray-500 font-bold mb-4 flex items-center gap-1">
                    <Building2 size={14} /> {project.client}
                  </p>
                  
                  <div className="space-y-4">
                     <div className="flex justify-between items-end text-sm">
                        <span className="text-gray-400 font-bold">الميزانية: <span className="font-sans text-gray-900">{(project.budget/1000000).toFixed(1)}M</span></span>
                        <span className="text-blue-600 font-black font-sans">%{((project.spent / project.budget) * 100 || 0).toFixed(1)}</span>
                     </div>
                     <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(project.spent / project.budget) * 100}%` }}
                          className="h-full bg-blue-600 rounded-full"
                        />
                     </div>
                     <div className="pt-4 border-t border-gray-50 flex items-center justify-between text-xs font-bold text-gray-400">
                        <div className="flex items-center gap-1"><Calendar size={12} /> {project.startDate}</div>
                        <div className="flex items-center gap-1"><MapPin size={12} /> {project.location || 'غير محدد'}</div>
                     </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'properties' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300" dir="rtl">
            {/* KPI Cards for Real Estate */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="text-right">
                  <p className="text-xs font-black text-gray-400 mb-1">إجمالي العقارات</p>
                  <h3 className="font-sans text-2xl font-black text-gray-900">{leaseProperties.length}</h3>
                  <p className="text-[10px] text-gray-400 font-bold mt-1">عقارات مدرجة بالمحفظة</p>
                </div>
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                  <Building2 size={24} />
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="text-right">
                  <p className="text-xs font-black text-gray-400 mb-1">مستأجرة من زبائن</p>
                  <h3 className="font-sans text-2xl font-black text-amber-600">{leaseProperties.filter(p => p.type === 'subleased').length}</h3>
                  <p className="text-[10px] text-gray-400 font-bold mt-1">مستأجرة لإعادة الاستثمار</p>
                </div>
                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                  <HardHat size={24} />
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="text-right">
                  <p className="text-xs font-black text-gray-400 mb-1">نسبة الإشغال</p>
                  <h3 className="font-sans text-2xl font-black text-emerald-600">
                    {leaseProperties.length > 0 
                      ? `${((leaseProperties.filter(p => p.status === 'rented').length / leaseProperties.length) * 100).toFixed(0)}%`
                      : '0%'
                    }
                  </h3>
                  <p className="text-[10px] text-gray-400 font-bold mt-1">
                    {leaseProperties.filter(p => p.status === 'rented').length} من أصل {leaseProperties.length} مؤجرة للغير
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <CheckCircle2 size={24} />
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="text-right">
                  <p className="text-xs font-black text-gray-400 mb-1">العوائد الشهرية المتوقعة</p>
                  <h3 className="font-sans text-2xl font-black text-purple-600 font-bold">
                    {(leaseProperties.reduce((acc, p) => acc + (p.status === 'rented' ? p.tenantRevenue : 0), 0)).toLocaleString('ar-EG')} {currency}
                  </h3>
                  <p className="text-[10px] text-purple-500 font-bold mt-1">
                    صافي الأرباح المتوقعة: {(
                      leaseProperties.reduce((acc, p) => acc + (p.status === 'rented' ? p.tenantRevenue - (p.clientCost || 0) : 0), 0)
                    ).toLocaleString('ar-EG')} {currency}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
                  <DollarSign size={24} />
                </div>
              </div>
            </div>

            {/* Quick action controllers */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
              <div className="text-right">
                <h4 className="font-black text-base text-gray-800">إدارة الأصول العقارية والإيجارات</h4>
                <p className="text-xs text-gray-400 font-bold">تسجيل العقارات المستثمرة، العقارات المملوكة، تحصيل الإيجارات ومصاريف الشراء</p>
              </div>
              <div className="flex items-center gap-2 self-stretch sm:self-auto" dir="ltr">
                <button
                  onClick={() => setIsAddingAgreement(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all text-xs shadow-sm cursor-pointer"
                >
                  <Plus size={16} />
                  عقد إيجار جديد
                </button>
                <button
                  onClick={() => setIsAddingProperty(true)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all text-xs shadow-sm cursor-pointer"
                >
                  <Plus size={16} />
                  إدراج عقار جديد
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Leased Properties List */}
              <div className="lg:col-span-12 xl:col-span-7 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                  <h3 className="font-black text-lg text-gray-900">المحفظة العقارية (قائمة العقارات)</h3>
                  <span className="text-xs bg-blue-105 text-blue-700 px-3 py-1 rounded-full font-black">
                    {leaseProperties.length} أصل عقاري
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {leaseProperties.map(property => {
                    const activeContract = leaseAgreements.find(a => a.propertyId === property.id && a.status === 'active');
                    return (
                      <div key={property.id} className="p-5 rounded-2xl border border-gray-150 bg-gray-50/50 hover:bg-white transition-all hover:shadow-md flex flex-col justify-between text-right" dir="rtl">
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-3">
                            <span className={`text-[10px] px-2 py-0.5 rounded-md font-black ${
                              property.type === 'company_owned' 
                                ? 'bg-indigo-100 text-indigo-700' 
                                : 'bg-amber-100 text-amber-700'
                            }`}>
                              {property.type === 'company_owned' ? 'مملوك للشركة' : 'مستأجر للاستثمار'}
                            </span>

                            <span className={`text-[10px] px-2 py-0.5 rounded-md font-black ${
                              property.status === 'rented' 
                                ? 'bg-emerald-100 text-emerald-700' 
                                : property.status === 'available'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-rose-100 text-rose-700'
                            }`}>
                              {property.status === 'rented' ? 'مؤجر حالياً' : property.status === 'available' ? 'شاغر ومتاح' : 'صيانة وتشطيب'}
                            </span>
                          </div>

                          <h4 className="font-black text-base text-gray-950 mb-1">{property.name}</h4>
                          <p className="text-xs text-gray-500 font-bold mb-4 flex items-center gap-1">
                            <MapPin size={12} className="text-gray-400" />
                            {property.address}
                          </p>

                          {property.projectId && (
                            <div className="mb-4 text-xs font-bold text-gray-500 bg-blue-50/70 p-2 rounded-xl flex items-center gap-1.5" dir="rtl">
                              <Construction size={14} className="text-blue-600" />
                              <span>المشروع المشطب:</span>
                              <span className="text-blue-700 text-[11px] truncate font-black">
                                {projects.find(p => p.id === property.projectId)?.name || 'تحت المقاولة'}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="border-t border-gray-100 pt-3 mt-3 grid grid-cols-2 gap-2 text-xs">
                          {property.clientCost !== undefined && (
                            <div className="bg-amber-50/50 p-2 rounded-xl text-right">
                              <span className="text-[10px] text-gray-400 font-semibold block">تكلفة المالك</span>
                              <span className="font-sans font-black text-amber-700">{(property.clientCost).toLocaleString()} {currency}/ش</span>
                            </div>
                          )}
                          <div className={`${property.clientCost !== undefined ? 'bg-emerald-50/50' : 'col-span-2 bg-emerald-50/50 text-center'} p-2 rounded-xl text-right`}>
                            <span className="text-[10px] text-gray-400 font-semibold block">الإيجار المطلوب</span>
                            <span className="font-sans font-black text-emerald-700 font-bold">{(property.tenantRevenue).toLocaleString()} {currency}/ش</span>
                          </div>
                        </div>

                        {activeContract && (
                          <div className="bg-gray-100/60 p-2 rounded-xl mt-3 text-right">
                            <span className="text-[10px] text-gray-400 font-bold block">المستأجر الحالي:</span>
                            <span className="text-xs text-gray-800 font-black">{activeContract.tenantName}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Leases and Collected/Paid Ledger */}
              <div className="lg:col-span-12 xl:col-span-5 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                  <h3 className="font-black text-lg text-gray-900">عقود الإيجار النشطة والتسويات المالية</h3>
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-black">
                    {leaseAgreements.length} عقد
                  </span>
                </div>

                <div className="space-y-4">
                  {leaseAgreements.map(agreement => {
                    const linkedProperty = leaseProperties.find(p => p.id === agreement.propertyId);
                    const isSubleased = linkedProperty?.type === 'subleased';
                    return (
                      <div key={agreement.id} className="p-4 border border-gray-150 hover:border-gray-300 rounded-2xl bg-white space-y-4 shadow-sm relative text-right" dir="rtl">
                        <div className="flex justify-between items-start gap-2">
                          <div className="text-right">
                            <h4 className="font-black text-sm text-gray-900">{agreement.tenantName}</h4>
                            <p className="text-[11px] text-gray-400 font-bold">عقار: {agreement.propertyName}</p>
                            <p className="text-[10px] text-gray-400 font-semibold">تاريخ التعاقد: {agreement.startDate} إلى {agreement.endDate}</p>
                          </div>
                          <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-lg font-black shrink-0 font-sans">
                            {(agreement.rentalAmount).toLocaleString()} {currency}
                          </span>
                        </div>

                        {/* Accounting Status indicator */}
                        <div className="p-3 bg-gray-50 rounded-2xl space-y-2 text-xs">
                          <div className="flex justify-between font-bold">
                            <span className="text-gray-500">مقبوضات المستأجر:</span>
                            <span className="font-sans text-emerald-600 font-black">{(agreement.totalCollected).toLocaleString()} {currency}</span>
                          </div>
                          {isSubleased && (
                            <div className="flex justify-between font-bold border-t border-gray-100 pt-2">
                              <span className="text-gray-500">مدفوعات لمالك العقار الأصلي:</span>
                              <span className="font-sans text-amber-600 font-black">{(agreement.totalCostPaid ?? 0).toLocaleString()} {currency}</span>
                            </div>
                          )}
                        </div>

                        {/* Fast actions on lease */}
                        <div className="flex gap-2 pt-2 border-t border-gray-100">
                          <button
                            onClick={() => {
                              setSelectedAgreeId(agreement.id);
                              setSelectedTreasury('acc_1');
                              setTransactionAmount(agreement.rentalAmount);
                              setIsCollectingRent(true);
                            }}
                            className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                          >
                            <DollarSign size={14} />
                            تحصيل إيجار
                          </button>
                          {isSubleased && (
                            <button
                              onClick={() => {
                                setSelectedAgreeId(agreement.id);
                                setSelectedTreasury('acc_1');
                                setTransactionAmount(linkedProperty?.clientCost || 0);
                                setIsPayingOwner(true);
                              }}
                              className="flex-1 py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <Wallet size={14} />
                              دفع للمالك
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {leaseAgreements.length === 0 && (
                    <div className="p-12 text-center text-gray-400 font-bold border-2 border-dashed border-gray-100 rounded-3xl">
                      لا توجد عقود تأجير نشطة مسجلة حالياً.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'supervisors' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <button 
              onClick={() => setIsAddingSupervisor(true)}
              className="bg-gray-50 border-2 border-dashed border-gray-200 p-8 rounded-3xl flex flex-col items-center justify-center gap-4 text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-all group"
            >
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <Plus size={32} />
              </div>
              <span className="font-black">إضافة مشرف مـيداني</span>
            </button>
            {filteredSupervisors.map(sup => (
              <div key={sup.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                  <Users size={32} />
                </div>
                <div className="flex-1">
                  <h4 className="font-black text-lg text-gray-900">{sup.name}</h4>
                  <p className="text-sm font-bold text-gray-400 font-sans">{sup.phone}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setEditingSupervisor({...sup});
                      setIsEditingSupervisor(true);
                    }}
                    className="p-2 text-gray-300 hover:text-blue-600 transition-colors"
                    title="تعديل"
                  >
                    <Pencil size={20} />
                  </button>
                  <button 
                    onClick={() => handleDeleteSupervisor(sup.id)}
                    className="p-2 text-gray-300 hover:text-rose-600 transition-colors"
                    title="حذف"
                  >
                    <Trash2 size={20} />
                  </button>
                  <button className="p-2 text-gray-300 hover:text-blue-600 transition-colors">
                    <Briefcase size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSubTab === 'petty_cash' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <h3 className="text-xl font-black flex items-center gap-3">
                   <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Wallet size={24} /></div>
                   سجل العهد المالية
                </h3>
                <button 
                  onClick={() => setIsAddingPettyCash(true)}
                  className="px-6 py-3 bg-amber-600 text-white rounded-2xl font-black flex items-center gap-2 hover:bg-amber-700 shadow-xl shadow-amber-100"
                >
                  <Plus size={20} />
                  إصدار عهدة جديدة
                </button>
            </div>
            
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
               <table className="w-full text-right border-collapse">
                  <thead className="bg-gray-50">
                     <tr>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">المشرف المسلم</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">مبلغ العهدة</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">المنصرف</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">المتبقي</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">التاريخ</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">الحالة</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">إجراء</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredPettyCash.map(pc => (
                      <tr key={pc.id} className="hover:bg-gray-50/50 transition-colors">
                         <td className="px-6 py-4">
                            <div className="font-black text-gray-900">{pc.supervisorName}</div>
                            <div className="text-[10px] text-gray-400 font-bold">{pc.description}</div>
                         </td>
                         <td className="px-6 py-4 font-black font-sans text-gray-900">{pc.amount.toLocaleString()}</td>
                         <td className="px-6 py-4 font-black font-sans text-rose-600">{(pc.spentAmount || 0).toLocaleString()}</td>
                         <td className="px-6 py-4 font-black font-sans text-blue-600">{(pc.remainingAmount ?? pc.amount).toLocaleString()}</td>
                         <td className="px-6 py-4 text-xs text-gray-400 font-sans">{pc.date}</td>
                         <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black ${
                              pc.status === 'approved' ? 'bg-green-100 text-green-700' :
                              pc.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                              pc.status === 'settled' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {pc.status === 'approved' ? 'معتمد' : 
                               pc.status === 'pending' ? 'بانتظار الصرف' : 
                               pc.status === 'settled' ? 'تمت التصفية' : 'ملغي'}
                            </span>
                         </td>
                         <td className="px-6 py-4">
                            <div className="flex justify-center">
                               {pc.remainingAmount > 0 && (
                                 <button 
                                   onClick={() => {
                                     setNewExpenditure({ ...newExpenditure, pettyCashId: pc.id });
                                     setIsAddingExpenditure(true);
                                   }}
                                   className="p-2 text-rose-600 bg-rose-50 rounded-xl hover:bg-rose-100 transition-colors"
                                   title="صرف من العهدة"
                                 >
                                    <ArrowUpRight size={18} />
                                 </button>
                               )}
                            </div>
                         </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
            </div>
          </div>
        )}

        {activeSubTab === 'reports' && (
          <div className="space-y-8">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map(q => (
                  <div key={q} className={`p-6 rounded-3xl border shadow-sm transition-all ${q === currentQuarter ? 'bg-blue-600 text-white border-blue-600 ring-4 ring-blue-50' : 'bg-white text-gray-900 border-gray-100'}`}>
                     <div className="flex justify-between items-start mb-4">
                        <div className={`p-3 rounded-2xl ${q === currentQuarter ? 'bg-white/20' : 'bg-blue-50 text-blue-600'}`}>
                           <PieChart size={24} />
                        </div>
                        <span className="text-[10px] font-black opacity-60">الربع {q}</span>
                     </div>
                     <p className="text-xs font-bold opacity-70 mb-1">إجمالي المنصرف</p>
                     <p className="text-2xl font-black font-sans">
                        {getQuarterlyStats(q as any).toLocaleString()}
                        <span className="text-xs mr-1 opacity-70">{currency}</span>
                     </p>
                  </div>
                ))}
             </div>

             <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                   <h3 className="text-2xl font-black flex items-center gap-3">
                      <FileBarChart size={32} className="text-blue-600" />
                      تفاصيل المصروفات الربعية
                   </h3>
                </div>

                <div className="bg-gray-50 rounded-3xl border border-gray-100 overflow-hidden">
                   <table className="w-full text-right border-collapse">
                      <thead className="bg-white">
                         <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 capitalize">المشروع</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 capitalize">المبلغ</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 capitalize">الفئة</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 capitalize">الربع</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 capitalize">التاريخ</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredExpenditures.map(exp => (
                          <tr key={exp.id} className="hover:bg-white transition-colors">
                             <td className="px-6 py-4">
                                <div className="font-black">{exp.projectName}</div>
                                {exp.phase && <div className="text-[10px] text-blue-500 font-bold">{exp.phase}</div>}
                             </td>
                             <td className="px-6 py-4 font-black font-sans text-rose-600">{exp.amount.toLocaleString()} {currency}</td>
                             <td className="px-6 py-4">
                                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold block mb-1">
                                   {exp.category === 'materials' ? 'مواد بناء' : 
                                    exp.category === 'labor' ? 'أجور عمال' :
                                    exp.category === 'equipment' ? 'تأجير معدات' : 'أخرى'}
                                </span>
                                {exp.itemClause && <span className="text-[10px] text-indigo-600 font-bold">بند: {exp.itemClause}</span>}
                             </td>
                             <td className="px-6 py-4 font-bold text-blue-600">Q{exp.quarter}</td>
                             <td className="px-6 py-4 text-xs text-gray-400 font-sans">{exp.date}</td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                </div>
             </div>
          </div>
        )}

        {activeSubTab === 'supervisor_portal' && (
          <div className="max-w-md mx-auto bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="p-8 border-b border-gray-50 bg-gray-900 text-white text-center">
               <div className="w-16 h-16 bg-blue-500 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                  <Target size={32} />
               </div>
               <h3 className="font-black text-2xl">بوابة تسجيل دخول المشرفين</h3>
               <p className="text-blue-200 text-xs mt-1">يرجى تسجيل الدخول للوصول إلى إدارة العهد والمصروفات الميدانية</p>
            </div>
            
            <div className="p-8 space-y-6 text-right" dir="rtl">
               <div className="space-y-2">
                  <label className="text-xs font-black text-gray-400 pr-2">أدخل الرمز السري الخاص بك (المكون من 4 أرقام):</label>
                  <input 
                    type="password"
                    maxLength={4}
                    className="w-full px-5 py-6 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-black text-center text-3xl tracking-[1.5em] font-sans focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all text-gray-900 placeholder:text-gray-300"
                    value={loginPasscode}
                    onChange={(e) => setLoginPasscode(e.target.value.replace(/[^0-9]/g, ''))}
                    onKeyDown={(e) => e.key === 'Enter' && handleSupervisorLogin()}
                    placeholder="••••"
                  />
                  {loginError && <p className="text-rose-500 text-xs font-black text-center mt-2">{loginError}</p>}
               </div>

               <button 
                 onClick={handleSupervisorLogin}
                 className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-lg shadow-lg shadow-blue-100 transition-all cursor-pointer"
               >
                  تأكيـد الرمز وتسجيل الدخول
               </button>

               <div className="border-t border-gray-100 pt-5 mt-5">
                 <h4 className="text-xs font-black text-gray-400 mb-3 block">المشرفون المسجلون بالنظام:</h4>
                 <div className="space-y-2 text-right">
                   {supervisors.map(sup => (
                     <div key={sup.id} className="flex justify-between items-center bg-gray-50/70 p-3 rounded-xl border border-gray-100">
                       <div className="flex items-center gap-2">
                         <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-black text-xs font-sans">
                           {sup.name.charAt(0)}
                         </div>
                         <div className="text-right">
                           <span className="text-xs font-black text-gray-800 block">{sup.name}</span>
                           <span className="text-[10px] text-gray-400 font-bold">{sup.phone || 'بدون هاتف'}</span>
                         </div>
                       </div>
                       <span className="text-[10px] bg-indigo-50 text-indigo-600 font-black px-2 py-0.5 rounded">مشرف ميداني</span>
                     </div>
                   ))}
                   {supervisors.length === 0 && (
                     <p className="text-xs text-gray-400 text-center font-bold">يرجى تسجيل المشرفين أولاً في تبويب "إدارة المشرفين".</p>
                   )}
                 </div>
               </div>
            </div>
          </div>
        )}
      </div>

      {/* Supervisor Login Modal */}
      <AnimatePresence>
        {isSupervisorLoginMode && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 bg-gray-900 text-white text-center">
                   <div className="w-16 h-16 bg-blue-500 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                      <Target size={32} />
                   </div>
                   <h3 className="font-black text-2xl">بوابة المشرفين</h3>
                   <p className="text-blue-200 text-sm mt-1">أدخل رمز الدخول الخاص بك للمتابعة</p>
                </div>
                <div className="p-8 space-y-6">
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-400 pr-2">رمز الدخول السري</label>
                      <input 
                        type="password"
                        className="w-full px-5 py-6 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-black text-center text-3xl tracking-[1em] font-sans focus:ring-4 focus:ring-blue-50 transition-all"
                        value={loginPasscode}
                        onChange={(e) => setLoginPasscode(e.target.value.replace(/[^0-9]/g, ''))}
                        onKeyDown={(e) => e.key === 'Enter' && handleSupervisorLogin()}
                        placeholder="••••"
                      />
                      {loginError && <p className="text-rose-500 text-xs font-black text-center mt-2">{loginError}</p>}
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setIsSupervisorLoginMode(false)}
                        className="py-4 bg-gray-100 text-gray-600 rounded-2xl font-black"
                      >
                         إلغاء
                      </button>
                      <button 
                        onClick={handleSupervisorLogin}
                        className="py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-100"
                      >
                         تسـجيل الدخول
                      </button>
                   </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Project Modal */}
      <AnimatePresence>
        {isAddingProject && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-blue-600 text-white">
                   <h3 className="font-black text-2xl">تسجيل مشروع إنشائي</h3>
                   <button onClick={() => setIsAddingProject(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
                </div>
                <div className="p-8 space-y-5">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 pr-2">اسم المشروع</label>
                          <input 
                            type="text" 
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                            value={newProject.name}
                            onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                          />
                      </div>
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 pr-2">العميل / المالك</label>
                          <input 
                            type="text" 
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                            value={newProject.client}
                            onChange={(e) => setNewProject({...newProject, client: e.target.value})}
                          />
                      </div>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 pr-2">موقع العمل</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        value={newProject.location}
                        onChange={(e) => setNewProject({...newProject, location: e.target.value})}
                      />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 pr-2">الميزانية التقديرية</label>
                          <input 
                            type="number" 
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                            value={newProject.budget || ''}
                            onChange={(e) => setNewProject({...newProject, budget: Number(e.target.value)})}
                          />
                      </div>
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 pr-2">المشرف المسؤول</label>
                          <select 
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                            value={newProject.supervisorId || ''}
                            onChange={(e) => setNewProject({...newProject, supervisorId: e.target.value})}
                          >
                             <option value="">-- اختر مشرفاً --</option>
                             {filteredSupervisors.map(sup => (
                               <option key={sup.id} value={sup.id}>{sup.name}</option>
                             ))}
                          </select>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 pr-2">تاريخ البدء</label>
                          <input 
                            type="date" 
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                            value={newProject.startDate}
                            onChange={(e) => setNewProject({...newProject, startDate: e.target.value})}
                          />
                      </div>
                   </div>
                </div>
                <div className="p-8 bg-gray-50 flex gap-4">
                   <button 
                    onClick={handleAddProject}
                    className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
                   >
                      <CheckCircle2 size={20} />
                      اعتماد المشروع
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Supervisor Modal */}
      <AnimatePresence>
        {isAddingSupervisor && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-md rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 bg-gray-900 text-white flex items-center justify-between">
                   <h3 className="font-black text-2xl">إضافة مشرف مـيداني</h3>
                   <button onClick={() => setIsAddingSupervisor(false)} className="p-2 hover:bg-white/10 rounded-full"><X size={24} /></button>
                </div>
                <div className="p-8 space-y-4">
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">اختر موظفاً لتعيينه كمشرف</label>
                      <select 
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        value={newSupervisor.id || ''}
                        onChange={(e) => setNewSupervisor({...newSupervisor, id: e.target.value})}
                      >
                         <option value="">اختر من قائمة الموظفين...</option>
                         {filterEmployeesForContracting(filteredEmployees).map(emp => (
                           <option key={emp.id} value={emp.id}>{emp.name} ({emp.position})</option>
                         ))}
                      </select>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">رمز الدخول (Passcode)</label>
                      <input 
                        type="password"
                        maxLength={6}
                        placeholder="أدخل 4-6 أرقام"
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                        value={newSupervisor.passcode}
                        onChange={(e) => setNewSupervisor({...newSupervisor, passcode: e.target.value.replace(/[^0-9]/g, '')})}
                      />
                   </div>
                </div>
                <div className="p-8 pt-0">
                   <button 
                    onClick={handleAddSupervisor}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black transition-all shadow-xl shadow-blue-100"
                   >
                      حفظ البيانات
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Supervisor Modal */}
      <AnimatePresence>
        {isEditingSupervisor && editingSupervisor && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 bg-gray-900 text-white flex items-center justify-between">
                   <h3 className="font-black text-2xl">تعديل بيانات المشرف</h3>
                   <button onClick={() => {
                     setIsEditingSupervisor(false);
                     setEditingSupervisor(null);
                   }} className="p-2 hover:bg-white/10 rounded-full"><X size={24} /></button>
                </div>
                <div className="p-8 space-y-4">
                   <div className="bg-blue-50 p-4 rounded-2xl flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center font-black">
                        {editingSupervisor.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-black text-blue-900">{editingSupervisor.name}</p>
                        <p className="text-xs text-blue-600 font-bold">{editingSupervisor.phone}</p>
                      </div>
                   </div>
                   
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">رمز الدخول الجديد (Passcode)</label>
                      <input 
                        type="password"
                        maxLength={6}
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                        value={editingSupervisor.passcode}
                        onChange={(e) => setEditingSupervisor({...editingSupervisor, passcode: e.target.value.replace(/[^0-9]/g, '')})}
                      />
                   </div>
                </div>
                <div className="p-8 pt-0">
                   <button 
                    onClick={handleUpdateSupervisor}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black transition-all shadow-xl shadow-blue-100"
                   >
                      تحديث البيانات
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Side Modals for Petty Cash and Expenditure would be similar... */}
      
      {/* Add Petty Cash Modal */}
      <AnimatePresence>
        {isAddingPettyCash && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                   <h3 className="font-black text-2xl">إصدار عهدة مالية</h3>
                   <button onClick={() => setIsAddingPettyCash(false)} className="p-2 text-gray-400 hover:bg-gray-50 rounded-full"><X size={24} /></button>
                </div>
                <div className="p-8 space-y-4">
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">اختيار المشرف</label>
                      <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                         value={newPettyCash.supervisorId}
                         onChange={(e) => setNewPettyCash({...newPettyCash, supervisorId: e.target.value})}
                      >
                         <option value="">اختر المشرف الميداني...</option>
                         {filteredSupervisors.map(s => (
                           <option key={s.id} value={s.id}>{s.name}</option>
                         ))}
                      </select>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">المبلغ</label>
                      <input 
                        type="number"
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                        value={newPettyCash.amount || ''}
                        onChange={(e) => setNewPettyCash({...newPettyCash, amount: Number(e.target.value)})}
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">الغرض من العهدة</label>
                      <input 
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        value={newPettyCash.description}
                        onChange={(e) => setNewPettyCash({...newPettyCash, description: e.target.value})}
                      />
                   </div>
                </div>
                <div className="p-8 bg-gray-50 flex gap-4">
                   <button 
                    onClick={handleAddPettyCash}
                    className="flex-1 py-4 bg-amber-600 text-white rounded-2xl font-black"
                   >
                      إصدار العهدة
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Expenditure Modal */}
      <AnimatePresence>
        {isAddingExpenditure && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-rose-600 text-white">
                   <h3 className="font-black text-2xl">تسجيل منصرفات مشاريع</h3>
                   <button onClick={() => setIsAddingExpenditure(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
                </div>
                <div className="p-8 grid grid-cols-2 gap-5">
                   <div className="space-y-1 col-span-2">
                       <label className="text-xs font-bold text-gray-400">المشروع المستفيد</label>
                       <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                         value={newExpenditure.projectId}
                         onChange={(e) => setNewExpenditure({...newExpenditure, projectId: e.target.value})}
                       >
                         <option value="">اختر المشروع...</option>
                         {filteredProjects.map(p => (
                           <option key={p.id} value={p.id}>{p.name}</option>
                         ))}
                       </select>
                   </div>
                   <div className="space-y-1 col-span-2">
                       <label className="text-xs font-bold text-gray-400">مصدر التمويل (اختياري - عهدة مشرف)</label>
                       <select 
                         className={`w-full px-5 py-4 border rounded-2xl outline-none font-bold transition-colors ${newExpenditure.pettyCashId ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-gray-50 border-gray-100'}`}
                         value={newExpenditure.pettyCashId || ''}
                         onChange={(e) => setNewExpenditure({...newExpenditure, pettyCashId: e.target.value})}
                       >
                         <option value="">دفع مباشر (نقد/بنك)</option>
                         {filteredPettyCash.filter(pc => (pc.remainingAmount ?? pc.amount) > 0).map(pc => (
                           <option key={pc.id} value={pc.id}>
                             {pc.supervisorName} - متبقي ({(pc.remainingAmount ?? pc.amount).toLocaleString()})
                           </option>
                         ))}
                       </select>
                       {newExpenditure.pettyCashId && (
                         <p className="text-[10px] font-bold text-amber-600 mt-1 flex items-center gap-1">
                           <AlertCircle size={10} />
                           سيتم خصم المبلغ من رصيد عهدة المشرف المختارة
                         </p>
                       )}
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">المبلغ</label>
                      <input 
                        type="number"
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                        value={newExpenditure.amount || ''}
                        onChange={(e) => setNewExpenditure({...newExpenditure, amount: Number(e.target.value)})}
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">فئة المنصرف</label>
                      <select 
                               className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                               value={newExpenditure.category}
                               onChange={(e) => setNewExpenditure({...newExpenditure, category: e.target.value as any})}
                            >
                               <option value="materials">مواد بناء</option>
                               <option value="labor">أجور عمال</option>
                               <option value="equipment">تأجير معدات</option>
                               <option value="other">أخرى</option>
                            </select>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">مرحلة العمل</label>
                      <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm"
                         value={newExpenditure.phase}
                         onChange={(e) => setNewExpenditure({...newExpenditure, phase: e.target.value})}
                      >
                         <option value="">-- اختر المرحلة --</option>
                         {projectPhases.map((phase, i) => <option key={i} value={phase}>{phase}</option>)}
                      </select>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">بند الصرف</label>
                      <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold text-sm"
                         value={newExpenditure.itemClause}
                         onChange={(e) => setNewExpenditure({...newExpenditure, itemClause: e.target.value})}
                      >
                         <option value="">-- اختر البند --</option>
                         {contractingItems.map((item, i) => <option key={i} value={item}>{item}</option>)}
                      </select>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">الربع المالي</label>
                      <select 
                         className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                         value={newExpenditure.quarter}
                         onChange={(e) => setNewExpenditure({...newExpenditure, quarter: Number(e.target.value) as any})}
                      >
                         <option value="1">الربع الأول Q1</option>
                         <option value="2">الربع الثاني Q2</option>
                         <option value="3">الربع الثالث Q3</option>
                         <option value="4">الربع الرابع Q4</option>
                      </select>
                   </div>
                   <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">التاريخ</label>
                      <input 
                        type="date"
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold font-sans"
                        value={newExpenditure.date}
                        onChange={(e) => setNewExpenditure({...newExpenditure, date: e.target.value})}
                      />
                   </div>
                   <div className="space-y-1 col-span-2">
                       <label className="text-xs font-bold text-gray-400">البيان / الوصـف</label>
                       <input 
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold"
                        value={newExpenditure.description}
                        onChange={(e) => setNewExpenditure({...newExpenditure, description: e.target.value})}
                      />
                   </div>
                </div>
                <div className="p-8 bg-gray-50 flex gap-4">
                   <button 
                    onClick={handleAddExpenditure}
                    className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-black"
                   >
                      تسجيل المصروف
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isManagingLists && (
          <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-2xl">إدارة مراحل وبنود المقاولات</h3>
                  <p className="text-gray-400 font-bold text-sm">تثبيت القائمة المعتمدة للمراحل والبنود</p>
                </div>
                <button onClick={() => setIsManagingLists(false)} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-colors"><X size={24} /></button>
              </div>
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="font-black text-blue-600 flex items-center gap-2">
                       <Building2 size={20} /> مراحل العمل الميداني
                    </h4>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      id="new-phase"
                      type="text" 
                      placeholder="مثلاً: صب القواعد"
                      className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-bold text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const input = e.currentTarget;
                          if (input.value) {
                            setProjectPhases([...projectPhases, input.value]);
                            input.value = '';
                          }
                        }
                      }}
                    />
                    <button 
                      onClick={() => {
                        const input = document.getElementById('new-phase') as HTMLInputElement;
                        if (input.value) {
                          setProjectPhases([...projectPhases, input.value]);
                          input.value = '';
                        }
                      }}
                      className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                    {projectPhases.map((phase, i) => (
                      <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl group">
                        <span className="font-bold text-gray-700">{phase}</span>
                        <button 
                          onClick={() => setProjectPhases(projectPhases.filter((_, idx) => idx !== i))}
                          className="text-gray-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="font-black text-indigo-600 flex items-center gap-2">
                       <Briefcase size={20} /> بنود الصرف والتعاقد
                    </h4>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      id="new-item"
                      type="text" 
                      placeholder="مثلاً: حديد تسليح"
                      className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-bold text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const input = e.currentTarget;
                          if (input.value) {
                            setContractingItems([...contractingItems, input.value]);
                            input.value = '';
                          }
                        }
                      }}
                    />
                    <button 
                      onClick={() => {
                        const input = document.getElementById('new-item') as HTMLInputElement;
                        if (input.value) {
                          setContractingItems([...contractingItems, input.value]);
                          input.value = '';
                        }
                      }}
                      className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                    {contractingItems.map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl group">
                        <span className="font-bold text-gray-700">{item}</span>
                        <button 
                          onClick={() => setContractingItems(contractingItems.filter((_, idx) => idx !== i))}
                          className="text-gray-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-8 bg-gray-50 border-t border-gray-100">
                <button 
                  onClick={() => setIsManagingLists(false)}
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black shadow-xl shadow-gray-200"
                >
                  إغلاق وحفظ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 1. Add Property Modal */}
      <AnimatePresence>
        {isAddingProperty && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" dir="rtl">
            <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden text-right"
            >
              <div className="p-8 border-b border-gray-50 bg-blue-600 text-white flex items-center justify-between">
                <h3 className="font-black text-2xl">إدراج عقار جديد للمحفظة</h3>
                <button onClick={() => setIsAddingProperty(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"><X size={24} /></button>
              </div>
              <div className="p-8 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">اسم العقار / العمارة</label>
                  <input 
                    type="text" 
                    placeholder="مثال: فيلا حي الزيتون السكنية"
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-sm"
                    value={newProp.name}
                    onChange={(e) => setNewProp({...newProp, name: e.target.value})}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">العنوان الجغرافي بالتفصيل</label>
                  <input 
                    type="text" 
                    placeholder="مثال: البصرة، شارع الوفود قرب المتنزه"
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-sm"
                    value={newProp.address}
                    onChange={(e) => setNewProp({...newProp, address: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">طبيعة ملكية العقار</label>
                    <select 
                      className="w-full px-4 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                      value={newProp.type}
                      onChange={(e) => setNewProp({...newProp, type: e.target.value as any})}
                    >
                      <option value="company_owned">مملوك لشركتي بالكامل</option>
                      <option value="subleased">مستأجر من زبون (إعادة تأجير)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">الربط بمشروع منشأ (اختياري)</label>
                    <select 
                      className="w-full px-4 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                      value={newProp.projectId}
                      onChange={(e) => setNewProp({...newProp, projectId: e.target.value})}
                    >
                      <option value="">غير مرتبط بمشروع إنشائي...</option>
                      {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.client})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {newProp.type === 'subleased' && (
                    <div className="space-y-1">
                      <label className="text-xs font-black text-rose-500">التكلفة (إيجار المالك الأصلي)/ش</label>
                      <input 
                        type="number" 
                        placeholder="مثال: 1500000"
                        className="w-full px-5 py-4 bg-gray-50 border border-rose-200 rounded-2xl outline-none font-sans font-black text-sm text-rose-600"
                        value={newProp.clientCost || ''}
                        onChange={(e) => setNewProp({...newProp, clientCost: Number(e.target.value)})}
                      />
                    </div>
                  )}

                  <div className={`space-y-1 ${newProp.type === 'subleased' ? '' : 'col-span-2'}`}>
                    <label className="text-xs font-black text-emerald-600">القيمة المستهدفة للإيجار/ش</label>
                    <input 
                      type="number" 
                      placeholder="مثال: 2200000"
                      className="w-full px-5 py-4 bg-gray-50 border border-emerald-200 rounded-2xl outline-none font-sans font-black text-sm text-emerald-600"
                      value={newProp.tenantRevenue || ''}
                      onChange={(e) => setNewProp({...newProp, tenantRevenue: Number(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">حالة العقار الأولية</label>
                  <select 
                    className="w-full px-4 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                    value={newProp.status}
                    onChange={(e) => setNewProp({...newProp, status: e.target.value as any})}
                  >
                    <option value="available">جاهز ومتاح للتأجير مباشرة</option>
                    <option value="maintenance">تحت الصيانة / اللمسات الأخيرة والتشطيب</option>
                    <option value="rented">مؤجر مسبقاً</option>
                  </select>
                </div>
              </div>

              <div className="p-8 bg-gray-50 border-t border-gray-100 flex gap-4">
                <button 
                  onClick={handleAddProperty}
                  disabled={!newProp.name || !newProp.address}
                  className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-2xl font-black shadow-xl transition-all cursor-pointer"
                >
                  حفظ وإدراج بالمحفظة
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Open Lease Agreement Modal */}
      <AnimatePresence>
        {isAddingAgreement && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" dir="rtl">
            <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden text-right"
            >
              <div className="p-8 border-b border-gray-50 bg-emerald-600 text-white flex items-center justify-between">
                <h3 className="font-black text-2xl">إنشاء عقد إيجار وتأجير للغير</h3>
                <button onClick={() => setIsAddingAgreement(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"><X size={24} /></button>
              </div>
              <div className="p-8 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">العقار المراد تأجيره</label>
                  <select 
                    className="w-full px-4 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                    value={newAgree.propertyId}
                    onChange={(e) => {
                      const prop = leaseProperties.find(p => p.id === e.target.value);
                      setNewAgree({
                        ...newAgree, 
                        propertyId: e.target.value,
                        rentalAmount: prop ? prop.tenantRevenue : 0
                      });
                    }}
                  >
                    <option value="">اختر العقار الشاغر من القائمة...</option>
                    {leaseProperties.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.address}) - {p.tenantRevenue.toLocaleString()} {currency}/ش</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">اسم المستأجر الأول (الزبون)</label>
                    <input 
                      type="text" 
                      placeholder="مثال: الدكتور حيدر الجبوري"
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-sm"
                      value={newAgree.tenantName}
                      onChange={(e) => setNewAgree({...newAgree, tenantName: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">رقم هاتف المستأجر</label>
                    <input 
                      type="text" 
                      placeholder="مثال: 0770xxxxxxx"
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold font-sans text-sm text-right"
                      value={newAgree.tenantPhone}
                      onChange={(e) => setNewAgree({...newAgree, tenantPhone: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">تردد سداد عقد الإيجار</label>
                    <select 
                      className="w-full px-4 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                      value={newAgree.periodType}
                      onChange={(e) => setNewAgree({...newAgree, periodType: e.target.value as any})}
                    >
                      <option value="monthly">شهري منتظم</option>
                      <option value="yearly">سنوي دفعة كاملة</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-black text-emerald-600">مبلغ الإيجار المتفق عليه</label>
                    <input 
                      type="number" 
                      className="w-full px-5 py-4 bg-gray-50 border border-emerald-250 rounded-2xl outline-none font-sans font-black text-sm text-emerald-600"
                      value={newAgree.rentalAmount || ''}
                      onChange={(e) => setNewAgree({...newAgree, rentalAmount: Number(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">تاريخ بدء يسريان العقد</label>
                    <input 
                      type="date" 
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-sans font-bold text-xs"
                      value={newAgree.startDate}
                      onChange={(e) => setNewAgree({...newAgree, startDate: e.target.value})}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400">تاريخ انتهاء التعاقد</label>
                    <input 
                      type="date" 
                      className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-sans font-bold text-xs"
                      value={newAgree.endDate}
                      onChange={(e) => setNewAgree({...newAgree, endDate: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="p-8 bg-gray-50 border-t border-gray-100 flex gap-4">
                <button 
                  onClick={handleAddAgreement}
                  disabled={!newAgree.propertyId || !newAgree.tenantName || !newAgree.rentalAmount}
                  className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white rounded-2xl font-black shadow-xl transition-all cursor-pointer"
                >
                  اعتماد العقد وبدء التشغيل المالي
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Collect Rent Modal */}
      <AnimatePresence>
        {isCollectingRent && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" dir="rtl">
            <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden text-right"
            >
              <div className="p-8 border-b border-gray-50 bg-emerald-700 text-white flex items-center justify-between">
                <h3 className="font-black text-xl">تحصيل دفعة إيجار عقاري</h3>
                <button onClick={() => setIsCollectingRent(false)} className="p-2 hover:bg-white/10 rounded-full cursor-pointer"><X size={20} /></button>
              </div>
              <div className="p-8 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">توجيه الدفعة لصالـح (الخزينة/البنك)</label>
                  <select 
                    className="w-full px-4 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                    value={selectedTreasury}
                    onChange={(e) => setSelectedTreasury(e.target.value)}
                  >
                    {treasuries.map(tr => (
                      <option key={tr.id} value={tr.id}>{tr.name} (الرصيد الحالي: {tr.balance.toLocaleString()} {currency})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-emerald-600">المبلغ المحصل فعلياً</label>
                  <input 
                    type="number" 
                    className="w-full px-5 py-4 bg-gray-50 border border-emerald-200 rounded-2xl outline-none font-sans font-black text-base text-emerald-600"
                    value={transactionAmount || ''}
                    onChange={(e) => setTransactionAmount(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">تاريخ تسليم المبلغ</label>
                  <input 
                    type="date" 
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-sans font-bold text-xs"
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">ملاحظات / رقم وصل استلام</label>
                  <input 
                    type="text" 
                    placeholder="مثال: قسط إيجار شهر تشرين الثاني"
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                    value={transactionNote}
                    onChange={(e) => setTransactionNote(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-8 bg-gray-50 border-t border-gray-100 flex gap-4">
                <button 
                  onClick={handleCollectRent}
                  disabled={!transactionAmount}
                  className="flex-1 py-4 bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-300 text-white rounded-2xl font-black shadow-xl shadow-emerald-100 cursor-pointer text-sm"
                >
                  تسجيل في القيود والترصيد المالي
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Pay Owner Commitment Modal */}
      <AnimatePresence>
        {isPayingOwner && (
          <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" dir="rtl">
            <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden text-right"
            >
              <div className="p-8 border-b border-gray-50 bg-amber-700 text-white flex items-center justify-between">
                <h3 className="font-black text-xl">دفع دفعة لمالك العقار الأصلي (الزبون)</h3>
                <button onClick={() => setIsPayingOwner(false)} className="p-2 hover:bg-white/10 rounded-full cursor-pointer"><X size={20} /></button>
              </div>
              <div className="p-8 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">الصرف من خزينة/صندوق</label>
                  <select 
                    className="w-full px-4 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                    value={selectedTreasury}
                    onChange={(e) => setSelectedTreasury(e.target.value)}
                  >
                    {treasuries.map(tr => (
                      <option key={tr.id} value={tr.id}>{tr.name} (الرصيد الحالي: {tr.balance.toLocaleString()} {currency})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-amber-600">المبلغ المدفوع للمالك الأصلي</label>
                  <input 
                    type="number" 
                    className="w-full px-5 py-4 bg-gray-50 border border-amber-200 rounded-2xl outline-none font-sans font-black text-base text-amber-600"
                    value={transactionAmount || ''}
                    onChange={(e) => setTransactionAmount(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">تاريخ تسليم الدفعة</label>
                  <input 
                    type="date" 
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-sans font-bold text-xs"
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">ملاحظات الصرف والبيان</label>
                  <input 
                    type="text" 
                    placeholder="مثال: دفقة قسط المالك الأصلي فيلا المنصور"
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-150 rounded-2xl outline-none font-bold text-xs"
                    value={transactionNote}
                    onChange={(e) => setTransactionNote(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-8 bg-gray-50 border-t border-gray-100 flex gap-4">
                <button 
                  onClick={handlePayOwnerCommitment}
                  disabled={!transactionAmount}
                  className="flex-1 py-4 bg-amber-700 hover:bg-amber-800 disabled:bg-gray-300 text-white rounded-2xl font-black shadow-xl shadow-amber-100 cursor-pointer text-sm"
                >
                  قيد معاملة الصرف وبدء الدفع
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
