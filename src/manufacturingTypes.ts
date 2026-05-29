export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: string;
  status: 'active' | 'inactive';
}

export interface StockTransfer {
  id: string;
  productId: string;
  productName: string;
  fromWarehouseId: string;
  fromWarehouseName: string;
  toWarehouseId: string;
  toWarehouseName: string;
  quantity: number;
  date: string;
  performedBy: string;
}

export interface Machine {
  id: string;
  name: string;
  code: string;
  runningHours: number;
  powerUsage: number; // kWh
  status: 'operational' | 'stopped' | 'maintenance';
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

export interface MachineMaintenance {
  id: string;
  machineId: string;
  machineName: string;
  type: 'preventive' | 'corrective';
  description: string;
  cost: number;
  partsCost: number;
  scheduledDate: string;
  completionDate?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface WorkforceAttendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  status: 'present' | 'absent' | 'vacation' | 'overtime';
  hoursWorked: number;
  performanceScore: number; // 1-100
}

export interface QualityCheck {
  id: string;
  orderId?: string;
  productId: string;
  productName: string;
  inspectorName: string;
  passedQuantity: number;
  failedQuantity: number;
  defectsDetected: string[];
  date: string;
  notes: string;
}

export interface FileAttachment {
  id: string;
  name: string;
  type: 'pdf' | 'image' | 'xlsx' | 'docx';
  entityType: 'product' | 'order' | 'machine' | 'supplier' | 'maintenance';
  entityId: string;
  size: string;
  uploadDate: string;
  url: string;
}

export interface ManufacturingLog {
  id: string;
  type: 'order' | 'warehouse' | 'machine' | 'quality' | 'accounting' | 'backup';
  message: string;
  date: string;
  user: string;
  severity: 'info' | 'warning' | 'success' | 'error';
}
