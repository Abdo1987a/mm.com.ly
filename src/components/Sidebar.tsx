import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Truck, 
  Menu, 
  X,
  TrendingDown,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Boxes,
  Users,
  Settings,
  Briefcase,
  Wallet,
  Calendar,
  Building2,
  Shield,
  Factory,
  Cpu,
  Layers,
  HardHat,
  Construction,
  ClipboardList,
  PieChart,
  Landmark,
  Target,
  Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { User } from '../types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isDarkMode?: boolean;
  currentUser?: User | null;
}

export function getHasPermission(user: User | null | undefined, permissionKey: string): boolean {
  if (!user) return true; // Default full access
  if (user.role === 'admin') return true; // General Manager / Admin has full permissions

  const perms = user.permissions;
  if (!perms) {
    // If permissions are not customized yet, use default permissions based on job role
    const managerAllowed = [
      'dashboard', 'general_inventory', 'sales_management', 'partners',
      'inventory_view', 'inventory_adjust',
      'sales_inventory_view', 'sales_pos_invoice', 'sales_purchase_invoice',
      'partners_customers_view', 'partners_suppliers_view'
    ];
    const cashierAllowed = [
      'dashboard', 'sales_management', 'partners',
      'sales_pos_invoice', 'partners_customers_view'
    ];

    if (user.role === 'manager') {
      return managerAllowed.includes(permissionKey);
    }
    if (user.role === 'cashier') {
      return cashierAllowed.includes(permissionKey);
    }
    return false;
  }

  // Look up custom checkbox values
  return !!(perms as any)[permissionKey];
}

export function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen, isDarkMode = false, currentUser }: SidebarProps) {
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => 
      prev.includes(id) ? [] : [id]
    );
  };

  const menuItems = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { 
      id: 'partners', 
      label: 'الزبائن والموردين', 
      icon: Users,
      subItems: [
        { id: 'partners:customers', label: 'إدارة الزبائن', icon: Users },
        { id: 'partners:suppliers', label: 'إدارة الموردين', icon: Truck },
      ]
    },
    { id: 'general_inventory', label: 'المخازن العامة', icon: Boxes },
    { id: 'financial_management', label: 'الإدارة المالية', icon: Wallet },
    { 
      id: 'treasury', 
      label: 'الخزائن', 
      icon: Landmark,
      subItems: [
        { id: 'treasury:list', label: 'قائمة الخزائن', icon: Landmark },
        { id: 'treasury:agreements', label: 'اتفاقيات المقطوعية', icon: Briefcase },
        { id: 'treasury:balance_sheet', label: 'الميزانية', icon: Wallet },
        { id: 'treasury:trial_balance', label: 'ميزان المراجعة', icon: ClipboardList },
        { id: 'treasury:cash_flow', label: 'التدفق المالي', icon: TrendingUp },
        { id: 'treasury:collected_invoices', label: 'الفواتير المحصلة', icon: Wallet },
      ]
    },
    { id: 'expenses', label: 'المصاريف', icon: TrendingDown },
    { id: 'assets', label: 'إدارة الأصول', icon: Truck },
    { id: 'reports', label: 'التقارير', icon: PieChart },
    { 
      id: 'sales_management', 
      label: 'المبيعات والمخازن', 
      icon: ShoppingCart,
      subItems: [
        { id: 'sales_management:inventory', label: 'المخازن', icon: Package },
        { id: 'sales_management:sales', label: 'المبيعات', icon: ShoppingCart },
        { id: 'sales_management:purchases', label: 'المشتريات', icon: Truck },
        { id: 'sales_management:definitions', label: 'الفئات والوحدات', icon: Boxes },
        { id: 'sales_management:activities', label: 'إدارة الفروع والأنشطة', icon: Briefcase },
      ]
    },
    { 
      id: 'hr', 
      label: 'إدارة الموارد البشرية', 
      icon: Users,
      subItems: [
        { id: 'hr:employees', label: 'قائمة الموظفين', icon: Users },
        { id: 'hr:loans', label: 'السلف والقروض', icon: Wallet },
        { id: 'hr:payroll', label: 'سجل المدفوعات', icon: Calendar },
      ]
    },
    { 
      id: 'manufacturing', 
      label: 'إدارة التصنيع', 
      icon: Factory,
      subItems: [
        { id: 'manufacturing:dashboard', label: 'لوحة المعاينة', icon: PieChart },
        { id: 'manufacturing:inventory', label: 'المخازن والخامات', icon: Boxes },
        { id: 'manufacturing:production', label: 'خطوط الإنتاج والمسارد', icon: Cpu },
        { id: 'manufacturing:assets', label: 'الآلات والعمالة والورش', icon: Wrench },
        { id: 'manufacturing:reports', label: 'التدقيق والأرشفة والتقارير', icon: ClipboardList },
      ]
    },
    { 
      id: 'contracting', 
      label: 'إدارة العقارات والمقاولات', 
      icon: HardHat,
      subItems: [
        { id: 'contracting:projects', label: 'المشاريع العقارية', icon: Construction },
        { id: 'contracting:properties', label: 'إدارة وتأجير العقارات', icon: Building2 },
        { id: 'contracting:supervisors', label: 'إدارة المشرفين', icon: Users },
        { id: 'contracting:petty_cash', label: 'إدارة العهد', icon: Wallet },
        { id: 'contracting:reports', label: 'التقارير الربعية', icon: PieChart },
        { id: 'contracting:supervisor_portal', label: 'بوابة المشرفين الميدانيين', icon: Target },
      ]
    },
    { 
      id: 'settings', 
      label: 'إعدادات', 
      icon: Settings,
      subItems: [
        { id: 'settings:profile', label: 'الملف التجاري', icon: Building2 },
        { id: 'settings:users', label: 'إدارة المستخدمين', icon: Shield },
      ]
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: isOpen ? 260 : 0, x: isOpen ? 0 : 260 }}
        className={cn(
          "fixed top-0 right-0 bottom-0 z-50 lg:relative lg:w-64 lg:x-0 overflow-hidden shadow-2xl",
          isDarkMode 
            ? "bg-[#2c3545] border-l border-[#202936]" 
            : "bg-[#453582] border-l border-[#3a2c70]",
          !isOpen && "lg:w-0"
        )}
      >
        <div className={cn(
          "flex flex-col h-full w-[260px]",
          isDarkMode ? "bg-[#2c3545]" : "bg-[#453582]"
        )}>
          {/* Header branding like screenshot */}
          <div className={cn(
            "p-5 flex items-center justify-between",
            isDarkMode 
              ? "bg-[#1b2432] border-b border-[#2d3748]" 
              : "bg-[#34276c] border-b border-[#4e3c94]/40"
          )} dir="rtl">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="font-bold text-base text-white font-sans tracking-tight truncate">منظومة المبيعات والحسابات</span>
            </div>
          </div>

          <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
            {(() => {
              const permissionMap: Record<string, string> = {
                'dashboard': 'dashboard',
                'settings:users': 'settings_users',
                'partners': 'partners',
                'general_inventory': 'general_inventory',
                'financial_management': 'financial_management',
                'treasury': 'treasury',
                'expenses': 'expenses',
                'assets': 'assets',
                'reports': 'reports',
                'sales_management': 'sales_management',
                'hr': 'hr',
                'manufacturing': 'manufacturing',
                'contracting': 'contracting',
                'settings': 'settings'
              };

              const subPermissionMap: Record<string, string> = {
                'partners:customers': 'partners_customers_view',
                'partners:suppliers': 'partners_suppliers_view',
                'sales_management:inventory': 'sales_inventory_view',
                'sales_management:sales': 'sales_pos_invoice',
                'sales_management:purchases': 'sales_purchase_invoice',
                'sales_management:definitions': 'sales_inventory_view',
                'sales_management:activities': 'settings_activities',
                'hr:employees': 'hr_employees_view',
                'hr:loans': 'hr_loans_manage',
                'hr:payroll': 'hr_payroll_generate',
                'manufacturing:dashboard': 'manufacturing_bom_view',
                'manufacturing:inventory': 'manufacturing_bom_view',
                'manufacturing:production': 'manufacturing_orders_manage',
                'manufacturing:bom': 'manufacturing_bom_view',
                'manufacturing:orders': 'manufacturing_orders_manage',
                'manufacturing:assets': 'manufacturing_orders_manage',
                'manufacturing:reports': 'manufacturing_bom_view',
                'contracting:projects': 'contracting_projects_view',
                'contracting:properties': 'contracting_properties_lease',
                'contracting:supervisors': 'contracting_supervisors_manage',
                'contracting:petty_cash': 'contracting_petty_cash_disburse',
                'contracting:reports': 'contracting_reports_view',
                'contracting:supervisor_portal': 'contracting',
                'settings:profile': 'settings_profile',
                'settings:users': 'settings_users',
                'settings:activities': 'settings_activities',
                'treasury:list': 'treasury',
                'treasury:agreements': 'treasury',
                'treasury:balance_sheet': 'treasury',
                'treasury:trial_balance': 'treasury',
                'treasury:cash_flow': 'treasury',
                'treasury:collected_invoices': 'treasury',
              };

              const allowedMenuItems = menuItems.filter(item => {
                const permKey = permissionMap[item.id];
                if (!permKey) return true;
                return getHasPermission(currentUser, permKey);
              }).map(item => {
                if (!item.subItems) return item;
                const filteredSubItems = item.subItems.filter(subItem => {
                  const subPermKey = subPermissionMap[subItem.id];
                  if (!subPermKey) return true;
                  return getHasPermission(currentUser, subPermKey);
                });
                return { ...item, subItems: filteredSubItems };
              }).filter(item => {
                // If a menu item has subItems, but all of them are filtered out, hide the parent category
                if (item.subItems && item.subItems.length === 0) return false;
                return true;
              });

              return allowedMenuItems.map((item) => {
                const isSelected = activeTab === item.id || (item.subItems?.some(s => s.id === activeTab));
                const isExpanded = expandedItems.includes(item.id);

                return (
                  <div key={item.id} className="space-y-1">
                    <button
                      onClick={() => {
                        if (item.subItems) {
                          toggleExpand(item.id);
                        } else {
                          setActiveTab(item.id);
                          if (window.innerWidth < 1024) setIsOpen(false);
                        }
                      }}
                      className={cn(
                        "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group text-right cursor-pointer",
                        isSelected
                          ? isDarkMode
                            ? "bg-[#1d2736] text-[#ffffff] font-semibold"
                            : "bg-white text-[#453582] font-semibold shadow-md"
                          : isDarkMode
                            ? "text-[#cbd5e1] hover:bg-[#343e50] hover:text-[#ffffff]"
                            : "text-[#e2e5f0] hover:bg-white/15 hover:text-[#ffffff]"
                      )}
                      dir="rtl"
                    >
                      {/* RTL sequence: Right side containing Icon + Label */}
                      <div className="flex items-center gap-3">
                        <item.icon size={20} className={cn(
                          "transition-colors",
                          isSelected 
                            ? isDarkMode ? "text-white" : "text-[#453582]"
                            : isDarkMode ? "text-[#94a3b8] group-hover:text-white" : "text-[#b0b4db] group-hover:text-white"
                        )} />
                        <span className="font-sans font-medium text-sm text-[14px] leading-6">{item.label}</span>
                      </div>

                      {/* Left side containing navigation indicators */}
                      <div className={cn(
                        "transition-all flex items-center",
                        isDarkMode ? "text-[#94a3b8] group-hover:text-white" : "text-[#b0b4db] group-hover:text-white"
                      )}>
                        {item.subItems ? (
                          isExpanded ? (
                            <ChevronDown size={16} />
                          ) : (
                            <ChevronLeft size={16} className="rtl:rotate-180" />
                          )
                        ) : (
                          item.id === 'dashboard' ? null : <ChevronLeft size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {item.subItems && isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className={cn(
                            "overflow-hidden rounded-xl mr-3 border-r",
                            isDarkMode 
                              ? "bg-[#1f2937]/30 border-[#343e50]/40" 
                              : "bg-white/5 border-white/10"
                          )}
                        >
                          <div className="py-1 space-y-1 pr-2">
                            {item.subItems.map(subItem => (
                              <button
                                key={subItem.id}
                                onClick={() => {
                                  setActiveTab(subItem.id);
                                  if (window.innerWidth < 1024) setIsOpen(false);
                                }}
                                className={cn(
                                  "w-full flex items-center justify-between px-4 py-2 rounded-lg text-sm transition-all text-right cursor-pointer",
                                  activeTab === subItem.id
                                    ? isDarkMode
                                      ? "text-white font-bold bg-[#1d2736]/80"
                                      : "text-white font-bold bg-white/20"
                                    : isDarkMode
                                      ? "text-[#94a3b8] hover:text-white hover:bg-[#343e50]/40"
                                      : "text-[#cbd5e1] hover:text-white hover:bg-white/5"
                                )}
                                dir="rtl"
                              >
                                <div className="flex items-center gap-2.5">
                                  <subItem.icon size={15} className={cn(
                                    activeTab === subItem.id
                                      ? "text-white"
                                      : isDarkMode ? "text-[#64748b]" : "text-[#b0b5db]"
                                  )} />
                                  <span className="font-sans font-medium text-xs leading-5">{subItem.label}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              });
            })()}
          </nav>

          {/* Removed duplicate settings footer */}
        </div>
      </motion.aside>
    </>
  );
}
