// ERP Grade API integration client layer with elegant fallback architecture
import { Warehouse, Machine, MachineMaintenance, QualityCheck, FileAttachment, ManufacturingLog } from '../manufacturingTypes';
import { Product, BOM, ProductionOrder, StockMovement } from '../types';

const API_BASE = '/api/mfg';

// Fallback to localStorage if any API fails
const safeLocalStorageGet = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const safeLocalStorageSet = (key: string, val: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.error('LocalStorage write failed:', err);
  }
};

export const apiService = {
  // --- 1. Warehouses ---
  async getWarehouses(): Promise<Warehouse[]> {
    try {
      const res = await fetch(`${API_BASE}/warehouses`);
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      safeLocalStorageSet('mfg_warehouses', data);
      return data;
    } catch {
      return safeLocalStorageGet<Warehouse[]>('mfg_warehouses', []);
    }
  },

  async addWarehouse(wh: Warehouse): Promise<Warehouse> {
    try {
      const res = await fetch(`${API_BASE}/warehouses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(wh)
      });
      return await res.json();
    } catch {
      const current = safeLocalStorageGet<Warehouse[]>('mfg_warehouses', []);
      const updated = [...current, wh];
      safeLocalStorageSet('mfg_warehouses', updated);
      return wh;
    }
  },

  async updateWarehouse(id: string, wh: Partial<Warehouse>): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/warehouses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(wh)
      });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<Warehouse[]>('mfg_warehouses', []);
      const updated = current.map(item => item.id === id ? { ...item, ...wh } : item);
      safeLocalStorageSet('mfg_warehouses', updated);
      return true;
    }
  },

  async deleteWarehouse(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/warehouses/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<Warehouse[]>('mfg_warehouses', []);
      const filtered = current.filter(item => item.id !== id);
      safeLocalStorageSet('mfg_warehouses', filtered);
      return true;
    }
  },

  // --- 2. Products ---
  async getProducts(): Promise<Product[]> {
    try {
      const res = await fetch(`${API_BASE}/products`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      safeLocalStorageSet('products', data);
      return data;
    } catch {
      return safeLocalStorageGet<Product[]>('products', []);
    }
  },

  async addProduct(p: Product): Promise<Product> {
    try {
      const res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p)
      });
      return await res.json();
    } catch {
      const current = safeLocalStorageGet<Product[]>('products', []);
      const updated = [...current, p];
      safeLocalStorageSet('products', updated);
      return p;
    }
  },

  async updateProduct(id: string, p: Partial<Product>): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p)
      });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<Product[]>('products', []);
      const updated = current.map(item => item.id === id ? { ...item, ...p } : item);
      safeLocalStorageSet('products', updated);
      return true;
    }
  },

  // --- 3. BOM (Bill of Materials) ---
  async getBoms(): Promise<BOM[]> {
    try {
      const res = await fetch(`${API_BASE}/boms`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      safeLocalStorageSet('boms', data);
      return data;
    } catch {
      return safeLocalStorageGet<BOM[]>('boms', []);
    }
  },

  async addBom(bom: BOM): Promise<BOM> {
    try {
      const res = await fetch(`${API_BASE}/boms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bom)
      });
      return await res.json();
    } catch {
      const current = safeLocalStorageGet<BOM[]>('boms', []);
      const updated = [...current, bom];
      safeLocalStorageSet('boms', updated);
      return bom;
    }
  },

  async updateBom(id: string, bom: Partial<BOM>): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/boms/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bom)
      });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<BOM[]>('boms', []);
      const updated = current.map(item => item.id === id ? { ...item, ...bom } : item);
      safeLocalStorageSet('boms', updated);
      return true;
    }
  },

  async deleteBom(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/boms/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<BOM[]>('boms', []);
      const filtered = current.filter(item => item.id !== id);
      safeLocalStorageSet('boms', filtered);
      return true;
    }
  },

  // --- 4. Production Orders ---
  async getOrders(): Promise<ProductionOrder[]> {
    try {
      const res = await fetch(`${API_BASE}/orders`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      safeLocalStorageSet('productionOrders', data);
      return data;
    } catch {
      return safeLocalStorageGet<ProductionOrder[]>('productionOrders', []);
    }
  },

  async addOrder(mo: ProductionOrder): Promise<ProductionOrder> {
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mo)
      });
      return await res.json();
    } catch {
      const current = safeLocalStorageGet<ProductionOrder[]>('productionOrders', []);
      const updated = [...current, mo];
      safeLocalStorageSet('productionOrders', updated);
      return mo;
    }
  },

  async updateOrder(id: string, mo: Partial<ProductionOrder>): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mo)
      });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<ProductionOrder[]>('productionOrders', []);
      const updated = current.map(item => item.id === id ? { ...item, ...mo } : item);
      safeLocalStorageSet('productionOrders', updated);
      return true;
    }
  },

  async deleteOrder(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/orders/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<ProductionOrder[]>('productionOrders', []);
      const filtered = current.filter(item => item.id !== id);
      safeLocalStorageSet('productionOrders', filtered);
      return true;
    }
  },

  // --- 5. Machines ---
  async getMachines(): Promise<Machine[]> {
    try {
      const res = await fetch(`${API_BASE}/machines`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      safeLocalStorageSet('mfg_machines', data);
      return data;
    } catch {
      return safeLocalStorageGet<Machine[]>('mfg_machines', []);
    }
  },

  async addMachine(m: Machine): Promise<Machine> {
    try {
      const res = await fetch(`${API_BASE}/machines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(m)
      });
      return await res.json();
    } catch {
      const current = safeLocalStorageGet<Machine[]>('mfg_machines', []);
      const updated = [...current, m];
      safeLocalStorageSet('mfg_machines', updated);
      return m;
    }
  },

  async updateMachine(id: string, m: Partial<Machine>): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/machines/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(m)
      });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<Machine[]>('mfg_machines', []);
      const updated = current.map(item => item.id === id ? { ...item, ...m } : item);
      safeLocalStorageSet('mfg_machines', updated);
      return true;
    }
  },

  async deleteMachine(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/machines/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<Machine[]>('mfg_machines', []);
      const filtered = current.filter(item => item.id !== id);
      safeLocalStorageSet('mfg_machines', filtered);
      return true;
    }
  },

  // --- 6. Maintenance ---
  async getMaintenances(): Promise<MachineMaintenance[]> {
    try {
      const res = await fetch(`${API_BASE}/maintenances`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      safeLocalStorageSet('mfg_maintenances', data);
      return data;
    } catch {
      return safeLocalStorageGet<MachineMaintenance[]>('mfg_maintenances', []);
    }
  },

  async addMaintenance(m: MachineMaintenance): Promise<MachineMaintenance> {
    try {
      const res = await fetch(`${API_BASE}/maintenances`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(m)
      });
      return await res.json();
    } catch {
      const current = safeLocalStorageGet<MachineMaintenance[]>('mfg_maintenances', []);
      const updated = [...current, m];
      safeLocalStorageSet('mfg_maintenances', updated);
      return m;
    }
  },

  async updateMaintenance(id: string, m: Partial<MachineMaintenance>): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/maintenances/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(m)
      });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<MachineMaintenance[]>('mfg_maintenances', []);
      const updated = current.map(item => item.id === id ? { ...item, ...m } : item);
      safeLocalStorageSet('mfg_maintenances', updated);
      return true;
    }
  },

  async deleteMaintenance(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/maintenances/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<MachineMaintenance[]>('mfg_maintenances', []);
      const filtered = current.filter(item => item.id !== id);
      safeLocalStorageSet('mfg_maintenances', filtered);
      return true;
    }
  },

  // --- 7. Quality Checks (QA) ---
  async getQualityChecks(): Promise<QualityCheck[]> {
    try {
      const res = await fetch(`${API_BASE}/quality-checks`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      safeLocalStorageSet('mfg_quality_checks', data);
      return data;
    } catch {
      return safeLocalStorageGet<QualityCheck[]>('mfg_quality_checks', []);
    }
  },

  async addQualityCheck(qc: QualityCheck): Promise<QualityCheck> {
    try {
      const res = await fetch(`${API_BASE}/quality-checks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(qc)
      });
      return await res.json();
    } catch {
      const current = safeLocalStorageGet<QualityCheck[]>('mfg_quality_checks', []);
      const updated = [qc, ...current];
      safeLocalStorageSet('mfg_quality_checks', updated);
      return qc;
    }
  },

  // --- 8. Electronic Document Cabinet (Attachments API) ---
  async getAttachments(): Promise<FileAttachment[]> {
    try {
      const res = await fetch(`${API_BASE}/attachments`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      safeLocalStorageSet('mfg_attachments', data);
      return data;
    } catch {
      return safeLocalStorageGet<FileAttachment[]>('mfg_attachments', []);
    }
  },

  async uploadAttachment(payload: {
    name: string;
    type: 'pdf' | 'image' | 'xlsx' | 'docx';
    entityType: 'product' | 'order' | 'machine' | 'supplier' | 'maintenance';
    entityId: string;
    size: string;
    base64?: string;
  }): Promise<FileAttachment> {
    try {
      const res = await fetch(`${API_BASE}/attachments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      return await res.json();
    } catch {
      const fallback: FileAttachment = {
        id: `att_local_${Date.now()}`,
        name: payload.name,
        type: payload.type,
        entityType: payload.entityType,
        entityId: payload.entityId,
        size: payload.size,
        uploadDate: new Date().toLocaleDateString('ar-EG'),
        url: '#'
      };
      const current = safeLocalStorageGet<FileAttachment[]>('mfg_attachments', []);
      safeLocalStorageSet('mfg_attachments', [fallback, ...current]);
      return fallback;
    }
  },

  async deleteAttachment(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/attachments/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      const current = safeLocalStorageGet<FileAttachment[]>('mfg_attachments', []);
      const filtered = current.filter(item => item.id !== id);
      safeLocalStorageSet('mfg_attachments', filtered);
      return true;
    }
  },

  // --- 9. Audit Logs ---
  async getLogs(): Promise<ManufacturingLog[]> {
    try {
      const res = await fetch(`${API_BASE}/logs`);
      return await res.json();
    } catch {
      return safeLocalStorageGet<ManufacturingLog[]>('mfg_system_logs', []);
    }
  },

  // --- 10. Database Backups ---
  async getBackups(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE}/backups`);
      return await res.json();
    } catch {
      return [];
    }
  },

  async triggerBackup(): Promise<{ success: boolean; filename: string; size: string; count: number }> {
    try {
      const res = await fetch(`${API_BASE}/backups`, { method: 'POST' });
      return await res.json();
    } catch (err) {
      return { success: false, filename: '', size: '0 KB', count: 0 };
    }
  },

  async restoreBackup(filename: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename })
      });
      return res.ok;
    } catch {
      return false;
    }
  }
};
