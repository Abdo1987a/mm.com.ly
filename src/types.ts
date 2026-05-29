export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  unit: string;
  isProduced?: boolean;
  activityId?: string;
}

export interface Sale {
  id: string;
  date: string;
  customerId?: string; // Link to customer
  customerName: string;
  items: SaleItem[];
  totalAmount: number;
  treasuryId?: string;
  paymentType?: 'cash' | 'credit';
  activityId?: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Purchase {
  id: string;
  date: string;
  supplierId?: string; // Link to supplier
  supplierName: string;
  items: PurchaseItem[];
  totalAmount: number;
  treasuryId?: string;
  paymentType?: 'cash' | 'credit';
  activityId?: string;
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  cost: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface Unit {
  id: string;
  name: string;
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  phone: string;
  baseSalary: number;
  salaryType?: 'monthly' | 'meter' | 'half_profit' | 'third_profit' | 'daily' | 'lump_sum'; // نوع الحسبة والأجر
  salaryRateDescription?: string; // تفاصيل أو شرح للحسبة (مثلا: "6,000 د.ل لكل متر مربع")
  bankName?: string;
  accountNumber?: string;
  currentLoans?: number;
  activityId?: string;
}

export interface Loan {
  id: string;
  employeeId: string;
  employeeName: string;
  totalAmount: number;
  remainingAmount: number;
  installmentAmount: number;
  date: string;
  type: 'advance' | 'loan'; // سلفة أو قرض
  status: 'pending' | 'paid' | 'active';
  description: string;
  treasuryId?: string;
  activityId?: string;
}

export interface Adjustment {
  id: string;
  type: 'addition' | 'deduction';
  name: string;
  amount: number;
  category: 'bonus' | 'overtime' | 'allowance' | 'insurance' | 'tax' | 'penalty' | 'other';
}

export interface User {
  id: string;
  name: string;
  username: string;
  role: 'admin' | 'manager' | 'cashier';
  email: string;
  status: 'active' | 'inactive';
  createdAt: string;
  permissions?: {
    dashboard?: boolean;
    // Partners
    partners?: boolean;
    partners_customers_view?: boolean;
    partners_customers_add?: boolean;
    partners_customers_delete?: boolean;
    partners_suppliers_view?: boolean;
    partners_suppliers_add?: boolean;
    partners_suppliers_delete?: boolean;
    // General Inventory
    general_inventory?: boolean;
    inventory_view?: boolean;
    inventory_adjust?: boolean;
    // Financial Management
    financial_management?: boolean;
    financial_view?: boolean;
    financial_journal_add?: boolean;
    // Treasury
    treasury?: boolean;
    treasury_view?: boolean;
    treasury_transfer?: boolean;
    // Expenses
    expenses?: boolean;
    expenses_view?: boolean;
    expenses_add?: boolean;
    // Assets & Properties
    assets?: boolean;
    assets_view?: boolean;
    assets_add_property?: boolean;
    assets_agreed_leases?: boolean;
    // Reports
    reports?: boolean;
    reports_view?: boolean;
    // Sales Management
    sales_management?: boolean;
    sales_inventory_view?: boolean;
    sales_pos_invoice?: boolean;
    sales_pos_refund?: boolean;
    sales_purchase_invoice?: boolean;
    // HR Management
    hr?: boolean;
    hr_employees_view?: boolean;
    hr_employees_add?: boolean;
    hr_loans_manage?: boolean;
    hr_payroll_generate?: boolean;
    // Manufacturing
    manufacturing?: boolean;
    manufacturing_bom_view?: boolean;
    manufacturing_bom_add?: boolean;
    manufacturing_orders_manage?: boolean;
    // Contracting & Real Estate
    contracting?: boolean;
    contracting_projects_view?: boolean;
    contracting_projects_add?: boolean;
    contracting_properties_lease?: boolean;
    contracting_supervisors_manage?: boolean;
    contracting_petty_cash_disburse?: boolean;
    contracting_reports_view?: boolean;
    // Settings
    settings?: boolean;
    settings_profile?: boolean;
    settings_activities?: boolean;
    settings_users?: boolean;
  };
}

export interface BusinessProfile {
  name: string;
  activityType: string;
  address: string;
  phone: string;
  email: string;
  taxNumber?: string;
  currency: string;
  logo?: string;
}

export interface BusinessActivity {
  id: string;
  name: string;
  type: 'retail' | 'workshop' | 'storage' | 'other';
  phone?: string;
  address?: string;
  managerName?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string;
  year: number;
  baseSalary: number;
  additions: Adjustment[];
  deductions: Adjustment[];
  loanDeduction: number;
  netSalary: number;
  paymentMethod: 'cash' | 'bank';
  date: string;
  treasuryId?: string;
  activityId?: string;
}

export interface BOM {
  id: string;
  finishedProductId: string;
  finishedProductName: string;
  items: BOMItem[];
  productionCost: number; // Additional labor/fixed costs
  totalCost: number;
  activityId?: string;
  scrapRate?: number; // النسبة المئوية للهالك المتوقع
  electricityCost?: number; // تكلفة الكهرباء المقدرة للوحدة
  laborCost?: number; // تكلفة العمالة المقدرة للوحدة
  maintenanceCost?: number; // تكلفة الصيانة المقدرة للوحدة
  operationCost?: number; // تكلفة تشغيل الآلات للوحدة
  transportCost?: number; // تكلفة النقل الداخلي للوحدة
  indirectCost?: number; // التكاليف غير المباشرة للوحدة
  stages?: string[]; // مراحل خط الإنتاج
  expectedTimeMinutes?: number; // زمن التشغيل المتوقع بالدقائق
}

export interface BOMItem {
  productId: string;
  productName: string;
  quantity: number;
}

export interface ProductionOrder {
  id: string;
  bomId: string;
  finishedProductId: string;
  finishedProductName: string;
  quantity: number;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'stopped'; // تمت إضافة حالة "متوقف"
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  date: string;
  completionDate?: string;
  activityId?: string;
  
  // حقول رصد التكاليف الفعلية والمحاسبية لخط الإنتاج
  materialsCost?: number; // تكلفة الخامات الكلية المستهلكة
  electricityCost?: number; // تكلفة الكهرباء للمشروع
  laborCost?: number; // تكلفة العمالة المباشرة
  maintenanceCost?: number; // تكلفة الصيانة الموزعة
  operationCost?: number; // أجور التشغيل والطاقة الأخرى
  transportCost?: number; // تكلفة النقل الداخلي
  indirectCost?: number; // التكاليف غير المباشرة والخدمات
  scrapRate?: number; // نسبة الهالك الفعلية المسجلة
  totalProductionCost?: number; // إجمالي التكلفة الكلية للإنتاج
  unitCost?: number; // قيمة تكلفة القطعة أو الوحدة المستخرجة بدقة
  
  stages?: string[]; // المراحل الفعلية المعتمدة
  expectedTimeMinutes?: number; // زمن التشغيل المتوقع الإجمالي
}

export interface Project {
  id: string;
  name: string;
  client: string;
  location: string;
  status: 'planning' | 'active' | 'completed' | 'on_hold';
  budget: number;
  spent: number;
  supervisorId?: string;
  supervisorName?: string;
  startDate: string;
  endDate?: string;
  activityId?: string;
}

export interface Supervisor {
  id: string;
  name: string;
  phone: string;
  email?: string;
  passcode: string;
  activityId?: string;
}

export interface PettyCash {
  id: string;
  supervisorId: string;
  supervisorName: string;
  amount: number;
  spentAmount: number;
  remainingAmount: number;
  status: 'pending' | 'approved' | 'settled';
  date: string;
  description: string;
  treasuryId?: string;
  activityId?: string;
}

export interface ContractingExpenditure {
  id: string;
  projectId: string;
  projectName: string;
  amount: number;
  category: 'materials' | 'labor' | 'equipment' | 'other';
  phase?: string; // New: Work stage (e.g., Foundation)
  itemClause?: string; // New: Item/Clause (e.g., Steel purchase)
  description: string;
  date: string;
  quarter: 1 | 2 | 3 | 4;
  pettyCashId?: string; // Optional: Link to a petty cash record if paid from one
  treasuryId?: string;
  activityId?: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  reason: string;
  date: string;
  userName: string;
  activityId?: string;
}

export interface Asset {
  id: string;
  code: string; // QR or Unique Serial
  name: string;
  category: string;
  status: 'available' | 'rented' | 'maintenance' | 'out_of_service';
  location: string;
  purchaseDate: string;
  purchaseValue: number;
  maintenanceType: 'hours' | 'date';
  maintenanceInterval: number; // Hours or Days
  lastMaintenanceValue: number; // Last hours or Last date as timestamp/days
  currentValue: number; // Current hours or days elapsed
  activityId?: string;
}

export interface AssetRental {
  id: string;
  assetId: string;
  assetName: string;
  customerId: string; // Could be Project ID or Customer Name
  customerName: string;
  startDate: string;
  expectedEndDate: string;
  actualEndDate?: string;
  dailyRate: number;
  status: 'active' | 'completed' | 'overdue';
  totalInvoiced: number;
  activityId?: string;
}

export interface AssetMaintenance {
  id: string;
  assetId: string;
  assetName: string;
  startDate: string;
  endDate?: string;
  type: 'preventive' | 'corrective';
  report?: string;
  partsCost: number;
  laborCost: number;
  status: 'open' | 'closed';
  treasuryId?: string;
  activityId?: string;
}

// Financial Management Types
export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export interface ChartAccount {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  description?: string;
  balance: number;
  isSystem?: boolean; // Accounts like "Sales Revenue" or "Cash" that shouldn't be deleted easily
}

export interface JournalEntry {
  accountId: string;
  accountName: string;
  debit: number;
  credit: number;
}

export interface FinancialTransaction {
  id: string;
  date: string;
  description: string;
  referenceId?: string; // ID of the sale, purchase, etc.
  referenceType?: 'sale' | 'purchase' | 'payroll' | 'expenditure' | 'manual' | 'maintenance' | 'asset_rental' | 'general_expense' | 'receipt';
  entries: JournalEntry[];
  totalDebit: number;
  totalCredit: number;
  treasuryId?: string; // ID of the linked treasury
  isLinked: boolean;   // Whether the transaction is linked to a treasury/bank
  activityId?: string;
}

export interface Treasury {
  id: string;
  name: string;
  balance: number;
  type: 'cash' | 'bank';
  isDefault?: boolean;
  activityId?: string;
}

export interface GeneralExpense {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  paymentMethod: 'cash' | 'bank';
  treasuryId?: string;
  activityId?: string;
}

export interface GeneralReceipt {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  paymentMethod: 'cash' | 'bank';
  treasuryId?: string;
  activityId?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  balance: number; // Positive means customer owes us money (debtor)
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  balance: number; // Positive means we owe supplier money (creditor)
  createdAt: string;
}

export interface LeaseProperty {
  id: string;
  name: string;
  address: string;
  type: 'company_owned' | 'subleased'; // مملوك للشركة أو مستأجر من زبون
  projectId?: string; // المشروع المرتبط به (اختياري)
  clientCost?: number; // قيمة عقد الاستئجار من المالك/الزبون (إذا كان مستأجراً من زبون)
  tenantRevenue: number; // قيمة عقد التأجير المطلوب للغير
  status: 'available' | 'rented' | 'maintenance'; // جاهز للتأجير، مؤجر، قيد الصيانة
  activityId?: string;
}

export interface LeaseAgreement {
  id: string;
  propertyId: string;
  propertyName: string;
  tenantName: string;
  tenantPhone: string;
  rentalAmount: number; // قيمة الإيجار
  periodType: 'monthly' | 'yearly';
  startDate: string;
  endDate: string;
  status: 'active' | 'ended' | 'cancelled';
  totalCollected: number; // المبالغ المحصلة من المستأجر
  totalCostPaid?: number; // المبالغ المدفوعة للمالك الأصلي لطلب الاستئجار منه
  activityId?: string;
}

export function getCurrency(): string {
  try {
    const profile = localStorage.getItem('businessProfile');
    if (profile) {
      const parsed = JSON.parse(profile);
      if (parsed && typeof parsed.currency === 'string' && parsed.currency.trim()) {
        return parsed.currency;
      }
    }
  } catch (e) {
    // Ignore
  }
  return 'د.ل';
}

