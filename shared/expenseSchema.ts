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
  }
];

export const sampleCostCenters: CostCenter[] = [
  { id: "CAMPUS-HYD", name: "Campus Hyderabad", code: "HYD" },
  { id: "CAMPUS-VJA", name: "Campus Vijayawada", code: "VJA" },
  { id: "DEPT-SCI", name: "Department - Science", code: "SCI", parentId: "CAMPUS-HYD" },
  { id: "DEPT-ARTS", name: "Department - Arts", code: "ARTS", parentId: "CAMPUS-HYD" },
  { id: "ADMIN", name: "Administration", code: "ADMIN" },
  { id: "FACILITIES", name: "Facilities", code: "FAC" }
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