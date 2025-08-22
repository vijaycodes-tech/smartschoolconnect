import { z } from "zod";

// Enhanced payment structure schemas
export const paymentStructureSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["COMPONENT_BASED", "QUARTERLY", "PARTIAL_MAX", "CUSTOM"]),
  description: z.string(),
  settings: z.object({
    // For quarterly payments
    quarters: z.array(z.object({
      id: z.string(),
      name: z.string(),
      dueDate: z.string(),
      percentage: z.number(), // percentage of total annual fee
      mandatory: z.boolean().default(true),
    })).optional(),
    
    // For partial max payments
    maxAnnualAmount: z.number().optional(),
    minimumPaymentPercentage: z.number().optional(),
    carryoverPolicy: z.object({
      enabled: z.boolean(),
      nextYearAddition: z.boolean(),
      interestRate: z.number().optional(),
    }).optional(),
    
    // For custom structures
    customRules: z.array(z.object({
      condition: z.string(),
      action: z.string(),
      value: z.number(),
    })).optional(),
  }),
  appliesTo: z.object({
    classes: z.array(z.string()).optional(),
    sections: z.array(z.string()).optional(),
    campus: z.array(z.string()).optional(),
    studentTypes: z.array(z.string()).optional(),
  }).optional(),
  effectiveFrom: z.string(),
  effectiveTo: z.string().optional(),
  active: z.boolean().default(true),
});

// Academic year carryover schema
export const carryoverSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  previousSession: z.string(),
  currentSession: z.string(),
  outstandingAmount: z.number(),
  feeHeadBreakdown: z.array(z.object({
    headId: z.string(),
    headName: z.string(),
    amount: z.number(),
    originalDueDate: z.string(),
  })),
  carryoverDate: z.string(),
  interestApplied: z.number().default(0),
  paymentPlan: z.object({
    totalAmount: z.number(),
    paidAmount: z.number(),
    remainingAmount: z.number(),
    installments: z.array(z.object({
      dueDate: z.string(),
      amount: z.number(),
      status: z.enum(["pending", "paid", "overdue"]),
    })),
  }),
  status: z.enum(["active", "settled", "waived"]),
  notes: z.string().optional(),
});

// Quarterly fee plan schema
export const quarterlyFeePlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  session: z.string(),
  class: z.string(),
  section: z.string().optional(),
  totalAnnualFee: z.number(),
  quarters: z.array(z.object({
    quarter: z.enum(["Q1", "Q2", "Q3", "Q4"]),
    name: z.string(),
    amount: z.number(),
    dueDate: z.string(),
    feeHeadInclusion: z.array(z.object({
      headId: z.string(),
      percentage: z.number(), // what % of this head is due in this quarter
    })),
    lateFeePolicy: z.object({
      graceDays: z.number(),
      penaltyPerDay: z.number(),
      maxPenalty: z.number(),
    }),
    status: z.enum(["upcoming", "current", "overdue", "paid"]),
  })),
  effectiveFrom: z.string(),
  effectiveTo: z.string().optional(),
});

// Partial payment with max limit schema
export const partialMaxFeeSchema = z.object({
  id: z.string(),
  name: z.string(),
  session: z.string(),
  class: z.string(),
  section: z.string().optional(),
  feeHeads: z.array(z.object({
    headId: z.string(),
    maxAnnualAmount: z.number(),
    minimumPaymentPercentage: z.number(), // minimum % that must be paid
    currentPaid: z.number().default(0),
    carryoverPolicy: z.object({
      enabled: z.boolean(),
      carryToNextYear: z.boolean(),
      interestRate: z.number().optional(),
      paymentPlan: z.object({
        installments: z.number(),
        startDate: z.string(),
        endDate: z.string(),
      }).optional(),
    }),
  })),
  totalMaxAmount: z.number(),
  totalPaidAmount: z.number().default(0),
  totalCarryoverAmount: z.number().default(0),
  effectiveFrom: z.string(),
  effectiveTo: z.string().optional(),
});

// Enhanced student fee record
export const studentFeeRecordSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  session: z.string(),
  paymentStructureType: z.enum(["COMPONENT_BASED", "QUARTERLY", "PARTIAL_MAX"]),
  
  // Component-based structure (current system)
  componentBased: z.object({
    feeHeads: z.array(z.object({
      headId: z.string(),
      totalAmount: z.number(),
      paidAmount: z.number(),
      outstandingAmount: z.number(),
    })),
  }).optional(),
  
  // Quarterly structure
  quarterly: z.object({
    planId: z.string(),
    quarters: z.array(z.object({
      quarter: z.string(),
      amount: z.number(),
      dueDate: z.string(),
      paidAmount: z.number(),
      status: z.enum(["pending", "paid", "overdue"]),
    })),
  }).optional(),
  
  // Partial max structure
  partialMax: z.object({
    planId: z.string(),
    maxLimit: z.number(),
    paidAmount: z.number(),
    minimumRequired: z.number(),
    carryoverAmount: z.number(),
  }).optional(),
  
  // Carryover from previous year
  carryoverRecords: z.array(z.string()).default([]), // IDs of carryover records
  
  totalDue: z.number(),
  totalPaid: z.number(),
  totalOutstanding: z.number(),
  lastPaymentDate: z.string().optional(),
  paymentHistory: z.array(z.string()).default([]), // Payment IDs
  
  createdAt: z.string(),
  updatedAt: z.string(),
});

// TypeScript types
export type PaymentStructure = z.infer<typeof paymentStructureSchema>;
export type CarryoverRecord = z.infer<typeof carryoverSchema>;
export type QuarterlyFeePlan = z.infer<typeof quarterlyFeePlanSchema>;
export type PartialMaxFee = z.infer<typeof partialMaxFeeSchema>;
export type StudentFeeRecord = z.infer<typeof studentFeeRecordSchema>;

// Sample payment structures
export const samplePaymentStructures: PaymentStructure[] = [
  {
    id: "QUARTERLY_STD",
    name: "Standard Quarterly Payment",
    type: "QUARTERLY",
    description: "Divide annual fees into 4 quarterly payments",
    settings: {
      quarters: [
        { id: "Q1", name: "First Quarter", dueDate: "2025-06-30", percentage: 25, mandatory: true },
        { id: "Q2", name: "Second Quarter", dueDate: "2025-09-30", percentage: 25, mandatory: true },
        { id: "Q3", name: "Third Quarter", dueDate: "2025-12-31", percentage: 25, mandatory: true },
        { id: "Q4", name: "Fourth Quarter", dueDate: "2026-03-31", percentage: 25, mandatory: true },
      ],
    },
    appliesTo: {
      classes: ["9A", "9B", "10A", "10B", "11A", "11B", "12A", "12B"],
    },
    effectiveFrom: "2025-04-01",
    active: true,
  },
  
  {
    id: "PARTIAL_MAX_PRIMARY",
    name: "Partial Payment with Maximum Limit - Primary",
    type: "PARTIAL_MAX",
    description: "Pay any amount up to maximum limit, carryover remainder to next year",
    settings: {
      maxAnnualAmount: 50000,
      minimumPaymentPercentage: 60,
      carryoverPolicy: {
        enabled: true,
        nextYearAddition: true,
        interestRate: 0.05, // 5% per annum
      },
    },
    appliesTo: {
      classes: ["LKG", "UKG", "1A", "2A", "3A", "4A", "5A"],
    },
    effectiveFrom: "2025-04-01",
    active: true,
  },
  
  {
    id: "COMPONENT_BASED_SENIOR",
    name: "Traditional Component-Based Payment",
    type: "COMPONENT_BASED",
    description: "Pay individual fee components as per current system",
    settings: {},
    appliesTo: {
      classes: ["11A", "11B", "12A", "12B"],
    },
    effectiveFrom: "2025-04-01",
    active: true,
  },
];

// Sample quarterly plans
export const sampleQuarterlyPlans: QuarterlyFeePlan[] = [
  {
    id: "Q_PLAN_10A",
    name: "Class 10A Quarterly Plan",
    session: "2025-26",
    class: "10A",
    totalAnnualFee: 40000,
    quarters: [
      {
        quarter: "Q1",
        name: "April-June",
        amount: 10000,
        dueDate: "2025-06-30",
        feeHeadInclusion: [
          { headId: "TUITION", percentage: 25 },
          { headId: "LIBRARY", percentage: 25 },
          { headId: "LAB", percentage: 25 },
        ],
        lateFeePolicy: {
          graceDays: 5,
          penaltyPerDay: 50,
          maxPenalty: 1000,
        },
        status: "current",
      },
      {
        quarter: "Q2",
        name: "July-September",
        amount: 10000,
        dueDate: "2025-09-30",
        feeHeadInclusion: [
          { headId: "TUITION", percentage: 25 },
          { headId: "LIBRARY", percentage: 25 },
          { headId: "LAB", percentage: 25 },
        ],
        lateFeePolicy: {
          graceDays: 5,
          penaltyPerDay: 50,
          maxPenalty: 1000,
        },
        status: "upcoming",
      },
      {
        quarter: "Q3",
        name: "October-December",
        amount: 10000,
        dueDate: "2025-12-31",
        feeHeadInclusion: [
          { headId: "TUITION", percentage: 25 },
          { headId: "LIBRARY", percentage: 25 },
          { headId: "LAB", percentage: 25 },
        ],
        lateFeePolicy: {
          graceDays: 5,
          penaltyPerDay: 50,
          maxPenalty: 1000,
        },
        status: "upcoming",
      },
      {
        quarter: "Q4",
        name: "January-March",
        amount: 10000,
        dueDate: "2026-03-31",
        feeHeadInclusion: [
          { headId: "TUITION", percentage: 25 },
          { headId: "LIBRARY", percentage: 25 },
          { headId: "LAB", percentage: 25 },
        ],
        lateFeePolicy: {
          graceDays: 5,
          penaltyPerDay: 50,
          maxPenalty: 1000,
        },
        status: "upcoming",
      },
    ],
    effectiveFrom: "2025-04-01",
  },
];

// Sample carryover records
export const sampleCarryoverRecords: CarryoverRecord[] = [
  {
    id: "CARRY_001",
    studentId: "2",
    previousSession: "2024-25",
    currentSession: "2025-26",
    outstandingAmount: 5000,
    feeHeadBreakdown: [
      { headId: "TUITION", headName: "Tuition Fee", amount: 3000, originalDueDate: "2025-03-31" },
      { headId: "TRANSPORT", headName: "Transport Fee", amount: 2000, originalDueDate: "2025-03-31" },
    ],
    carryoverDate: "2025-04-01",
    interestApplied: 250, // 5% of 5000
    paymentPlan: {
      totalAmount: 5250,
      paidAmount: 0,
      remainingAmount: 5250,
      installments: [
        { dueDate: "2025-06-30", amount: 1750, status: "pending" },
        { dueDate: "2025-09-30", amount: 1750, status: "pending" },
        { dueDate: "2025-12-31", amount: 1750, status: "pending" },
      ],
    },
    status: "active",
    notes: "Previous year outstanding carried forward with 5% interest",
  },
];