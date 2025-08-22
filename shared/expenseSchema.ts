import { z } from 'zod';

// Schema-driven expense management types
export interface Category {
  id: string;
  name: string;
  parentId?: string;
  code: string;
  taxSettings: {
    gstPercent: number;
    tdsSection?: string;
    tdsPercent?: number;
  };
  policyRules: PolicyRule[];
  active: boolean;
}

export interface PolicyRule {
  if: {
    maxPerBill?: number;
    maxPerDay?: number;
    receiptRequired?: boolean;
    mileageRatePerKm?: number;
    perDiem?: {
      cityClassA: number;
      cityClassB: number;
    };
  };
}

export interface Vendor {
  id: string;
  name: string;
  gstin?: string;
  pan?: string;
  address?: string;
  defaultTerms?: string;
  preferredCategory?: string;
  tags?: string[];
}

export interface CostCenter {
  id: string;
  name: string;
  code: string;
  parentId?: string;
}

export interface Budget {
  id: string;
  period: string;
  categoryId: string;
  costCenterId: string;
  amount: number;
  alert80: boolean;
  alert100: boolean;
  spent?: number;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  tdsRate?: number;
  total: number;
}

export interface Expense {
  id: string;
  type: 'Bill' | 'Card' | 'Reimbursement' | 'PettyCash' | 'Advance' | 'PO';
  categoryId: string;
  vendorId: string;
  costCenterId: string;
  date: string;
  referenceNumber?: string;
  paymentMethod?: string;
  notes?: string;
  lineItems: LineItem[];
  subtotal: number;
  taxAmount: number;
  tdsAmount: number;
  total: number;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Paid' | 'Settled' | 'Closed';
  approvalFlowId?: string;
  paidAt?: string;
  paymentRef?: string;
  attachments: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  splitAllocations?: SplitAllocation[];
  autoApprovalRuleId?: string; // Reference to the auto-approval rule that was applied
  isAutoApproved?: boolean;
  meta?: ExpenseMeta; // Additional category-specific data
}

export interface ExpenseMeta {
  // Fuel-specific fields
  odometer?: number;
  previousOdometer?: number;
  liters?: number;
  pricePerLiter?: number;
  distance?: number;
  kmPerLiter?: number;
  costPerKm?: number;
  
  // Maintenance-specific fields
  workType?: string;
  nextServiceDue?: string;
  
  // Travel-specific fields
  fromLocation?: string;
  toLocation?: string;
  purpose?: string;
}

export interface SplitAllocation {
  costCenterId: string;
  categoryId?: string;
  amount: number;
  percentage: number;
}

export interface ApprovalFlow {
  id: string;
  name: string;
  levels: ApprovalLevel[];
}

export interface ApprovalLevel {
  level: number;
  approvers: string[];
  slaDays: number;
  autoEscalation: boolean;
}

export interface ApprovalAction {
  id: string;
  expenseId: string;
  level: number;
  approverId: string;
  action: 'Approved' | 'Rejected' | 'RequestChanges' | 'Reassigned';
  reason?: string;
  actionDate: string;
}

export interface ActivityLog {
  id: string;
  expenseId: string;
  action: string;
  userId: string;
  userName: string;
  timestamp: string;
  beforeState?: any;
  afterState?: any;
  comments?: string;
}

// New interfaces for auto-approval system
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'SuperAdmin' | 'Accountant' | 'Approver' | 'Viewer';
  costCenters: string[];
  isActive: boolean;
}

export interface AutoApprovalMatrix {
  id: string;
  userId: string;
  categoryId: string;
  enabled: boolean;
  capAmount?: number; // Optional spending cap
  mode: 'APPROVE' | 'APPROVE_AND_PAY';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface RecurringTemplate {
  id: string;
  title: string;
  categoryId: string;
  costCenterId: string;
  vendorId?: string;
  defaultAmount?: number;
  dayRule: string; // RRULE format
  startDate: string;
  endDate?: string;
  autoPost: 'Draft' | 'Submitted' | 'Approved';
  requireFuelInputs?: boolean;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
}

export interface DailyStats {
  date: string;
  totalAmount: number;
  expenseCount: number;
  categoryBreakdown: { categoryId: string; amount: number; count: number }[];
}

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  totalAmount: number;
  expenseCount: number;
  categoryBreakdown: { categoryId: string; amount: number; count: number }[];
  fuelEfficiency: FuelEfficiencyData[];
  weekOverWeekChange: number;
}

export interface FuelEfficiencyData {
  costCenterId: string; // Bus ID
  costCenterName: string;
  totalLiters: number;
  totalDistance: number;
  avgKmPerLiter: number;
  avgCostPerKm: number;
  expenseCount: number;
}

// Sample data for development
export const sampleCategories: Category[] = [
  {
    id: "UTIL",
    name: "Utilities",
    code: "5001",
    taxSettings: { gstPercent: 18 },
    policyRules: [{ if: { maxPerBill: 50000 } }],
    active: true
  },
  {
    id: "STATION",
    name: "Stationery",
    code: "5002",
    taxSettings: { gstPercent: 12 },
    policyRules: [{ if: { receiptRequired: true, maxPerDay: 5000 } }],
    active: true
  },
  {
    id: "FOOD",
    name: "Food & Mess",
    code: "5003",
    taxSettings: { gstPercent: 5 },
    policyRules: [],
    active: true
  },
  {
    id: "TRAVEL",
    name: "Travel",
    code: "5004",
    taxSettings: { gstPercent: 0 },
    policyRules: [
      { if: { mileageRatePerKm: 12 } },
      { if: { perDiem: { cityClassA: 1200, cityClassB: 900 } } }
    ],
    active: true
  },
  {
    id: "MAINT",
    name: "Maintenance",
    code: "5005",
    taxSettings: { gstPercent: 18 },
    policyRules: [{ if: { maxPerBill: 100000 } }],
    active: true
  },
  {
    id: "TECH",
    name: "Technology",
    code: "5006",
    taxSettings: { gstPercent: 18 },
    policyRules: [{ if: { receiptRequired: true } }],
    active: true
  },
  {
    id: "FUEL",
    name: "Fuel",
    code: "5007",
    taxSettings: { gstPercent: 5 },
    policyRules: [{ if: { maxPerBill: 10000, receiptRequired: true } }],
    active: true
  },
  {
    id: "BUS_MAINT",
    name: "Bus Maintenance", 
    code: "5008",
    taxSettings: { gstPercent: 18 },
    policyRules: [{ if: { maxPerBill: 50000, receiptRequired: true } }],
    active: true
  }
];

export const sampleVendors: Vendor[] = [
  {
    id: "VEND-APSPDCL",
    name: "APSPDCL",
    gstin: "37ABCDE1234F1Z5",
    defaultTerms: "Net 15",
    preferredCategory: "UTIL"
  },
  {
    id: "VEND-BOOKS",
    name: "Sree Lakshmi Books",
    gstin: "36PQRSX9999L1Z9",
    preferredCategory: "STATION"
  },
  {
    id: "VEND-CATERING",
    name: "Fresh Meals Catering",
    gstin: "36MNBVC7890L1Z8",
    preferredCategory: "FOOD"
  },
  {
    id: "VEND-TECH",
    name: "TechPro Solutions",
    gstin: "37QWERTY123F1Z6",
    preferredCategory: "TECH"
  },
  {
    id: "VEND-MAINT",
    name: "ABC Maintenance Services",
    gstin: "36ZXCVBN456L1Z7",
    preferredCategory: "MAINT"
  },
  {
    id: "VEND-HP",
    name: "HP Petrol Pump",
    gstin: "37HPFUEL123F1Z5",
    preferredCategory: "FUEL"
  },
  {
    id: "VEND-IOCL",
    name: "Indian Oil Corporation",
    gstin: "37IOCL456F1Z6",
    preferredCategory: "FUEL"
  }
];

export const sampleCostCenters: CostCenter[] = [
  { id: "CAMPUS-HYD", name: "Campus Hyderabad", code: "HYD" },
  { id: "CAMPUS-VJA", name: "Campus Vijayawada", code: "VJA" },
  { id: "DEPT-SCI", name: "Department - Science", code: "SCI", parentId: "CAMPUS-HYD" },
  { id: "DEPT-ARTS", name: "Department - Arts", code: "ARTS", parentId: "CAMPUS-HYD" },
  { id: "ADMIN", name: "Administration", code: "ADMIN" },
  { id: "FACILITIES", name: "Facilities", code: "FAC" },
  { id: "BUS-01", name: "Bus 01", code: "B01", parentId: "CAMPUS-HYD" },
  { id: "BUS-02", name: "Bus 02", code: "B02", parentId: "CAMPUS-HYD" },
  { id: "BUS-03", name: "Bus 03", code: "B03", parentId: "CAMPUS-VJA" }
];

export const sampleBudgets: Budget[] = [
  {
    id: "BUD-2025-UTIL-HYD",
    period: "FY2025",
    categoryId: "UTIL",
    costCenterId: "CAMPUS-HYD",
    amount: 800000,
    alert80: true,
    alert100: true,
    spent: 65000
  },
  {
    id: "BUD-2025-TRAVEL-HYD",
    period: "FY2025",
    categoryId: "TRAVEL",
    costCenterId: "CAMPUS-HYD",
    amount: 300000,
    alert80: true,
    alert100: true,
    spent: 45000
  },
  {
    id: "BUD-2025-FOOD-HYD",
    period: "FY2025",
    categoryId: "FOOD",
    costCenterId: "CAMPUS-HYD",
    amount: 500000,
    alert80: true,
    alert100: true,
    spent: 125000
  }
];

// Zod schemas for validation
export const lineItemSchema = z.object({
  id: z.string(),
  description: z.string(),
  quantity: z.number().min(0.01),
  unitPrice: z.number().min(0),
  taxRate: z.number().min(0).max(100),
  tdsRate: z.number().min(0).max(100).optional(),
  total: z.number().min(0)
});

export const expenseSchema = z.object({
  type: z.enum(['Bill', 'Card', 'Reimbursement', 'PettyCash', 'Advance', 'PO']),
  categoryId: z.string(),
  vendorId: z.string(),
  costCenterId: z.string(),
  date: z.string(),
  referenceNumber: z.string().optional(),
  paymentMethod: z.string().optional(),
  notes: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1),
  attachments: z.array(z.string())
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;

// Sample data for auto-approval system
export const sampleUsers: User[] = [
  {
    id: "U-001",
    name: "Priya (Accountant)",
    email: "priya@school.edu",
    role: "Accountant",
    costCenters: ["CAMPUS-HYD"],
    isActive: true
  },
  {
    id: "U-ADM",
    name: "Ravi (Admin)",
    email: "ravi@school.edu", 
    role: "Admin",
    costCenters: ["CAMPUS-HYD", "CAMPUS-VJA"],
    isActive: true
  },
  {
    id: "U-002",
    name: "Suresh (Approver)",
    email: "suresh@school.edu",
    role: "Approver", 
    costCenters: ["CAMPUS-HYD"],
    isActive: true
  }
];

export const sampleAutoApprovalMatrix: AutoApprovalMatrix[] = [
  {
    id: "AA-1",
    userId: "U-001",
    categoryId: "FUEL",
    enabled: true,
    capAmount: 5000,
    mode: "APPROVE",
    createdAt: "2025-08-01T10:00:00Z",
    updatedAt: "2025-08-01T10:00:00Z",
    createdBy: "U-ADM"
  },
  {
    id: "AA-2", 
    userId: "U-001",
    categoryId: "BUS_MAINT",
    enabled: true,
    mode: "APPROVE",
    createdAt: "2025-08-01T10:00:00Z",
    updatedAt: "2025-08-01T10:00:00Z",
    createdBy: "U-ADM"
  },
  {
    id: "AA-3",
    userId: "U-001",
    categoryId: "UTIL",
    enabled: true,
    capAmount: 20000,
    mode: "APPROVE_AND_PAY",
    createdAt: "2025-08-01T10:00:00Z",
    updatedAt: "2025-08-01T10:00:00Z",
    createdBy: "U-ADM"
  }
];

export const sampleRecurringTemplates: RecurringTemplate[] = [
  {
    id: "RT-FUEL-MWF",
    title: "Fuel M/W/F — Bus 01",
    categoryId: "FUEL",
    costCenterId: "BUS-01",
    vendorId: "VEND-HP",
    defaultAmount: undefined,
    dayRule: "FREQ=WEEKLY;BYDAY=MO,WE,FR",
    startDate: "2025-08-01",
    autoPost: "Approved",
    requireFuelInputs: true,
    isActive: true,
    createdAt: "2025-08-01T10:00:00Z",
    createdBy: "U-ADM"
  },
  {
    id: "RT-UTIL-MONTHLY",
    title: "Monthly Electricity Bill",
    categoryId: "UTIL", 
    costCenterId: "CAMPUS-HYD",
    vendorId: "VEND-APSPDCL",
    defaultAmount: 65000,
    dayRule: "FREQ=MONTHLY;BYMONTHDAY=1",
    startDate: "2025-08-01",
    autoPost: "Draft",
    requireFuelInputs: false,
    isActive: true,
    createdAt: "2025-08-01T10:00:00Z",
    createdBy: "U-ADM"
  }
];

// Sample expenses for testing and demo
export const sampleExpenses: Expense[] = [
  {
    id: "EXP-001",
    type: "Bill",
    date: "2025-08-22",
    categoryId: "UTIL",
    vendorId: "VEND-APSPDCL",
    costCenterId: "CAMPUS-HYD",
    paymentMethod: "Bank Transfer",
    referenceNumber: "ELEC-2025-08-001",
    description: "Monthly electricity bill for August 2025",
    notes: "Campus Hyderabad electricity consumption",
    total: 45000,
    status: "Approved",
    lineItems: [
      {
        id: "LI-001",
        description: "Electricity consumption",
        quantity: 1,
        unitPrice: 38135.59,
        taxRate: 18,
        total: 45000
      }
    ],
    attachments: [],
    submittedBy: "U-001",
    submittedAt: "2025-08-22T10:30:00Z",
    approvedBy: "U-002",
    approvedAt: "2025-08-22T11:15:00Z"
  },
  {
    id: "EXP-002",
    type: "Bill",
    date: "2025-08-21",
    categoryId: "FOOD",
    vendorId: "VEND-CATERING",
    costCenterId: "CAMPUS-HYD",
    paymentMethod: "Card",
    referenceNumber: "FOOD-2025-08-021",
    description: "Daily mess food supplies",
    notes: "Fresh vegetables and groceries",
    total: 12500,
    status: "Paid",
    lineItems: [
      {
        id: "LI-002",
        description: "Food supplies",
        quantity: 1,
        unitPrice: 11904.76,
        taxRate: 5,
        total: 12500
      }
    ],
    attachments: [],
    submittedBy: "U-001",
    submittedAt: "2025-08-21T09:00:00Z",
    approvedBy: "U-002",
    approvedAt: "2025-08-21T09:30:00Z"
  },
  {
    id: "EXP-003",
    type: "Bill",
    date: "2025-08-20",
    categoryId: "FUEL",
    vendorId: "VEND-HP",
    costCenterId: "BUS-01",
    paymentMethod: "Card",
    referenceNumber: "FUEL-2025-08-020",
    description: "Bus fuel refill",
    notes: "Regular fuel for school bus operations",
    total: 4500,
    status: "Approved",
    lineItems: [
      {
        id: "LI-003",
        description: "Diesel fuel",
        quantity: 45,
        unitPrice: 95.24,
        taxRate: 5,
        total: 4500
      }
    ],
    attachments: [],
    submittedBy: "U-001",
    submittedAt: "2025-08-20T14:00:00Z",
    autoApprovalRuleId: "AA-1",
    isAutoApproved: true
  },
  {
    id: "EXP-004",
    type: "Bill",
    date: "2025-08-19",
    categoryId: "STATION",
    vendorId: "VEND-BOOKS",
    costCenterId: "DEPT-SCI",
    paymentMethod: "Cash",
    referenceNumber: "STAT-2025-08-019",
    description: "Laboratory stationery supplies",
    notes: "Chart papers, markers, and lab notebooks",
    total: 2800,
    status: "Approved",
    lineItems: [
      {
        id: "LI-004",
        description: "Lab stationery",
        quantity: 1,
        unitPrice: 2500,
        taxRate: 12,
        total: 2800
      }
    ],
    attachments: [],
    submittedBy: "U-001",
    submittedAt: "2025-08-19T11:00:00Z",
    approvedBy: "U-002",
    approvedAt: "2025-08-19T11:30:00Z"
  },
  {
    id: "EXP-005",
    type: "Bill",
    date: "2025-08-18",
    categoryId: "MAINT",
    vendorId: "VEND-MAINT",
    costCenterId: "FACILITIES",
    paymentMethod: "Bank Transfer",
    referenceNumber: "MAINT-2025-08-018",
    description: "Air conditioner maintenance",
    notes: "Quarterly AC servicing for admin block",
    total: 15000,
    status: "Paid",
    lineItems: [
      {
        id: "LI-005",
        description: "AC maintenance service",
        quantity: 6,
        unitPrice: 2118.64,
        taxRate: 18,
        total: 15000
      }
    ],
    attachments: [],
    submittedBy: "U-001",
    submittedAt: "2025-08-18T08:30:00Z",
    approvedBy: "U-002",
    approvedAt: "2025-08-18T09:00:00Z"
  },
  {
    id: "EXP-006",
    type: "Bill",
    date: "2025-08-17",
    categoryId: "TECH",
    vendorId: "VEND-TECH",
    costCenterId: "ADMIN",
    paymentMethod: "Card",
    referenceNumber: "TECH-2025-08-017",
    description: "Computer hardware upgrade",
    notes: "RAM upgrade for office computers",
    total: 25000,
    status: "Approved",
    lineItems: [
      {
        id: "LI-006",
        description: "RAM modules",
        quantity: 10,
        unitPrice: 2118.64,
        taxRate: 18,
        total: 25000
      }
    ],
    attachments: [],
    submittedBy: "U-001",
    submittedAt: "2025-08-17T16:00:00Z",
    approvedBy: "U-002",
    approvedAt: "2025-08-17T16:30:00Z"
  }
];