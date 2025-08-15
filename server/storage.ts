import {
  users,
  students,
  teachers,
  classes,
  assignments,
  assignmentSubmissions,
  attendance,
  grades,
  announcements,
  messages,
  subjects,
  teacherSubjects,
  feeStructure,
  feePayments,
  type User,
  type UpsertUser,
  type Student,
  type Teacher,
  type Class,
  type Assignment,
  type AssignmentSubmission,
  type Attendance,
  type Grade,
  type Announcement,
  type Message,
  type InsertStudent,
  type InsertTeacher,
  type InsertClass,
  type InsertAssignment,
  type InsertAttendance,
  type InsertAnnouncement,
  type InsertMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, gte, lte, count, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Student operations
  getStudentProfile(userId: string): Promise<(Student & { user: User; class: Class | null }) | undefined>;
  getStudentsByClass(classId: string): Promise<(Student & { user: User })[]>;
  createStudent(student: InsertStudent): Promise<Student>;

  // Teacher operations  
  getTeacherProfile(userId: string): Promise<(Teacher & { user: User }) | undefined>;
  getTeacherClasses(teacherId: string): Promise<Class[]>;
  createTeacher(teacher: InsertTeacher): Promise<Teacher>;

  // Class operations
  getClassById(id: string): Promise<Class | undefined>;
  getClasses(): Promise<Class[]>;
  createClass(classData: InsertClass): Promise<Class>;

  // Assignment operations
  getAssignmentsByClass(classId: string): Promise<Assignment[]>;
  getAssignmentsByStudent(studentId: string): Promise<(Assignment & { submission: AssignmentSubmission | null })[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  
  // Attendance operations
  getAttendanceByStudent(studentId: string, startDate?: Date, endDate?: Date): Promise<Attendance[]>;
  getAttendanceByClass(classId: string, date: Date): Promise<(Attendance & { student: Student & { user: User } })[]>;
  markAttendance(attendanceData: InsertAttendance): Promise<Attendance>;
  
  // Grade operations
  getGradesByStudent(studentId: string): Promise<Grade[]>;
  
  // Announcement operations
  getAnnouncements(classId?: string): Promise<(Announcement & { author: User })[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  
  // Message operations
  getMessages(userId: string): Promise<(Message & { sender: User; recipient: User })[]>;
  sendMessage(message: InsertMessage): Promise<Message>;
  
  // Dashboard stats
  getStudentStats(studentId: string): Promise<{
    attendanceRate: number;
    pendingAssignments: number;
    averageGrade: string;
    unreadMessages: number;
  }>;
  
  getTeacherStats(teacherId: string): Promise<{
    totalStudents: number;
    presentToday: number;
    activeAssignments: number;
    unreadMessages: number;
  }>;
  
  getAdminStats(): Promise<{
    totalStudents: number;
    totalTeachers: number;
    feeCollection: number;
    attendanceRate: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(asc(users.firstName));
  }

  // Student operations
  async getStudentProfile(userId: string): Promise<(Student & { user: User; class: Class | null }) | undefined> {
    const result = await db
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .leftJoin(classes, eq(students.classId, classes.id))
      .where(eq(users.id, userId));
    
    if (result.length === 0) return undefined;
    
    return {
      ...result[0].students,
      user: result[0].users,
      class: result[0].classes,
    };
  }

  async getStudentsByClass(classId: string): Promise<(Student & { user: User })[]> {
    const result = await db
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(eq(students.classId, classId));
    
    return result.map(row => ({
      ...row.students,
      user: row.users,
    }));
  }

  async createStudent(student: InsertStudent): Promise<Student> {
    const [newStudent] = await db.insert(students).values(student).returning();
    return newStudent;
  }

  // Teacher operations
  async getTeacherProfile(userId: string): Promise<(Teacher & { user: User }) | undefined> {
    const result = await db
      .select()
      .from(teachers)
      .innerJoin(users, eq(teachers.userId, users.id))
      .where(eq(users.id, userId));
    
    if (result.length === 0) return undefined;
    
    return {
      ...result[0].teachers,
      user: result[0].users,
    };
  }

  async getTeacherClasses(teacherId: string): Promise<Class[]> {
    const result = await db
      .select({
        id: classes.id,
        name: classes.name,
        grade: classes.grade,
        section: classes.section,
        classTeacherId: classes.classTeacherId,
        academicYear: classes.academicYear,
        isActive: classes.isActive,
        createdAt: classes.createdAt,
      })
      .from(classes)
      .where(eq(classes.classTeacherId, teacherId));
    
    return result;
  }

  async createTeacher(teacher: InsertTeacher): Promise<Teacher> {
    const [newTeacher] = await db.insert(teachers).values(teacher).returning();
    return newTeacher;
  }

  // Class operations
  async getClassById(id: string): Promise<Class | undefined> {
    const [classData] = await db.select().from(classes).where(eq(classes.id, id));
    return classData;
  }

  async getClasses(): Promise<Class[]> {
    return await db.select().from(classes).where(eq(classes.isActive, true));
  }

  async createClass(classData: InsertClass): Promise<Class> {
    const [newClass] = await db.insert(classes).values(classData).returning();
    return newClass;
  }

  // Assignment operations
  async getAssignmentsByClass(classId: string): Promise<Assignment[]> {
    return await db
      .select()
      .from(assignments)
      .where(and(eq(assignments.classId, classId), eq(assignments.isActive, true)))
      .orderBy(desc(assignments.createdAt));
  }

  async getAssignmentsByStudent(studentId: string): Promise<(Assignment & { submission: AssignmentSubmission | null })[]> {
    // First get the student's class
    const studentData = await db
      .select({ classId: students.classId })
      .from(students)
      .where(eq(students.id, studentId));
    
    if (studentData.length === 0) return [];
    
    const result = await db
      .select()
      .from(assignments)
      .leftJoin(assignmentSubmissions, and(
        eq(assignmentSubmissions.assignmentId, assignments.id),
        eq(assignmentSubmissions.studentId, studentId)
      ))
      .where(and(
        eq(assignments.classId, studentData[0].classId!),
        eq(assignments.isActive, true)
      ))
      .orderBy(desc(assignments.createdAt));
    
    return result.map(row => ({
      ...row.assignments,
      submission: row.assignment_submissions,
    }));
  }

  async createAssignment(assignment: InsertAssignment): Promise<Assignment> {
    const [newAssignment] = await db.insert(assignments).values(assignment).returning();
    return newAssignment;
  }

  // Attendance operations
  async getAttendanceByStudent(studentId: string, startDate?: Date, endDate?: Date): Promise<Attendance[]> {
    const conditions = [eq(attendance.studentId, studentId)];
    
    if (startDate) {
      conditions.push(gte(attendance.date, startDate.toISOString().split('T')[0]));
    }
    if (endDate) {
      conditions.push(lte(attendance.date, endDate.toISOString().split('T')[0]));
    }
    
    return await db
      .select()
      .from(attendance)
      .where(and(...conditions))
      .orderBy(desc(attendance.date));
  }

  async getAttendanceByClass(classId: string, date: Date): Promise<(Attendance & { student: Student & { user: User } })[]> {
    const dateStr = date.toISOString().split('T')[0];
    const result = await db
      .select()
      .from(attendance)
      .innerJoin(students, eq(attendance.studentId, students.id))
      .innerJoin(users, eq(students.userId, users.id))
      .where(and(
        eq(attendance.classId, classId),
        eq(attendance.date, dateStr)
      ));
    
    return result.map(row => ({
      ...row.attendance,
      student: {
        ...row.students,
        user: row.users,
      },
    }));
  }

  async markAttendance(attendanceData: InsertAttendance): Promise<Attendance> {
    const [attendanceRecord] = await db.insert(attendance).values(attendanceData).returning();
    return attendanceRecord;
  }

  // Grade operations
  async getGradesByStudent(studentId: string): Promise<Grade[]> {
    return await db
      .select()
      .from(grades)
      .where(eq(grades.studentId, studentId))
      .orderBy(desc(grades.createdAt));
  }

  // Announcement operations
  async getAnnouncements(classId?: string): Promise<(Announcement & { author: User })[]> {
    const conditions = [eq(announcements.isActive, true)];
    
    if (classId) {
      conditions.push(eq(announcements.classId, classId));
    }
    
    const result = await db
      .select()
      .from(announcements)
      .innerJoin(users, eq(announcements.authorId, users.id))
      .where(and(...conditions))
      .orderBy(desc(announcements.publishedAt));
    
    return result.map(row => ({
      ...row.announcements,
      author: row.users,
    }));
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const [newAnnouncement] = await db.insert(announcements).values(announcement).returning();
    return newAnnouncement;
  }

  // Message operations
  async getMessages(userId: string): Promise<(Message & { sender: User; recipient: User })[]> {
    const result = await db
      .select()
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .innerJoin(users as any, eq(messages.recipientId, users.id))
      .where(eq(messages.recipientId, userId))
      .orderBy(desc(messages.sentAt));
    
    return result.map(row => ({
      ...row.messages,
      sender: row.users,
      recipient: row.users,
    }));
  }

  async sendMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  // Dashboard stats
  async getStudentStats(studentId: string): Promise<{
    attendanceRate: number;
    pendingAssignments: number;
    averageGrade: string;
    unreadMessages: number;
  }> {
    // Calculate attendance rate for current month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const attendanceData = await db
      .select({
        total: count(),
        present: sql<number>`SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END)`,
      })
      .from(attendance)
      .where(and(
        eq(attendance.studentId, studentId),
        gte(attendance.date, startOfMonth.toISOString().split('T')[0])
      ));
    
    const attendanceRate = attendanceData[0]?.total > 0 
      ? Math.round((attendanceData[0].present / attendanceData[0].total) * 100)
      : 100;

    // Get pending assignments
    const studentData = await db
      .select({ classId: students.classId })
      .from(students)
      .where(eq(students.id, studentId));
    
    const pendingAssignments = studentData.length > 0 ? await db
      .select({ count: count() })
      .from(assignments)
      .leftJoin(assignmentSubmissions, and(
        eq(assignmentSubmissions.assignmentId, assignments.id),
        eq(assignmentSubmissions.studentId, studentId)
      ))
      .where(and(
        eq(assignments.classId, studentData[0].classId!),
        eq(assignments.isActive, true),
        sql`assignment_submissions.id IS NULL`
      )) : [];

    // Calculate average grade
    const gradeData = await db
      .select({
        avgMarks: sql<number>`AVG(CAST(marks_obtained AS FLOAT) / CAST(max_marks AS FLOAT) * 100)`,
      })
      .from(grades)
      .where(eq(grades.studentId, studentId));
    
    const avgPercentage = gradeData[0]?.avgMarks || 0;
    const averageGrade = avgPercentage >= 90 ? 'A+' : 
                        avgPercentage >= 80 ? 'A' : 
                        avgPercentage >= 70 ? 'B+' : 
                        avgPercentage >= 60 ? 'B' : 'C';

    // Get unread messages count
    const unreadData = await db
      .select({ count: count() })
      .from(messages)
      .where(and(
        eq(messages.recipientId, studentId),
        eq(messages.isRead, false)
      ));

    return {
      attendanceRate,
      pendingAssignments: pendingAssignments[0]?.count || 0,
      averageGrade,
      unreadMessages: unreadData[0]?.count || 0,
    };
  }

  async getTeacherStats(teacherId: string): Promise<{
    totalStudents: number;
    presentToday: number;
    activeAssignments: number;
    unreadMessages: number;
  }> {
    // Get total students across all classes taught by teacher
    const classData = await db
      .select({ classId: teacherSubjects.classId })
      .from(teacherSubjects)
      .where(eq(teacherSubjects.teacherId, teacherId));
    
    const classIds = classData.map(c => c.classId);
    
    const totalStudentsData = classIds.length > 0 ? await db
      .select({ count: count() })
      .from(students)
      .where(sql`class_id = ANY(${classIds})`) : [{ count: 0 }];

    // Get today's attendance
    const today = new Date().toISOString().split('T')[0];
    const presentTodayData = classIds.length > 0 ? await db
      .select({ count: count() })
      .from(attendance)
      .where(and(
        sql`class_id = ANY(${classIds})`,
        eq(attendance.date, today),
        eq(attendance.status, 'present')
      )) : [{ count: 0 }];

    // Get active assignments created by teacher
    const teacher = await db
      .select({ userId: teachers.userId })
      .from(teachers)
      .where(eq(teachers.id, teacherId));
    
    const activeAssignmentsData = teacher.length > 0 ? await db
      .select({ count: count() })
      .from(assignments)
      .where(and(
        eq(assignments.teacherId, teacherId),
        eq(assignments.isActive, true)
      )) : [{ count: 0 }];

    // Get unread messages
    const unreadData = teacher.length > 0 ? await db
      .select({ count: count() })
      .from(messages)
      .where(and(
        eq(messages.recipientId, teacher[0].userId),
        eq(messages.isRead, false)
      )) : [{ count: 0 }];

    return {
      totalStudents: totalStudentsData[0]?.count || 0,
      presentToday: presentTodayData[0]?.count || 0,
      activeAssignments: activeAssignmentsData[0]?.count || 0,
      unreadMessages: unreadData[0]?.count || 0,
    };
  }

  async getAdminStats(): Promise<{
    totalStudents: number;
    totalTeachers: number;
    feeCollection: number;
    attendanceRate: number;
  }> {
    // Total students
    const totalStudentsData = await db
      .select({ count: count() })
      .from(students);

    // Total teachers
    const totalTeachersData = await db
      .select({ count: count() })
      .from(teachers);

    // Fee collection rate (simplified)
    const feeCollection = 85; // Mock percentage

    // Overall attendance rate for today
    const today = new Date().toISOString().split('T')[0];
    const attendanceData = await db
      .select({
        total: count(),
        present: sql<number>`SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END)`,
      })
      .from(attendance)
      .where(eq(attendance.date, today));
    
    const attendanceRate = attendanceData[0]?.total > 0 
      ? Math.round((attendanceData[0].present / attendanceData[0].total) * 100)
      : 92;

    return {
      totalStudents: totalStudentsData[0]?.count || 0,
      totalTeachers: totalTeachersData[0]?.count || 0,
      feeCollection,
      attendanceRate,
    };
  }
}

export const storage = new DatabaseStorage();
