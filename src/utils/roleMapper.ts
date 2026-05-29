export type SalaryType = 'monthly' | 'meter' | 'half_profit' | 'third_profit' | 'daily' | 'lump_sum';

export interface SalaryTypeConfig {
  id: SalaryType;
  label: string;
  badgeColor: string;
  placeholder: string;
}

export const SALARY_TYPES: SalaryTypeConfig[] = [
  { id: 'monthly', label: 'راتب شهري 📅', badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200', placeholder: 'المرتب الشهري الثابت' },
  { id: 'meter', label: 'حسب المتر النظير 📏', badgeColor: 'bg-cyan-50 text-cyan-800 border-cyan-200', placeholder: 'سعر المتر المربع / الطولي' },
  { id: 'half_profit', label: 'نصف المكسب (50%) 🤝', badgeColor: 'bg-purple-50 text-purple-800 border-purple-200', placeholder: 'القيمة التقديرية أو الضمان' },
  { id: 'third_profit', label: 'بالثلث (33.3%) 📈', badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-200', placeholder: 'القيمة التقديرية أو نسبة الثلث' },
  { id: 'daily', label: 'أجر يومي (يومية) ☀️', badgeColor: 'bg-amber-50 text-amber-800 border-amber-200', placeholder: 'الأجر اليومي' },
  { id: 'lump_sum', label: 'أعمال مقطوعية 📦', badgeColor: 'bg-rose-50 text-rose-800 border-rose-200', placeholder: 'قيمة أعمال المقطوعية المتفق عليها' }
];

export const getSalaryTypeDetails = (type?: string): SalaryTypeConfig => {
  const found = SALARY_TYPES.find(t => t.id === type);
  return found || { id: 'monthly', label: 'راتب شهري 📅', badgeColor: 'bg-emerald-50 text-emerald-850 border-emerald-200', placeholder: 'المرتب الشهري الثابت' };
};

// Intelligent Job Title & Subsystem Mapping Client Service for ERP-level task orchestration
import { Employee } from '../types';

export type ERP_SYSTEM_MODULE = 'manufacturing' | 'contracting' | 'sales_inventory' | 'finance';

export interface PositionDescriptor {
  title: string;
  defaultSystems: ERP_SYSTEM_MODULE[];
  categoryLabel: string;
}

// Predefined semantic map of standard Iraqi/Arab market job descriptors
export const ERP_PRESET_POSITIONS: PositionDescriptor[] = [
  { title: 'فني تشغيل وصيانة', defaultSystems: ['manufacturing', 'contracting'], categoryLabel: 'فني وميداني' },
  { title: 'فني تجميع ومعمل', defaultSystems: ['manufacturing'], categoryLabel: 'تصنيع معامل' },
  { title: 'مهندس إنتاج صناعي', defaultSystems: ['manufacturing'], categoryLabel: 'هندسة وتصنيع' },
  { title: 'مشغل رافعة وماكينات', defaultSystems: ['manufacturing', 'contracting'], categoryLabel: 'تشغيل آليات' },
  { title: 'مهندس مدني موقعي', defaultSystems: ['contracting'], categoryLabel: 'هندسة مقاولات' },
  { title: 'مشرف ميداني ومشاريع', defaultSystems: ['contracting'], categoryLabel: 'إشراف مقاولات' },
  { title: 'عامل بناء وتشييد', defaultSystems: ['contracting'], categoryLabel: 'عمالة ماهرة' },
  { title: 'فني كهربائي وتمديدات', defaultSystems: ['contracting', 'manufacturing'], categoryLabel: 'فني تخصصي' },
  { title: 'موظف مبيعات معرض', defaultSystems: ['sales_inventory'], categoryLabel: 'مبيعات وتسويق' },
  { title: 'مندوب مبيعات خارجي', defaultSystems: ['sales_inventory'], categoryLabel: 'مبيعات وتسويق' },
  { title: 'أمين مخازن وشحنات', defaultSystems: ['sales_inventory'], categoryLabel: 'مخازن جرد' },
  { title: 'كاشير ومبيعات نقدية', defaultSystems: ['sales_inventory', 'finance'], categoryLabel: 'المكاتب الأمامية' },
  { title: 'محاسب مالي وتكاليف', defaultSystems: ['finance'], categoryLabel: 'إدارة مالية' },
  { title: 'مدير حسابات وتدقيق', defaultSystems: ['finance'], categoryLabel: 'إدارة مالية' },
  { title: 'مدير مشاريع تنفيذي', defaultSystems: ['contracting', 'finance'], categoryLabel: 'إدارة تنفيذية' },
  { title: 'مدير عام مجمع', defaultSystems: ['manufacturing', 'contracting', 'sales_inventory', 'finance'], categoryLabel: 'إدارة عليا' }
];

/**
 * Automatically maps a typed or selected job title string to its natural ERP modules
 */
export const guessSystemsByPosition = (position: string): ERP_SYSTEM_MODULE[] => {
  if (!position) return ['sales_inventory'];
  
  const normalized = position.trim().toLowerCase();
  
  // Clean custom matches or fallback to presets
  const strictMatch = ERP_PRESET_POSITIONS.find(
    p => p.title.toLowerCase() === normalized || normalized.includes(p.title.toLowerCase())
  );
  if (strictMatch) return strictMatch.defaultSystems;

  // Semantic heuristic matches
  const systems: ERP_SYSTEM_MODULE[] = [];
  
  if (normalized.includes('فني') || normalized.includes('تشغيل') || normalized.includes('ماكينة') || normalized.includes('تجميع') || normalized.includes('صيانة')) {
    systems.push('manufacturing');
  }
  if (normalized.includes('بناء') || normalized.includes('مدني') || normalized.includes('مشرف') || normalized.includes('موقع') || normalized.includes('مشاريع') || normalized.includes('مقاولات') || normalized.includes('كهربا') || normalized.includes('ميدان')) {
    systems.push('contracting');
  }
  if (normalized.includes('مبيعات') || normalized.includes('مندوب') || normalized.includes('مخزن') || normalized.includes('مستودع') || normalized.includes('جرد') || normalized.includes('شحن')) {
    systems.push('sales_inventory');
  }
  if (normalized.includes('محاسب') || normalized.includes('مالي') || normalized.includes('حساب') || normalized.includes('مدير') || normalized.includes('خزينة') || normalized.includes('كاشير')) {
    systems.push('finance');
  }

  // Fallback if no keywords hit
  return systems.length > 0 ? systems : ['sales_inventory'];
};

/**
 * Get human-readable Arabic name for each ERP system module
 */
export const getSystemModuleNameArabic = (module: ERP_SYSTEM_MODULE): string => {
  switch (module) {
    case 'manufacturing': return 'التصنيع والمعامل 🛠️';
    case 'contracting': return 'المقاولات والمشاريع 🏗️';
    case 'sales_inventory': return 'المبيعات والمخازن 🛒';
    case 'finance': return 'المالية والحسابات 💵';
  }
};

/**
 * Safe filters to feed the respective forms so that forms only show compatible employees
 */
export const filterEmployeesForManufacturing = (employees: Employee[]): Employee[] => {
  return employees.filter(emp => {
    const systems = getEmployeeAssignedSystems(emp);
    return systems.includes('manufacturing');
  });
};

export const filterEmployeesForContracting = (employees: Employee[]): Employee[] => {
  return employees.filter(emp => {
    const systems = getEmployeeAssignedSystems(emp);
    return systems.includes('contracting');
  });
};

export const filterEmployeesForSalesAndInventory = (employees: Employee[]): Employee[] => {
  return employees.filter(emp => {
    const systems = getEmployeeAssignedSystems(emp);
    return systems.includes('sales_inventory');
  });
};

export const filterEmployeesForFinance = (employees: Employee[]): Employee[] => {
  return employees.filter(emp => {
    const systems = getEmployeeAssignedSystems(emp);
    return systems.includes('finance');
  });
};

/**
 * Access safe storage of employee-system mapping or fall back on runtime heuristics
 */
export const getEmployeeAssignedSystems = (employee: Employee): ERP_SYSTEM_MODULE[] => {
  // Try to read custom assigned systems from localized mapping arrays or fallback
  try {
    const customMapStr = localStorage.getItem(`emp_systems_${employee.id}`);
    if (customMapStr) {
      return JSON.parse(customMapStr);
    }
  } catch (e) {
    console.error('Error reading custom system mapping', e);
  }
  
  // Heuristic guess based on position text
  return guessSystemsByPosition(employee.position);
};

/**
 * Persists an employee's assigned systems list
 */
export const saveEmployeeAssignedSystems = (employeeId: string, systems: ERP_SYSTEM_MODULE[]) => {
  try {
    localStorage.setItem(`emp_systems_${employeeId}`, JSON.stringify(systems));
  } catch (err) {
    console.error('Error writing custom system mapping', err);
  }
};
