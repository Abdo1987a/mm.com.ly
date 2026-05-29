import React, { useState, useMemo } from 'react';
import { 
  Layers, 
  Cpu, 
  Plus, 
  Trash2, 
  Wrench, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Users, 
  Calendar,
  Activity,
  ArrowRight,
  TrendingUp,
  Sliders,
  DollarSign,
  Briefcase,
  Lock
} from 'lucide-react';
import { Product, BOM, BOMItem, ProductionOrder, Employee, StockMovement, ChartAccount, Treasury, FinancialTransaction, GeneralExpense, Project, Sale, Customer } from '../types';
import { Machine } from '../manufacturingTypes';
import { filterEmployeesForManufacturing } from '../utils/roleMapper';
import { PrintAndArchiveModal } from './PrintAndArchiveManager';
import { Printer } from 'lucide-react';

interface ProductionProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  boms: BOM[];
  setBoms: React.Dispatch<React.SetStateAction<BOM[]>>;
  productionOrders: ProductionOrder[];
  setProductionOrders: React.Dispatch<React.SetStateAction<ProductionOrder[]>>;
  employees: Employee[];
  setStockMovements: React.Dispatch<React.SetStateAction<StockMovement[]>>;
  machines: Machine[];
  setMachines: React.Dispatch<React.SetStateAction<Machine[]>>;
  selectedActivityId?: string;
  
  // Financial integrations
  accounts: ChartAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ChartAccount[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
  generalExpenses: GeneralExpense[];
  setGeneralExpenses: React.Dispatch<React.SetStateAction<GeneralExpense[]>>;
  financialTransactions: FinancialTransaction[];
  setFinancialTransactions: React.Dispatch<React.SetStateAction<FinancialTransaction[]>>;

  // Integrated CRM/MRP flow variables
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
}

export function ManufacturingProduction({
  products,
  setProducts,
  boms,
  setBoms,
  productionOrders,
  setProductionOrders,
  employees,
  setStockMovements,
  machines,
  setMachines,
  selectedActivityId,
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
}: ProductionProps) {
  const [activeTab, setActiveTab] = useState<'boms' | 'orders' | 'crm_mrp_pipeline'>('crm_mrp_pipeline');

  // Unified print states
  const [printIsOpen, setPrintIsOpen] = useState(false);
  const [printType, setPrintType] = useState<'bom' | 'order' | 'profit_report' | 'quality_check' | 'inventory'>('bom');
  const [printData, setPrintData] = useState<any>(null);

  const [activeRole, setActiveRole] = useState<'admin' | 'plant_manager' | 'accountant' | 'production_supervisor' | 'warehouse_keeper'>(() => {
    return (localStorage.getItem('mfg_active_role') as any) || 'admin';
  });

  const checkPermission = (action: string): boolean => {
    if (activeRole === 'admin') return true;
    switch (action) {
      case 'edit_bom':
      case 'delete_bom':
      case 'create_bom':
        return activeRole === 'plant_manager';
      case 'create_order':
      case 'start_order':
      case 'stop_order':
      case 'update_stage':
        return activeRole === 'plant_manager' || activeRole === 'production_supervisor';
      case 'cancel_order':
        return activeRole === 'plant_manager';
      case 'approve_finance':
        return activeRole === 'accountant' || activeRole === 'plant_manager';
      case 'view_inventory':
        return true;
      case 'edit_inventory':
        return activeRole === 'plant_manager' || activeRole === 'warehouse_keeper';
      default:
        return false;
    }
  };

  // --- CRM & MRP Integrated Pipeline State ---
  const [pipelineStep, setPipelineStep] = useState<number>(1);
  const [pipelineCustomerType, setPipelineCustomerType] = useState<'exist' | 'new'>('new');
  const [pipelineCustomerId, setPipelineCustomerId] = useState<string>('');
  const [pipelineCustomerName, setPipelineCustomerName] = useState<string>('');
  const [pipelineCustomerPhone, setPipelineCustomerPhone] = useState<string>('');
  const [pipelineProductId, setPipelineProductId] = useState<string>('');
  const [pipelineQty, setPipelineQty] = useState<number>(5);
  const [pipelinePrice, setPipelinePrice] = useState<number>(250000);
  const [pipelineProjectId, setPipelineProjectId] = useState<string>('');
  const [pipelineBOMId, setPipelineBOMId] = useState<string>('');
  const [pipelineOrderID, setPipelineOrderID] = useState<string>('');
  const [pipelineRunning, setPipelineRunning] = useState<boolean>(false);
  const [pipelineProgress, setPipelineProgress] = useState<{
    cutting: number;
    assembly: number;
    quality: number;
  }>({ cutting: 0, assembly: 0, quality: 0 });
  const [pipelinePaymentType, setPipelinePaymentType] = useState<'cash' | 'credit'>('cash');
  const [pipelineTreasuryId, setPipelineTreasuryId] = useState<string>('acc_1');

  const handleAutoSeedPipelineSamples = () => {
    const rawWoodId = 'RAW-WD';
    const rawSteelId = 'RAW-ST';
    
    // Stone ingredients
    const rawCementId = 'RAW-CEMENT';
    const rawSandId = 'RAW-SAND';
    const rawGravelId = 'RAW-GRAVEL';
    const rawWaterId = 'RAW-WATER';
    const finStoneId = 'FIN-STONE-40-20';

    const seededRawProducts = [
      { id: rawWoodId, name: 'ألواح خشب صاج ميكانيكي', category: 'خامات أولية', price: 15000, cost: 10000, stock: 40, minStock: 2, unit: 'متر مربع' },
      { id: rawSteelId, name: 'صفائح حديد مقوى للتدريع', category: 'خامات أولية', price: 25000, cost: 18000, stock: 30, minStock: 2, unit: 'صفيحة' },
      { id: rawCementId, name: 'إسمنت بورتلاندي إنشائي مقاوم', category: 'مواد أولية وخامات', price: 8000, cost: 7000, stock: 500, minStock: 50, unit: 'كيس' },
      { id: rawSandId, name: 'رمل أحمر مغسول ناعم', category: 'مواد أولية وخامات', price: 12000, cost: 10000, stock: 200, minStock: 15, unit: 'متر مكعب' },
      { id: rawGravelId, name: 'بحص مكسر مغسول ناعم', category: 'مواد أولية وخامات', price: 14000, cost: 11000, stock: 250, minStock: 15, unit: 'متر مكعب' },
      { id: rawWaterId, name: 'مياه صالحة لخلط الخرسانة', category: 'مواد أولية وخامات', price: 50, cost: 20, stock: 10000, minStock: 1000, unit: 'لتر' }
    ];

    const finTableId = 'FIN-TB';
    const finShieldId = 'FIN-SH';
    
    const seededFinishedProducts = [
      { id: finTableId, name: 'مكتب رئاسي مذهب فاخر (مصنّع)', category: 'منتجات تامة الصنع', price: 150000, cost: 75000, stock: 20, minStock: 1, unit: 'مكتب', isProduced: true },
      { id: finShieldId, name: 'درع فولاذي مصفح ضد الرصاص (مصنّع)', category: 'منتجات تامة الصنع', price: 350000, cost: 196000, stock: 10, minStock: 1, unit: 'درع', isProduced: true },
      { id: finStoneId, name: 'حجر بناء خرساني مقاس 40سم*20سم (مصنّع)', category: 'مواد إنشائية مصنعة', price: 2500, cost: 1200, stock: 150, minStock: 20, unit: 'حبة', isProduced: true }
    ];

    let updatedProducts = [...products];
    [...seededRawProducts, ...seededFinishedProducts].forEach(seed => {
      const idx = updatedProducts.findIndex(p => p.id === seed.id);
      if (idx === -1) {
        updatedProducts.push(seed);
      } else {
        // Refill stock to prevent immediate "out of stock" errors
        updatedProducts[idx] = { ...updatedProducts[idx], stock: Math.max(updatedProducts[idx].stock, seed.stock) };
      }
    });
    setProducts(updatedProducts);

    const bomTable: BOM = {
      id: 'BOM-TB1',
      finishedProductId: finTableId,
      finishedProductName: 'مكتب رئاسي مذهب فاخر (مصنّع)',
      items: [
        { productId: rawWoodId, productName: 'ألواح خشب صاج ميكانيكي', quantity: 3 },
        { productId: rawSteelId, productName: 'صفائح حديد مقوى للتدريع', quantity: 1 }
      ],
      productionCost: 35000,
      totalCost: 75000,
      scrapRate: 2,
      electricityCost: 1500,
      laborCost: 15000,
      maintenanceCost: 3500,
      operationCost: 10000,
      transportCost: 3000,
      indirectCost: 2000,
      stages: ['تشكيل وقص الليزر CNC', 'الضغط والقولبة', 'اللحام الهيكلي القوسي', 'الطلاء والمعالجة الحرارية'],
      expectedTimeMinutes: 180
    };

    const bomShield: BOM = {
      id: 'BOM-SH1',
      finishedProductId: finShieldId,
      finishedProductName: 'درع فولاذي مصفح ضد الرصاص (مصنّع)',
      items: [
        { productId: rawSteelId, productName: 'صفائح حديد مقوى للتدريع', quantity: 8 }
      ],
      productionCost: 52000,
      totalCost: 196000,
      scrapRate: 4,
      electricityCost: 5000,
      laborCost: 25000,
      maintenanceCost: 7000,
      operationCost: 12000,
      transportCost: 3000,
      indirectCost: 5000,
      stages: ['قص الصلب المغناطيسي', 'اللحام الكربوني المتين', 'سحب التجويف المضاد للارتداد', 'الفحص المخبري للجودة'],
      expectedTimeMinutes: 240
    };

    const bomStone: BOM = {
      id: 'BOM-STONE-40-20',
      finishedProductId: finStoneId,
      finishedProductName: 'حجر بناء خرساني مقاس 40سم*20سم (مصنّع)',
      items: [
        { productId: rawCementId, productName: 'إسمنت بورتلاندي إنشائي مقاوم', quantity: 0.1 },
        { productId: rawSandId, productName: 'رمل أحمر مغسول ناعم', quantity: 0.05 },
        { productId: rawGravelId, productName: 'بحص مكسر مغسول ناعم', quantity: 0.04 },
        { productId: rawWaterId, productName: 'مياه صالحة لخلط الخرسانة', quantity: 5 }
      ],
      productionCost: 400,
      totalCost: 1200,
      scrapRate: 5,
      electricityCost: 50,
      laborCost: 150,
      maintenanceCost: 50,
      operationCost: 100,
      transportCost: 50,
      indirectCost: 50,
      stages: ['خلط المكونات والخرسانة', 'تحميل القوالب بمقاس 40*20*20 سم', 'الكبس والاهتزاز للمتانة', 'التجفيف والترطيب المائي الكلي', 'مراقبة وفحص مقاومة الضغط والتشييد'],
      expectedTimeMinutes: 1440
    };

    let updatedBoms = [...boms];
    if (!updatedBoms.some(b => b.id === bomTable.id)) updatedBoms.push(bomTable);
    if (!updatedBoms.some(b => b.id === bomShield.id)) updatedBoms.push(bomShield);
    if (!updatedBoms.some(b => b.id === bomStone.id)) updatedBoms.push(bomStone);
    setBoms(updatedBoms);

    setPipelineProductId(finStoneId);
    setPipelinePrice(2500);
    alert('رائع وممتاز! لقد تم بنجاح تهيئة خلطة ومنظومة إنتاج "الأحجار مقاس 40سم*20سم" بجميع مدخلاتها القياسية (الإسمنت، الرمل، البحص، المياه) وصياغة مواصفاتها الفنية BOM في دليل النظام الموحد للتصنيع والاختبار المباشر!');
  };

  const handleLaunchPipelineCRM = () => {
    let customerName = '';
    let customerId = '';
    if (pipelineCustomerType === 'exist') {
      const existCust = customers.find(c => c.id === pipelineCustomerId);
      if (!existCust) {
        alert('يرجى اختيار عميل مسجل لتكتمل عملية المعاهدة');
        return;
      }
      customerName = existCust.name;
      customerId = existCust.id;
    } else {
      if (!pipelineCustomerName.trim()) {
        alert('يرجى كتابة اسم العميل الجديد لربطه بالطلب');
        return;
      }
      customerId = `CUST-${Date.now().toString().slice(-4)}`;
      customerName = pipelineCustomerName.trim();
      const newCust: Customer = {
        id: customerId,
        name: customerName,
        phone: pipelineCustomerPhone || '0770-0000',
        balance: 0,
        createdAt: new Date().toLocaleDateString('ar-EG')
      };
      setCustomers([...customers, newCust]);
    }
    const selectedProd = products.find(p => p.id === pipelineProductId);
    if (!selectedProd) {
      alert('يرجى اختيار سلعة مصنعة من القائمة');
      return;
    }
    const linkedBOM = boms.find(b => b.finishedProductId === selectedProd.id);
    if (!linkedBOM) {
      alert('عذراً، هذا المنتج النهائي يحتاج لقائمة مواد (BOM) ليتسنى تصنيعه!');
      return;
    }
    const projId = `PROJ-MFG-${Date.now().toString().slice(-4)}`;
    const agreedTotalBudget = pipelineQty * pipelinePrice;
    const newProj: Project = {
      id: projId,
      name: `مشروع عقد: تصنيع (${pipelineQty} ${selectedProd.unit}) بطلب من ${customerName}`,
      client: customerName,
      location: 'الورشة المركزية الحديثة',
      status: 'active',
      budget: agreedTotalBudget,
      spent: 0,
      startDate: new Date().toLocaleDateString('ar-EG'),
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };
    setProjects([newProj, ...projects]);
    setPipelineCustomerId(customerId);
    setPipelineProjectId(projId);
    setPipelineBOMId(linkedBOM.id);
    setPipelineStep(2);
  };

  const handleGeneratePipelineMRPOrder = () => {
    const linkedBOM = boms.find(b => b.id === pipelineBOMId);
    if (!linkedBOM) return;
    const orderId = `PO-PIPE-${Date.now().toString().slice(-4)}`;
    const emp = filterEmployeesForManufacturing(employees)[0] || employees[0];
    const mach = machines[0];
    const order: ProductionOrder = {
      id: orderId,
      bomId: linkedBOM.id,
      finishedProductId: linkedBOM.finishedProductId,
      finishedProductName: linkedBOM.finishedProductName,
      quantity: pipelineQty,
      status: 'pending',
      assignedEmployeeId: emp?.id,
      assignedEmployeeName: emp?.name,
      date: new Date().toLocaleDateString('ar-EG'),
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };
    setProductionOrders([order, ...productionOrders]);
    setPipelineOrderID(orderId);
    setOrderStageProgress(prev => {
      const next = { ...prev, [orderId]: { cutting: 0, molding: 0, welding: 0, assembly: 0, painting: 0, quality: 0 } };
      localStorage.setItem('mfg_stage_progress', JSON.stringify(next));
      return next;
    });
    if (mach) {
      const savedMachLinks = JSON.parse(localStorage.getItem('mfg_order_machines') || '{}');
      savedMachLinks[orderId] = mach.id;
      localStorage.setItem('mfg_order_machines', JSON.stringify(savedMachLinks));
    }
    setPipelineStep(3);
  };

  const pipelineRequiredMaterials = useMemo(() => {
    const bom = boms.find(b => b.id === pipelineBOMId);
    if (!bom) return [];
    return bom.items.map(item => {
      const prod = products.find(p => p.id === item.productId);
      const totalRequired = item.quantity * pipelineQty;
      const currentStock = prod ? prod.stock : 0;
      const deficient = Math.max(0, totalRequired - currentStock);
      return {
        productId: item.productId,
        productName: item.productName,
        quantityPerUnit: item.quantity,
        totalRequired,
        currentStock,
        deficient,
        unit: prod?.unit || 'وحدة'
      };
    });
  }, [pipelineBOMId, pipelineQty, boms, products]);

  const replenishmentNeeded = pipelineRequiredMaterials.some(m => m.deficient > 0);

  const handleAutoReplenishPipelineMaterials = () => {
    const updatedProducts = products.map(p => {
      const req = pipelineRequiredMaterials.find(m => m.productId === p.id);
      if (req && req.deficient > 0) {
        const stockIncrease = req.deficient + 10;
        const rawMovement: StockMovement = {
          id: `MOV-REFILL-${Date.now()}-${p.id}`,
          productId: p.id,
          productName: p.name,
          type: 'in',
          quantity: stockIncrease,
          reason: `تأمين خامات عجل بناءً على خطة احتياجات أمر الإنتاج (#${pipelineOrderID})`,
          date: new Date().toLocaleDateString('ar-EG'),
          userName: 'النظام المستقل الموحد - Odoo MRP Auto-Replenishment',
          activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
        };
        setStockMovements(prev => [rawMovement, ...prev]);
        return {
          ...p,
          stock: p.stock + stockIncrease
        };
      }
      return p;
    });
    setProducts(updatedProducts);
    alert('عمل رائع! تفعيل قاعدة إعادة الطلب التلقائي (Min-Stock Rule). تم تغذية مخزن المواد الخام الكافي وسده بالكامل!');
  };

  const handleRunSimulationLoop = () => {
    if (pipelineRunning) return;
    setPipelineRunning(true);
    let currentCut = 0;
    let currentAsm = 0;
    let currentQul = 0;
    const interval = setInterval(() => {
      if (currentCut < 100) {
        currentCut += 20;
        setPipelineProgress(p => ({ ...p, cutting: Math.min(100, currentCut) }));
      } else if (currentAsm < 100) {
        currentAsm += 25;
        setPipelineProgress(p => ({ ...p, assembly: Math.min(100, currentAsm) }));
      } else if (currentQul < 100) {
        currentQul += 33;
        setPipelineProgress(p => ({ ...p, quality: Math.min(100, currentQul) }));
      } else {
        clearInterval(interval);
        setPipelineRunning(false);
        setOrderStageProgress(prev => {
          const next = {
            ...prev,
            [pipelineOrderID]: { cutting: 100, molding: 100, welding: 100, assembly: 100, painting: 100, quality: 100 }
          };
          localStorage.setItem('mfg_stage_progress', JSON.stringify(next));
          return next;
        });
      }
    }, 250);
  };

  const handleInstantCompleteSimulation = () => {
    setPipelineProgress({ cutting: 100, assembly: 100, quality: 100 });
    setPipelineRunning(false);
    setOrderStageProgress(prev => {
      const next = {
        ...prev,
        [pipelineOrderID]: { cutting: 100, molding: 100, welding: 100, assembly: 100, painting: 100, quality: 100 }
      };
      localStorage.setItem('mfg_stage_progress', JSON.stringify(next));
      return next;
    });
  };

  const handleTransitToInvoicing = () => {
    const order = productionOrders.find(o => o.id === pipelineOrderID);
    if (!order) return;
    const linkedBOM = boms.find(b => b.id === pipelineBOMId);
    if (!linkedBOM) return;
    const updatedProducts = products.map(p => {
      const req = linkedBOM.items.find(item => item.productId === p.id);
      if (req) {
        const totalReq = req.quantity * pipelineQty;
        return {
          ...p,
          stock: Math.max(0, p.stock - totalReq)
        };
      }
      if (p.id === order.finishedProductId) {
        return {
          ...p,
          stock: p.stock + pipelineQty,
          isProduced: true
        };
      }
      return p;
    });
    setProducts(updatedProducts);
    setProductionOrders(prev => prev.map(o => 
      o.id === pipelineOrderID ? { ...o, status: 'completed', completionDate: new Date().toLocaleDateString('ar-EG') } : o
    ));
    const finishedMovement: StockMovement = {
      id: `MOV-PIPE-FIN-${order.finishedProductId}-${Date.now()}`,
      productId: order.finishedProductId,
      productName: order.finishedProductName,
      type: 'in',
      quantity: pipelineQty,
      reason: `عقد إنتاج منتهى لزبون (#${pipelineOrderID}) تم تجميعه واختباره وتوريده لغرفة السلع`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: 'قسم ضبط الانسياب والمبيعات',
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };
    const rawMovements: StockMovement[] = linkedBOM.items.map(item => ({
      id: `MOV-PIPE-RAW-${item.productId}-${Date.now()}`,
      productId: item.productId,
      productName: item.productName,
      type: 'out',
      quantity: item.quantity * pipelineQty,
      reason: `خرق وصرف خامات لتلبية العقد المعملي (#${pipelineOrderID})`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: 'المخازن الميكانيكية الموحدة',
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    }));
    setStockMovements(prev => [finishedMovement, ...rawMovements, ...prev]);
    setPipelineStep(5);
  };

  const handleCompletePipelineSale = () => {
    const order = productionOrders.find(o => o.id === pipelineOrderID);
    if (!order) return;
    const bom = boms.find(b => b.id === pipelineBOMId);
    if (!bom) return;
    const customerName = projects.find(p => p.id === pipelineProjectId)?.client || 'زبون خط إنتاج مميز';
    const totalRevenueAmount = pipelineQty * pipelinePrice;
    const totalMaterialsCost = bom.items.reduce((acc, item) => {
      const prodInDb = products.find(p => p.id === item.productId);
      return acc + (prodInDb?.cost || 10000) * (item.quantity * pipelineQty);
    }, 0);
    const extraOperationalCost = (bom.productionCost || 35000) * pipelineQty;
    const totalProducedCost = totalMaterialsCost + extraOperationalCost;
    setProjects(prev => prev.map(p => 
      p.id === pipelineProjectId ? { ...p, status: 'completed', spent: totalProducedCost } : p
    ));
    const saleId = `SL-PIPE-${Date.now().toString().slice(-4)}`;
    const newSale: Sale = {
      id: saleId,
      date: new Date().toLocaleDateString('ar-EG'),
      customerId: pipelineCustomerId,
      customerName: customerName,
      items: [
        {
          productId: order.finishedProductId,
          productName: order.finishedProductName,
          quantity: pipelineQty,
          price: pipelinePrice
        }
      ],
      totalAmount: totalRevenueAmount,
      treasuryId: pipelinePaymentType === 'cash' ? pipelineTreasuryId : undefined,
      paymentType: pipelinePaymentType,
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };
    setSales([newSale, ...sales]);
    if (pipelinePaymentType === 'cash') {
      setTreasuries(prev => prev.map(t => 
        t.id === pipelineTreasuryId ? { ...t, balance: t.balance + totalRevenueAmount } : t
      ));
    } else {
      setCustomers(prev => prev.map(c => 
        c.id === pipelineCustomerId ? { ...c, balance: c.balance + totalRevenueAmount } : c
      ));
    }
    const txId = `TX-FINALSALE-${Date.now()}`;
    const salesDebitAccountName = pipelinePaymentType === 'cash' ? `الخزينة النقدية: ${treasuries.find(t => t.id === pipelineTreasuryId)?.name || 'الرئيسية'}` : `حسابات الزبائن المدينة (${customerName})`;
    const doubleEntryTransaction: FinancialTransaction = {
      id: txId,
      date: new Date().toLocaleDateString('ar-EG'),
      description: `قيد أرباح وإثبات تكلفة البضاعة لعقد وتصنيع طلب العميل: ${customerName} (#${saleId})`,
      totalDebit: totalRevenueAmount + totalProducedCost,
      totalCredit: totalRevenueAmount + totalProducedCost,
      entries: [
        { accountId: '101', accountName: salesDebitAccountName, debit: totalRevenueAmount, credit: 0 },
        { accountId: '401', accountName: 'إيرادات المبيعات والتشغيل الصناعي المباشر', debit: 0, credit: totalRevenueAmount },
        { accountId: '501', accountName: 'تكلفة البضاعة المباعة (المكتب والدرع المصنّع)', debit: totalProducedCost, credit: 0 },
        { accountId: '102', accountName: 'حساب مخزون المنتجات التامة المتولدة من المعمل', debit: 0, credit: totalProducedCost }
      ],
      isLinked: pipelinePaymentType === 'cash',
      treasuryId: pipelinePaymentType === 'cash' ? pipelineTreasuryId : undefined,
      referenceId: saleId,
      referenceType: 'sale',
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };
    setFinancialTransactions(prev => [doubleEntryTransaction, ...prev]);
    alert('ألف مبروك! لقد اكتملت الدورة الإنتاجية المتكاملة بنجاح: تم تسليم السلع للعميل، تسجيل الفاتورة وصرف الكاش لتشغيل الخزن والمقاصة وإغلاق حساب المشروع تماماً!');
    setPipelineStep(1);
    setPipelineProgress({ cutting: 0, assembly: 0, quality: 0 });
    setPipelineCustomerId('');
    setPipelineCustomerName('');
    setPipelineCustomerPhone('');
    setPipelineProductId('');
  };

  const [isAddingBOM, setIsAddingBOM] = useState(false);
  const [isAddingOrder, setIsAddingOrder] = useState(false);
  const [activeStageOrder, setActiveStageOrder] = useState<ProductionOrder | null>(null);

  // BOM Creator Form state
  const [newBOM, setNewBOM] = useState<Partial<BOM>>({
    finishedProductId: '',
    items: [],
    productionCost: 50000 // default labor/fixed cost
  });

  // Production Order Creator Form state
  const [newOrder, setNewOrder] = useState<Partial<ProductionOrder> & {
    machineId?: string;
    estimatedDurationDays?: number;
  }>({
    bomId: '',
    quantity: 1,
    assignedEmployeeId: '',
    machineId: '',
    estimatedDurationDays: 1
  });

  // Track stages for an active running production order (stored in localStorage)
  const [orderStageProgress, setOrderStageProgress] = useState<Record<string, {
    cutting: number; // 0-100
    molding: number;
    welding: number;
    assembly: number;
    painting: number;
    quality: number;
  }>>(() => {
    return JSON.parse(localStorage.getItem('mfg_stage_progress') || '{}');
  });

  // BOM operations
  const addBOMItem = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const existing = newBOM.items?.find(i => i.productId === productId);
    if (existing) return;

    setNewBOM({
      ...newBOM,
      items: [...(newBOM.items || []), { productId, productName: product.name, quantity: 1 }]
    });
  };

  const removeBOMItem = (productId: string) => {
    setNewBOM({
      ...newBOM,
      items: newBOM.items?.filter(i => i.productId !== productId)
    });
  };

  const updateBOMItemQuantity = (productId: string, quantity: number) => {
    setNewBOM({
      ...newBOM,
      items: newBOM.items?.map(i => i.productId === productId ? { ...i, quantity } : i)
    });
  };

  const calculateBOMTotal = (items: BOMItem[], labor: number) => {
    const materialCost = items.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product?.cost || 0) * item.quantity;
    }, 0);
    return materialCost + labor;
  };

  const submitBOM = () => {
    if (!checkPermission('create_bom')) {
      alert('عذراً! لا تمتلك الصلاحية الكافية لبناء بطاقات وهندسة قائمة المواد BOM. الصلاحية متاحة لـ: مدير المصنع، مدير النظام.');
      return;
    }
    if (!newBOM.finishedProductId || !newBOM.items?.length) return alert('يرجى ملء البيانات وإضافة المكونات الخام');
    const product = products.find(p => p.id === newBOM.finishedProductId);
    const total = calculateBOMTotal(newBOM.items, newBOM.productionCost || 0);

    const bom: BOM = {
      id: `BOM-${Date.now().toString().slice(-4)}`,
      finishedProductId: newBOM.finishedProductId,
      finishedProductName: product?.name || '',
      items: newBOM.items,
      productionCost: Number(newBOM.productionCost),
      totalCost: total,
      activityId: selectedActivityId !== 'all' ? selectedActivityId : undefined
    };

    setBoms([...boms, bom]);
    setIsAddingBOM(false);
    setNewBOM({ finishedProductId: '', items: [], productionCost: 50000 });
  };

  // Submit Order
  const submitOrder = () => {
    if (!checkPermission('create_order')) {
      alert('عذراً! لا تمتلك الصلاحية الكافية لإصدار أوامر تصنيع جديدة. الصلاحية مخصصة لـ: مدير المصنع، مشرف خطوط الإنتاج، مدير النظام.');
      return;
    }
    if (!newOrder.bomId || !newOrder.quantity || newOrder.quantity <= 0) {
      alert('يرجى ملء كمية الإنتاج واختيار قائمة المواد الوصفية');
      return;
    }

    const bom = boms.find(b => b.id === newOrder.bomId);
    if (!bom) return;

    const emp = employees.find(e => e.id === newOrder.assignedEmployeeId);

    const order: ProductionOrder = {
      id: `PO-${Date.now().toString().slice(-5)}`,
      bomId: bom.id,
      finishedProductId: bom.finishedProductId,
      finishedProductName: bom.finishedProductName,
      quantity: Number(newOrder.quantity),
      status: 'pending',
      assignedEmployeeId: newOrder.assignedEmployeeId || undefined,
      assignedEmployeeName: emp?.name || undefined,
      date: new Date().toLocaleDateString('ar-EG'),
      activityId: bom.activityId || (selectedActivityId !== 'all' ? selectedActivityId : undefined)
    };

    setProductionOrders([order, ...productionOrders]);
    
    // Save additional machine links of the order
    if (newOrder.machineId) {
      const savedMachLinks = JSON.parse(localStorage.getItem('mfg_order_machines') || '{}');
      savedMachLinks[order.id] = newOrder.machineId;
      localStorage.setItem('mfg_order_machines', JSON.stringify(savedMachLinks));
    }

    // Initialize stage progression
    const progressObj = { ...orderStageProgress };
    progressObj[order.id] = {
      cutting: 0,
      molding: 0,
      welding: 0,
      assembly: 0,
      painting: 0,
      quality: 0
    };
    setOrderStageProgress(progressObj);
    localStorage.setItem('mfg_stage_progress', JSON.stringify(progressObj));

    setIsAddingOrder(false);
    setNewOrder({ bomId: '', quantity: 1, assignedEmployeeId: '', machineId: '', estimatedDurationDays: 1 });
  };

  // State Change: Start Production Order
  const startOrder = (id: string) => {
    if (!checkPermission('start_order')) {
      alert('عذراً! لا تمتلك الصلاحية الكافية لبدء تشغيل خط الإنتاج.');
      return;
    }

    const order = productionOrders.find(o => o.id === id);
    if (!order || order.status !== 'pending') return;

    const bom = boms.find(b => b.id === order.bomId);
    if (!bom) {
      alert('خطأ: لم يتم العثور على البنية الفنية BOM المرتبطة بهذا الأمر.');
      return;
    }

    // Check inventory
    const requiredItems = bom.items.map(item => ({
      ...item,
      totalQty: item.quantity * order.quantity
    }));

    const missingStock = requiredItems.filter(item => {
      const product = products.find(p => p.id === item.productId);
      return !product || product.stock < item.totalQty;
    });

    if (missingStock.length > 0) {
      alert(`عذراً، لا يمكن بدء هذا الأمر لعدم توفر المواد الكافية بالمخزن: \n${missingStock.map(m => `- ${m.productName} (الكمية المطلوبة: ${m.totalQty} | المتوفر: ${products.find(p => p.id === m.productId)?.stock || 0})`).join('\n')}`);
      return;
    }

    // 1. Deduct raw materials from stock immediately
    const updatedProducts = products.map(p => {
      const req = requiredItems.find(item => item.productId === p.id);
      if (req) {
        return {
          ...p,
          stock: Math.max(0, p.stock - req.totalQty)
        };
      }
      return p;
    });
    setProducts(updatedProducts);

    // 2. Record Stock Movements (Out)
    const rawMovements: StockMovement[] = requiredItems.map(item => ({
      id: `MOV-${Date.now()}-RAW-${item.productId}`,
      productId: item.productId,
      productName: item.productName,
      type: 'out',
      quantity: item.totalQty,
      reason: `خصم تلقائي لبدء التوليد لأمر الإنتاج (#${order.id})`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: `المشرف الفني: ${order.assignedEmployeeName || activeRole}`,
      activityId: order.activityId
    }));
    setStockMovements(prev => [...rawMovements, ...prev]);

    // 3. Calculate Materials Cost
    const totalMaterialsCost = requiredItems.reduce((acc, item) => {
      const x = products.find(p => p.id === item.productId);
      return acc + (x?.cost || 0) * item.totalQty;
    }, 0);

    // 4. Update order status and record starting costs
    setProductionOrders(productionOrders.map(o => 
      o.id === id ? { 
        ...o, 
        status: 'in_progress',
        materialsCost: totalMaterialsCost,
        stages: bom.stages || ['خلط المكونات', 'الكبس والاهتزاز للمتانة', 'التجفيف القسري', 'التسقية المائية', 'فحص المتانة والجودة'],
        expectedTimeMinutes: (bom.expectedTimeMinutes || 30) * o.quantity
      } : o
    ));

    // 5. Update assigned Machine (if any)
    const machineLinks = JSON.parse(localStorage.getItem('mfg_order_machines') || '{}');
    const machId = machineLinks[id];
    if (machId) {
      setMachines(machines.map(m => 
        m.id === machId ? { ...m, status: 'operational', runningHours: m.runningHours + 2 } : m
      ));
    }

    // 6. Track starting log
    const savedLogs = JSON.parse(localStorage.getItem('mfg_system_logs') || '[]');
    const startLog = {
      id: `LOG-ST-${Date.now()}`,
      type: 'order',
      message: `تم البدء قانونياً بأمر تشغيل التصنيع المباشر (${order.id}) للمنتج (${order.finishedProductName}) وجرى سحب كميات المواد الخام تلقائياً من المستودع بنجاح.`,
      date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG'),
      user: activeRole,
      severity: 'info'
    };
    localStorage.setItem('mfg_system_logs', JSON.stringify([startLog, ...savedLogs]));
  };

  const stopOrder = (id: string) => {
    if (!checkPermission('stop_order')) {
      alert('عذراً! لا تمتلك صلاحية إيقاف أو تعليق خط الإنتاج لمستوى صلاحياتك الحالي.');
      return;
    }
    setProductionOrders(productionOrders.map(o => 
      o.id === id ? { ...o, status: 'stopped' } : o
    ));
    const savedLogs = JSON.parse(localStorage.getItem('mfg_system_logs') || '[]');
    const stopLog = {
      id: `LOG-STP-${Date.now()}`,
      type: 'order',
      message: `تم تعليق أمر التصنيع المفتوح (${id}) ونقله لحالة (متوقف مؤقتاً).`,
      date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG'),
      user: activeRole,
      severity: 'warning'
    };
    localStorage.setItem('mfg_system_logs', JSON.stringify([stopLog, ...savedLogs]));
  };

  const resumeOrder = (id: string) => {
    if (!checkPermission('start_order')) {
      alert('عذراً! لا تمتلك صلاحية استئناف تشغيل خط الإنتاج.');
      return;
    }
    setProductionOrders(productionOrders.map(o => 
      o.id === id ? { ...o, status: 'in_progress' } : o
    ));
    const savedLogs = JSON.parse(localStorage.getItem('mfg_system_logs') || '[]');
    const resumeLog = {
      id: `LOG-RSM-${Date.now()}`,
      type: 'order',
      message: `تم استئناف وردية العمل لأمر التصنيع (${id}) وحالته الآن قيد التشغيل والإنتاج الفعلي.`,
      date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG'),
      user: activeRole,
      severity: 'info'
    };
    localStorage.setItem('mfg_system_logs', JSON.stringify([resumeLog, ...savedLogs]));
  };

  // Full completion with inventory and financial accounting triggers
  const completeOrder = (id: string, customScrap: number = 0, selectedTreasuryId: string = '') => {
    if (!checkPermission('approve_finance')) {
      alert('عذراً! لا تمتلك الصلاحية لإنهاء واعتماد الأوامر مالياً. يرجى تسجيل الدخول بحساب: محاسب أو مدير مصنع.');
      return;
    }

    const order = productionOrders.find(o => o.id === id);
    if (!order || order.status === 'completed') return;

    const bom = boms.find(b => b.id === order.bomId);
    if (!bom) return;

    // 1. Add final finished product to stock
    const updatedProducts = products.map(p => {
      if (p.id === order.finishedProductId) {
        return {
          ...p,
          stock: p.stock + order.quantity,
          cost: bom.totalCost,
          isProduced: true
        };
      }
      return p;
    });
    setProducts(updatedProducts);

    // 2. Record Stock Movements (In)
    const finishedMovement: StockMovement = {
      id: `MOV-${Date.now()}-FIN-${order.finishedProductId}`,
      productId: order.finishedProductId,
      productName: order.finishedProductName,
      type: 'in',
      quantity: order.quantity,
      reason: `توريد منتجات تامة الصنع وتخزينها من أمر (#${order.id})`,
      date: new Date().toLocaleDateString('ar-EG'),
      userName: `المشرف الفني: ${order.assignedEmployeeName || activeRole}`,
      activityId: order.activityId
    };
    setStockMovements(prev => [finishedMovement, ...prev]);

    // 3. Financial calculations with Scrap
    const scrapRateActual = customScrap || bom.scrapRate || 0;
    const materialsCostBase = order.materialsCost || bom.items.reduce((acc, item) => {
      const prod = products.find(p => p.id === item.productId);
      return acc + (prod?.cost || 0) * (item.quantity * order.quantity);
    }, 0);
    
    const scrapLossCost = materialsCostBase * (scrapRateActual / 100);
    const materialsCostWithScrap = materialsCostBase + scrapLossCost;

    // Breakdown costs
    const electricityCost = (bom.electricityCost || 50) * order.quantity;
    const laborCost = (bom.laborCost || 150) * order.quantity;
    const maintenanceCost = (bom.maintenanceCost || 50) * order.quantity;
    const operationCost = (bom.operationCost || 100) * order.quantity;
    const transportCost = (bom.transportCost || 50) * order.quantity;
    const indirectCost = (bom.indirectCost || 50) * order.quantity;

    const totalOperationalCost = electricityCost + laborCost + maintenanceCost + operationCost + transportCost + indirectCost;
    const totalProductionCost = materialsCostWithScrap + totalOperationalCost;
    const unitCost = totalProductionCost / order.quantity;

    // 4. Update order metrics
    setProductionOrders(productionOrders.map(o => 
      o.id === id ? { 
        ...o, 
        status: 'completed', 
        completionDate: new Date().toLocaleDateString('ar-EG'),
        materialsCost: materialsCostWithScrap,
        electricityCost,
        laborCost,
        maintenanceCost,
        operationCost,
        transportCost,
        indirectCost,
        scrapRate: scrapRateActual,
        totalProductionCost,
        unitCost
      } : o
    ));

    // Complete all stages to 100%
    const progressObj = { ...orderStageProgress };
    progressObj[id] = { cutting: 100, molding: 100, welding: 100, assembly: 100, painting: 100, quality: 100 };
    setOrderStageProgress(progressObj);
    localStorage.setItem('mfg_stage_progress', JSON.stringify(progressObj));

    // Deducts labor and machine cost from treasury if chosen
    if (selectedTreasuryId && totalOperationalCost > 0) {
      setTreasuries(prev => prev.map(t => 
        t.id === selectedTreasuryId ? { ...t, balance: t.balance - totalOperationalCost } : t
      ));

      // General Expense
      const expId = `EXP-MFG-${Date.now()}`;
      setGeneralExpenses(prev => [{
        id: expId,
        date: new Date().toLocaleDateString('ar-EG'),
        description: `تكاليف تشغيلية لوجستية وعمالة للأمر الإنتاجي (#${order.id})`,
        amount: totalOperationalCost,
        category: 'مصاريف تشغيلية صناعية',
        paymentMethod: 'cash',
        treasuryId: selectedTreasuryId,
        activityId: order.activityId
      }, ...prev]);
    }

    // Insert Accounting Journal Entry in financial ledger (الربط الكامل مع لدفتر الأستاذ)
    const journalId = `TX-MFG-${Date.now()}`;
    const newTransaction: FinancialTransaction = {
      id: journalId,
      date: new Date().toLocaleDateString('ar-EG'),
      description: `ترحيل أعباء وقيمة المخزون الإجمالية لأمر الإنتاج المكتمل (#${order.id})`,
      totalDebit: totalProductionCost,
      totalCredit: totalProductionCost,
      entries: [
        { accountId: '101', accountName: 'مخزون المنتجات التامة الصنع (أصول)', debit: totalProductionCost, credit: 0 },
        { accountId: '102', accountName: 'رصيد المواد السائبة والخامات المصروفة', debit: 0, credit: materialsCostBase },
        { accountId: '103', accountName: 'تكاليف ومصاريف تشغيل غير مباشرة (أجور، صيانة، طاقة)', debit: 0, credit: totalOperationalCost + scrapLossCost }
      ],
      isLinked: true,
      referenceId: order.id,
      referenceType: 'manual',
      activityId: order.activityId
    };
    setFinancialTransactions(prev => [newTransaction, ...prev]);

    // Track completed log
    const savedLogs = JSON.parse(localStorage.getItem('mfg_system_logs') || '[]');
    const completeLog = {
      id: `LOG-CP-${Date.now()}`,
      type: 'order',
      message: `تم الانتهاء بنجاح من تصنيع أمر الإنتاج (${order.id}) لإنتاج (${order.quantity}) من (${order.finishedProductName}). التكلفة الإجمالية: ${totalProductionCost.toLocaleString()} د.ع وتكلفة القطعة: ${unitCost?.toFixed(1)} د.ع بعد الهالك بنسبة ${scrapRateActual}%.`,
      date: new Date().toLocaleDateString('ar-EG') + ' ' + new Date().toLocaleTimeString('ar-EG'),
      user: activeRole,
      severity: 'success'
    };
    localStorage.setItem('mfg_system_logs', JSON.stringify([completeLog, ...savedLogs]));

    // Increment productivity metrics of employee
    if (order.assignedEmployeeId) {
      const savedStats = JSON.parse(localStorage.getItem('mfg_workforce_perf') || '{}');
      savedStats[order.assignedEmployeeId] = (savedStats[order.assignedEmployeeId] || 80) + 5;
      localStorage.setItem('mfg_workforce_perf', JSON.stringify(savedStats));
    }

    setActiveStageOrder(null);
    alert(`ممتاز! تمت الحوسبة الدقيقة واعتماد المنتج تام الصنع، تم تسجيل الفروقات والهوالك، ترحيل أجور العمال، طاقة الكهرباء، الإهلاك، وحيازة المخزن في الحسابات العامة بنجاح! \nتكلفة الوحدة النهائية بدقة: ${unitCost?.toLocaleString()} د.ع.`);
  };

  const cancelOrder = (id: string) => {
    if (!checkPermission('cancel_order')) {
      alert('عذراً! لا تمتلك الصلاحية لإلغاء طلبات وأوامر تصنيع معتمدة. الصلاحية لـ: مدير المصنع، مدير النظام.');
      return;
    }
    setProductionOrders(productionOrders.map(o => 
      o.id === id ? { ...o, status: 'cancelled' } : o
    ));
  };

  const updateOrderStage = (orderId: string, stage: keyof typeof orderStageProgress[string], val: number) => {
    if (!checkPermission('update_stage')) {
      alert('عذراً! لا تمتلك الصلاحية لتغيير نسب تقدم المراحل الفنية. الصلاحية لـ: مشرف خطوط الإنتاج، مدير المصنع، مدير النظام.');
      return;
    }
    const updated = { ...orderStageProgress };
    if (!updated[orderId]) {
      updated[orderId] = { cutting: 0, molding: 0, welding: 0, assembly: 0, painting: 0, quality: 0 };
    }
    updated[orderId][stage] = val;
    setOrderStageProgress(updated);
    localStorage.setItem('mfg_stage_progress', JSON.stringify(updated));
  };

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      {/* Tab selection for BOM or Orders */}
      <div className="flex border-b border-gray-150 bg-white p-2 rounded-2xl gap-2 shadow-sm">
        <button 
          onClick={() => setActiveTab('crm_mrp_pipeline')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'crm_mrp_pipeline' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Briefcase size={16} />
          المعلم الذكي: دورة الإنتاج المتكاملة الموحدة (العميل ➔ المشروع ➔ الصنع ➔ الفاتورة)
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'orders' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Cpu size={16} />
          أوامر التصنيع والتشغيل الفني
        </button>
        <button 
          onClick={() => setActiveTab('boms')}
          className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${activeTab === 'boms' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Layers size={16} />
          قوائم وهندسة المواد (BOM)
        </button>
      </div>

      {/* Dynamic Roles & Permissions Controller */}
      <div className="bg-amber-50/45 border border-amber-200 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm animate-in fade-in duration-300">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center">
            <Lock size={16} />
          </div>
          <div>
            <h4 className="text-xs font-black text-gray-900">بيئة محاكاة الصلاحيات والتحكم بالأدوار (ERP Sandbox)</h4>
            <p className="text-[10px] text-gray-500 font-bold">قم بتغيير حساب المستخدم لاختبار مرونة الاستجابة والصلاحيات لمسار وخطوط الإنتاج</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-black text-gray-400">حساب الفرد النشط:</span>
          <select 
            value={activeRole}
            onChange={(e) => {
              const r = e.target.value as any;
              setActiveRole(r);
              localStorage.setItem('mfg_active_role', r);
            }}
            className="px-3 py-1.5 bg-white border border-gray-250 rounded-xl font-bold text-xs text-indigo-950 focus:outline-none focus:ring-1 focus:ring-indigo-600 shadow-sm cursor-pointer"
          >
            <option value="admin">🦸 مدير النظام (وصول كامل لكل الصلاحيات)</option>
            <option value="plant_manager">🏭 مدير المصنع (بناء BOM، ترحيل، إلغاء، إدارة)</option>
            <option value="accountant">💰 محاسب مالي (اعتماد إغلاق الحسابات والترحيل)</option>
            <option value="production_supervisor">🛠️ مشرف خطوط الإنتاج (تشغيل، استئناف، تقرير المراحل)</option>
            <option value="warehouse_keeper">📦 أمين المستودع والمكان (جرد المخزون، مواد خام)</option>
          </select>

          <span className="px-2.5 py-1 bg-indigo-50 text-indigo-750 text-[10px] rounded-lg font-black border border-indigo-100">
            الدور الحالي: {activeRole === 'admin' ? 'مدير النظام' : activeRole === 'plant_manager' ? 'مدير المصنع' : activeRole === 'accountant' ? 'المحاسب المالي' : activeRole === 'production_supervisor' ? 'مشرف الإنتاج' : 'أمين المستودع'}
          </span>
        </div>
      </div>

      {activeTab === 'crm_mrp_pipeline' && (
        <div className="space-y-6">
          {/* Top banner and seeder */}
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-[2.5rem] text-right text-white relative overflow-hidden shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="absolute top-0 right-0 left-0 bottom-0 bg-gradient-to-r from-indigo-500/10 to-indigo-950/20 pointer-events-none" />
            <div className="space-y-2 relative z-10">
              <span className="px-3 py-1 bg-indigo-600 text-white rounded-full text-[10px] uppercase font-black tracking-wider shadow-sm">
                نظام تخطيط وتسيير الموارد الموحد (المستوى المتقدم)
              </span>
              <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
                <Briefcase className="text-indigo-400 shrink-0" size={20} />
                دورة الإنتاج المتكاملة (من الاتفاق للبيع)
              </h2>
              <p className="text-xs text-slate-350 leading-relaxed font-bold max-w-xl">
                تابع تدفق العمل بالكامل عبر الأنظمة الفرعية: اتفاقية العميل، إطلاق المشروع، مراقبة المخزون، تشغيل المعامل، وتأكيد الفواتير مع الترحيل المزدوج لدفتر الأستاذ المالي في شاشة واحدة متكاملة!
              </p>
            </div>
            
            <div className="relative z-10 shrink-0 flex flex-col sm:flex-row gap-2">
              <button
                onClick={handleAutoSeedPipelineSamples}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                ☄️ تزويد بيانات التجربة تلقائياً
              </button>
              <button
                onClick={() => {
                  setPipelineStep(1);
                  setPipelineProgress({ cutting: 0, assembly: 0, quality: 0 });
                }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-200 transition-all font-black text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer"
              >
                🔄 إعادة تعيين خط العمل
              </button>
            </div>
          </div>

          {/* Visual Step Stepper (دليل التقدم المرئي) */}
          <div className="grid grid-cols-5 gap-2 bg-white dark:bg-slate-950 p-3 rounded-2xl border shadow-sm select-none">
            {[
              { num: 1, title: 'اتفاق الزبون', desc: 'CRM Agreement', icon: Users },
              { num: 2, title: 'فتح المشروع', desc: 'Project Charter', icon: Briefcase },
              { num: 3, title: 'تخطيط الخامات', desc: 'MRP & BOM', icon: Layers },
              { num: 4, title: 'تشغيل المعمل', desc: 'Floor Run', icon: Cpu },
              { num: 5, title: 'البيع والترحيل', desc: 'Invoice & Ledger', icon: DollarSign }
            ].map(step => {
              const Icon = step.icon;
              const isDone = pipelineStep > step.num;
              const isActive = pipelineStep === step.num;
              return (
                <div 
                  key={step.num}
                  className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl transition-all border ${isActive ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/25 dark:border-indigo-900/60' : isDone ? 'bg-emerald-50/50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/10' : 'bg-transparent border-transparent text-gray-400'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 font-black leading-none text-xs transition-colors ${isActive ? 'bg-indigo-600 text-white' : isDone ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                    {isDone ? '✓' : step.num}
                  </div>
                  <span className="text-[11px] font-black tracking-tight">{step.title}</span>
                  <span className="text-[8px] font-bold opacity-60 leading-none mt-0.5 hidden sm:inline-block">{step.desc}</span>
                </div>
              );
            })}
          </div>

          {/* Main interactive workflow views container */}
          <div className="bg-white dark:bg-slate-900 border p-6 rounded-[2.5rem] shadow-sm space-y-6">
            
            {/* STEP 1: CRM Customer & Finished Product Selection */}
            {pipelineStep === 1 && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="border-b pb-3">
                  <h3 className="text-sm font-black text-gray-950 dark:text-white flex items-center gap-1.5">
                    <Users className="text-indigo-600 shrink-0" size={18} />
                    المرحلة الأولى: الاتفاق مع الزبون وإصدار الطلب (SLA Agreement)
                  </h3>
                  <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-1 font-bold">حدد هوية العميل والمنتج التام الصنع والكمية المستهدفة وسعر البيع لبدء الدورة</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Customer Selector Block */}
                  <div className="bg-gray-50 dark:bg-slate-850/50 p-5 rounded-2xl border space-y-4">
                    <h4 className="text-xs font-black text-gray-900 dark:text-gray-150">هوية العميل المتعاقد</h4>
                    
                    <div className="flex gap-2 p-1 bg-white border rounded-xl">
                      <button
                        onClick={() => setPipelineCustomerType('new')}
                        className={`flex-1 py-1.5 text-[10px] font-black rounded-lg cursor-pointer ${pipelineCustomerType === 'new' ? 'bg-indigo-650 text-white shadow-sm' : 'text-gray-500'}`}
                      >
                        ➕ عميل جديد كلياً
                      </button>
                      <button
                        onClick={() => setPipelineCustomerType('exist')}
                        className={`flex-1 py-1.5 text-[10px] font-black rounded-lg cursor-pointer ${pipelineCustomerType === 'exist' ? 'bg-indigo-650 text-white shadow-sm' : 'text-gray-500'}`}
                      >
                        📂 اختيار عميل مسجل
                      </button>
                    </div>

                    {pipelineCustomerType === 'new' ? (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-450 font-black">اسم العميل الجديد (الجهة/الشركة)</label>
                          <input
                            type="text"
                            placeholder="مثال: شركة نفط الجنوب، وزارة الإسكان، الخ."
                            className="w-full px-3 py-2 bg-white border rounded-xl font-bold text-xs"
                            value={pipelineCustomerName}
                            onChange={(e) => setPipelineCustomerName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-gray-450 font-black">رقم هاتف الاتصال</label>
                          <input
                            type="text"
                            placeholder="مثال: 0770XXXXXXX"
                            className="w-full px-3 py-2 bg-white border rounded-xl font-mono text-xs"
                            value={pipelineCustomerPhone}
                            onChange={(e) => setPipelineCustomerPhone(e.target.value)}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-450 font-black">اختر العميل من نظام CRM والشركاء</label>
                        <select
                          className="w-full px-3 py-2 bg-white border rounded-xl font-bold text-xs"
                          value={pipelineCustomerId}
                          onChange={(e) => setPipelineCustomerId(e.target.value)}
                        >
                          <option value="">-- اختر شريك تجاري مسجل --</option>
                          {customers.map(c => (
                            <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Product Specification Block */}
                  <div className="bg-gray-50 dark:bg-slate-850/50 p-5 rounded-2xl border space-y-4">
                    <h4 className="text-xs font-black text-gray-900 dark:text-gray-150">تفاصيل عقد وبنود التصنيع</h4>

                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-450 font-black">المنتج المراد تصنيعه</label>
                      <select
                        className="w-full px-3 py-2 bg-white border rounded-xl font-bold text-xs text-indigo-700"
                        value={pipelineProductId}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPipelineProductId(val);
                          // Match recommended price
                          const prod = products.find(p => p.id === val);
                          if (prod) setPipelinePrice(prod.price || 150000);
                        }}
                      >
                        <option value="">-- اختر السلعة المستهدفة بالصنع --</option>
                        {products.filter(p => boms.some(b => b.finishedProductId === p.id)).map(p => (
                          <option key={p.id} value={p.id}>{p.name} (سعره المقترح: {(p.price || 150000).toLocaleString()} د.ع)</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-450 font-black">الكمية المطلوبة</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 bg-white border rounded-xl font-sans font-bold text-xs text-center"
                          value={pipelineQty || ''}
                          min={1}
                          onChange={(e) => setPipelineQty(Math.max(1, Number(e.target.value)))}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-gray-450 font-black">سعر البيع المتفق عليه للوحدة</label>
                        <div className="relative">
                          <input
                            type="number"
                            className="w-full pr-3 pl-8 py-2 bg-white border rounded-xl font-sans font-bold text-indigo-750 text-xs shrink-0"
                            value={pipelinePrice || ''}
                            onChange={(e) => setPipelinePrice(Number(e.target.value))}
                          />
                          <span className="absolute left-2.5 top-2.5 text-[8px] font-black text-gray-400">د.ع</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-indigo-50/40 p-2.5 rounded-xl border border-indigo-100 flex justify-between text-xs font-black text-slate-800">
                      <span>إجمالي قيمة التعاقد:</span>
                      <span className="text-indigo-650 tracking-wide font-sans">
                        {(pipelineQty * pipelinePrice).toLocaleString()} دينار عراقي
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleLaunchPipelineCRM}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl flex items-center gap-1 cursor-pointer shadow-md"
                  >
                    تأكيد صياغة العقد وإطلاق مبادرة المشروع 🚀
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Project Management Charter & Assignation */}
            {pipelineStep === 2 && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="border-b pb-3">
                  <h3 className="text-sm font-black text-gray-950 dark:text-white flex items-center gap-1.5">
                    <Briefcase className="text-indigo-600 shrink-0" size={18} />
                    المرحلة الثانية: فتح ميثاق وإقرار مشروع التصنيع (Project Opening)
                  </h3>
                  <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-1 font-bold">بموجب اتفاق الزبون، تم ربط العملية بمشروع مقاولات عسكري/صناعي لمراقبة الموثوقية والميزانية والمراحل الفنية</p>
                </div>

                {(() => {
                  const projObj = projects.find(p => p.id === pipelineProjectId);
                  if (!projObj) return null;
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 bg-indigo-50/30 p-6 rounded-2xl border border-indigo-100 space-y-4">
                        <h4 className="text-xs font-black text-indigo-950">بيانات المشروع الهندسي النشط</h4>
                        
                        <div className="grid grid-cols-2 gap-4 text-xs font-bold text-gray-700">
                          <div>
                            <span className="text-gray-400 block text-[9px] font-black">رمز نظام المشروع (UUID)</span>
                            <span className="font-mono text-gray-900">{projObj.id}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block text-[9px] font-black">مسمى التتبع الصناعي</span>
                            <span className="text-indigo-750 font-black">{projObj.name}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block text-[9px] font-black">العميل المقترن بالمزايا</span>
                            <span>{projObj.client}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block text-[9px] font-black">ميزانية الإيرادات المرصودة للبيع</span>
                            <span className="text-emerald-650 font-black">{(projObj.budget || 0).toLocaleString()} د.ع</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block text-[9px] font-black">تاريخ التدشين والإنشاء</span>
                            <span>{projObj.startDate}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block text-[9px] font-black">حالة التخطيط الهندسي</span>
                            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[9px] font-black">نشط بانتظار أمر التصنيع التشغيلي</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-55 p-5 rounded-2xl border flex flex-col justify-between">
                        <div className="space-y-2">
                          <h4 className="text-xs font-black text-gray-900 leading-none">إجراء ترحيل التخطيط الفني والإنتاج الصناعي</h4>
                          <p className="text-[10px] text-gray-400 font-bold leading-relaxed">
                            بعد تهيئة وتثبيت أواصر المشروع التجاري، حان الوقت لتوجيه أمر الصنع الفني (Manufacturing Order - MO) وتخصيص معادلة صهير المواد في الأرضية.
                          </p>
                        </div>
                        <button
                          onClick={handleGeneratePipelineMRPOrder}
                          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                        >
                          توجيه أمر التصنيع للورش الميكانيكية 🛠️
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* STEP 3: MRP Bill of Materials & Replenishment Rules */}
            {pipelineStep === 3 && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="border-b pb-3">
                  <h3 className="text-sm font-black text-gray-950 dark:text-white flex items-center gap-1.5">
                    <Layers className="text-indigo-600 shrink-0" size={18} />
                    المرحلة الثالثة: مسرد هندسة المواد (BOM) ومراقبة جاهزية المستودع
                  </h3>
                  <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-1 font-bold">بموجب كمية العقد، حلل النظام تلقائياً قائمة متطلبات المواد الأولية الخصيصة لتصنيع هذه الدفعة وغربلة توافرها بالمستودع</p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-black text-gray-950">قائمة استهلاك المواد المستهدفة لأمر الإنتاج (#{pipelineOrderID})</span>
                    <span className="text-[9px] bg-indigo-100 px-2 py-0.5 rounded text-indigo-700 font-black font-mono">BOM CODE: {pipelineBOMId}</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-bold text-gray-700 text-right">
                      <thead className="bg-white border-b text-[10px] text-gray-400 font-black">
                        <tr>
                          <th className="p-3">المكون الأولي الخام</th>
                          <th className="p-3">المعدل للقطعة الواحدة</th>
                          <th className="p-3">الإجمالي المطلوب للعهود ({pipelineQty})</th>
                          <th className="p-3">المخزون الحالي المتوفر</th>
                          <th className="p-3 text-center">أهليّة المخزون</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {pipelineRequiredMaterials.map(mat => (
                          <tr key={mat.productId} className="hover:bg-white/50">
                            <td className="p-3 text-gray-900 font-black font-sans">{mat.productName}</td>
                            <td className="p-3 font-mono">{mat.quantityPerUnit} {mat.unit}</td>
                            <td className="p-3 text-indigo-700 font-mono font-extrabold">{mat.totalRequired} {mat.unit}</td>
                            <td className="p-3 text-gray-600 font-mono">{mat.currentStock} {mat.unit}</td>
                            <td className="p-3 text-center">
                              {mat.deficient > 0 ? (
                                <span className="px-2 py-1 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-[9px] font-black inline-flex items-center gap-1">
                                  🔴 عجز: {mat.deficient} {mat.unit}
                                </span>
                              ) : (
                                <span className="px-2 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg text-[9px] font-black inline-flex items-center gap-1">
                                  🟢 كافي ومتاح بالكامل
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {replenishmentNeeded ? (
                  <div className="bg-amber-50 border border-amber-200/60 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-amber-800 flex items-center gap-1">
                        <AlertCircle size={15} /> تنبيه: المخزن يفتقر لبعض الخامات المطلوبة لتنفيذ العقد
                      </h4>
                      <p className="text-[10px] text-amber-900 leading-relaxed max-w-xl font-bold">
                        تسمح ميزات النظام المتقدمة للتدفق النظيف بإشعال "قاعدة إعادة الطلب التلقائي" وشراء الخامات اللازمة من المورد بضغطة زر وتوريدها للمخازن فوراً.
                      </p>
                    </div>
                    <button
                      onClick={handleAutoReplenishPipelineMaterials}
                      className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl cursor-pointer shrink-0 shadow-sm transition-all"
                    >
                      ☄️ شراء وتوريد الخامات تلقائياً (تأمين الاحتياج المباشر)
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setPipelineStep(4)}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl flex items-center gap-1 cursor-pointer shadow-md"
                    >
                      مؤهل بالكامل: حجز الخامات وإطلاق خطوط الإنتاج والتشييد ➔
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 4: Live floor execution simulator */}
            {pipelineStep === 4 && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="border-b pb-3">
                  <h3 className="text-sm font-black text-gray-950 dark:text-white flex items-center gap-1.5">
                    <Cpu className="text-indigo-600 shrink-0" size={18} />
                    المرحلة الرابعة: تشغيل المعامل ومحاكاة مراحل الصنع الفعلي (Floor Execution)
                  </h3>
                  <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-1 font-bold">اضغط على زر تدوير الآلات لمحاكاة تشغيل التوربينات وتصنيع المواد عبر المحطات الصناعية لغاية الاستقرار المطابق</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left Column: workstation dashboards */}
                  <div className="md:col-span-2 bg-gray-50 dark:bg-slate-850/50 p-6 rounded-2xl border space-y-4 select-none">
                    <div className="flex justify-between items-center border-b pb-2">
                      <h4 className="text-xs font-black text-gray-900 dark:text-white">أنابيب وصالات الإنتاج في خط العمل المدمج</h4>
                      <span className="text-[9px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-mono font-black animate-pulse">
                        {pipelineRunning ? '⚙️ توربينات نشطة بالسرعة القصوى' : '⏸️ جاهز ومتأهب للتدوير'}
                      </span>
                    </div>

                    {/* Progress Workstations bar */}
                    <div className="space-y-4">
                      {/* Station 1 */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-black text-gray-700 dark:text-gray-200">
                          <span>🪚 صالة 1: تقطيع وتشكيل هياكل الخام (Structural Cutting)</span>
                          <span className="font-mono text-indigo-700">{pipelineProgress.cutting}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                            style={{ width: `${pipelineProgress.cutting}%` }}
                          />
                        </div>
                      </div>

                      {/* Station 2 */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-black text-gray-700 dark:text-gray-200">
                          <span>🛠️ صالة 2: التجميع الميكانيكي وتشغيل التركيبيات (Assembly & Rigging)</span>
                          <span className="font-mono text-indigo-700">{pipelineProgress.assembly}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-purple-600 h-full rounded-full transition-all duration-300"
                            style={{ width: `${pipelineProgress.assembly}%` }}
                          />
                        </div>
                      </div>

                      {/* Station 3 */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-black text-gray-700 dark:text-gray-200">
                          <span>🧪 صالة 3: فحص الجودة والمطابقة الكيميائية والمعيارية (Technical Quality Audit)</span>
                          <span className="font-mono text-indigo-700">{pipelineProgress.quality}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full rounded-full transition-all duration-305"
                            style={{ width: `${pipelineProgress.quality}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: controls */}
                  <div className="bg-slate-900 text-white p-6 rounded-[2rem] border shadow flex flex-col justify-between">
                    <div className="space-y-3">
                      <h4 className="text-xs font-black text-indigo-400">لوحة التحكم التوربينية للمصنع</h4>
                      <p className="text-[10px] text-slate-350 leading-relaxed font-bold">
                        يمكنك تشغيل تدوير المعمل ذو الزمن الحقيقي لرؤية تقدم التشكيل وتفاعل الآلات والعمال والقياسات الحية، أو النقر على اختزال فوري لإنهاء المرحلة عاجلاً وتوريل السلع.
                      </p>
                    </div>

                    <div className="space-y-2 pt-4">
                      <button
                        onClick={handleRunSimulationLoop}
                        disabled={pipelineRunning || pipelineProgress.quality === 100}
                        className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-650 disabled:from-slate-700 disabled:to-slate-750 disabled:text-slate-400 disabled:cursor-not-allowed hover:opacity-90 text-white font-black text-xs rounded-xl shadow cursor-pointer transition-all"
                      >
                        {pipelineRunning ? '🚀 جاري تشغيل الآلات...' : pipelineProgress.quality === 100 ? '✅ تم صناعة ومعاينة العقد' : '⚙️ تشغيل دورة المعمل الحية'}
                      </button>
                      
                      <button
                        onClick={handleInstantCompleteSimulation}
                        disabled={pipelineProgress.quality === 100}
                        className="w-full py-2.5 bg-slate-800 hover:bg-slate-75 font-black text-xs text-slate-200 rounded-xl transition-all cursor-pointer"
                      >
                        إنجاز ومطابقة فورية (السرعة القصوى)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t pt-4">
                  <button
                    onClick={handleTransitToInvoicing}
                    disabled={pipelineProgress.quality < 100}
                    className="px-6 py-3 bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-black text-xs rounded-xl flex items-center gap-1 cursor-pointer shadow-md"
                  >
                    توريد المنتج التام للمستودع وتصفية المشروع ➔
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: Invoice, Delivery And Accounting posting */}
            {pipelineStep === 5 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="border-b pb-3">
                  <h3 className="text-sm font-black text-gray-950 dark:text-white flex items-center gap-1.5">
                    <DollarSign className="text-indigo-600 shrink-0" size={18} />
                    المرحلة الخامسة والأخيرة: البيع وتحرير الفاتورة والترحيل المالي الصناعي
                  </h3>
                  <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-1 font-bold">اكتملت مرحلة التصنيع بنجاح! تم حجز المنتجات المصنّعة وتوريدها للمخازن تمهيداً لإصدار فاتورة المبيعات post-ledger وتغذية مالية المنظومة</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left block for Invoicing selection params */}
                  <div className="bg-gray-50 dark:bg-slate-850/50 p-5 rounded-2xl border space-y-4">
                    <h4 className="text-xs font-black text-gray-950 dark:text-gray-100">تحرير تفاصيل سداد الفاتورة المالية</h4>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-gray-450 font-black">طريقة إصدار وسداد الفاتورة</label>
                      <div className="flex gap-2 p-1 bg-white border rounded-xl">
                        <button
                          onClick={() => setPipelinePaymentType('cash')}
                          className={`flex-1 py-2 text-[10px] font-black rounded-lg cursor-pointer ${pipelinePaymentType === 'cash' ? 'bg-indigo-650 text-white shadow-sm' : 'text-gray-500'}`}
                        >
                          💵 سداد نقدي (إيداع فوري بالخزنة)
                        </button>
                        <button
                          onClick={() => setPipelinePaymentType('credit')}
                          className={`flex-1 py-2 text-[10px] font-black rounded-lg cursor-pointer ${pipelinePaymentType === 'credit' ? 'bg-indigo-650 text-white shadow-sm' : 'text-gray-500'}`}
                        >
                          ⏳ بالآجل ذمم مدينة (تقييد بحساب الزبون)
                        </button>
                      </div>
                    </div>

                    {pipelinePaymentType === 'cash' && (
                      <div className="space-y-1 animate-in slide-in-from-top-1">
                        <label className="text-[10px] text-gray-450 font-black">اختر الصندوق أو الحساب البنكي لتلقي الأموال</label>
                        <select
                          className="w-full px-3 py-2 bg-white border rounded-xl font-bold text-xs"
                          value={pipelineTreasuryId}
                          onChange={(e) => setPipelineTreasuryId(e.target.value)}
                        >
                          {treasuries.map(t => (
                            <option key={t.id} value={t.id}>{t.name} (الرصيد الحالي: {t.balance.toLocaleString()} د.ع)</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-100 flex gap-2 text-[10px] font-bold text-amber-900 leading-relaxed">
                      <AlertCircle className="text-amber-700 shrink-0" size={16} />
                      <span>
                        نقوم ميكانيكياً بتوليد قيد مزدوج متكامل (Double-Entry Log) يربط كاش الخزنة بإيراد البيع مع إثبات مصارف الإنتاج التكلفتي (COGS vs finished materials inventory).
                      </span>
                    </div>
                  </div>

                  {/* Right block representing the dynamic live accounting ledger preview */}
                  <div className="bg-slate-900 text-slate-100 p-5 rounded-[2.5rem] border border-slate-800 shadow-md space-y-4">
                    <h4 className="text-xs font-black text-indigo-400">معاينة سند القيد المحاسبي المزدوج المتولد (Post-Audit Ledger)</h4>
                    
                    <div className="space-y-2 text-[10px] font-bold leading-relaxed divide-y divide-slate-800">
                      <div className="flex justify-between pb-1.5 text-indigo-350">
                        <span>الحساب الفرعي للترحيل</span>
                        <div className="flex gap-4">
                          <span>المدين (Debit)</span>
                          <span>الدائن (Credit)</span>
                        </div>
                      </div>

                      {/* Entry 1 */}
                      <div className="flex justify-between py-1.5">
                        <span className="text-slate-300">
                          {pipelinePaymentType === 'cash' ? 'حساب الخزينة / الصندوق نقداً' : `حساب ذمم الزبائن بانتظار التحصيل`}
                        </span>
                        <div className="flex gap-4 font-mono">
                          <span className="text-emerald-400">{(pipelineQty * pipelinePrice).toLocaleString()}</span>
                          <span className="text-slate-550">0.00</span>
                        </div>
                      </div>

                      {/* Entry 2 */}
                      <div className="flex justify-between py-1.5">
                        <span className="text-slate-300">حساب إيرادات المبيعات والتشغيل</span>
                        <div className="flex gap-4 font-mono">
                          <span className="text-slate-550">0.00</span>
                          <span className="text-emerald-400">{(pipelineQty * pipelinePrice).toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Entry 3 */}
                      <div className="flex justify-between py-1.5 text-slate-400">
                        <span>حشاب تكلفة البضاعة المباعة والمصنّعة (COGS)</span>
                        <div className="flex gap-4 font-mono">
                          <span className="text-indigo-300">تقديري</span>
                          <span className="text-slate-550">0.00</span>
                        </div>
                      </div>

                      {/* Entry 4 */}
                      <div className="flex justify-between pt-1.5 text-slate-400">
                        <span>حساب مخزون السلع تام الصنع بالمستودع</span>
                        <div className="flex gap-4 font-mono">
                          <span className="text-slate-550">0.00</span>
                          <span className="text-indigo-300">تقديري</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center border-t pt-4">
                  <button
                    onClick={() => setPipelineStep(4)}
                    className="px-4 py-2 bg-gray-150 hover:bg-gray-200 text-gray-700 font-black text-xs rounded-xl"
                  >
                    الملحظ الفني ➔ تعديل المعمل
                  </button>
                  
                  <button
                    onClick={handleCompletePipelineSale}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl flex items-center gap-1 cursor-pointer shadow-md"
                  >
                    🧾 إصدار الفاتورة وتثبيت المبيع وإبرام القيود المالية بنجاح
                  </button>
                </div>
              </div>
            )}
            
          </div>
        </div>
      )}

      {activeTab === 'boms' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-gray-950">وصفات المواد الأولية وهندسة التكاليف (BOM Formula)</h3>
              <p className="text-[10px] text-gray-400 font-bold">حدد كمية المواد الخام المستهلكة لربيع وصناعة كل منتج تشغيلي</p>
            </div>
            <button 
              onClick={() => setIsAddingBOM(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <Plus size={16} /> معادلة مواد جديدة
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {boms.map(bom => (
              <div key={bom.id} className="bg-white border p-6 rounded-[2rem] shadow-sm flex flex-col justify-between space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-1 bg-amber-500" />
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                    <Layers size={22} />
                  </div>
                  <span className="text-[9px] bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-mono">CODE-{bom.id}</span>
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-gray-900 leading-snug">{bom.finishedProductName}</h4>
                  <p className="text-[10px] text-gray-450 mt-1 font-bold">عدد المدخلات: {bom.items.length} خامات لإنتاج وحدة تامة</p>
                </div>
                <div className="pt-3 border-t space-y-2 text-[11px] font-bold text-gray-500">
                  <div className="flex justify-between">
                    <span>تكلفة الأيدي والتشغيل:</span>
                    <span className="text-gray-800 font-sans">{bom.productionCost.toLocaleString()} د.ع</span>
                  </div>
                  <div className="flex justify-between">
                    <span>التكلفة المعيارية التقديرية للقطعة:</span>
                    <span className="text-blue-600 font-sans text-xs font-black">{bom.totalCost.toLocaleString()} د.ع</span>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button 
                    onClick={() => {
                      setPrintType('bom');
                      setPrintData(bom);
                      setPrintIsOpen(true);
                    }}
                    className="px-3 py-2 text-[10px] font-black text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-sm border border-rose-150"
                    title="معاينة البنية الفنية والمطابقة مع الاعتماد المالي"
                  >
                    <Printer size={12} /> طباعة السند
                  </button>
                  <button 
                    onClick={() => {
                      alert(`المكونات هي: \n` + bom.items.map(i => `- ${i.productName}: ${i.quantity}`).join('\n'));
                    }}
                    className="flex-1 py-2 text-[10px] font-black text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all cursor-pointer text-center"
                  >
                    تفاصيل الخبط الفني
                  </button>
                  <button 
                    onClick={() => setBoms(boms.filter(b => b.id !== bom.id))}
                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}

            {boms.length === 0 && (
              <div className="col-span-full py-12 text-center bg-gray-50 border border-dashed rounded-[2rem]">
                <Layers className="mx-auto text-gray-300 mb-2" size={32} />
                <span className="text-xs text-gray-400 font-bold">لا تتوفر أي دساتير وقوائم مواد (BOM) في النظام للبدء</span>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-gray-950">أوامر الإنتاج وتتبع عمليات التصنيع</h3>
              <p className="text-[10px] text-gray-400 font-bold">جدولة، تحرير، تفعيل ومراقبة مراحل تصنيع خطوط الإنتاج الفعلية</p>
            </div>
            <button 
              onClick={() => setIsAddingOrder(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <Plus size={16} /> إصدار أمر تصنيع جديد
            </button>
          </div>

          <div className="bg-white rounded-3xl border shadow-sm overflow-hidden text-xs">
            <table className="w-full text-right border-collapse">
              <thead className="bg-gray-50 font-bold text-gray-400">
                <tr>
                  <th className="px-6 py-4">رقم الأمر</th>
                  <th className="px-6 py-4">السلعة المستهدفة بالصنيع</th>
                  <th className="px-6 py-4 font-sans">الكمية المطلوبة</th>
                  <th className="px-6 py-4">التاريخ</th>
                  <th className="px-6 py-4">الفني المشرف</th>
                  <th className="px-6 py-4">حالة المسار</th>
                  <th className="px-6 py-4 text-center">الإجراءات والتحكم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150/45 font-bold text-gray-600">
                {productionOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-gray-900 font-mono">{order.id}</td>
                    <td className="px-6 py-4 text-gray-900">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-indigo-50 text-indigo-700 rounded-lg flex items-center justify-center">
                          <Activity size={14} />
                        </div>
                        <span>{order.finishedProductName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-sans text-indigo-600">{order.quantity} وحدات</td>
                    <td className="px-6 py-4 font-sans text-gray-400">{order.date}</td>
                    <td className="px-6 py-4 text-gray-500">{order.assignedEmployeeName || 'غير معين'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] ${
                        order.status === 'completed' ? 'bg-green-150/50 text-green-700' :
                        order.status === 'in_progress' ? 'bg-blue-150/50 text-blue-700 animate-pulse' :
                        order.status === 'stopped' ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                        order.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {order.status === 'completed' ? 'منجز ומورّد' : 
                         order.status === 'in_progress' ? 'دورة التشغيل النشطة' :
                         order.status === 'stopped' ? 'متوقف مؤقتاً' :
                         order.status === 'pending' ? 'جدولة معلقة' : 'ملغى'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* Print Official Order sheet */}
                        <button 
                          onClick={() => {
                            setPrintType('order');
                            setPrintData(order);
                            setPrintIsOpen(true);
                          }}
                          className="p-1.5 text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer border border-rose-150 shadow-sm"
                          title="معاينة وطباعة سند أمر الإنتاج بالتكاليف والأختام"
                        >
                          <Printer size={13} />
                        </button>

                        {order.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => startOrder(order.id)}
                              className="px-2.5 py-1 text-[10px] text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-black transition-colors cursor-pointer"
                            >
                              بدء التشغيل
                            </button>
                            <button 
                              onClick={() => cancelOrder(order.id)} 
                              className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg cursor-pointer"
                            >
                              <XCircle size={15} />
                            </button>
                          </>
                        )}
                        {order.status === 'in_progress' && (
                          <>
                            <button 
                              onClick={() => setActiveStageOrder(order)}
                              className="px-2.5 py-1 text-[10px] text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg font-black transition-colors cursor-pointer"
                            >
                              متابعة المراحل
                            </button>
                            <button 
                              onClick={() => stopOrder(order.id)}
                              className="px-2 py-1 text-[10px] text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-lg font-black transition-colors cursor-pointer"
                            >
                              إيقاف مؤقت
                            </button>
                            <button 
                              onClick={() => completeOrder(order.id)}
                              className="px-2.5 py-1 text-[10px] text-white bg-green-600 hover:bg-green-700 rounded-lg font-black transition-colors cursor-pointer"
                            >
                              إكمال مباشر
                            </button>
                          </>
                        )}
                        {order.status === 'stopped' && (
                          <>
                            <button 
                              onClick={() => resumeOrder(order.id)}
                              className="px-2.5 py-1 text-[10px] text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-black transition-colors cursor-pointer"
                            >
                              استئناف الوردية
                            </button>
                            <button 
                              onClick={() => cancelOrder(order.id)}
                              className="px-2 py-1 text-[10px] text-red-700 bg-red-50 hover:bg-red-100 rounded-lg font-black transition-colors cursor-pointer"
                            >
                              إلغاء الأمر
                            </button>
                          </>
                        )}
                        {order.status === 'completed' && (
                          <span className="text-[10px] text-gray-400 font-sans">{order.completionDate}</span>
                        )}
                        {order.status === 'cancelled' && (
                          <span className="text-[10px] text-red-400 font-bold">تم الإلغاء</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {productionOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400 font-bold">
                      لا تتوفر أي أوامر تشغيلية مجدولة حالياً
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Track stages Detail Modal per order */}
      {activeStageOrder && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl p-8 shadow-2xl space-y-6">
            <div className="flex justify-between items-center pb-4 border-b">
              <div>
                <span className="text-[10px] bg-indigo-50 text-indigo-750 px-2 py-0.5 rounded font-mono font-bold">PO-TRACKING: {activeStageOrder.id}</span>
                <h3 className="font-black text-base text-gray-950 mt-1">تتبع وعمل مراحل تصنيع خط الإنتاج</h3>
              </div>
              <button 
                onClick={() => setActiveStageOrder(null)}
                className="p-1.5 text-gray-400 hover:bg-gray-150 rounded-full cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed font-bold">
              مرحباً بك في لوحة تحكّم المعمل الحية لصناعة الفولاذ والأكريليك. قم بتعديل نِسَب تكميل المراحل لمراقبة تقدم الوردية:
            </p>

            <div className="space-y-4">
              {/* Stage progress sliders */}
              {[
                { key: 'cutting', label: '1. مرحلة تشكيل وقص الليزر CNC', color: 'accent-blue-600' },
                { key: 'molding', label: '2. مرحلة الضغط والقولبة الميكانيكية', color: 'accent-purple-600' },
                { key: 'welding', label: '3. مرحلة اللحام الهيكلي القوسي الروبوتي', color: 'accent-indigo-600' },
                { key: 'assembly', label: '4. خط التجميع والتركيب اليدوي الفني', color: 'accent-pink-600' },
                { key: 'painting', label: '5. مرحلة الدهان والمعالجة الكيميائية الحرارية', color: 'accent-amber-600' },
                { key: 'quality', label: '6. الفحص النهائي وإمضاء الجودة الكلي', color: 'accent-green-600' }
              ].map(stg => {
                const currentVal = orderStageProgress[activeStageOrder.id]?.[stg.key as any] ?? 0;
                return (
                  <div key={stg.key} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-black">
                      <span className="text-gray-800">{stg.label}</span>
                      <span className="font-sans text-indigo-600">{currentVal}%</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      className={`w-full cursor-pointer h-1.5 rounded-lg ${stg.color}`}
                      value={currentVal}
                      onChange={(e) => updateOrderStage(activeStageOrder.id, stg.key as any, Number(e.target.value))}
                    />
                  </div>
                );
              })}
            </div>

            {/* Direct financial and treasury integration select upon completion inside tracing modal */}
            <div className="pt-4 border-t space-y-4">
              <h4 className="text-xs font-black text-gray-900">اعتماد وتوريد المنتجات للمستودع النهائي B</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-extrabold">الخزينة المخصصة لخصم أجور العمال والكهرباء</label>
                  <select 
                    id="mfg-completion-treasury"
                    className="w-full px-3 py-2 text-xs bg-gray-50 border rounded-xl font-bold"
                  >
                    <option value="">-- اختر حساب تمويل التشغيل --</option>
                    {treasuries.map(t => (
                      <option key={t.id} value={t.id}>{t.name} (رصيد: {t.balance.toLocaleString()} د.ع)</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-extrabold">نسبة الهالك والمرفوض (Scrap Rate)</label>
                  <input 
                    type="number"
                    id="mfg-completion-scrap"
                    defaultValue="0"
                    min="0"
                    className="w-full px-3 py-2 text-xs bg-gray-50 border rounded-xl font-sans font-bold"
                    placeholder="0 وحدات"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => {
                    const scrapVal = Number((document.getElementById('mfg-completion-scrap') as HTMLInputElement)?.value || 0);
                    const treasuryVal = (document.getElementById('mfg-completion-treasury') as HTMLSelectElement)?.value || '';
                    if (!treasuryVal) {
                      alert('يرجى اختيار الخزينة لترحيل المصاريف الصناعية وإضفاء التوازن الدفتري');
                      return;
                    }
                    completeOrder(activeStageOrder.id, scrapVal, treasuryVal);
                  }}
                  className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-black cursor-pointer shadow-md flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={16} /> تكميل وضبط الحسابات والإنتاجية
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add BOM Modal */}
      {isAddingBOM && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6">
            <h3 className="font-black text-lg pb-3 border-b">بناء وهندسة التركيب الفني (BOM)</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">المنتج المصنّع النهائي المراد ربطه بالتركيب</label>
                  <select 
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                    value={newBOM.finishedProductId}
                    onChange={(e) => setNewBOM({ ...newBOM, finishedProductId: e.target.value })}
                  >
                    <option value="">-- اختر السلعة --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="bg-blue-50/50 border p-5 rounded-3xl space-y-3">
                  <span className="text-xs font-black text-blue-800 block">إدخال المواد الخام المكونة (المقادير لكل قطة تامة)</span>
                  <div className="flex gap-2">
                    <select 
                      id="bom-ingredients-combo"
                      className="flex-1 px-3 py-2 bg-white border rounded-xl font-bold text-xs"
                      defaultValue=""
                    >
                      <option value="">-- اختر خامة لإضافتها للتركيبة --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.category})</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => {
                        const cmb = document.getElementById('bom-ingredients-combo') as HTMLSelectElement;
                        if (cmb.value) addBOMItem(cmb.value);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black cursor-pointer"
                    >
                      إدراج
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400">تكلفة الوردية والتشغيل المباشرة للقطعة (أجور/كهرباء/إهلاك) د.ع</label>
                  <input 
                    type="number"
                    className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                    value={newBOM.productionCost || ''}
                    onChange={(e) => setNewBOM({ ...newBOM, productionCost: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Ingredients preview panel */}
              <div className="space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs text-gray-900">مسودة مكونات التركيب:</h4>
                  <div className="space-y-2 max-h-[220px] overflow-y-auto">
                    {newBOM.items?.map(item => (
                      <div key={item.productId} className="flex justify-between items-center p-3 bg-gray-50 rounded-2xl">
                        <div>
                          <span className="text-xs font-extrabold text-gray-900 block">{item.productName}</span>
                          <span className="text-[10px] text-gray-400 font-mono">CODE-{item.productId}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <input 
                            type="number"
                            className="w-16 px-2 py-1 text-xs text-center font-sans border rounded bg-white"
                            value={item.quantity}
                            onChange={(e) => updateBOMItemQuantity(item.productId, Number(e.target.value))}
                          />
                          <button 
                            onClick={() => removeBOMItem(item.productId)}
                            className="text-gray-300 hover:text-red-500 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                    {!newBOM.items?.length && (
                      <div className="text-center py-10 bg-gray-50 border border-dashed rounded-2xl text-gray-400 font-bold text-xs">
                        لم يتم دمج مواد للتركيبة الوصفية بعد
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-gray-950 text-white p-5 rounded-3xl flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-gray-400 font-bold block">التكلفة الإجمالية المعيارية للوحدة</span>
                    <span className="text-lg font-black font-sans">{calculateBOMTotal(newBOM.items || [], newBOM.productionCost || 0).toLocaleString()} <span className="text-[10px]">د.ع</span></span>
                  </div>
                  <CheckCircle2 className="text-blue-500" size={24} />
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <button 
                onClick={submitBOM}
                className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-xs cursor-pointer shadow-md"
              >
                تحديث وحفظ هندسة المواد (BOM)
              </button>
              <button 
                onClick={() => setIsAddingBOM(false)}
                className="px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-500 font-black rounded-xl text-xs cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Production Order Modal */}
      {isAddingOrder && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl space-y-4">
            <h3 className="font-black text-lg text-gray-950 pb-2 border-b">إصدار أمر تشغيلي وصناعي فوري</h3>
            
            <div className="space-y-4 mt-4">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-black">اختر دساتير المواد (BOM)</label>
                <select 
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-bold text-xs"
                  value={newOrder.bomId}
                  onChange={(e) => setNewOrder({ ...newOrder, bomId: e.target.value })}
                >
                  <option value="">-- اختر السلعة وصيغتها المعيارية --</option>
                  {boms.map(b => (
                    <option key={b.id} value={b.id}>{b.finishedProductName} (كلفة القطعة: {b.totalCost.toLocaleString()} د.ع)</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-black">الكمية التشغيلية للإنتاج</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 bg-gray-50 border rounded-xl font-sans font-bold text-xs"
                  value={newOrder.quantity || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, quantity: Number(e.target.value) })}
                  placeholder="مثال: 50 وحدة"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-black">الفني والمهندس المسؤول</label>
                  <select 
                    className="w-full px-3 py-2 bg-gray-50 border rounded-xl font-bold text-xs"
                    value={newOrder.assignedEmployeeId}
                    onChange={(e) => setNewOrder({ ...newOrder, assignedEmployeeId: e.target.value })}
                  >
                    <option value="">-- اختر الفني --</option>
                    {filterEmployeesForManufacturing(employees).map(e => (
                      <option key={e.id} value={e.id}>{e.name} ({e.position})</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-black">الآلة الرئيسية المخصصة</label>
                  <select 
                    className="w-full px-3 py-2 bg-gray-50 border rounded-xl font-bold text-xs"
                    value={newOrder.machineId}
                    onChange={(e) => setNewOrder({ ...newOrder, machineId: e.target.value })}
                  >
                    <option value="">-- اختر خط التجميع --</option>
                    {machines.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100 flex gap-2 text-[10px] font-bold text-amber-800 leading-relaxed">
                <AlertCircle className="text-amber-600 shrink-0" size={16} />
                <span>
                  النظام يقوم نظامياً وبطريقة آلية ومحاسبية رصينة بتتبع المواد الخام. عند النقر على (الموافقة وتكميل المسار)، سيتم صرف مخزون الخامات تلقائياً لتجنب اختلال التقارير.
                </span>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  onClick={submitOrder}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-xs cursor-pointer shadow-md"
                >
                  إمضاء وإصدار أمر المعمل
                </button>
                <button 
                  onClick={() => setIsAddingOrder(false)}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-250 text-gray-500 font-black rounded-xl text-xs cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unified Digital Printing & Archiving Center */}
      <PrintAndArchiveModal 
        isOpen={printIsOpen}
        onClose={() => setPrintIsOpen(false)}
        type={printType}
        data={printData}
        products={products}
        activeRole={activeRole}
      />
    </div>
  );
}
