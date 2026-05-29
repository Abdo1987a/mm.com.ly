import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { HR } from './pages/HR';
import { SalesManagement } from './pages/SalesManagement';
import { Settings } from './pages/Settings';
import { Manufacturing } from './pages/Manufacturing';
import { Contracting } from './pages/Contracting';
import { Reports } from './pages/Reports';
import { GeneralInventory } from './pages/GeneralInventory';
import { Product, Sale, Purchase, Category, Unit, Employee, PayrollRecord, Loan, User, BusinessProfile, BOM, ProductionOrder, Project, Supervisor, PettyCash, ContractingExpenditure, StockMovement, Asset, AssetRental, AssetMaintenance, LeaseProperty, LeaseAgreement } from './types';
import { Assets } from './pages/Assets';
import { FinancialManagement } from './pages/FinancialManagement';
import { Expenses } from './pages/Expenses';
import { TreasuryManagement } from './pages/TreasuryManagement';
import { ChartAccount, FinancialTransaction, GeneralExpense, GeneralReceipt, Treasury, Customer, Supplier, BusinessActivity } from './types';
import { Partners } from './pages/Partners';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSupervisorOnly, setIsSupervisorOnly] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'supervisor') {
      setIsSupervisorOnly(true);
      setActiveTab('contracting:supervisors');
    }
  }, []);
  
  // Helper function for safe localStorage parsing
  const safeParse = <T,>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      if (!item) return defaultValue;
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`Error parsing ${key} from localStorage:`, error);
      return defaultValue;
    }
  };

  // Financial State
  const [accounts, setAccounts] = useState<ChartAccount[]>(() => {
    const defaultAccounts: ChartAccount[] = [
      { id: 'acc_1', code: '1001', name: 'الخزينة (الصندوق)', type: 'asset', balance: 1200000, isSystem: true },
      { id: 'acc_2', code: '1002', name: 'البنك', type: 'asset', balance: 4800000, isSystem: true },
      { id: 'acc_3', code: '1101', name: 'المخزون', type: 'asset', balance: 0, isSystem: true },
      { id: 'acc_4', code: '1201', name: 'المدينون (العملاء)', type: 'asset', balance: 0, isSystem: true },
      { id: 'acc_5', code: '2101', name: 'الدائنون (الموردين)', type: 'liability', balance: 0, isSystem: true },
      { id: 'acc_6', code: '3101', name: 'رأس المال', type: 'equity', balance: 6000000, isSystem: true },
      { id: 'acc_7', code: '4101', name: 'إيرادات المبيعات', type: 'revenue', balance: 0, isSystem: true },
      { id: 'acc_8', code: '5101', name: 'تكلفة المبيعات', type: 'expense', balance: 0, isSystem: true },
      { id: 'acc_9', code: '5201', name: 'مصاريف الرواتب', type: 'expense', balance: 0, isSystem: true },
      { id: 'acc_10', code: '5301', name: 'مصاريف عامة ونثريات', type: 'expense', balance: 0, isSystem: true },
      { id: 'acc_11', code: '1301', name: 'سلف وقروض الموظفين', type: 'asset', balance: 0, isSystem: true },
      { id: 'acc_12', code: '1401', name: 'عهد المشرفين الميدانية', type: 'asset', balance: 0, isSystem: true },
      { id: 'acc_13', code: '4201', name: 'إيرادات أخرى متنوعة', type: 'revenue', balance: 0, isSystem: true },
      { id: 'acc_14', code: '4301', name: 'إيرادات تأجير عقارات', type: 'revenue', balance: 0, isSystem: true },
      { id: 'acc_15', code: '5401', name: 'مصاريف استئجار عقارات من العملاء', type: 'expense', balance: 0, isSystem: true },
    ];

    try {
      const saved = localStorage.getItem('accounts');
      if (!saved) return defaultAccounts;
      const parsed = JSON.parse(saved) as ChartAccount[];
      const merged = [...parsed];
      defaultAccounts.forEach(defAcc => {
        if (!merged.find(a => a.id === defAcc.id)) {
          merged.push(defAcc);
        }
      });
      return merged;
    } catch {
      return defaultAccounts;
    }
  });

  const [financialTransactions, setFinancialTransactions] = useState<FinancialTransaction[]>(() => 
    safeParse('financialTransactions', [])
  );

  const [generalExpenses, setGeneralExpenses] = useState<GeneralExpense[]>(() => 
    safeParse('generalExpenses', [])
  );

  const [generalReceipts, setGeneralReceipts] = useState<GeneralReceipt[]>(() => 
    safeParse('generalReceipts', [])
  );

  const [treasuries, setTreasuries] = useState<Treasury[]>(() => 
    safeParse('treasuries', [
      { id: 'acc_1', name: 'الخزينة الرئيسية (نقد)', balance: 1200000, type: 'cash', isDefault: true },
      { id: 'acc_2', name: 'حساب مصرف الأمان الرئيسي', balance: 4800000, type: 'bank', isDefault: true },
    ])
  );
  
  const [products, setProducts] = useState<Product[]>(() => 
    safeParse('products', [
      { id: 'FIN-STONE-40-20', name: 'حجر بناء خرساني مقاس 40سم*20سم (مصنّع)', category: 'مواد إنشائية مصنعة', price: 3.5, cost: 1.8, stock: 12000, minStock: 200, unit: 'حبة', isProduced: true },
      { id: 'RAW-CEMENT', name: 'إسمنت بورتلاندي إنشائي مقاوم (الاتحاد)', category: 'مواد أولية وخامات', price: 28, cost: 22, stock: 3500, minStock: 100, unit: 'كيس' },
      { id: 'RAW-SAND', name: 'رمل أحمر مغسول ناعم (مستودع طرابلس)', category: 'مواد أولية وخامات', price: 45, cost: 35, stock: 800, minStock: 50, unit: 'متر مكعب' },
      { id: 'RAW-GRAVEL', name: 'بحص مكسر مغسول ناعم (مستودع بنغازي)', category: 'مواد أولية وخامات', price: 50, cost: 40, stock: 900, minStock: 50, unit: 'متر مكعب' },
      { id: 'RAW-WATER', name: 'مياه صناعية صالحة لخلط الخرسانة', category: 'مواد أولية وخامات', price: 0.50, cost: 0.20, stock: 50000, minStock: 5000, unit: 'لتر' },
      { id: '1', name: 'لوح حاسوب ذكي لوحي المدار', category: 'إلكترونيات', price: 1200, cost: 950, stock: 15, minStock: 5, unit: 'حبة' },
      { id: '2', name: 'شاحن سريع 45 واط الأصلي', category: 'إكسسوارات', price: 65, cost: 35, stock: 120, minStock: 10, unit: 'حبة' },
    ])
  );

  const [sales, setSales] = useState<Sale[]>(() => safeParse('sales', []));
  const [purchases, setPurchases] = useState<Purchase[]>(() => safeParse('purchases', []));
  const [categories, setCategories] = useState<Category[]>(() => 
    safeParse('categories', [
      { id: '1', name: 'إلكترونيات' },
      { id: '2', name: 'إكسسوارات' },
      { id: '3', name: 'مواد أولية وخامات' },
      { id: '4', name: 'مواد إنشائية مصنعة' },
    ])
  );

  const [units, setUnits] = useState<Unit[]>(() => 
    safeParse('units', [
      { id: '1', name: 'حبة' },
      { id: '2', name: 'كيس' },
      { id: '3', name: 'متر مكعب' },
      { id: '4', name: 'لتر' },
    ])
  );

  const [employees, setEmployees] = useState<Employee[]>(() => 
    safeParse('employees', [
      { id: '1', name: 'عبد السلام الترهوني', position: 'محاسب مالي رئيسي', baseSalary: 2800, bankName: 'مصرف الأمان - فرع جرجار', accountNumber: '0012-349281-010' },
      { id: '2', name: 'فاطمة المصراتي', position: 'مدير العمليات والمخزن', baseSalary: 3200 },
    ])
  );

  const [payroll, setPayroll] = useState<PayrollRecord[]>(() => safeParse('payroll', []));

  const [loans, setLoans] = useState<Loan[]>(() => {
    return safeParse<any[]>('loans', []).map((l: any) => ({
      ...l,
      totalAmount: l.totalAmount !== undefined ? l.totalAmount : (l.amount || 0),
      remainingAmount: l.remainingAmount !== undefined ? l.remainingAmount : (l.amount || 0),
      installmentAmount: l.installmentAmount !== undefined ? l.installmentAmount : 0
    }));
  });

  const [users, setUsers] = useState<User[]>(() => 
    safeParse('users', [
      { id: '1', name: 'المدير العام', username: 'admin', role: 'admin', email: 'admin@example.com', status: 'active', createdAt: new Date().toLocaleDateString('ar-EG') }
    ])
  );

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const list = safeParse<User[]>('users', [
      { id: '1', name: 'المدير العام', username: 'admin', role: 'admin', email: 'admin@example.com', status: 'active', createdAt: new Date().toLocaleDateString('ar-EG') }
    ]);
    return list.find((u: User) => u.username === 'admin') || list[0] || null;
  });

  // Keep currentUser in sync if they edited their own name or permissions
  useEffect(() => {
    if (currentUser) {
      const updatedSelf = users.find(u => u.id === currentUser.id);
      if (updatedSelf && JSON.stringify(updatedSelf) !== JSON.stringify(currentUser)) {
        setCurrentUser(updatedSelf);
      }
    }
  }, [users, currentUser]);

  const [businessProfile, setBusinessProfile] = useState<BusinessProfile>(() => 
    safeParse('businessProfile', {
      name: 'أكاكوس للصناعات والخدمات المتكاملة',
      activityType: 'تجارة عامة واستثمار عقاري ومقاولات',
      address: 'ليبيا، طرابلس - حي الأندلس دائرى الغربي',
      phone: '+218 91 000 0000',
      email: 'info@akakous.ly',
      currency: 'د.ل'
    })
  );

  const [boms, setBoms] = useState<BOM[]>(() => safeParse('boms', []));
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>(() => safeParse('productionOrders', []));
  const [projects, setProjects] = useState<Project[]>(() => safeParse('projects', []));
  const [supervisors, setSupervisors] = useState<Supervisor[]>(() => safeParse('supervisors', []));
  const [pettyCash, setPettyCash] = useState<PettyCash[]>(() => safeParse('pettyCash', []));
  const [expenditures, setExpenditures] = useState<ContractingExpenditure[]>(() => safeParse('expenditures', []));
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => safeParse('stockMovements', []));
  const [projectPhases, setProjectPhases] = useState<string[]>(() => 
    safeParse('projectPhases', ['صب القواعد', 'الهيكل الخرساني', 'التشطيبات الأولية', 'التمديدات الكهربائية', 'الطلاء والديكور'])
  );

  const [contractingItems, setContractingItems] = useState<string[]>(() => 
    safeParse('contractingItems', ['شراء حديد تسليح', 'رمل ومواد إنشائية', 'عمالة يدوية', 'نثريات موقع', 'وقود معدات'])
  );

  const [assets, setAssets] = useState<Asset[]>(() => safeParse('assets', []));

  const [leaseProperties, setLeaseProperties] = useState<LeaseProperty[]>(() => 
    safeParse('leaseProperties', [
      { id: 'prop1', name: 'فيلا سكنية - حي الأندلس', address: 'طرابلس، حي الأندلس - قرب القنصلية', type: 'subleased', projectId: 'proj_demo_1', clientCost: 4500, tenantRevenue: 6500, status: 'rented' },
      { id: 'prop2', name: 'معرض تجاري طابقين - طريق المطار', address: 'طرابلس، طريق المطار الرئيسي', type: 'company_owned', tenantRevenue: 12000, status: 'available' },
    ])
  );

  const [leaseAgreements, setLeaseAgreements] = useState<LeaseAgreement[]>(() => 
    safeParse('leaseAgreements', [
      { id: 'agree1', propertyId: 'prop1', propertyName: 'فيلا سكنية - حي الأندلس', tenantName: 'الحاج مصطفى الزنتاني', tenantPhone: '0917778899', rentalAmount: 6500, periodType: 'monthly', startDate: '2026-01-01', endDate: '2026-12-31', status: 'active', totalCollected: 19500, totalCostPaid: 13500 }
    ])
  );

  const [assetRentals, setAssetRentals] = useState<AssetRental[]>(() => safeParse('assetRentals', []));
  const [assetMaintenance, setAssetMaintenance] = useState<AssetMaintenance[]>(() => safeParse('assetMaintenance', []));

  const [customers, setCustomers] = useState<Customer[]>(() => 
    safeParse('customers', [
      { id: 'c1', name: 'شركة المقاولات الوطنية الكبرى', phone: '0912223344', email: 'national.const@mail.ly', address: 'مصراتة، المنطقة الحرة', balance: 0, createdAt: new Date().toLocaleDateString('ar-EG') },
      { id: 'c2', name: 'المهندس طارق بن غرسة', phone: '0925556677', address: 'طرابلس، قرقارش', balance: 0, createdAt: new Date().toLocaleDateString('ar-EG') },
    ])
  );

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => 
    safeParse('suppliers', [
      { id: 's1', name: 'الشركة الليبية للحديد والصلب', phone: '0914445566', email: 'misurata.steel@lisco.ly', address: 'مصراتة، المصانع', balance: 0, createdAt: new Date().toLocaleDateString('ar-EG') },
      { id: 's2', name: 'مصنع إسمنت المرقب واللبدة', phone: '0928881122', address: 'الخمس، المنطقة الصناعية', balance: 0, createdAt: new Date().toLocaleDateString('ar-EG') },
    ])
  );

  const [activities, setActivities] = useState<BusinessActivity[]>(() => 
    safeParse('activities', [
      { id: 'act1', name: 'مخزن أكاكوس المركزي - طريق السريع', type: 'retail', phone: '0913334455', address: 'طرابلس، حي دمشق بالقرب من السريع', managerName: 'حسن الورفلي', status: 'active', createdAt: new Date().toLocaleDateString('ar-EG') },
      { id: 'act2', name: 'مستودع توزيع الخامات - فرع مصراتة', type: 'retail', phone: '0913334456', address: 'مصراتة، منطقة الرويسات', managerName: 'علي بن حسن', status: 'active', createdAt: new Date().toLocaleDateString('ar-EG') },
      { id: 'act3', name: 'ورشة تصنيع الهياكل الفولاذية والأعمدة', type: 'workshop', phone: '0924445566', address: 'بنغازي، المنطقة الصناعية بوعطني', managerName: 'م. طارق النفاتي', status: 'active', createdAt: new Date().toLocaleDateString('ar-EG') },
      { id: 'act4', name: 'ورشة إنتاج حجر البناء والخرسانة الجاهزة', type: 'workshop', phone: '0924445567', address: 'طرابلس، وادي الربيع', managerName: 'حسين السويحلي', status: 'active', createdAt: new Date().toLocaleDateString('ar-EG') },
    ])
  );

  const [selectedActivityId, setSelectedActivityId] = useState<string>(() => {
    return localStorage.getItem('selectedActivityId') || 'all';
  });

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('sales', JSON.stringify(sales));
    localStorage.setItem('purchases', JSON.stringify(purchases));
    localStorage.setItem('categories', JSON.stringify(categories));
    localStorage.setItem('units', JSON.stringify(units));
    localStorage.setItem('employees', JSON.stringify(employees));
    localStorage.setItem('payroll', JSON.stringify(payroll));
    localStorage.setItem('loans', JSON.stringify(loans));
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('businessProfile', JSON.stringify(businessProfile));
    localStorage.setItem('boms', JSON.stringify(boms));
    localStorage.setItem('productionOrders', JSON.stringify(productionOrders));
    localStorage.setItem('projects', JSON.stringify(projects));
    localStorage.setItem('supervisors', JSON.stringify(supervisors));
    localStorage.setItem('pettyCash', JSON.stringify(pettyCash));
    localStorage.setItem('expenditures', JSON.stringify(expenditures));
    localStorage.setItem('stockMovements', JSON.stringify(stockMovements));
    localStorage.setItem('projectPhases', JSON.stringify(projectPhases));
    localStorage.setItem('contractingItems', JSON.stringify(contractingItems));
    localStorage.setItem('assets', JSON.stringify(assets));
    localStorage.setItem('leaseProperties', JSON.stringify(leaseProperties));
    localStorage.setItem('leaseAgreements', JSON.stringify(leaseAgreements));
    localStorage.setItem('assetRentals', JSON.stringify(assetRentals));
    localStorage.setItem('assetMaintenance', JSON.stringify(assetMaintenance));
    localStorage.setItem('accounts', JSON.stringify(accounts));
    localStorage.setItem('financialTransactions', JSON.stringify(financialTransactions));
    localStorage.setItem('generalExpenses', JSON.stringify(generalExpenses));
    localStorage.setItem('generalReceipts', JSON.stringify(generalReceipts));
    localStorage.setItem('treasuries', JSON.stringify(treasuries));
    localStorage.setItem('customers', JSON.stringify(customers));
    localStorage.setItem('suppliers', JSON.stringify(suppliers));
    localStorage.setItem('activities', JSON.stringify(activities));
    localStorage.setItem('selectedActivityId', selectedActivityId);
  }, [products, sales, purchases, categories, units, employees, payroll, loans, users, businessProfile, boms, productionOrders, projects, supervisors, pettyCash, expenditures, stockMovements, projectPhases, contractingItems, assets, leaseProperties, leaseAgreements, assetRentals, assetMaintenance, accounts, financialTransactions, generalExpenses, generalReceipts, treasuries, customers, suppliers, activities, selectedActivityId]);

  const handleLinkTransaction = (txId: string, treasuryId: string) => {
    const tx = financialTransactions.find(t => t.id === txId);
    if (!tx || tx.isLinked) return;

    const amount = tx.totalDebit; // Total amount should be same for debit/credit
    
    // Update Transaction
    const updatedTransactions = financialTransactions.map(t => 
      t.id === txId ? { ...t, isLinked: true, treasuryId } : t
    );

    // Update Treasury Balance
    const incomeTypes = ['receipt', 'sale'];
    const expenseTypes = ['purchase', 'general_expense', 'loan', 'payroll', 'petty_cash', 'expenditure', 'maintenance'];
    
    let balanceChange = 0;
    if (incomeTypes.includes(tx.referenceType || '')) {
      balanceChange = amount;
    } else if (expenseTypes.includes(tx.referenceType || '')) {
      balanceChange = -amount;
    }

    const updatedTreasuries = treasuries.map(tr => 
      tr.id === treasuryId ? { ...tr, balance: tr.balance + balanceChange } : tr
    );

    setFinancialTransactions(updatedTransactions);
    setTreasuries(updatedTreasuries);
  };

  const unlinkedTransactions = financialTransactions.filter(tx => !tx.isLinked && tx.referenceId);

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': 
        return (
          <Dashboard 
            products={products} 
            sales={sales} 
            purchases={purchases} 
            selectedActivityId={selectedActivityId} 
            activities={activities} 
            setActiveTab={setActiveTab}
            accounts={accounts}
            treasuries={treasuries}
            employees={employees}
            boms={boms}
            productionOrders={productionOrders}
            projects={projects}
            leaseProperties={leaseProperties}
            assets={assets}
            customers={customers}
            suppliers={suppliers}
            stockMovements={stockMovements}
          />
        );
      case 'sales_management':
      case 'sales_management:inventory':
      case 'sales_management:sales':
      case 'sales_management:purchases':
      case 'sales_management:definitions':
      case 'sales_management:activities':
        return (
          <SalesManagement
            activeSubTab={activeTab.includes(':') ? activeTab.split(':')[1] : 'inventory'}
            setActiveSubTab={(sub) => setActiveTab(`sales_management:${sub}`)}
            products={products}
            setProducts={setProducts}
            sales={sales}
            setSales={setSales}
            purchases={purchases}
            setPurchases={setPurchases}
            categories={categories}
            setCategories={setCategories}
            units={units}
            setUnits={setUnits}
            setStockMovements={setStockMovements}
            accounts={accounts}
            setAccounts={setAccounts}
            setFinancialTransactions={setFinancialTransactions}
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            customers={customers}
            setCustomers={setCustomers}
            suppliers={suppliers}
            setSuppliers={setSuppliers}
            selectedActivityId={selectedActivityId}
            activities={activities}
            setActivities={setActivities}
          />
        );
      case 'hr':
      case 'hr:employees':
      case 'hr:loans':
      case 'hr:payroll':
        return (
          <HR 
            activeSubTab={activeTab.includes(':') ? (activeTab.split(':')[1] as any) : 'employees'}
            setActiveSubTab={(sub) => setActiveTab(`hr:${sub}`)}
            employees={employees} 
            setEmployees={setEmployees} 
            payroll={payroll} 
            setPayroll={setPayroll} 
            loans={loans}
            setLoans={setLoans}
            supervisors={supervisors}
            pettyCash={pettyCash}
            projects={projects}
            productionOrders={productionOrders}
            accounts={accounts}
            setAccounts={setAccounts}
            setFinancialTransactions={setFinancialTransactions}
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            selectedActivityId={selectedActivityId}
            activities={activities}
          />
        );
      case 'settings':
      case 'settings:profile':
      case 'settings:users':
      case 'settings:activities':
        return (
          <Settings 
            activeSubTab={activeTab.includes(':') ? (activeTab.split(':')[1] as any) : 'profile'}
            setActiveSubTab={(sub) => setActiveTab(`settings:${sub}`)}
            users={users}
            setUsers={setUsers}
            businessProfile={businessProfile}
            setBusinessProfile={setBusinessProfile}
            activities={activities}
            setActivities={setActivities}
          />
        );
      case 'manufacturing':
      case 'manufacturing:dashboard':
      case 'manufacturing:inventory':
      case 'manufacturing:production':
      case 'manufacturing:assets':
      case 'manufacturing:reports':
      case 'manufacturing:bom':
      case 'manufacturing:orders':
        return (
          <Manufacturing
            activeSubTab={activeTab.includes(':') ? (activeTab.split(':')[1] as any) : 'dashboard'}
            setActiveSubTab={(sub) => setActiveTab(`manufacturing:${sub}`)}
            products={products}
            setProducts={setProducts}
            boms={boms}
            setBoms={setBoms}
            productionOrders={productionOrders}
            setProductionOrders={setProductionOrders}
            employees={employees}
            stockMovements={stockMovements}
            setStockMovements={setStockMovements}
            selectedActivityId={selectedActivityId}
            activities={activities}
            accounts={accounts}
            setAccounts={setAccounts}
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            generalExpenses={generalExpenses}
            setGeneralExpenses={setGeneralExpenses}
            financialTransactions={financialTransactions}
            setFinancialTransactions={setFinancialTransactions}
            projects={projects}
            setProjects={setProjects}
            sales={sales}
            setSales={setSales}
            customers={customers}
            setCustomers={setCustomers}
          />
        );
      case 'contracting':
      case 'contracting:projects':
      case 'contracting:properties':
      case 'contracting:supervisors':
      case 'contracting:petty_cash':
      case 'contracting:reports':
      case 'contracting:supervisor_portal':
        return (
          <Contracting
            activeSubTab={activeTab.includes(':') ? (activeTab.split(':')[1] as any) : 'projects'}
            setActiveSubTab={(sub) => setActiveTab(`contracting:${sub}`)}
            projects={projects}
            setProjects={setProjects}
            supervisors={supervisors}
            setSupervisors={setSupervisors}
            pettyCash={pettyCash}
            setPettyCash={setPettyCash}
            expenditures={expenditures}
            setExpenditures={setExpenditures}
            leaseProperties={leaseProperties}
            setLeaseProperties={setLeaseProperties}
            leaseAgreements={leaseAgreements}
            setLeaseAgreements={setLeaseAgreements}
            employees={employees}
            projectPhases={projectPhases}
            setProjectPhases={setProjectPhases}
            contractingItems={contractingItems}
            setContractingItems={setContractingItems}
            accounts={accounts}
            setAccounts={setAccounts}
            setFinancialTransactions={setFinancialTransactions}
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            selectedActivityId={selectedActivityId}
            activities={activities}
          />
        );
      case 'reports':
        return (
          <Reports 
            sales={sales}
            purchases={purchases}
            employees={employees}
            projects={projects}
            products={products}
            productionOrders={productionOrders}
            stockMovements={stockMovements}
            expenditures={expenditures}
            generalExpenses={generalExpenses}
            generalReceipts={generalReceipts}
            assets={assets}
            assetRentals={assetRentals}
            assetMaintenance={assetMaintenance}
            selectedActivityId={selectedActivityId}
            activities={activities}
          />
        );
      case 'general_inventory':
        return (
          <GeneralInventory 
            products={products}
            setProducts={setProducts}
            categories={categories}
            stockMovements={stockMovements}
            setStockMovements={setStockMovements}
            selectedActivityId={selectedActivityId}
            activities={activities}
          />
        );
      case 'assets':
        return (
          <Assets
            assets={assets}
            setAssets={setAssets}
            assetRentals={assetRentals}
            setAssetRentals={setAssetRentals}
            assetMaintenance={assetMaintenance}
            setAssetMaintenance={setAssetMaintenance}
            projects={projects}
            accounts={accounts}
            setAccounts={setAccounts}
            setFinancialTransactions={setFinancialTransactions}
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            selectedActivityId={selectedActivityId}
            activities={activities}
          />
        );
      case 'expenses':
        return (
          <Expenses
            generalExpenses={generalExpenses}
            setGeneralExpenses={setGeneralExpenses}
            generalReceipts={generalReceipts}
            setGeneralReceipts={setGeneralReceipts}
            projectExpenditures={expenditures}
            payroll={payroll}
            assetMaintenance={assetMaintenance}
            accounts={accounts}
            setAccounts={setAccounts}
            setFinancialTransactions={setFinancialTransactions}
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            selectedActivityId={selectedActivityId}
            activities={activities}
          />
        );
      case 'financial_management':
        return (
          <FinancialManagement 
            accounts={accounts}
            setAccounts={setAccounts}
            transactions={financialTransactions}
            setTransactions={setFinancialTransactions}
          />
        );
      case 'treasury':
      case 'treasury:list':
      case 'treasury:agreements':
      case 'treasury:balance_sheet':
      case 'treasury:trial_balance':
      case 'treasury:cash_flow':
      case 'treasury:collected_invoices':
        return (
          <TreasuryManagement
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            transactions={financialTransactions}
            accounts={accounts}
            setAccounts={setAccounts}
            setFinancialTransactions={setFinancialTransactions}
            selectedActivityId={selectedActivityId}
            activities={activities}
            generalReceipts={generalReceipts}
            setGeneralReceipts={setGeneralReceipts}
            activeSubTab={activeTab.includes(':') ? (activeTab.split(':')[1] as any) : 'list'}
            setActiveSubTab={(sub) => setActiveTab(`treasury:${sub}`)}
          />
        );
      case 'partners':
      case 'partners:customers':
      case 'partners:suppliers':
        return (
          <Partners
            activeSubTab={activeTab.includes(':') ? (activeTab.split(':')[1] as 'customers' | 'suppliers') : 'customers'}
            setActiveSubTab={(sub) => setActiveTab(`partners:${sub}`)}
            customers={customers}
            setCustomers={setCustomers}
            suppliers={suppliers}
            setSuppliers={setSuppliers}
            sales={sales}
            purchases={purchases}
            accounts={accounts}
            setAccounts={setAccounts}
            setFinancialTransactions={setFinancialTransactions}
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            generalReceipts={generalReceipts}
            setGeneralReceipts={setGeneralReceipts}
            generalExpenses={generalExpenses}
            setGeneralExpenses={setGeneralExpenses}
            financialTransactions={financialTransactions}
          />
        );
      default: return <Dashboard products={products} sales={sales} purchases={purchases} selectedActivityId={selectedActivityId} activities={activities} />;
    }
  };

  return (
    <div dir="rtl" className="font-sans antialiased bg-gray-50 min-h-screen text-gray-900 dark:bg-slate-950 dark:text-gray-100 overflow-hidden">
      {isSupervisorOnly ? (
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
          {renderPage()}
        </div>
      ) : (
        <Layout 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          unlinkedTransactions={unlinkedTransactions}
          treasuries={treasuries}
          onLinkTransaction={handleLinkTransaction}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          activities={activities}
          selectedActivityId={selectedActivityId}
          onSelectActivity={setSelectedActivityId}
          currentUser={currentUser}
          setCurrentUser={setCurrentUser}
          users={users}
        >
          {renderPage()}
        </Layout>
      )}
    </div>
  );
}
