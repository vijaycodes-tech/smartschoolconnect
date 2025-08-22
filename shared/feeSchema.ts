import { z } from "zod";

// Base fee head schema
export const feeHeadSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string().optional(),
  category: z.string(),
  chargeType: z.enum(["FLAT", "PERCENT", "PER_DAY", "PER_UNIT"]),
  unitLabel: z.string().optional(),
  amount: z.number().optional(),
  amountPerUnit: z.number().optional(),
  taxable: z.boolean().default(false),
  taxRate: z.number().optional(),
  optional: z.boolean().default(false),
  refundable: z.boolean().default(false),
  visibility: z.array(z.enum(["Student", "Teacher", "NonStaff"])),
  appliesTo: z.object({
    classes: z.array(z.string()).optional(),
    sections: z.array(z.string()).optional(),
    campus: z.array(z.string()).optional(),
    hostel: z.boolean().optional(),
    transport: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
  }).optional(),
  effectiveFrom: z.string(),
  effectiveTo: z.string().optional(),
  priority: z.number(),
  glCode: z.string().optional(),
  version: z.number().default(1),
});

// Rule schemas
export const ruleConditionSchema = z.object({
  class: z.string().optional(),
  section: z.string().optional(),
  campus: z.string().optional(),
  hostel: z.boolean().optional(),
  transport: z.boolean().optional(),
  staffType: z.string().optional(),
  scholarshipTier: z.string().optional(),
  admissionDate: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const ruleActionSchema = z.object({
  setAmount: z.object({
    headId: z.string(),
    amount: z.number(),
  }).optional(),
  addPercentOfBase: z.object({
    baseHeadId: z.string(),
    percent: z.number(),
  }).optional(),
  waivePercent: z.number().optional(),
  capAmount: z.number().optional(),
  deferMonths: z.number().optional(),
  applyLateFee: z.object({
    perDay: z.number(),
    cap: z.number(),
  }).optional(),
  appliesToHeads: z.array(z.string()).optional(),
});

export const feeRuleSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  if: ruleConditionSchema,
  then: ruleActionSchema,
  priority: z.number().default(0),
  active: z.boolean().default(true),
});

// Late fee policy schema
export const lateFeePolicy = z.object({
  startAfterDays: z.number(),
  perDay: z.number(),
  cap: z.number(),
  gracePeriodDays: z.number().default(0),
});

// Fee plan schema
export const feePlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  session: z.string(),
  class: z.string().optional(),
  section: z.string().optional(),
  campus: z.string().optional(),
  feeHeads: z.array(z.object({
    headId: z.string(),
    amount: z.number(),
    dueDate: z.string().optional(),
    dueRule: z.string().optional(),
    installments: z.number().default(1),
    installmentSchedule: z.array(z.object({
      dueDate: z.string(),
      amount: z.number(),
    })).optional(),
    proration: z.boolean().default(false),
    scholarshipMaxPercent: z.number().default(0),
    lateFeePolicy: z.string().optional(), // inherit or override
    optional: z.boolean().default(false),
  })),
  effectiveFrom: z.string(),
  effectiveTo: z.string().optional(),
});

// Complete fee schema
export const feeSchemaConfig = z.object({
  lateFeePolicy: lateFeePolicy,
  feeHeads: z.array(feeHeadSchema),
  rules: z.array(feeRuleSchema),
  feePlans: z.array(feePlanSchema).optional(),
  categories: z.array(z.string()).optional(),
  paymentMethods: z.array(z.object({
    id: z.string(),
    name: z.string(),
    requiresReference: z.boolean(),
    active: z.boolean(),
  })).optional(),
});

// Student/Payer schema
export const payerSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["Student", "Teacher", "NonStaff"]),
  class: z.string().optional(),
  section: z.string().optional(),
  campus: z.string().optional(),
  hostel: z.boolean().default(false),
  transport: z.boolean().default(false),
  staffType: z.string().optional(),
  scholarshipTier: z.string().optional(),
  admissionDate: z.string().optional(),
  tags: z.array(z.string()).default([]),
  contact: z.object({
    phone: z.string().optional(),
    email: z.string().optional(),
    address: z.string().optional(),
  }).optional(),
});

// Fee invoice schema
export const feeInvoiceSchema = z.object({
  id: z.string(),
  payerId: z.string(),
  invoiceNumber: z.string(),
  invoiceDate: z.string(),
  dueDate: z.string(),
  session: z.string(),
  lines: z.array(z.object({
    headId: z.string(),
    headName: z.string(),
    category: z.string(),
    baseAmount: z.number(),
    taxAmount: z.number().default(0),
    lateFeeAmount: z.number().default(0),
    discountAmount: z.number().default(0),
    totalAmount: z.number(),
    paid: z.number().default(0),
    outstanding: z.number(),
    status: z.enum(["pending", "partial", "paid", "waived"]),
    dueDate: z.string(),
    optional: z.boolean().default(false),
  })),
  subtotal: z.number(),
  taxTotal: z.number(),
  lateFeeTotal: z.number(),
  discountTotal: z.number(),
  grandTotal: z.number(),
  paidTotal: z.number(),
  outstandingTotal: z.number(),
  status: z.enum(["pending", "partial", "paid", "overdue"]),
});

// Payment schema
export const paymentSchema = z.object({
  id: z.string(),
  payerId: z.string(),
  invoiceId: z.string(),
  paymentDate: z.string(),
  paymentMethod: z.string(),
  referenceNumber: z.string().optional(),
  amount: z.number(),
  remarks: z.string().optional(),
  attachments: z.array(z.string()).default([]),
  allocations: z.array(z.object({
    headId: z.string(),
    amount: z.number(),
  })),
  receiptNumber: z.string(),
  status: z.enum(["completed", "pending", "failed", "cancelled"]),
  createdBy: z.string(),
  createdAt: z.string(),
});

// TypeScript types
export type FeeHead = z.infer<typeof feeHeadSchema>;
export type FeeRule = z.infer<typeof feeRuleSchema>;
export type RuleCondition = z.infer<typeof ruleConditionSchema>;
export type RuleAction = z.infer<typeof ruleActionSchema>;
export type LateFeePolicy = z.infer<typeof lateFeePolicy>;
export type FeePlan = z.infer<typeof feePlanSchema>;
export type FeeSchemaConfig = z.infer<typeof feeSchemaConfig>;
export type Payer = z.infer<typeof payerSchema>;
export type FeeInvoice = z.infer<typeof feeInvoiceSchema>;
export type Payment = z.infer<typeof paymentSchema>;

// Sample schema data
export const sampleFeeSchema: FeeSchemaConfig = {
  lateFeePolicy: {
    startAfterDays: 5,
    perDay: 25,
    cap: 500,
    gracePeriodDays: 2,
  },
  feeHeads: [
    {
      id: "TUITION",
      name: "Tuition Fee",
      code: "TF001",
      category: "Academics",
      chargeType: "FLAT",
      amount: 20000,
      taxable: false,
      optional: false,
      visibility: ["Student"],
      appliesTo: { classes: ["10A", "10B", "11A", "12A"] },
      effectiveFrom: "2025-04-01",
      priority: 10,
      glCode: "4001",
    },
    {
      id: "TRANSPORT",
      name: "Transport Fee",
      code: "TR001",
      category: "Transport",
      chargeType: "FLAT",
      amount: 4000,
      taxable: false,
      optional: true,
      visibility: ["Student", "Teacher"],
      appliesTo: { transport: true },
      effectiveFrom: "2025-04-01",
      priority: 15,
      glCode: "4002",
    },
    {
      id: "HOSTEL",
      name: "Hostel Fee",
      code: "HF001",
      category: "Accommodation",
      chargeType: "FLAT",
      amount: 8000,
      taxable: true,
      taxRate: 0.18,
      optional: false,
      visibility: ["Student"],
      appliesTo: { hostel: true },
      effectiveFrom: "2025-04-01",
      priority: 20,
      glCode: "4003",
    },
    {
      id: "MESS",
      name: "Mess Fee",
      code: "MF001",
      category: "Accommodation",
      chargeType: "FLAT",
      amount: 3000,
      taxable: true,
      taxRate: 0.05,
      optional: false,
      visibility: ["Student", "Teacher"],
      appliesTo: { hostel: true },
      effectiveFrom: "2025-04-01",
      priority: 21,
      glCode: "4004",
    },
    {
      id: "LIB",
      name: "Library Fee",
      code: "LF001",
      category: "Academics",
      chargeType: "FLAT",
      amount: 1000,
      taxable: false,
      optional: false,
      visibility: ["Student", "Teacher", "NonStaff"],
      effectiveFrom: "2025-04-01",
      priority: 30,
      glCode: "4005",
    },
    {
      id: "LAB",
      name: "Lab Fee",
      code: "LAB001",
      category: "Academics",
      chargeType: "FLAT",
      amount: 1500,
      taxable: false,
      optional: false,
      visibility: ["Student"],
      appliesTo: { classes: ["10A", "10B", "11A", "12A"] },
      effectiveFrom: "2025-04-01",
      priority: 31,
      glCode: "4006",
    },
    {
      id: "EXAM",
      name: "Exam Fee",
      code: "EF001",
      category: "Academics",
      chargeType: "FLAT",
      amount: 500,
      taxable: false,
      optional: false,
      visibility: ["Student"],
      effectiveFrom: "2025-04-01",
      priority: 32,
      glCode: "4007",
    },
    {
      id: "SPORTS",
      name: "Sports Fee",
      code: "SP001",
      category: "Activities",
      chargeType: "PER_UNIT",
      unitLabel: "events",
      amountPerUnit: 500,
      taxable: false,
      optional: true,
      visibility: ["Student", "Teacher"],
      appliesTo: { tags: ["sportsClub"] },
      effectiveFrom: "2025-04-01",
      priority: 40,
      glCode: "4008",
    },
    {
      id: "MISC",
      name: "Miscellaneous Fee",
      code: "MIS001",
      category: "Others",
      chargeType: "FLAT",
      amount: 2000,
      taxable: false,
      optional: true,
      visibility: ["Student"],
      effectiveFrom: "2025-04-01",
      priority: 50,
      glCode: "4009",
    },
  ],
  rules: [
    {
      id: "SCHOLARSHIP_A",
      name: "Scholarship Tier A - 50% Tuition Waiver",
      if: { scholarshipTier: "A" },
      then: { waivePercent: 50, appliesToHeads: ["TUITION"] },
      priority: 10,
    },
    {
      id: "TEACHER_MESS",
      name: "Teacher Mess Discount",
      if: { staffType: "Teacher", hostel: true },
      then: { setAmount: { headId: "MESS", amount: 1500 } },
      priority: 20,
    },
    {
      id: "SPORTS_CLUB_DISCOUNT",
      name: "Sports Club Member Discount",
      if: { tags: ["sportsClub"] },
      then: { setAmount: { headId: "SPORTS", amount: 300 } },
      priority: 30,
    },
  ],
  categories: ["Academics", "Transport", "Accommodation", "Activities", "Others"],
  paymentMethods: [
    { id: "cash", name: "Cash", requiresReference: false, active: true },
    { id: "upi", name: "UPI", requiresReference: true, active: true },
    { id: "bank_transfer", name: "Bank Transfer", requiresReference: true, active: true },
    { id: "cheque", name: "Cheque", requiresReference: true, active: true },
    { id: "card", name: "Card", requiresReference: true, active: true },
    { id: "online", name: "Online Gateway", requiresReference: true, active: true },
  ],
};

// Sample payers data
export const samplePayers: Payer[] = [
  {
    id: "1",
    name: "Rahul Kumar",
    type: "Student",
    class: "10A",
    section: "A",
    campus: "Main",
    hostel: true,
    transport: true,
    scholarshipTier: "B",
    admissionDate: "2024-04-01",
    tags: [],
    contact: {
      phone: "+91-9876543210",
      email: "rahul.kumar@email.com",
    },
  },
  {
    id: "2",
    name: "Priya Singh",
    type: "Student",
    class: "10A",
    section: "A",
    campus: "Main",
    hostel: true,
    transport: true,
    scholarshipTier: "A",
    admissionDate: "2024-04-01",
    tags: [],
    contact: {
      phone: "+91-9876543211",
      email: "priya.singh@email.com",
    },
  },
  {
    id: "3",
    name: "Amit Sharma",
    type: "Student",
    class: "10B",
    section: "B",
    campus: "Main",
    hostel: false,
    transport: true,
    admissionDate: "2024-04-01",
    tags: [],
    contact: {
      phone: "+91-9876543212",
      email: "amit.sharma@email.com",
    },
  },
  {
    id: "4",
    name: "Sneha Patel",
    type: "Student",
    class: "11A",
    section: "A",
    campus: "Main",
    hostel: true,
    transport: true,
    admissionDate: "2024-04-01",
    tags: ["sportsClub"],
    contact: {
      phone: "+91-9876543213",
      email: "sneha.patel@email.com",
    },
  },
  {
    id: "5",
    name: "Arjun Reddy",
    type: "Student",
    class: "12A",
    section: "A",
    campus: "Main",
    hostel: true,
    transport: true,
    admissionDate: "2024-04-01",
    tags: [],
    contact: {
      phone: "+91-9876543214",
      email: "arjun.reddy@email.com",
    },
  },
];