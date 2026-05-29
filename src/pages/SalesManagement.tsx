import React, { useState } from 'react';
import { Package, ShoppingCart, Truck, Boxes, Briefcase } from 'lucide-react';
import { motion } from 'motion/react';
import { Inventory } from './Inventory';
import { Sales } from './Sales';
import { Purchases } from './Purchases';
import { Definitions } from './Definitions';
import { ActivitiesTab } from '../components/ActivitiesTab';
import { Product, Sale, Purchase, Category, Unit, StockMovement, ChartAccount, FinancialTransaction, Treasury, Customer, Supplier, BusinessActivity } from '../types';

interface SalesManagementProps {
  activeSubTab: string;
  setActiveSubTab: (tab: any) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  purchases: Purchase[];
  setPurchases: React.Dispatch<React.SetStateAction<Purchase[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  units: Unit[];
  setUnits: React.Dispatch<React.SetStateAction<Unit[]>>;
  setStockMovements: React.Dispatch<React.SetStateAction<StockMovement[]>>;
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  selectedActivityId?: string;
  activities?: BusinessActivity[];
  setActivities: React.Dispatch<React.SetStateAction<BusinessActivity[]>>;
}

export function SalesManagement({
  activeSubTab, setActiveSubTab,
  products, setProducts,
  sales, setSales,
  purchases, setPurchases,
  categories, setCategories,
  units, setUnits,
  setStockMovements,
  accounts, setAccounts,
  setFinancialTransactions,
  treasuries,
  setTreasuries,
  customers,
  setCustomers,
  suppliers,
  setSuppliers,
  selectedActivityId = 'all',
  activities = [],
  setActivities
}: SalesManagementProps) {
  const tabs = [
    { id: 'inventory', label: 'المخازن', icon: Package },
    { id: 'sales', label: 'المبيعات', icon: ShoppingCart },
    { id: 'purchases', label: 'المشتريات', icon: Truck },
    { id: 'definitions', label: 'الفئات والوحدات', icon: Boxes },
    { id: 'activities', label: 'إدارة الفروع والأنشطة', icon: Briefcase },
  ];

  const renderContent = () => {
    switch (activeSubTab) {
      case 'inventory': return <Inventory products={products} setProducts={setProducts} categories={categories} units={units} />;
      case 'sales': return (
        <Sales 
          sales={sales} 
          setSales={setSales} 
          products={products} 
          setProducts={setProducts} 
          setStockMovements={setStockMovements}
          accounts={accounts}
          setAccounts={setAccounts}
          setFinancialTransactions={setFinancialTransactions}
          treasuries={treasuries}
          setTreasuries={setTreasuries}
          customers={customers}
          setCustomers={setCustomers}
          selectedActivityId={selectedActivityId}
          activities={activities}
        />
      );
      case 'purchases': return (
        <Purchases 
          purchases={purchases} 
          setPurchases={setPurchases} 
          products={products} 
          setProducts={setProducts} 
          setStockMovements={setStockMovements}
          accounts={accounts}
          setAccounts={setAccounts}
          setFinancialTransactions={setFinancialTransactions}
          treasuries={treasuries}
          setTreasuries={setTreasuries}
          suppliers={suppliers}
          setSuppliers={setSuppliers}
          selectedActivityId={selectedActivityId}
          activities={activities}
        />
      );
      case 'definitions': return <Definitions categories={categories} setCategories={setCategories} units={units} setUnits={setUnits} />;
      case 'activities': return <ActivitiesTab activities={activities} setActivities={setActivities} />;
      default: return <Inventory products={products} setProducts={setProducts} categories={categories} units={units} />;
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex border-b border-gray-200 bg-white rounded-t-2xl px-4 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-6 py-4 font-bold text-sm transition-colors relative flex items-center gap-2 whitespace-nowrap ${
              activeSubTab === tab.id ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
            {activeSubTab === tab.id && (
              <motion.div 
                layoutId="sales-management-tab" 
                className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" 
                transition={{ duration: 0.2 }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="animate-in fade-in slide-in-from-top-2 duration-300">
        {renderContent()}
      </div>
    </div>
  );
}
