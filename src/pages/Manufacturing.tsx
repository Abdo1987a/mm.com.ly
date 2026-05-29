import React, { useState, useEffect } from 'react';
import { 
  Factory, 
  Layers, 
  Cpu, 
  MapPin, 
  Settings, 
  Wrench, 
  Users, 
  FileText, 
  ShieldAlert, 
  Database,
  History,
  Activity,
  Archive,
  BarChart2
} from 'lucide-react';
import { 
  Product, 
  BOM, 
  ProductionOrder, 
  Employee, 
  StockMovement, 
  ChartAccount, 
  Treasury, 
  GeneralExpense, 
  FinancialTransaction,
  Project,
  Sale,
  Customer
} from '../types';
import { Warehouse, Machine, MachineMaintenance, QualityCheck, FileAttachment } from '../manufacturingTypes';
import { getOrSeedManufacturingData } from '../utils/manufacturingSeeder';
import { apiService } from '../utils/apiService';

// Import subcomponents
import { ManufacturingDashboard } from '../components/ManufacturingDashboard';
import { ManufacturingInventory } from '../components/ManufacturingInventory';
import { ManufacturingProduction } from '../components/ManufacturingProduction';
import { ManufacturingAssets } from '../components/ManufacturingAssets';
import { ManufacturingReports } from '../components/ManufacturingReports';

interface ManufacturingProps {
  activeSubTab: string;
  setActiveSubTab: (tab: string) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  boms: BOM[];
  setBoms: React.Dispatch<React.SetStateAction<BOM[]>>;
  productionOrders: ProductionOrder[];
  setProductionOrders: React.Dispatch<React.SetStateAction<ProductionOrder[]>>;
  employees: Employee[];
  stockMovements: StockMovement[];
  setStockMovements: React.Dispatch<React.SetStateAction<StockMovement[]>>;
  selectedActivityId?: string;
  activities?: any[];
  
  // Financial parameters passed from App.tsx
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  generalExpenses: GeneralExpense[];
  setGeneralExpenses: React.Dispatch<React.SetStateAction<GeneralExpense[]>>;
  financialTransactions: FinancialTransaction[];
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;

  // Combined Sales, Projects, and Customers variables
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
}

export function Manufacturing({
  activeSubTab,
  setActiveSubTab,
  products,
  setProducts,
  boms,
  setBoms,
  productionOrders,
  setProductionOrders,
  employees,
  stockMovements,
  setStockMovements,
  selectedActivityId = 'all',
  activities = [],
  accounts,
  setAccounts,
  treasuries,
  setTreasuries,
  generalExpenses,
  setGeneralExpenses,
  financialTransactions,
  setFinancialTransactions,
  projects,
  setProjects,
  sales,
  setSales,
  customers,
  setCustomers
}: ManufacturingProps) {
  
  // Localized manufacturing state categories
  const [warehouses, setRawWarehouses] = useState<Warehouse[]>([]);
  const [machines, setRawMachines] = useState<Machine[]>([]);
  const [maintenances, setRawMaintenances] = useState<MachineMaintenance[]>([]);
  const [qualityChecks, setRawQualityChecks] = useState<QualityCheck[]>([]);
  const [attachments, setRawAttachments] = useState<FileAttachment[]>([]);

  // Wrap state dispatchers with real background background syncing
  const setWarehouses = (val: React.SetStateAction<Warehouse[]>) => {
    setRawWarehouses(prev => {
      const next = typeof val === 'function' ? (val as Function)(prev) : val;
      if (next.length > prev.length) {
        const added = next.filter(n => !prev.some(p => p.id === n.id));
        added.forEach(item => apiService.addWarehouse(item));
      } else if (next.length < prev.length) {
        const deleted = prev.filter(p => !next.some(n => n.id === p.id));
        deleted.forEach(item => apiService.deleteWarehouse(item.id));
      } else {
        next.forEach(item => {
          const old = prev.find(p => p.id === item.id);
          if (old && JSON.stringify(old) !== JSON.stringify(item)) {
            apiService.updateWarehouse(item.id, item);
          }
        });
      }
      return next;
    });
  };

  const setMachines = (val: React.SetStateAction<Machine[]>) => {
    setRawMachines(prev => {
      const next = typeof val === 'function' ? (val as Function)(prev) : val;
      if (next.length > prev.length) {
        const added = next.filter(n => !prev.some(p => p.id === n.id));
        added.forEach(item => apiService.addMachine(item));
      } else if (next.length < prev.length) {
        const deleted = prev.filter(p => !next.some(n => n.id === p.id));
        deleted.forEach(item => apiService.deleteMachine(item.id));
      } else {
        next.forEach(item => {
          const old = prev.find(p => p.id === item.id);
          if (old && JSON.stringify(old) !== JSON.stringify(item)) {
            apiService.updateMachine(item.id, item);
          }
        });
      }
      return next;
    });
  };

  const setMaintenances = (val: React.SetStateAction<MachineMaintenance[]>) => {
    setRawMaintenances(prev => {
      const next = typeof val === 'function' ? (val as Function)(prev) : val;
      if (next.length > prev.length) {
        const added = next.filter(n => !prev.some(p => p.id === n.id));
        added.forEach(item => apiService.addMaintenance(item));
      } else if (next.length < prev.length) {
        const deleted = prev.filter(p => !next.some(n => n.id === p.id));
        deleted.forEach(item => apiService.deleteMaintenance(item.id));
      } else {
        next.forEach(item => {
          const old = prev.find(p => p.id === item.id);
          if (old && JSON.stringify(old) !== JSON.stringify(item)) {
            apiService.updateMaintenance(item.id, item);
          }
        });
      }
      return next;
    });
  };

  const setQualityChecks = (val: React.SetStateAction<QualityCheck[]>) => {
    setRawQualityChecks(prev => {
      const next = typeof val === 'function' ? (val as Function)(prev) : val;
      if (next.length > prev.length) {
        const added = next.filter(n => !prev.some(p => p.id === n.id));
        added.forEach(item => apiService.addQualityCheck(item));
      }
      return next;
    });
  };

  const setAttachments = (val: React.SetStateAction<FileAttachment[]>) => {
    setRawAttachments(prev => {
      const next = typeof val === 'function' ? (val as Function)(prev) : val;
      if (next.length > prev.length) {
        const added = next.filter(n => !prev.some(p => p.id === n.id));
        added.forEach(item => {
          apiService.uploadAttachment({
            name: item.name,
            type: item.type,
            entityType: item.entityType,
            entityId: item.entityId,
            size: item.size
          });
        });
      } else if (next.length < prev.length) {
        const deleted = prev.filter(p => !next.some(n => n.id === p.id));
        deleted.forEach(item => apiService.deleteAttachment(item.id));
      }
      return next;
    });
  };

  // Local active inner subtab
  const [innerTab, setInnerTab] = useState<'dashboard' | 'inventory' | 'production' | 'assets' | 'reports'>('dashboard');

  // Synchronize activeSubTab from sidebar with innerTab
  useEffect(() => {
    if (activeSubTab === 'bom' || activeSubTab === 'orders' || activeSubTab === 'production') {
      setInnerTab('production');
    } else if (['dashboard', 'inventory', 'assets', 'reports'].includes(activeSubTab)) {
      setInnerTab(activeSubTab as any);
    }
  }, [activeSubTab]);

  const handleTabChange = (tab: 'dashboard' | 'inventory' | 'production' | 'assets' | 'reports') => {
    setInnerTab(tab);
    setActiveSubTab(tab);
  };

  // Load and seed manufacturing data on component mount from express postgresql/json real server
  useEffect(() => {
    apiService.getWarehouses().then(data => {
      if (data && data.length > 0) setRawWarehouses(data);
    });
    apiService.getMachines().then(data => {
      if (data && data.length > 0) setRawMachines(data);
    });
    apiService.getMaintenances().then(data => {
      if (data && data.length > 0) setRawMaintenances(data);
    });
    apiService.getQualityChecks().then(data => {
      if (data && data.length > 0) setRawQualityChecks(data);
    });
    apiService.getAttachments().then(data => {
      if (data && data.length > 0) setRawAttachments(data);
    });

    // Load globally shared items from fullstack database
    apiService.getProducts().then(data => {
      if (data && data.length > 0) setProducts(data);
    });
    apiService.getBoms().then(data => {
      if (data && data.length > 0) setBoms(data);
    });
    apiService.getOrders().then(data => {
      if (data && data.length > 0) setProductionOrders(data);
    });
  }, []);

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      {/* Banner and Header Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 border p-6 rounded-[2.5rem] shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 rounded-xl flex items-center justify-center">
              <Factory size={22} className="animate-spin-slow" />
            </div>
            <h1 className="text-xl font-black text-gray-950 dark:text-white">نظام ساب لالتزام وإدارة التصنيع العسكري والصناعي</h1>
          </div>
          <p className="text-xs text-gray-450 dark:text-gray-500 mt-1.5 font-bold">المعايير المدمجة لربط المدخلات الفنية بالهندسة المعملية والترحيل المحاسبي المزدوج</p>
        </div>
        
        {/* Navigation tabs bento bar */}
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => handleTabChange('dashboard')}
            className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-all flex items-center gap-1.5 ${innerTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-55 hover:bg-gray-100 text-gray-500 dark:text-gray-450'}`}
          >
            <BarChart2 size={14} /> لوحة المعاينة
          </button>
          
          <button 
            onClick={() => handleTabChange('inventory')}
            className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-all flex items-center gap-1.5 ${innerTab === 'inventory' ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-55 hover:bg-gray-100 text-gray-500 dark:text-gray-450'}`}
          >
            <MapPin size={14} /> المخازن والخامات
          </button>

          <button 
            onClick={() => handleTabChange('production')}
            className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-all flex items-center gap-1.5 ${innerTab === 'production' ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-55 hover:bg-gray-100 text-gray-500 dark:text-gray-450'}`}
          >
            <Cpu size={14} /> خطوط الإنتاج والمسارد
          </button>

          <button 
            onClick={() => handleTabChange('assets')}
            className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-all flex items-center gap-1.5 ${innerTab === 'assets' ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-55 hover:bg-gray-100 text-gray-500 dark:text-gray-450'}`}
          >
            <Wrench size={14} /> الآلات والعمالة
          </button>

          <button 
            onClick={() => handleTabChange('reports')}
            className={`px-4 py-2 text-xs font-black rounded-full cursor-pointer transition-all flex items-center gap-1.5 ${innerTab === 'reports' ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-55 hover:bg-gray-100 text-gray-500 dark:text-gray-450'}`}
          >
            <Archive size={14} /> التدقيق والأرشفة مجاناً
          </button>
        </div>
      </div>

      {/* Main Tab Render Grid */}
      <div className="animate-in fade-in slide-in-from-top-2 duration-300">
        {innerTab === 'dashboard' && (
          <ManufacturingDashboard 
            productionOrders={productionOrders}
            machines={machines}
            qualityChecks={qualityChecks}
            products={products}
            onNavigateTab={(tab) => setInnerTab(tab as any)}
          />
        )}

        {innerTab === 'inventory' && (
          <ManufacturingInventory 
            products={products}
            setProducts={setProducts}
            warehouses={warehouses}
            setWarehouses={setWarehouses}
            stockMovements={stockMovements}
            setStockMovements={setStockMovements}
            selectedActivityId={selectedActivityId}
          />
        )}

        {innerTab === 'production' && (
          <ManufacturingProduction 
            products={products}
            setProducts={setProducts}
            boms={boms}
            setBoms={setBoms}
            productionOrders={productionOrders}
            setProductionOrders={setProductionOrders}
            employees={employees}
            setStockMovements={setStockMovements}
            machines={machines}
            setMachines={setMachines}
            selectedActivityId={selectedActivityId}
            
            // Financial props
            accounts={accounts}
            setAccounts={setAccounts}
            treasuries={treasuries}
            setTreasuries={setTreasuries}
            generalExpenses={generalExpenses}
            setGeneralExpenses={setGeneralExpenses}
            financialTransactions={financialTransactions}
            setFinancialTransactions={setFinancialTransactions}

            // Integrated CRM/MRP flow variables
            projects={projects}
            setProjects={setProjects}
            sales={sales}
            setSales={setSales}
            customers={customers}
            setCustomers={setCustomers}
          />
        )}

        {innerTab === 'assets' && (
          <ManufacturingAssets 
            machines={machines}
            setMachines={setMachines}
            maintenances={maintenances}
            setMaintenances={setMaintenances}
            employees={employees}
          />
        )}

        {innerTab === 'reports' && (
          <ManufacturingReports 
            products={products}
            productionOrders={productionOrders}
            stockMovements={stockMovements}
            qualityChecks={qualityChecks}
            setQualityChecks={setQualityChecks}
            attachments={attachments}
            setAttachments={setAttachments}
          />
        )}
      </div>
    </div>
  );
}
