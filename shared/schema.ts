import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  date,
  serial,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { enum: ["student", "teacher", "admin", "super_admin"] }).notNull().default("student"),
  adminLevel: varchar("admin_level", { enum: ["school", "district", "state", "national"] }).default("school"), // For admin hierarchy
  permissions: text("permissions").array().default([]), // Specific permissions array
  isActive: boolean("is_active").default(true),
  preferredLanguage: varchar("preferred_language", { enum: ["en", "hi", "te"] }).default("en"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payment Management
export const feeStructure = pgTable("fee_structure", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  classId: varchar("class_id").references(() => classes.id),
  academicYear: varchar("academic_year").notNull(),
  tuitionFee: decimal("tuition_fee", { precision: 10, scale: 2 }).notNull(),
  transportFee: decimal("transport_fee", { precision: 10, scale: 2 }).default("0"),
  examFee: decimal("exam_fee", { precision: 10, scale: 2 }).default("0"),
  otherFees: decimal("other_fees", { precision: 10, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const feePayments = pgTable("fee_payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id).notNull(),
  feeStructureId: varchar("fee_structure_id").references(() => feeStructure.id).notNull(),
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }).notNull(),
  paymentDate: timestamp("payment_date").defaultNow(),
  paymentMethod: varchar("payment_method", { enum: ["cash", "online", "cheque", "bank_transfer"] }).notNull(),
  transactionId: varchar("transaction_id"),
  status: varchar("status", { enum: ["pending", "completed", "failed", "refunded"] }).default("pending"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Classes/Sections
export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(), // e.g., "Class 10-A"
  grade: integer("grade").notNull(), // e.g., 10
  section: varchar("section").notNull(), // e.g., "A"
  classTeacherId: varchar("class_teacher_id").references(() => users.id),
  academicYear: varchar("academic_year").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Students
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  studentId: varchar("student_id").unique().notNull(), // Roll number
  classId: varchar("class_id").references(() => classes.id),
  parentName: varchar("parent_name"),
  parentPhone: varchar("parent_phone"),
  parentEmail: varchar("parent_email"),
  address: text("address"),
  dateOfBirth: date("date_of_birth"),
  admissionDate: date("admission_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Teachers
export const teachers = pgTable("teachers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  teacherId: varchar("teacher_id").unique().notNull(),
  department: varchar("department"),
  specialization: varchar("specialization"),
  phoneNumber: varchar("phone_number"),
  joiningDate: date("joining_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subjects
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  code: varchar("code").unique().notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Teacher-Subject assignments
export const teacherSubjects = pgTable("teacher_subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherId: varchar("teacher_id").references(() => teachers.id).notNull(),
  subjectId: varchar("subject_id").references(() => subjects.id).notNull(),
  classId: varchar("class_id").references(() => classes.id).notNull(),
  academicYear: varchar("academic_year").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Attendance records
export const attendance = pgTable("attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id).notNull(),
  classId: varchar("class_id").references(() => classes.id).notNull(),
  date: date("date").notNull(),
  status: varchar("status", { enum: ["present", "absent", "late", "excused"] }).notNull(),
  markedBy: varchar("marked_by").references(() => users.id).notNull(),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Assignments
export const assignments = pgTable("assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  subjectId: varchar("subject_id").references(() => subjects.id).notNull(),
  classId: varchar("class_id").references(() => classes.id).notNull(),
  teacherId: varchar("teacher_id").references(() => teachers.id).notNull(),
  assignedDate: date("assigned_date").notNull(),
  dueDate: date("due_date").notNull(),
  maxMarks: integer("max_marks"),
  attachmentUrl: varchar("attachment_url"),
  instructions: text("instructions"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Assignment submissions
export const assignmentSubmissions = pgTable("assignment_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assignmentId: varchar("assignment_id").references(() => assignments.id).notNull(),
  studentId: varchar("student_id").references(() => students.id).notNull(),
  submissionText: text("submission_text"),
  attachmentUrl: varchar("attachment_url"),
  submittedAt: timestamp("submitted_at"),
  marksObtained: integer("marks_obtained"),
  feedback: text("feedback"),
  status: varchar("status", { enum: ["submitted", "graded", "pending", "late"] }).default("pending"),
  gradedBy: varchar("graded_by").references(() => users.id),
  gradedAt: timestamp("graded_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Grades/Marks
export const grades = pgTable("grades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id).notNull(),
  subjectId: varchar("subject_id").references(() => subjects.id).notNull(),
  examType: varchar("exam_type").notNull(), // e.g., "quiz", "midterm", "final"
  maxMarks: integer("max_marks").notNull(),
  marksObtained: integer("marks_obtained").notNull(),
  grade: varchar("grade"), // e.g., "A", "B+", etc.
  examDate: date("exam_date"),
  remarks: text("remarks"),
  teacherId: varchar("teacher_id").references(() => teachers.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Announcements
export const announcements = pgTable("announcements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  type: varchar("type", { enum: ["general", "urgent", "event", "academic"] }).default("general"),
  targetAudience: varchar("target_audience", { enum: ["all", "students", "teachers", "parents"] }).default("all"),
  classId: varchar("class_id").references(() => classes.id), // null for school-wide announcements
  authorId: varchar("author_id").references(() => users.id).notNull(),
  isPinned: boolean("is_pinned").default(false),
  isActive: boolean("is_active").default(true),
  publishedAt: timestamp("published_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages/Communications
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  recipientId: varchar("recipient_id").references(() => users.id).notNull(),
  subject: varchar("subject"),
  content: text("content").notNull(),
  messageType: varchar("message_type", { enum: ["direct", "whatsapp", "sms", "email"] }).default("direct"),
  status: varchar("status", { enum: ["sent", "delivered", "read", "failed"] }).default("sent"),
  isRead: boolean("is_read").default(false),
  readAt: timestamp("read_at"),
  sentAt: timestamp("sent_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payment transactions
export const paymentTransactions = pgTable("payment_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  feeStructureId: varchar("fee_structure_id").references(() => feeStructure.id),
  studentId: varchar("student_id").references(() => students.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method", { enum: ["online", "cash", "cheque", "bank_transfer"] }).notNull(),
  transactionId: varchar("transaction_id", { length: 100 }),
  paymentGateway: varchar("payment_gateway", { length: 50 }),
  status: varchar("status", { enum: ["pending", "success", "failed", "refunded"] }).default("pending"),
  receiptNumber: varchar("receipt_number", { length: 50 }),
  processedBy: varchar("processed_by"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee reminders and notifications
export const feeReminders = pgTable("fee_reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  feeStructureId: varchar("fee_structure_id").references(() => feeStructure.id),
  studentId: varchar("student_id").references(() => students.id),
  reminderType: varchar("reminder_type", { enum: ["due_date", "overdue", "final_notice", "ivr_call"] }).notNull(),
  channel: varchar("channel", { enum: ["whatsapp", "sms", "email", "in_app", "ivr"] }).notNull(),
  message: text("message").notNull(),
  status: varchar("status", { enum: ["pending", "sent", "delivered", "failed"] }).default("pending"),
  scheduledDate: timestamp("scheduled_date"),
  sentDate: timestamp("sent_date"),
  deliveredDate: timestamp("delivered_date"),
  ivrCallDuration: integer("ivr_call_duration"),
  ivrCallStatus: varchar("ivr_call_status", { enum: ["connected", "busy", "no_answer", "failed"] }),
  createdAt: timestamp("created_at").defaultNow(),
});

// IVR Call logs
export const ivrCallLogs = pgTable("ivr_call_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  feeStructureId: varchar("fee_structure_id").references(() => feeStructure.id),
  studentId: varchar("student_id").references(() => students.id),
  phoneNumber: varchar("phone_number", { length: 15 }).notNull(),
  callScript: text("call_script").notNull(),
  callStatus: varchar("call_status", { enum: ["initiated", "connected", "busy", "no_answer", "completed", "failed"] }).default("initiated"),
  callDuration: integer("call_duration"),
  ivrPlatform: varchar("ivr_platform", { enum: ["aws_connect", "exotel", "twilio"] }).default("exotel"),
  callSid: varchar("call_sid", { length: 100 }),
  cost: decimal("cost", { precision: 6, scale: 4 }),
  scheduledAt: timestamp("scheduled_at"),
  initiatedAt: timestamp("initiated_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Categories for detailed fee structure
export const feeCategories = pgTable("fee_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(), // "Tuition Fee", "Transport Fee", "Exam Fee", "Hostel Fee"
  code: varchar("code", { length: 20 }).notNull().unique(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Enhanced Fee Structure with detailed breakdown
export const feeStructureDetails = pgTable("fee_structure_details", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  feeStructureId: varchar("fee_structure_id").references(() => feeStructure.id).notNull(),
  feeCategoryId: varchar("fee_category_id").references(() => feeCategories.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: date("due_date").notNull(),
  lateFeeAmount: decimal("late_fee_amount", { precision: 10, scale: 2 }).default("0"),
  lateFeeAfterDays: integer("late_fee_after_days").default(0),
  isOptional: boolean("is_optional").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Receipts
export const feeReceipts = pgTable("fee_receipts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  receiptNumber: varchar("receipt_number", { length: 50 }).notNull().unique(),
  studentId: varchar("student_id").references(() => students.id).notNull(),
  feePaymentId: varchar("fee_payment_id").references(() => feePayments.id).notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).notNull(),
  balanceAmount: decimal("balance_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method", { enum: ["cash", "upi", "bank_transfer", "cheque", "online"] }).notNull(),
  referenceNumber: varchar("reference_number", { length: 100 }),
  processedBy: varchar("processed_by").references(() => users.id).notNull(),
  remarks: text("remarks"),
  pdfPath: varchar("pdf_path", { length: 255 }),
  isEmailSent: boolean("is_email_sent").default(false),
  isPrinted: boolean("is_printed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Expense Categories
export const expenseCategories = pgTable("expense_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(), // "Salaries", "Maintenance", "Electricity", "Events", "Purchases"
  code: varchar("code", { length: 20 }).notNull().unique(),
  description: text("description"),
  budgetAmount: decimal("budget_amount", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Expense Records
export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  expenseCategoryId: varchar("expense_category_id").references(() => expenseCategories.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  expenseDate: date("expense_date").notNull(),
  paymentMethod: varchar("payment_method", { enum: ["cash", "bank_transfer", "cheque", "upi", "card"] }).notNull(),
  vendorName: varchar("vendor_name", { length: 200 }),
  recipientName: varchar("recipient_name", { length: 200 }),
  description: text("description").notNull(),
  billNumber: varchar("bill_number", { length: 100 }),
  attachmentPath: varchar("attachment_path", { length: 255 }),
  approvedBy: varchar("approved_by").references(() => users.id),
  processedBy: varchar("processed_by").references(() => users.id).notNull(),
  status: varchar("status", { enum: ["pending", "approved", "rejected", "paid"] }).default("pending"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Monthly Financial Summary
export const monthlyFinancialSummary = pgTable("monthly_financial_summary", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(),
  totalFeeCollection: decimal("total_fee_collection", { precision: 12, scale: 2 }).notNull(),
  totalExpenses: decimal("total_expenses", { precision: 12, scale: 2 }).notNull(),
  netIncome: decimal("net_income", { precision: 12, scale: 2 }).notNull(),
  pendingFees: decimal("pending_fees", { precision: 12, scale: 2 }).notNull(),
  overdueFees: decimal("overdue_fees", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  student: one(students, { fields: [users.id], references: [students.userId] }),
  teacher: one(teachers, { fields: [users.id], references: [teachers.userId] }),
  sentMessages: many(messages, { relationName: "sender" }),
  receivedMessages: many(messages, { relationName: "recipient" }),
  announcements: many(announcements),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, { fields: [students.userId], references: [users.id] }),
  class: one(classes, { fields: [students.classId], references: [classes.id] }),
  attendance: many(attendance),
  assignments: many(assignmentSubmissions),
  grades: many(grades),
  feePayments: many(feePayments),
  feeStructure: many(feeStructure),
  paymentTransactions: many(paymentTransactions),
  feeReminders: many(feeReminders),
  ivrCallLogs: many(ivrCallLogs),
}));

export const paymentTransactionsRelations = relations(paymentTransactions, ({ one }) => ({
  feeStructure: one(feeStructure, { fields: [paymentTransactions.feeStructureId], references: [feeStructure.id] }),
  student: one(students, { fields: [paymentTransactions.studentId], references: [students.id] }),
}));

export const feeRemindersRelations = relations(feeReminders, ({ one }) => ({
  feeStructure: one(feeStructure, { fields: [feeReminders.feeStructureId], references: [feeStructure.id] }),
  student: one(students, { fields: [feeReminders.studentId], references: [students.id] }),
}));

export const ivrCallLogsRelations = relations(ivrCallLogs, ({ one }) => ({
  feeStructure: one(feeStructure, { fields: [ivrCallLogs.feeStructureId], references: [feeStructure.id] }),
  student: one(students, { fields: [ivrCallLogs.studentId], references: [students.id] }),
}));

// Fee and Expense Management Relations
export const feeCategoriesRelations = relations(feeCategories, ({ many }) => ({
  feeStructureDetails: many(feeStructureDetails),
}));

export const feeStructureDetailsRelations = relations(feeStructureDetails, ({ one }) => ({
  feeStructure: one(feeStructure, { fields: [feeStructureDetails.feeStructureId], references: [feeStructure.id] }),
  feeCategory: one(feeCategories, { fields: [feeStructureDetails.feeCategoryId], references: [feeCategories.id] }),
}));

export const feeReceiptsRelations = relations(feeReceipts, ({ one }) => ({
  student: one(students, { fields: [feeReceipts.studentId], references: [students.id] }),
  feePayment: one(feePayments, { fields: [feeReceipts.feePaymentId], references: [feePayments.id] }),
  processedBy: one(users, { fields: [feeReceipts.processedBy], references: [users.id] }),
}));

export const expenseCategoriesRelations = relations(expenseCategories, ({ many }) => ({
  expenses: many(expenses),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
  expenseCategory: one(expenseCategories, { fields: [expenses.expenseCategoryId], references: [expenseCategories.id] }),
  approvedBy: one(users, { fields: [expenses.approvedBy], references: [users.id] }),
  processedBy: one(users, { fields: [expenses.processedBy], references: [users.id] }),
}));

export const teachersRelations = relations(teachers, ({ one, many }) => ({
  user: one(users, { fields: [teachers.userId], references: [users.id] }),
  classesAsTeacher: many(classes),
  teacherSubjects: many(teacherSubjects),
  assignments: many(assignments),
  grades: many(grades),
}));

export const classesRelations = relations(classes, ({ one, many }) => ({
  classTeacher: one(users, { fields: [classes.classTeacherId], references: [users.id] }),
  students: many(students),
  attendance: many(attendance),
  assignments: many(assignments),
  teacherSubjects: many(teacherSubjects),
  announcements: many(announcements),
  feeStructure: many(feeStructure),
}));

export const assignmentsRelations = relations(assignments, ({ one, many }) => ({
  subject: one(subjects, { fields: [assignments.subjectId], references: [subjects.id] }),
  class: one(classes, { fields: [assignments.classId], references: [classes.id] }),
  teacher: one(teachers, { fields: [assignments.teacherId], references: [teachers.id] }),
  submissions: many(assignmentSubmissions),
}));

// Exam Management Tables
export const examTypes = pgTable("exam_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 50 }).notNull(), // "Unit Test 1", "Quarterly", "Half-yearly"
  code: varchar("code", { length: 20 }).notNull().unique(),
  weightage: integer("weightage").notNull().default(100), // percentage weightage
  academicYear: varchar("academic_year", { length: 10 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const exams = pgTable("exams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  examTypeId: varchar("exam_type_id").references(() => examTypes.id).notNull(),
  subjectId: varchar("subject_id").references(() => subjects.id).notNull(),
  classId: varchar("class_id").references(() => classes.id).notNull(),
  teacherId: varchar("teacher_id").references(() => teachers.id).notNull(),
  examDate: timestamp("exam_date").notNull(),
  maxMarks: integer("max_marks").notNull(),
  duration: integer("duration"), // in minutes
  instructions: text("instructions"),
  status: varchar("status", { length: 20 }).notNull().default("scheduled"), // scheduled, conducted, marks_entered
  createdAt: timestamp("created_at").defaultNow(),
});

export const studentMarks = pgTable("student_marks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  examId: varchar("exam_id").references(() => exams.id).notNull(),
  studentId: varchar("student_id").references(() => students.id).notNull(),
  marksObtained: integer("marks_obtained").notNull(),
  grade: varchar("grade", { length: 5 }), // A+, A, B+, etc.
  remarks: text("remarks"),
  enteredBy: varchar("entered_by").references(() => teachers.id).notNull(),
  enteredAt: timestamp("entered_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const progressReports = pgTable("progress_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id).notNull(),
  examTypeId: varchar("exam_type_id").references(() => examTypes.id).notNull(),
  classId: varchar("class_id").references(() => classes.id).notNull(),
  academicYear: varchar("academic_year", { length: 10 }).notNull(),
  totalMarks: integer("total_marks").notNull(),
  obtainedMarks: integer("obtained_marks").notNull(),
  percentage: decimal("percentage", { precision: 5, scale: 2 }).notNull(),
  overallGrade: varchar("overall_grade", { length: 5 }).notNull(),
  classTeacherId: varchar("class_teacher_id").references(() => teachers.id).notNull(),
  principalId: varchar("principal_id").references(() => teachers.id),
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft, finalized, sent_to_parent, acknowledged
  generatedAt: timestamp("generated_at").defaultNow(),
  pdfPath: varchar("pdf_path", { length: 255 }),
  classTeacherSignature: text("class_teacher_signature"), // digital signature
  principalSignature: text("principal_signature"), // digital signature
});

export const parentAcknowledgments = pgTable("parent_acknowledgments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  progressReportId: varchar("progress_report_id").references(() => progressReports.id).notNull(),
  parentName: varchar("parent_name", { length: 100 }).notNull(),
  parentSignature: text("parent_signature"), // base64 encoded signature
  acknowledgedAt: timestamp("acknowledged_at").notNull(),
  comments: text("comments"),
  deviceInfo: varchar("device_info", { length: 255 }),
  ipAddress: varchar("ip_address", { length: 45 }),
});

// Exam Management Relations
export const examTypesRelations = relations(examTypes, ({ many }) => ({
  exams: many(exams),
  progressReports: many(progressReports),
}));

export const examsRelations = relations(exams, ({ one, many }) => ({
  examType: one(examTypes, {
    fields: [exams.examTypeId],
    references: [examTypes.id],
  }),
  subject: one(subjects, {
    fields: [exams.subjectId],
    references: [subjects.id],
  }),
  class: one(classes, {
    fields: [exams.classId],
    references: [classes.id],
  }),
  teacher: one(teachers, {
    fields: [exams.teacherId],
    references: [teachers.id],
  }),
  studentMarks: many(studentMarks),
}));

export const studentMarksRelations = relations(studentMarks, ({ one }) => ({
  exam: one(exams, {
    fields: [studentMarks.examId],
    references: [exams.id],
  }),
  student: one(students, {
    fields: [studentMarks.studentId],
    references: [students.id],
  }),
  enteredByTeacher: one(teachers, {
    fields: [studentMarks.enteredBy],
    references: [teachers.id],
  }),
}));

export const progressReportsRelations = relations(progressReports, ({ one, many }) => ({
  student: one(students, {
    fields: [progressReports.studentId],
    references: [students.id],
  }),
  examType: one(examTypes, {
    fields: [progressReports.examTypeId],
    references: [examTypes.id],
  }),
  class: one(classes, {
    fields: [progressReports.classId],
    references: [classes.id],
  }),
  classTeacher: one(teachers, {
    fields: [progressReports.classTeacherId],
    references: [teachers.id],
  }),
  principal: one(teachers, {
    fields: [progressReports.principalId],
    references: [teachers.id],
  }),
  acknowledgments: many(parentAcknowledgments),
}));

export const parentAcknowledgmentsRelations = relations(parentAcknowledgments, ({ one }) => ({
  progressReport: one(progressReports, {
    fields: [parentAcknowledgments.progressReportId],
    references: [progressReports.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
});

export const insertTeacherSchema = createInsertSchema(teachers).omit({
  id: true,
  createdAt: true,
});

export const insertClassSchema = createInsertSchema(classes).omit({
  id: true,
  createdAt: true,
});

export const insertAssignmentSchema = createInsertSchema(assignments).omit({
  id: true,
  createdAt: true,
});

export const insertAttendanceSchema = createInsertSchema(attendance).omit({
  id: true,
  createdAt: true,
});

export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertExamTypeSchema = createInsertSchema(examTypes).omit({
  id: true,
  createdAt: true,
});

export const insertExamSchema = createInsertSchema(exams).omit({
  id: true,
  createdAt: true,
});

export const insertStudentMarkSchema = createInsertSchema(studentMarks).omit({
  id: true,
  enteredAt: true,
  updatedAt: true,
});

export const insertProgressReportSchema = createInsertSchema(progressReports).omit({
  id: true,
  generatedAt: true,
});

export const insertParentAcknowledgmentSchema = createInsertSchema(parentAcknowledgments).omit({
  id: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect & {
  role: "student" | "teacher" | "admin" | "super_admin";
};
export type Student = typeof students.$inferSelect;
export type Teacher = typeof teachers.$inferSelect;
export type Class = typeof classes.$inferSelect;
export type Assignment = typeof assignments.$inferSelect;
export type AssignmentSubmission = typeof assignmentSubmissions.$inferSelect;
export type Attendance = typeof attendance.$inferSelect;
export type Grade = typeof grades.$inferSelect;
export type Announcement = typeof announcements.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type FeeStructure = typeof feeStructure.$inferSelect;
export type FeePayment = typeof feePayments.$inferSelect;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type FeeReminder = typeof feeReminders.$inferSelect;
export type IvrCallLog = typeof ivrCallLogs.$inferSelect;
export type ExamType = typeof examTypes.$inferSelect;
export type Exam = typeof exams.$inferSelect;
export type StudentMark = typeof studentMarks.$inferSelect;
export type ProgressReport = typeof progressReports.$inferSelect;
export type ParentAcknowledgment = typeof parentAcknowledgments.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type InsertClass = z.infer<typeof insertClassSchema>;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertFeeStructure = z.infer<typeof insertFeeStructureSchema>;
export type InsertFeePayment = z.infer<typeof insertFeePaymentSchema>;
export type InsertExamType = z.infer<typeof insertExamTypeSchema>;
export type InsertExam = z.infer<typeof insertExamSchema>;
export type InsertStudentMark = z.infer<typeof insertStudentMarkSchema>;
export type InsertProgressReport = z.infer<typeof insertProgressReportSchema>;
export type InsertParentAcknowledgment = z.infer<typeof insertParentAcknowledgmentSchema>;
export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;
export type InsertFeeReminder = z.infer<typeof insertFeeReminderSchema>;
export type InsertIvrCallLog = z.infer<typeof insertIvrCallLogSchema>;

export const insertFeeStructureSchema = createInsertSchema(feeStructure).omit({
  id: true,
  createdAt: true,
});

export const insertFeePaymentSchema = createInsertSchema(feePayments).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertFeeReminderSchema = createInsertSchema(feeReminders).omit({
  id: true,
  createdAt: true,
});

export const insertIvrCallLogSchema = createInsertSchema(ivrCallLogs).omit({
  id: true,
  createdAt: true,
});

// Fee and Expense Management Insert Schemas
export const insertFeeCategorySchema = createInsertSchema(feeCategories).omit({
  id: true,
  createdAt: true,
});

export const insertFeeStructureDetailSchema = createInsertSchema(feeStructureDetails).omit({
  id: true,
  createdAt: true,
});

export const insertFeeReceiptSchema = createInsertSchema(feeReceipts).omit({
  id: true,
  createdAt: true,
});

export const insertExpenseCategorySchema = createInsertSchema(expenseCategories).omit({
  id: true,
  createdAt: true,
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
  createdAt: true,
});

export const insertMonthlyFinancialSummarySchema = createInsertSchema(monthlyFinancialSummary).omit({
  id: true,
  createdAt: true,
});

// Fee and Expense Management Types
export type FeeCategory = typeof feeCategories.$inferSelect;
export type FeeStructureDetail = typeof feeStructureDetails.$inferSelect;
export type FeeReceipt = typeof feeReceipts.$inferSelect;
export type ExpenseCategory = typeof expenseCategories.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type MonthlyFinancialSummary = typeof monthlyFinancialSummary.$inferSelect;

export type InsertFeeCategory = z.infer<typeof insertFeeCategorySchema>;
export type InsertFeeStructureDetail = z.infer<typeof insertFeeStructureDetailSchema>;
export type InsertFeeReceipt = z.infer<typeof insertFeeReceiptSchema>;
export type InsertExpenseCategory = z.infer<typeof insertExpenseCategorySchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type InsertMonthlyFinancialSummary = z.infer<typeof insertMonthlyFinancialSummarySchema>;
