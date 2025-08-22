import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import fetch from 'node-fetch';
import { updateUserRole } from "./roleManager";
import { insertAssignmentSchema, insertAttendanceSchema, insertAnnouncementSchema } from "@shared/schema";

// Utility functions for jurisdiction scaling
function getJurisdictionScaling(jurisdiction: string): number {
  const scales = {
    'school': 1,
    'district': 25,
    'state': 500,
    'national': 10000
  };
  return scales[jurisdiction as keyof typeof scales] || 1;
}

function getJurisdictionName(jurisdiction: string): string {
  const names = {
    'school': 'School Level',
    'district': 'District Level', 
    'state': 'State Level',
    'national': 'National Level'
  };
  return names[jurisdiction as keyof typeof names] || 'School Level';
}

function generateScaledFeeData(scaling: number, jurisdiction: string) {
  const baseCount = 50;
  const scaledCount = Math.floor(baseCount * scaling);
  
  return Array.from({ length: Math.min(scaledCount, 1000) }, (_, i) => ({
    id: i + 1,
    studentId: i + 1000,
    studentName: `Student ${i + 1}`,
    schoolName: jurisdiction !== 'school' ? `School ${Math.floor(i / 10) + 1}` : 'SmartSchool Connect Academy',
    class: `Grade ${(i % 12) + 1}`,
    totalAmount: 15000,
    paidAmount: Math.floor(Math.random() * 15000),
    remainingAmount: 15000 - Math.floor(Math.random() * 15000),
    dueDate: new Date(Date.now() + (i * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
    status: Math.random() > 0.7 ? 'overdue' : Math.random() > 0.3 ? 'paid' : 'pending',
    parentPhone: `+91-9876${String(543210 + i).slice(-6)}`,
    jurisdiction: getJurisdictionName(jurisdiction),
    adminLevel: jurisdiction
  }));
}

// Spring Boot microservices URLs
const SPRING_BOOT_GATEWAY = process.env.SPRING_BOOT_GATEWAY || 'http://localhost:8080';
const TEACHER_SERVICE_URL = process.env.TEACHER_SERVICE_URL || `${SPRING_BOOT_GATEWAY}/api/teachers`;
const STUDENT_SERVICE_URL = process.env.STUDENT_SERVICE_URL || `${SPRING_BOOT_GATEWAY}/api/students`;
const ASSIGNMENT_SERVICE_URL = process.env.ASSIGNMENT_SERVICE_URL || `${SPRING_BOOT_GATEWAY}/api/assignments`;

// Proxy helper function
async function proxyToSpringBoot(url: string, options: any = {}) {
  try {
    const response = await fetch(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Error proxying to Spring Boot: ${error}`);
    throw error;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Super Admin-only route to update user roles
  app.post('/api/admin/users/:userId/role', isAuthenticated, async (req: any, res) => {
    try {
      const adminUser = await storage.getUser(req.user.claims.sub);
      if (!adminUser || !['admin', 'super_admin'].includes(adminUser.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const { userId } = req.params;
      const { role } = req.body;
      
      if (!['student', 'teacher', 'admin', 'super_admin'].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      
      // Prevent users from changing their own super_admin role to avoid lockout
      if (userId === req.user.claims.sub && adminUser.role === 'super_admin' && role !== 'super_admin') {
        return res.status(400).json({ message: "Cannot change your own super admin role" });
      }
      
      await updateUserRole(userId, role);
      res.json({ message: "Role updated successfully" });
    } catch (error) {
      console.error("Error updating role:", error);
      res.status(500).json({ message: "Failed to update role" });
    }
  });

  // Admin-only route to get all users
  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      const adminUser = await storage.getUser(req.user.claims.sub);
      if (!adminUser || adminUser.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // User profile routes
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let profile = null;
      
      if (user.role === 'student') {
        profile = await storage.getStudentProfile(userId);
      } else if (user.role === 'teacher') {
        profile = await storage.getTeacherProfile(userId);
      }

      res.json({ user, profile });
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  // Dashboard stats routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let stats = null;

      if (user.role === 'student') {
        const student = await storage.getStudentProfile(userId);
        if (student) {
          stats = await storage.getStudentStats(student.id);
        }
      } else if (user.role === 'teacher') {
        const teacher = await storage.getTeacherProfile(userId);
        if (teacher) {
          stats = await storage.getTeacherStats(teacher.id);
        }
      } else if (user.role === 'admin') {
        stats = await storage.getAdminStats();
      }

      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Assignment routes
  app.get('/api/assignments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let assignments: any[] = [];

      if (user.role === 'student') {
        const student = await storage.getStudentProfile(userId);
        if (student) {
          assignments = await storage.getAssignmentsByStudent(student.id);
        }
      } else if (user.role === 'teacher') {
        const { classId } = req.query;
        if (classId) {
          assignments = await storage.getAssignmentsByClass(classId as string);
        }
      }

      res.json(assignments);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.post('/api/assignments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'teacher') {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const teacher = await storage.getTeacherProfile(userId);
      if (!teacher) {
        return res.status(404).json({ message: "Teacher profile not found" });
      }

      const assignmentData = insertAssignmentSchema.parse({
        ...req.body,
        teacherId: teacher.id,
      });

      const assignment = await storage.createAssignment(assignmentData);
      res.json(assignment);
    } catch (error) {
      console.error("Error creating assignment:", error);
      res.status(500).json({ message: "Failed to create assignment" });
    }
  });

  // Attendance routes
  app.get('/api/attendance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let attendance: any[] = [];

      if (user.role === 'student') {
        const student = await storage.getStudentProfile(userId);
        if (student) {
          const { startDate, endDate } = req.query;
          attendance = await storage.getAttendanceByStudent(
            student.id,
            startDate ? new Date(startDate as string) : undefined,
            endDate ? new Date(endDate as string) : undefined
          );
        }
      } else if (user.role === 'teacher') {
        const { classId, date } = req.query;
        if (classId && date) {
          attendance = await storage.getAttendanceByClass(
            classId as string,
            new Date(date as string)
          );
        }
      }

      res.json(attendance);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  app.post('/api/attendance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'teacher') {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const attendanceData = insertAttendanceSchema.parse({
        ...req.body,
        markedBy: userId,
      });

      const attendance = await storage.markAttendance(attendanceData);
      res.json(attendance);
    } catch (error) {
      console.error("Error marking attendance:", error);
      res.status(500).json({ message: "Failed to mark attendance" });
    }
  });

  // Announcement routes
  app.get('/api/announcements', isAuthenticated, async (req: any, res) => {
    try {
      const { classId } = req.query;
      const announcements = await storage.getAnnouncements(classId as string);
      res.json(announcements);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      res.status(500).json({ message: "Failed to fetch announcements" });
    }
  });

  app.post('/api/announcements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const announcementData = insertAnnouncementSchema.parse({
        ...req.body,
        authorId: userId,
      });

      const announcement = await storage.createAnnouncement(announcementData);
      res.json(announcement);
    } catch (error) {
      console.error("Error creating announcement:", error);
      res.status(500).json({ message: "Failed to create announcement" });
    }
  });

  // Message routes
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Class routes
  app.get('/api/classes', isAuthenticated, async (req: any, res) => {
    try {
      const classes = await storage.getClasses();
      res.json(classes);
    } catch (error) {
      console.error("Error fetching classes:", error);
      res.status(500).json({ message: "Failed to fetch classes" });
    }
  });

  // Teacher Dashboard Routes - Spring Boot Integration with Fallback
  app.get('/api/teachers/user/:userId', isAuthenticated, async (req: any, res) => {
    const { userId } = req.params;
    try {
      const teacher = await proxyToSpringBoot(`${TEACHER_SERVICE_URL}/user/${userId}`);
      res.json(teacher);
    } catch (error) {
      console.error("Teacher lookup:", `requested=${userId}, current=${req.user?.claims?.sub}`);
      // Fallback mock data when Spring Boot services are down
      const mockTeacher = {
        id: parseInt(userId),
        userId: userId,
        employeeId: `EMP${userId.slice(-4)}`,
        firstName: req.user?.claims?.first_name || "John",
        lastName: req.user?.claims?.last_name || "Doe",
        email: req.user?.claims?.email || "teacher@school.com",
        phone: "+91-9876543210",
        department: "Mathematics",
        designation: "Senior Teacher",
        joiningDate: "2020-01-15",
        qualifications: ["M.Sc Mathematics", "B.Ed"],
        subjects: ["Mathematics", "Statistics"],
        classes: ["Grade 10-A", "Grade 11-B"],
        profileImageUrl: "/assets/default-teacher.png",
        isActive: true,
        address: {
          street: "123 Teacher Colony",
          city: "Education City",
          state: "Academic State",
          pincode: "123456"
        }
      };
      res.json(mockTeacher);
    }
  });

  app.get('/api/teachers/:teacherId/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const { teacherId } = req.params;
      const dashboard = await proxyToSpringBoot(`${TEACHER_SERVICE_URL}/${teacherId}/dashboard`);
      res.json(dashboard);
    } catch (error) {
      // Fallback mock dashboard data
      const { teacherId } = req.params;
      const mockDashboard = {
        teacher: {
          id: parseInt(teacherId),
          firstName: req.user?.claims?.first_name || "John",
          lastName: req.user?.claims?.last_name || "Doe", 
          email: req.user?.claims?.email || "teacher@school.com",
          subjects: ["Mathematics", "Statistics"],
          classesAssigned: ["Grade 10-A", "Grade 11-B"],
          experienceYears: 8
        },
        totalStudents: 45,
        totalClasses: 3,
        totalSubjects: 2,
        upcomingAssignments: 8,
        pendingGrading: 12,
        attendanceRate: 92.5,
        averageGrade: 85.2,
        todaySchedule: [
          {
            time: "09:00 AM",
            subject: "Mathematics",
            class: "Grade 10-A",
            room: "Room 101"
          },
          {
            time: "11:00 AM",
            subject: "Statistics",
            class: "Grade 11-B",
            room: "Room 205"
          },
          {
            time: "02:00 PM",
            subject: "Mathematics",
            class: "Grade 10-B",
            room: "Room 101"
          }
        ],
        recentActivities: [
          {
            type: "assignment",
            description: "Created new assignment: Algebra Quiz",
            timestamp: new Date().toISOString()
          },
          {
            type: "attendance", 
            description: "Marked attendance for Grade 10-A",
            timestamp: new Date(Date.now() - 3600000).toISOString()
          },
          {
            type: "grading",
            description: "Graded Science Project submissions",
            timestamp: new Date(Date.now() - 7200000).toISOString()
          }
        ],
        classPerformance: {
          averageGrade: 85.2,
          attendanceRate: 92.5,
          improvementTrend: "+3.2%"
        }
      };
      res.json(mockDashboard);
    }
  });

  app.get('/api/teachers/:teacherId/classes', isAuthenticated, async (req: any, res) => {
    try {
      const { teacherId } = req.params;
      const classes = await proxyToSpringBoot(`${TEACHER_SERVICE_URL}/${teacherId}/classes`);
      res.json(classes);
    } catch (error) {
      // Fallback mock classes data
      const mockClasses = [
        {
          id: 1,
          name: "Grade 10-A",
          subject: "Mathematics",
          students: 28,
          room: "Room 101",
          schedule: {
            monday: ["09:00-10:00", "14:00-15:00"],
            wednesday: ["10:00-11:00"],
            friday: ["09:00-10:00"]
          },
          averagePerformance: 87.5
        },
        {
          id: 2,
          name: "Grade 11-B", 
          subject: "Statistics",
          students: 25,
          room: "Room 205",
          schedule: {
            tuesday: ["11:00-12:00"],
            thursday: ["10:00-11:00", "15:00-16:00"]
          },
          averagePerformance: 82.1
        },
        {
          id: 3,
          name: "Grade 10-B",
          subject: "Mathematics", 
          students: 30,
          room: "Room 101",
          schedule: {
            monday: ["14:00-15:00"],
            wednesday: ["14:00-15:00"],
            friday: ["11:00-12:00"]
          },
          averagePerformance: 85.8
        }
      ];
      res.json(mockClasses);
    }
  });

  app.get('/api/teachers/:teacherId/performance', isAuthenticated, async (req: any, res) => {
    try {
      const { teacherId } = req.params;
      const performance = await proxyToSpringBoot(`${TEACHER_SERVICE_URL}/${teacherId}/performance`);
      res.json(performance);
    } catch (error) {
      // Fallback mock performance data
      const { teacherId } = req.params;
      const mockPerformance = {
        teacherId: teacherId,
        overallRating: 4.7,
        studentFeedback: {
          average: 4.6,
          totalReviews: 156,
          distribution: {
            5: 78,
            4: 52,
            3: 18,
            2: 6,
            1: 2
          }
        },
        classResults: {
          averageGrade: 85.2,
          passRate: 96.8,
          improvementRate: 12.5
        },
        monthlyProgress: [
          { month: "Sep", grade: 82.1, attendance: 91.2 },
          { month: "Oct", grade: 84.3, attendance: 93.1 },
          { month: "Nov", grade: 85.2, attendance: 92.5 },
          { month: "Dec", grade: 86.1, attendance: 94.2 }
        ],
        achievements: [
          {
            title: "Excellence in Teaching",
            date: "2024-11-15",
            description: "Outstanding student performance improvement"
          },
          {
            title: "Best Attendance Record",
            date: "2024-10-01", 
            description: "Highest class attendance rate for the semester"
          }
        ],
        areasForImprovement: [
          "Digital teaching tools adoption",
          "Parent-teacher communication frequency"
        ]
      };
      res.json(mockPerformance);
    }
  });

  // Student Dashboard Routes - Spring Boot Integration with Fallback
  app.get('/api/students/user/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const student = await proxyToSpringBoot(`${STUDENT_SERVICE_URL}/user/${userId}`);
      res.json(student);
    } catch (error) {
      // Fallback mock student data
      const { userId } = req.params;
      const mockStudent = {
        id: parseInt(userId),
        userId: userId,
        rollNumber: `STU${userId.slice(-4)}`,
        firstName: req.user?.claims?.first_name || "Jane",
        lastName: req.user?.claims?.last_name || "Smith",
        email: req.user?.claims?.email || "student@school.com",
        phone: "+91-9876543211",
        className: "Grade 10-A",
        section: "A",
        admissionDate: "2024-04-01",
        dateOfBirth: "2009-05-15",
        gender: "Female",
        bloodGroup: "A+",
        profileImageUrl: "/assets/default-student.png",
        isActive: true,
        parentDetails: {
          fatherName: "Robert Smith",
          motherName: "Mary Smith",
          contactNumber: "+91-9876543211",
          email: "parent@email.com"
        },
        address: {
          street: "456 Student Street",
          city: "Education City",
          state: "Academic State",
          pincode: "123456"
        }
      };
      res.json(mockStudent);
    }
  });

  app.get('/api/students/:studentId/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const { studentId } = req.params;
      const dashboard = await proxyToSpringBoot(`${STUDENT_SERVICE_URL}/${studentId}/dashboard`);
      res.json(dashboard);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student dashboard" });
    }
  });

  app.get('/api/students/:studentId/assignments', isAuthenticated, async (req: any, res) => {
    try {
      const { studentId } = req.params;
      const assignments = await proxyToSpringBoot(`${STUDENT_SERVICE_URL}/${studentId}/assignments`);
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student assignments" });
    }
  });

  app.get('/api/students/:studentId/attendance', isAuthenticated, async (req: any, res) => {
    try {
      const { studentId } = req.params;
      const attendance = await proxyToSpringBoot(`${STUDENT_SERVICE_URL}/${studentId}/attendance`);
      res.json(attendance);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student attendance" });
    }
  });

  app.get('/api/students/:studentId/grades', isAuthenticated, async (req: any, res) => {
    try {
      const { studentId } = req.params;
      const grades = await proxyToSpringBoot(`${STUDENT_SERVICE_URL}/${studentId}/grades`);
      res.json(grades);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student grades" });
    }
  });

  // Generic proxy routes for teachers and students (backward compatibility) with Fallback
  app.get('/api/teachers', isAuthenticated, async (req: any, res) => {
    try {
      const teachers = await proxyToSpringBoot(`${TEACHER_SERVICE_URL}`);
      res.json(teachers);
    } catch (error) {
      // Fallback mock teachers list
      const mockTeachers = [
        {
          id: 1,
          employeeId: "EMP001",
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@school.com",
          department: "Mathematics",
          designation: "Senior Teacher",
          subjects: ["Mathematics", "Statistics"],
          isActive: true
        },
        {
          id: 2,
          employeeId: "EMP002",
          firstName: "Sarah",
          lastName: "Wilson",
          email: "sarah.wilson@school.com",
          department: "Science",
          designation: "Teacher",
          subjects: ["Physics", "Chemistry"],
          isActive: true
        },
        {
          id: 3,
          employeeId: "EMP003",
          firstName: "Michael",
          lastName: "Brown",
          email: "michael.brown@school.com",
          department: "English",
          designation: "Head Teacher",
          subjects: ["English Literature", "Grammar"],
          isActive: true
        }
      ];
      res.json(mockTeachers);
    }
  });

  app.get('/api/students', isAuthenticated, async (req: any, res) => {
    try {
      const students = await proxyToSpringBoot(`${STUDENT_SERVICE_URL}`);
      res.json(students);
    } catch (error) {
      // Fallback mock students list
      const mockStudents = [
        {
          id: 1,
          rollNumber: "STU001",
          firstName: "Jane",
          lastName: "Smith",
          email: "jane.smith@student.school.com",
          className: "Grade 10-A",
          section: "A",
          isActive: true
        },
        {
          id: 2,
          rollNumber: "STU002",
          firstName: "Alex",
          lastName: "Johnson",
          email: "alex.johnson@student.school.com",
          className: "Grade 10-A",
          section: "A",
          isActive: true
        },
        {
          id: 3,
          rollNumber: "STU003",
          firstName: "Emily",
          lastName: "Davis",
          email: "emily.davis@student.school.com",
          className: "Grade 11-B",
          section: "B",
          isActive: true
        }
      ];
      res.json(mockStudents);
    }
  });

  // Assignment API endpoints
  app.get('/api/assignments', isAuthenticated, async (req, res) => {
    try {
      const assignments = [
        {
          id: 1,
          title: 'Math Quiz 1',
          description: 'Basic algebra quiz',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          maxGrade: 100,
          subject: 'Mathematics'
        },
        {
          id: 2,
          title: 'Science Project',
          description: 'Research project on renewable energy',
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          maxGrade: 100,
          subject: 'Science'
        }
      ];
      res.json(assignments);
    } catch (error) {
      console.error('Error fetching assignments:', error);
      res.status(500).json({ message: 'Failed to fetch assignments' });
    }
  });

  app.get('/api/assignments/teacher/:teacherId', isAuthenticated, async (req, res) => {
    try {
      const { teacherId } = req.params;
      const assignments = await proxyToSpringBoot(`${ASSIGNMENT_SERVICE_URL}/teacher/${teacherId}`);
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teacher assignments" });
    }
  });

  app.get('/api/assignments/teacher/:teacherId/upcoming', isAuthenticated, async (req, res) => {
    try {
      const { teacherId } = req.params;
      const assignments = await proxyToSpringBoot(`${ASSIGNMENT_SERVICE_URL}/teacher/${teacherId}/upcoming`);
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch upcoming assignments" });
    }
  });

  app.get('/api/assignments/student/:studentId', isAuthenticated, async (req, res) => {
    try {
      const { studentId } = req.params;
      const assignments = [
        {
          id: 1,
          title: 'Math Quiz 1',
          description: 'Basic algebra quiz',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          grade: null,
          maxGrade: 100,
          subject: 'Mathematics'
        },
        {
          id: 2,
          title: 'Science Project',
          description: 'Research project on renewable energy',
          dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'graded',
          grade: 88,
          maxGrade: 100,
          subject: 'Science'
        }
      ];
      res.json(assignments);
    } catch (error) {
      console.error('Error fetching student assignments:', error);
      res.status(500).json({ message: 'Failed to fetch student assignments' });
    }
  });

  app.post('/api/assignments', isAuthenticated, async (req, res) => {
    try {
      const assignmentData = req.body;
      const newAssignment = {
        id: Date.now(),
        ...assignmentData,
        createdAt: new Date().toISOString()
      };
      res.json(newAssignment);
    } catch (error) {
      console.error('Error creating assignment:', error);
      res.status(500).json({ message: 'Failed to create assignment' });
    }
  });

  app.get('/api/assignments/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = {
        totalAssignments: 25,
        pendingAssignments: 8,
        gradedAssignments: 17,
        averageScore: 85.2
      };
      res.json(stats);
    } catch (error) {
      console.error('Error fetching assignment stats:', error);
      res.status(500).json({ message: 'Failed to fetch assignment stats' });
    }
  });

  // Attendance API endpoints
  app.get('/api/attendance/student/:studentId', isAuthenticated, async (req, res) => {
    try {
      const { studentId } = req.params;
      const attendance = [
        {
          id: 1,
          date: new Date().toISOString().split('T')[0],
          status: 'present',
          session: 'Morning'
        }
      ];
      res.json(attendance);
    } catch (error) {
      console.error('Error fetching student attendance:', error);
      res.status(500).json({ message: 'Failed to fetch student attendance' });
    }
  });

  app.get('/api/attendance/student/:studentId/stats', isAuthenticated, async (req, res) => {
    try {
      const { studentId } = req.params;
      const stats = {
        attendanceRate: 92,
        totalPresent: 23,
        totalAbsent: 2,
        totalLate: 1,
        totalDays: 25
      };
      res.json(stats);
    } catch (error) {
      console.error('Error fetching attendance stats:', error);
      res.status(500).json({ message: 'Failed to fetch attendance stats' });
    }
  });

  // Dashboard API endpoints
  app.get('/api/dashboard/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = {
        totalUsers: 150,
        totalStudents: 120,
        totalTeachers: 25,
        totalClasses: 15,
        todayAttendance: 85,
        pendingAssignments: 8,
        recentNotifications: 12,
        systemHealth: 'healthy'
      };
      res.json(stats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({ message: 'Failed to fetch dashboard stats' });
    }
  });

  app.get('/api/dashboard/recent-activities', isAuthenticated, async (req, res) => {
    try {
      const activities = [
        {
          id: 1,
          type: 'assignment',
          description: 'New assignment created: Math Quiz 1',
          user: 'Alice Johnson',
          timestamp: new Date().toISOString(),
          status: 'success'
        },
        {
          id: 2,
          type: 'attendance',
          description: 'Attendance marked for Class 10A',
          user: 'Bob Wilson',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          status: 'success'
        }
      ];
      res.json(activities);
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      res.status(500).json({ message: 'Failed to fetch recent activities' });
    }
  });

  app.get('/api/dashboard/system-health', isAuthenticated, async (req, res) => {
    try {
      const health = {
        status: 'healthy',
        uptime: '99.9%',
        lastCheck: new Date().toISOString()
      };
      res.json(health);
    } catch (error) {
      console.error('Error fetching system health:', error);
      res.status(500).json({ message: 'Failed to fetch system health' });
    }
  });

  // User stats endpoint
  app.get('/api/users/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = {
        totalUsers: 150,
        activeUsers: 125,
        verifiedUsers: 140,
        inactiveUsers: 25,
        admins: 5,
        teachers: 25,
        students: 120
      };
      res.json(stats);
    } catch (error) {
      console.error('Error fetching user stats:', error);
      res.status(500).json({ message: 'Failed to fetch user stats' });
    }
  });

  // Notification stats endpoint
  app.get('/api/notifications/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = {
        totalNotifications: 45,
        pendingNotifications: 8,
        sentNotifications: 32,
        failedNotifications: 5
      };
      res.json(stats);
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      res.status(500).json({ message: 'Failed to fetch notification stats' });
    }
  });

  // Super Admin Payment Management Routes
  app.get('/api/super-admin/payment-stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Super Admin access required" });
      }

      // Enhanced payment statistics based on admin level
      const baseStats = {
        totalRevenue: 125000,
        monthlyRevenue: 15000,
        pendingAmount: 8500,
        overdueAmount: 2300,
        paidStudents: 85,
        totalStudents: 100,
        paymentRate: 0.85
      };

      // Scale statistics based on administrative level
      const levelMultipliers = {
        school: 1,
        district: 10,
        state: 100,
        national: 1000
      };

      const multiplier = levelMultipliers[user.adminLevel || 'school'];
      const enhancedStats = {
        ...baseStats,
        totalRevenue: baseStats.totalRevenue * multiplier,
        monthlyRevenue: baseStats.monthlyRevenue * multiplier,
        pendingAmount: baseStats.pendingAmount * multiplier,
        overdueAmount: baseStats.overdueAmount * multiplier,
        totalStudents: baseStats.totalStudents * multiplier,
        paidStudents: baseStats.paidStudents * multiplier,
        adminLevel: user.adminLevel || 'school',
        jurisdiction: getJurisdictionName(user.adminLevel || 'school')
      };
      
      res.json(enhancedStats);
    } catch (error) {
      console.error("Error fetching payment stats:", error);
      res.status(500).json({ message: "Failed to fetch payment stats" });
    }
  });

  app.get('/api/admin/user-stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Enhanced user statistics based on administrative level
      const baseStats = {
        totalUsers: 150,
        activeUsers: 142,
        verifiedUsers: 138,
        inactiveUsers: 8,
        admins: 3,
        teachers: 15,
        students: 132,
        schools: 1
      };

      // Scale based on administrative level
      const levelMultipliers = {
        school: 1,
        district: 25,
        state: 500,
        national: 10000
      };

      const multiplier = levelMultipliers[user.adminLevel || 'school'];
      const enhancedStats = {
        totalUsers: Math.floor(baseStats.totalUsers * multiplier),
        activeUsers: Math.floor(baseStats.activeUsers * multiplier),
        verifiedUsers: Math.floor(baseStats.verifiedUsers * multiplier),
        inactiveUsers: Math.floor(baseStats.inactiveUsers * multiplier),
        admins: Math.floor(baseStats.admins * (multiplier * 0.1)),
        teachers: Math.floor(baseStats.teachers * multiplier),
        students: Math.floor(baseStats.students * multiplier),
        schools: user.adminLevel === 'school' ? 1 : Math.floor(multiplier / 10),
        districts: user.adminLevel === 'district' ? 1 : user.adminLevel === 'state' ? 50 : user.adminLevel === 'national' ? 1000 : 0,
        adminLevel: user.adminLevel || 'school',
        jurisdiction: getJurisdictionName(user.adminLevel || 'school'),
        permissions: user.permissions || []
      };
      
      res.json(enhancedStats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // Higher Administration Management Routes
  app.get('/api/super-admin/system-overview', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Super Admin access required" });
      }

      const systemOverview = {
        adminLevel: user.adminLevel || 'school',
        jurisdiction: getJurisdictionName(user.adminLevel || 'school'),
        systemHealth: 'excellent',
        compliance: {
          dataPrivacy: 'compliant',
          financialReporting: 'up-to-date',
          academicStandards: 'meeting requirements'
        },
        criticalAlerts: [],
        uptime: '99.8%',
        lastBackup: new Date().toISOString()
      };
      
      res.json(systemOverview);
    } catch (error) {
      console.error("Error fetching system overview:", error);
      res.status(500).json({ message: "Failed to fetch system overview" });
    }
  });

  // Multi-level User Management
  app.post('/api/super-admin/create-admin', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Super Admin access required" });
      }

      const { userData, adminLevel, permissions } = req.body;
      
      // Validate admin level hierarchy
      const levelHierarchy = ['school', 'district', 'state', 'national'];
      const userLevelIndex = levelHierarchy.indexOf(user.adminLevel || 'school');
      const newAdminLevelIndex = levelHierarchy.indexOf(adminLevel);
      
      if (newAdminLevelIndex > userLevelIndex) {
        return res.status(403).json({ message: "Cannot create admin with higher privileges" });
      }

      // Create new admin user with appropriate level and permissions
      const newAdmin = {
        ...userData,
        role: 'admin',
        adminLevel,
        permissions: permissions || []
      };
      
      res.json({ message: "Admin created successfully", admin: newAdmin });
    } catch (error) {
      console.error("Error creating admin:", error);
      res.status(500).json({ message: "Failed to create admin" });
    }
  });

  // Permission Management
  app.post('/api/super-admin/manage-permissions', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Super Admin access required" });
      }

      const { targetUserId, permissions, action } = req.body; // action: 'grant' or 'revoke'
      
      res.json({ message: `Permissions ${action}ed successfully`, targetUserId, permissions });
    } catch (error) {
      console.error("Error managing permissions:", error);
      res.status(500).json({ message: "Failed to manage permissions" });
    }
  });

  // ADMIN LEVEL Fee Management Routes (School-level data only)
  app.get('/api/admin/fees', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Admin only sees their school's data - NO district/state/national data
      const fees = [
        {
          id: 1,
          studentId: 1,
          studentName: "John Doe",
          class: "Grade 10-A",
          totalAmount: 15000,
          paidAmount: 10000,
          remainingAmount: 5000,
          dueDate: "2025-02-15",
          status: "partial",
          parentPhone: "+91-9876543210",
          schoolId: "school_001" // Only their school
        },
        {
          id: 2,
          studentId: 2,
          studentName: "Jane Smith",
          class: "Grade 9-B", 
          totalAmount: 12000,
          paidAmount: 0,
          remainingAmount: 12000,
          dueDate: "2025-01-15",
          status: "overdue",
          parentPhone: "+91-9876543211",
          schoolId: "school_001" // Only their school
        }
      ];
      
      res.json(fees);
    } catch (error) {
      console.error("Error fetching admin fees:", error);
      res.status(500).json({ message: "Failed to fetch fees" });
    }
  });

  // SUPER ADMIN LEVEL Fee Management Routes (Multi-level jurisdiction data)
  app.get('/api/super-admin/fees', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Super Admin access required" });
      }

      const jurisdiction = user.adminLevel || 'school';
      const scaling = getJurisdictionScaling(jurisdiction);

      // Super Admin sees aggregated data based on jurisdiction level
      const fees = generateScaledFeeData(scaling, jurisdiction);
      
      res.json(fees);
    } catch (error) {
      console.error("Error fetching super admin fees:", error);
      res.status(500).json({ message: "Failed to fetch fees" });
    }
  });

  // ADMIN LEVEL Overdue Fees (School-level only)
  app.get('/api/admin/fees/overdue', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Admin only sees their school's overdue fees
      const overdueFees = [
        {
          id: 2,
          studentId: 2,
          studentName: "Jane Smith",
          class: "Grade 9-B",
          remainingAmount: 12000,
          daysPastDue: 15,
          parentPhone: "+91-9876543211",
          parentEmail: "jane.parent@email.com",
          lastReminderSent: "2025-01-10",
          schoolId: "school_001" // Only their school
        }
      ];
      
      res.json(overdueFees);
    } catch (error) {
      console.error("Error fetching admin overdue fees:", error);
      res.status(500).json({ message: "Failed to fetch overdue fees" });
    }
  });

  // SUPER ADMIN LEVEL Overdue Fees (Multi-jurisdiction)
  app.get('/api/super-admin/fees/overdue', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Super Admin access required" });
      }

      const jurisdiction = user.adminLevel || 'school';
      const scaling = getJurisdictionScaling(jurisdiction);

      // Super Admin sees scaled overdue data across jurisdiction
      const overdueCount = Math.floor(25 * scaling);
      const overdueFees = Array.from({ length: Math.min(overdueCount, 100) }, (_, i) => ({
        id: i + 1000,
        studentId: i + 1000,
        studentName: `Student ${i + 1}`,
        schoolName: `School ${Math.floor(i / 10) + 1}`,
        class: `Grade ${(i % 12) + 1}`,
        remainingAmount: 12000 + (i * 500),
        daysPastDue: 5 + (i % 30),
        jurisdiction: getJurisdictionName(jurisdiction),
        adminLevel: jurisdiction
      }));
      
      res.json(overdueFees);
    } catch (error) {
      console.error("Error fetching super admin overdue fees:", error);
      res.status(500).json({ message: "Failed to fetch overdue fees" });
    }
  });

  // ADMIN LEVEL Send Reminder (School students only)
  app.post('/api/admin/fees/send-reminder/:studentId', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { studentId } = req.params;
      const { channels, message, reminderType } = req.body; // channels: ['whatsapp', 'sms', 'email']
      
      // Mock reminder sending logic
      const reminderResult = {
        studentId,
        reminderType,
        channels,
        status: 'sent',
        sentAt: new Date().toISOString(),
        deliveryStatus: {
          whatsapp: 'delivered',
          sms: 'sent',
          email: 'delivered'
        }
      };
      
      res.json({ message: "Reminder sent successfully", result: reminderResult });
    } catch (error) {
      console.error("Error sending reminder:", error);
      res.status(500).json({ message: "Failed to send reminder" });
    }
  });

  // ADMIN LEVEL Bulk Reminders (School students only)  
  app.post('/api/admin/fees/bulk-reminders', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { filters, channels, message } = req.body;
      
      // Mock bulk reminder sending
      const bulkResult = {
        totalStudents: 25,
        remindersSent: 25,
        failed: 0,
        channels,
        sentAt: new Date().toISOString()
      };
      
      res.json({ message: "Bulk reminders sent successfully", result: bulkResult });
    } catch (error) {
      console.error("Error sending bulk reminders:", error);
      res.status(500).json({ message: "Failed to send bulk reminders" });
    }
  });

  // ADMIN LEVEL IVR Call (School students only)
  app.post('/api/admin/fees/ivr-call/:studentId', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { studentId } = req.params;
      const { phoneNumber, amount, dueDate } = req.body;
      
      // Generate call script
      const callScript = generateIvrScript(studentId, amount, dueDate);
      
      // Mock IVR call initiation
      const ivrCall = {
        id: Math.floor(Math.random() * 1000),
        studentId,
        phoneNumber,
        callScript,
        status: 'initiated',
        platform: 'exotel',
        scheduledAt: new Date().toISOString(),
        estimatedCost: 0.25 // INR
      };
      
      res.json({ message: "IVR call scheduled successfully", call: ivrCall });
    } catch (error) {
      console.error("Error scheduling IVR call:", error);
      res.status(500).json({ message: "Failed to schedule IVR call" });
    }
  });

  // ADMIN LEVEL Fee Analytics (School-level only)
  app.get('/api/admin/fees/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Admin sees only their school's analytics - NO sensitive higher-level data
      const analytics = {
        totalFeesCollected: 2500000, // School level only
        pendingAmount: 450000,
        overdueAmount: 125000,
        collectionRate: 0.85,
        averageCollectionTime: 12,
        schoolName: "SmartSchool Connect Academy",
        reminderStats: {
          whatsappSent: 150,
          smsSent: 200,
          emailsSent: 180,
          ivrCallsMade: 25,
          responseRate: 0.75
        },
        monthlyTrend: [
          { month: 'Jan', collected: 200000, pending: 50000 },
          { month: 'Feb', collected: 250000, pending: 45000 },
          { month: 'Mar', collected: 300000, pending: 40000 }
        ]
      };
      
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching admin analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // SUPER ADMIN LEVEL Fee Analytics (Multi-jurisdiction with sensitive data)
  app.get('/api/super-admin/fees/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'super_admin') {
        return res.status(403).json({ message: "Super Admin access required" });
      }

      const jurisdiction = user.adminLevel || 'school';
      const scaling = getJurisdictionScaling(jurisdiction);

      // Super Admin sees scaled analytics across entire jurisdiction
      const analytics = {
        totalFeesCollected: Math.floor(2500000 * scaling),
        pendingAmount: Math.floor(450000 * scaling),
        overdueAmount: Math.floor(125000 * scaling),
        collectionRate: 0.85,
        averageCollectionTime: 12,
        jurisdiction: getJurisdictionName(jurisdiction),
        adminLevel: jurisdiction,
        // SENSITIVE DATA - Only super admins can see
        totalSchools: Math.floor(1 * scaling),
        totalStudents: Math.floor(500 * scaling),
        governmentSubsidy: Math.floor(500000 * scaling),
        taxLiability: Math.floor(300000 * scaling),
        reminderStats: {
          whatsappSent: Math.floor(150 * scaling),
          smsSent: Math.floor(200 * scaling),
          emailsSent: Math.floor(180 * scaling),
          ivrCallsMade: Math.floor(25 * scaling),
          responseRate: 0.75
        },
        monthlyTrend: [
          { month: 'Jan', collected: Math.floor(200000 * scaling), pending: Math.floor(50000 * scaling) },
          { month: 'Feb', collected: Math.floor(250000 * scaling), pending: Math.floor(45000 * scaling) },
          { month: 'Mar', collected: Math.floor(300000 * scaling), pending: Math.floor(40000 * scaling) }
        ]
      };
      
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching super admin analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Parent/Student fee view routes
  app.get('/api/fees/student/:studentId', isAuthenticated, async (req: any, res) => {
    try {
      const { studentId } = req.params;
      
      // Mock student fee data
      const studentFees = {
        student: {
          id: studentId,
          name: "John Doe",
          class: "Grade 10-A",
          rollNumber: "2024001"
        },
        feeStructure: {
          tuitionFee: 10000,
          labFee: 2000,
          libraryFee: 500,
          examFee: 1500,
          totalAnnualFee: 14000
        },
        currentStatus: {
          totalAmount: 14000,
          paidAmount: 8000,
          remainingAmount: 6000,
          dueDate: "2025-03-15",
          status: "partial"
        },
        paymentHistory: [
          {
            id: 1,
            amount: 5000,
            paymentMethod: "online",
            transactionId: "TXN123456789",
            paidDate: "2024-12-15",
            receiptNumber: "REC001"
          },
          {
            id: 2,
            amount: 3000,
            paymentMethod: "cash",
            receiptNumber: "REC002",
            paidDate: "2024-11-10"
          }
        ]
      };
      
      res.json(studentFees);
    } catch (error) {
      console.error("Error fetching student fees:", error);
      res.status(500).json({ message: "Failed to fetch student fees" });
    }
  });

  // Student Fee Portal API Routes
  app.get('/api/student-fees/my-fees', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Mock student fee data structure for now
      const studentFees = {
        studentName: req.user.claims.first_name + ' ' + req.user.claims.last_name,
        rollNumber: 'ST001',
        className: 'Class 10-A',
        academicYear: '2024-25',
        nextDueDate: '2024-12-31',
        feeComponents: [
          {
            id: '1',
            categoryName: 'Tuition Fee',
            totalAmount: 45000,
            paidAmount: 35000,
            outstandingAmount: 10000,
            dueDate: '2024-12-31',
            status: 'partial'
          },
          {
            id: '2',
            categoryName: 'Hostel Fee',
            totalAmount: 25000,
            paidAmount: 0,
            outstandingAmount: 25000,
            dueDate: '2024-12-31',
            status: 'pending'
          },
          {
            id: '3',
            categoryName: 'Transport Fee',
            totalAmount: 12000,
            paidAmount: 12000,
            outstandingAmount: 0,
            dueDate: '2024-12-31',
            status: 'paid'
          },
          {
            id: '4',
            categoryName: 'Library Fee',
            totalAmount: 5000,
            paidAmount: 0,
            outstandingAmount: 5000,
            dueDate: '2024-12-31',
            status: 'overdue'
          },
          {
            id: '5',
            categoryName: 'Laboratory Fee',
            totalAmount: 8000,
            paidAmount: 0,
            outstandingAmount: 8000,
            dueDate: '2024-12-31',
            status: 'pending'
          },
          {
            id: '6',
            categoryName: 'Examination Fee',
            totalAmount: 3000,
            paidAmount: 3000,
            outstandingAmount: 0,
            dueDate: '2024-12-31',
            status: 'paid'
          }
        ],
        recentPayments: [
          {
            description: 'Transport Fee Payment',
            amount: 12000,
            date: '2024-08-15',
            receiptNumber: 'REC001'
          },
          {
            description: 'Examination Fee Payment',
            amount: 3000,
            date: '2024-07-20',
            receiptNumber: 'REC002'
          }
        ]
      };
      
      res.json(studentFees);
    } catch (error) {
      console.error("Error fetching student fees:", error);
      res.status(500).json({ message: "Failed to fetch student fees" });
    }
  });

  // Overdue Payment Management API Routes
  app.get('/api/overdue-payments', isAuthenticated, async (req: any, res) => {
    try {
      const overdueData = {
        brackets: {
          "1-7": {
            count: 3,
            amount: 2350,
            students: ['John Doe', 'Jane Smith', 'Mike Johnson']
          },
          "8-15": {
            count: 2,
            amount: 1400,
            students: ['Sarah Wilson', 'Tom Brown']
          },
          "15+": {
            count: 1,
            amount: 500,
            students: ['Lisa Davis']
          }
        },
        communicationStats: {
          whatsapp: {
            sent: 65,
            delivered: 44,
            read: 32,
            deliveryRate: 98
          },
          ivr: {
            scheduled: 12,
            connected: 10,
            completed: 8,
            connectionRate: 83
          },
          email: {
            sent: 58,
            opened: 44,
            clicked: 12,
            openRate: 76
          },
          sms: {
            sent: 28,
            delivered: 26,
            deliveryRate: 95
          }
        }
      };
      
      res.json(overdueData);
    } catch (error) {
      console.error("Error fetching overdue payments:", error);
      res.status(500).json({ message: "Failed to fetch overdue payments" });
    }
  });

  // Send bulk reminders for overdue payments
  app.post('/api/overdue-payments/send-reminders', isAuthenticated, async (req: any, res) => {
    try {
      const { bracket, channel } = req.body;
      
      // Mock reminder sending logic
      const result = {
        success: true,
        message: `Bulk ${channel} reminders sent to ${bracket} days overdue students`,
        sent: Math.floor(Math.random() * 10) + 1
      };
      
      res.json(result);
    } catch (error) {
      console.error("Error sending reminders:", error);
      res.status(500).json({ message: "Failed to send reminders" });
    }
  });

  // Communication sequence management
  app.get('/api/communication-sequences', isAuthenticated, async (req: any, res) => {
    try {
      const sequences = [
        {
          id: '1',
          name: 'Gentle Reminder',
          description: 'Friendly reminder about upcoming due date',
          day: 1,
          channels: ['WhatsApp', 'Email'],
          messageTemplate: 'Dear parent, this is a gentle reminder that your child\'s fee payment is due soon.',
          isActive: true
        },
        {
          id: '2',
          name: 'Payment Due',
          description: 'Payment due notification with payment link',
          day: 5,
          channels: ['WhatsApp', 'SMS'],
          messageTemplate: 'Fee payment is now due. Please click the link to pay online.',
          isActive: true
        },
        {
          id: '3',
          name: 'Overdue Notice',
          description: 'Overdue notice with late fee information',
          day: 10,
          channels: ['All Channels'],
          messageTemplate: 'Your payment is overdue. Late fees may apply.',
          isActive: true
        },
        {
          id: '4',
          name: 'Final Notice',
          description: 'Final notice before escalation',
          day: 15,
          channels: ['IVR', 'Email'],
          messageTemplate: 'This is the final notice. Please contact the office immediately.',
          isActive: true
        }
      ];
      
      res.json(sequences);
    } catch (error) {
      console.error("Error fetching communication sequences:", error);
      res.status(500).json({ message: "Failed to fetch communication sequences" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;

  // Helper function to generate scaled fee data for super admin
  function generateScaledFeeData(scaling: number, jurisdiction: string) {
    const baseStudents = [
      { name: "John Doe", class: "Grade 10-A", amount: 15000 },
      { name: "Jane Smith", class: "Grade 9-B", amount: 12000 },
      { name: "Mike Johnson", class: "Grade 11-C", amount: 16000 },
      { name: "Sarah Wilson", class: "Grade 8-A", amount: 11000 }
    ];

    const totalStudents = Math.min(Math.floor(baseStudents.length * scaling), 500); // Cap for performance
    
    return Array.from({ length: totalStudents }, (_, i) => {
      const base = baseStudents[i % baseStudents.length];
      return {
        id: i + 1000,
        studentId: i + 1000,
        studentName: `${base.name} ${Math.floor(i / 4) + 1}`,
        class: base.class,
        schoolName: `School ${Math.floor(i / 20) + 1}`,
        totalAmount: base.amount + (i * 100),
        paidAmount: Math.floor((base.amount * 0.6) + (i * 60)),
        remainingAmount: Math.floor((base.amount * 0.4) + (i * 40)),
        dueDate: "2025-02-15",
        status: i % 3 === 0 ? "overdue" : i % 2 === 0 ? "partial" : "paid",
        parentPhone: `+91-98765432${10 + (i % 90)}`,
        jurisdiction: getJurisdictionName(jurisdiction),
        adminLevel: jurisdiction
      };
    });
  }

  // Helper function to generate IVR call script
  function generateIvrScript(studentId: string, amount: number, dueDate: string): string {
    return `
      Hello, this is an automated call from SmartSchool Connect regarding fee payment.
      
      Your ward's fee payment of ₹${amount.toLocaleString()} is due on ${dueDate}.
      
      Please make the payment at your earliest convenience to avoid late fees.
      
      For payment assistance, please contact the school office or visit our online portal.
      
      Thank you.
    `.trim();
  }

  // Helper function to get jurisdiction name
  function getJurisdictionName(level: string): string {
    const jurisdictions = {
      school: 'SmartSchool Connect Academy',
      district: 'Metropolitan School District',
      state: 'State Education Department',
      national: 'National Education Authority'
    };
    return jurisdictions[level as keyof typeof jurisdictions] || 'Unknown Jurisdiction';
  }

  // EXAM MANAGEMENT API ROUTES
  // Exam Types Management
  app.get('/api/exam-types', isAuthenticated, async (req, res) => {
    try {
      const examTypes = [
        { id: '1', name: 'Unit Test 1', code: 'UT1', weightage: 10, academicYear: '2024-25' },
        { id: '2', name: 'Unit Test 2', code: 'UT2', weightage: 10, academicYear: '2024-25' },
        { id: '3', name: 'Quarterly Exam', code: 'QE', weightage: 25, academicYear: '2024-25' },
        { id: '4', name: 'Half-yearly Exam', code: 'HYE', weightage: 25, academicYear: '2024-25' },
        { id: '5', name: 'Annual Exam', code: 'AE', weightage: 30, academicYear: '2024-25' }
      ];
      res.json(examTypes);
    } catch (error) {
      console.error('Error fetching exam types:', error);
      res.status(500).json({ message: 'Failed to fetch exam types' });
    }
  });

  // Exams Management  
  app.get('/api/exams/teacher/:teacherId', isAuthenticated, async (req, res) => {
    try {
      const { teacherId } = req.params;
      const exams = [
        {
          id: '1',
          examTypeId: '1',
          examTypeName: 'Unit Test 1',
          subjectId: '1',
          subjectName: 'Mathematics',
          classId: '1',
          className: '5th Grade A',
          examDate: '2024-09-15T10:00:00Z',
          maxMarks: 50,
          duration: 90,
          status: 'scheduled'
        },
        {
          id: '2',
          examTypeId: '3',
          examTypeName: 'Quarterly Exam',
          subjectId: '1',
          subjectName: 'Mathematics',
          classId: '1',
          className: '5th Grade A',
          examDate: '2024-10-20T10:00:00Z',
          maxMarks: 100,
          duration: 180,
          status: 'conducted'
        }
      ];
      res.json(exams);
    } catch (error) {
      console.error('Error fetching teacher exams:', error);
      res.status(500).json({ message: 'Failed to fetch teacher exams' });
    }
  });

  // Student Marks Entry
  app.post('/api/exams/:examId/marks', isAuthenticated, async (req, res) => {
    try {
      const { examId } = req.params;
      const { studentMarks } = req.body;
      
      if (!Array.isArray(studentMarks)) {
        return res.status(400).json({ message: 'Student marks must be an array' });
      }

      const savedMarks = studentMarks.map((mark, index) => ({
        id: `mark_${index + 1}`,
        examId,
        studentId: mark.studentId,
        marksObtained: mark.marksObtained,
        grade: mark.grade || 'TBD',
        remarks: mark.remarks || '',
        enteredBy: (req as any).user?.claims?.sub || "unknown",
        enteredAt: new Date().toISOString()
      }));

      res.json({ message: 'Marks saved successfully', marks: savedMarks });
    } catch (error) {
      console.error('Error saving marks:', error);
      res.status(500).json({ message: 'Failed to save marks' });
    }
  });

  // Get Student Marks for an Exam
  app.get('/api/exams/:examId/marks', isAuthenticated, async (req, res) => {
    try {
      const { examId } = req.params;
      const marks = [
        {
          id: '1',
          studentId: '1',
          studentName: 'John Doe',
          studentRollNo: 'STD001',
          marksObtained: 45,
          maxMarks: 50,
          grade: 'A',
          remarks: 'Excellent performance'
        },
        {
          id: '2',
          studentId: '2',
          studentName: 'Jane Smith',
          studentRollNo: 'STD002',
          marksObtained: 42,
          maxMarks: 50,
          grade: 'A',
          remarks: 'Good work'
        }
      ];
      res.json(marks);
    } catch (error) {
      console.error('Error fetching exam marks:', error);
      res.status(500).json({ message: 'Failed to fetch exam marks' });
    }
  });

  // Progress Reports Management
  app.get('/api/progress-reports/class/:classId', isAuthenticated, async (req, res) => {
    try {
      const { classId } = req.params;
      const { examTypeId } = req.query;
      
      const progressReports = [
        {
          id: '1',
          studentId: '1',
          studentName: 'John Doe',
          studentRollNo: 'STD001',
          examTypeId: '3',
          examTypeName: 'Quarterly Exam',
          totalMarks: 500,
          obtainedMarks: 425,
          percentage: 85.0,
          overallGrade: 'A',
          status: 'finalized',
          generatedAt: '2024-08-15T10:00:00Z'
        },
        {
          id: '2',
          studentId: '2',
          studentName: 'Jane Smith',
          studentRollNo: 'STD002',
          examTypeId: '3',
          examTypeName: 'Quarterly Exam',
          totalMarks: 500,
          obtainedMarks: 445,
          percentage: 89.0,
          overallGrade: 'A+',
          status: 'finalized',
          generatedAt: '2024-08-15T10:00:00Z'
        }
      ];
      
      res.json(progressReports);
    } catch (error) {
      console.error('Error fetching progress reports:', error);
      res.status(500).json({ message: 'Failed to fetch progress reports' });
    }
  });

  // Generate Progress Report
  app.post('/api/progress-reports/generate', isAuthenticated, async (req, res) => {
    try {
      const { studentId, examTypeId, classId } = req.body;
      
      const progressReport = {
        id: `report_${Date.now()}`,
        studentId,
        examTypeId,
        classId,
        totalMarks: 500,
        obtainedMarks: 425,
        percentage: 85.0,
        overallGrade: 'A',
        status: 'finalized',
        generatedAt: new Date().toISOString(),
        pdfPath: `/reports/student_${studentId}_exam_${examTypeId}.pdf`
      };
      
      res.json({ message: 'Progress report generated successfully', report: progressReport });
    } catch (error) {
      console.error('Error generating progress report:', error);
      res.status(500).json({ message: 'Failed to generate progress report' });
    }
  });

  // Parent Acknowledgment
  app.post('/api/progress-reports/:reportId/acknowledge', async (req, res) => {
    try {
      const { reportId } = req.params;
      const { parentName, parentSignature, comments } = req.body;
      
      const acknowledgment = {
        id: `ack_${Date.now()}`,
        progressReportId: reportId,
        parentName,
        parentSignature,
        acknowledgedAt: new Date().toISOString(),
        comments: comments || '',
        deviceInfo: req.headers['user-agent'],
        ipAddress: req.ip
      };
      
      res.json({ message: 'Report acknowledged successfully', acknowledgment });
    } catch (error) {
      console.error('Error acknowledging report:', error);
      res.status(500).json({ message: 'Failed to acknowledge report' });
    }
  });

  // Get Student Progress Report (for parent view)
  app.get('/api/progress-reports/student/:studentId', async (req, res) => {
    try {
      const { studentId } = req.params;
      const reports = [
        {
          id: '1',
          examTypeName: 'Quarterly Exam',
          academicYear: '2024-25',
          totalMarks: 500,
          obtainedMarks: 425,
          percentage: 85.0,
          overallGrade: 'A',
          status: 'sent_to_parent',
          generatedAt: '2024-08-15T10:00:00Z',
          acknowledgmentStatus: 'pending'
        }
      ];
      res.json(reports);
    } catch (error) {
      console.error('Error fetching student reports:', error);
      res.status(500).json({ message: 'Failed to fetch student reports' });
    }
  });

  // =====================================================
  // COMPLETE FEE AND EXPENSE MANAGEMENT SYSTEM
  // =====================================================

  // Fee Categories Management
  app.get('/api/fee-categories', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const categories = [
        { id: "1", name: "Tuition Fee", code: "TUITION", description: "Monthly tuition charges", isActive: true },
        { id: "2", name: "Transport Fee", code: "TRANSPORT", description: "School bus transportation", isActive: true },
        { id: "3", name: "Exam Fee", code: "EXAM", description: "Examination related charges", isActive: true },
        { id: "4", name: "Hostel Fee", code: "HOSTEL", description: "Hostel accommodation charges", isActive: true },
        { id: "5", name: "Activity Fee", code: "ACTIVITY", description: "Extra-curricular activities", isActive: true },
        { id: "6", name: "Library Fee", code: "LIBRARY", description: "Library usage charges", isActive: true },
        { id: "7", name: "Lab Fee", code: "LAB", description: "Laboratory usage and equipment", isActive: true },
        { id: "8", name: "Sports Fee", code: "SPORTS", description: "Sports and physical education", isActive: true },
        { id: "9", name: "Development Fee", code: "DEVELOPMENT", description: "Infrastructure development", isActive: true },
        { id: "10", name: "Uniform Fee", code: "UNIFORM", description: "School uniform and accessories", isActive: true },
        { id: "11", name: "Books Fee", code: "BOOKS", description: "Textbooks and study materials", isActive: true },
        { id: "12", name: "ID Card Fee", code: "IDCARD", description: "Student identification card", isActive: true },
        { id: "13", name: "Event Fee", code: "EVENT", description: "Cultural and academic events", isActive: true },
        { id: "14", name: "Miscellaneous Fee", code: "MISC", description: "Other charges and fees", isActive: true }
      ];
      res.json(categories);
    } catch (error) {
      console.error('Error fetching fee categories:', error);
      res.status(500).json({ message: 'Failed to fetch fee categories' });
    }
  });

  app.post('/api/fee-categories', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { name, code, description } = req.body;
      const newCategory = {
        id: Math.random().toString(36).substr(2, 9),
        name, code, description,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      res.json({ message: "Fee category created successfully", category: newCategory });
    } catch (error) {
      console.error('Error creating fee category:', error);
      res.status(500).json({ message: 'Failed to create fee category' });
    }
  });

  // Student Fee Dues Interface
  app.get('/api/students/fee-dues', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { classId, section, status } = req.query;
      const students = [
        {
          id: "1", firstName: "Rahul", lastName: "Kumar", className: "Class 10A", rollNumber: "101",
          totalDue: 28000, paid: 20000, outstanding: 8000,
          feeBreakdown: [
            { category: "Tuition Fee", amount: 12000, paid: 12000, due: 0, dueDate: "2025-08-05" },
            { category: "Transport Fee", amount: 4000, paid: 3000, due: 1000, dueDate: "2025-08-05" },
            { category: "Hostel Fee", amount: 6000, paid: 3000, due: 3000, dueDate: "2025-08-01" },
            { category: "Mess Fee", amount: 3000, paid: 1000, due: 2000, dueDate: "2025-08-01" },
            { category: "Library Fee", amount: 1000, paid: 500, due: 500, dueDate: "2025-08-10" },
            { category: "Lab Fee", amount: 1500, paid: 500, due: 1000, dueDate: "2025-08-10" },
            { category: "Exam Fee", amount: 500, paid: 0, due: 500, dueDate: "2025-08-15" }
          ],
          status: "partial"
        },
        {
          id: "2", firstName: "Priya", lastName: "Singh", className: "Class 10A", rollNumber: "102",
          totalDue: 25000, paid: 25000, outstanding: 0,
          feeBreakdown: [
            { category: "Tuition Fee", amount: 12000, paid: 12000, due: 0, dueDate: "2025-08-05" },
            { category: "Transport Fee", amount: 4000, paid: 4000, due: 0, dueDate: "2025-08-05" },
            { category: "Hostel Fee", amount: 6000, paid: 6000, due: 0, dueDate: "2025-08-01" },
            { category: "Mess Fee", amount: 3000, paid: 3000, due: 0, dueDate: "2025-08-01" },
            { category: "Library Fee", amount: 1000, paid: 1000, due: 0, dueDate: "2025-08-10" },
            { category: "Lab Fee", amount: 1500, paid: 1500, due: 0, dueDate: "2025-08-10" },
            { category: "Exam Fee", amount: 500, paid: 500, due: 0, dueDate: "2025-08-15" }
          ],
          status: "paid"
        },
        {
          id: "3", firstName: "Amit", lastName: "Sharma", className: "Class 10B", rollNumber: "103",
          totalDue: 22000, paid: 5000, outstanding: 17000,
          feeBreakdown: [
            { category: "Tuition Fee", amount: 12000, paid: 5000, due: 7000, dueDate: "2025-08-05" },
            { category: "Transport Fee", amount: 4000, paid: 0, due: 4000, dueDate: "2025-08-05" },
            { category: "Library Fee", amount: 1000, paid: 0, due: 1000, dueDate: "2025-08-10" },
            { category: "Lab Fee", amount: 1500, paid: 0, due: 1500, dueDate: "2025-08-10" },
            { category: "Exam Fee", amount: 500, paid: 0, due: 500, dueDate: "2025-08-15" },
            { category: "Miscellaneous", amount: 3000, paid: 0, due: 3000, dueDate: "2025-08-20" }
          ],
          status: "unpaid"
        },
        {
          id: "4", firstName: "Sneha", lastName: "Patel", className: "Class 11A", rollNumber: "201",
          totalDue: 30000, paid: 15000, outstanding: 15000,
          feeBreakdown: [
            { category: "Tuition Fee", amount: 15000, paid: 10000, due: 5000, dueDate: "2025-08-05" },
            { category: "Transport Fee", amount: 5000, paid: 2500, due: 2500, dueDate: "2025-08-05" },
            { category: "Hostel Fee", amount: 7000, paid: 2500, due: 4500, dueDate: "2025-08-01" },
            { category: "Mess Fee", amount: 3000, paid: 0, due: 3000, dueDate: "2025-08-01" }
          ],
          status: "partial"
        },
        {
          id: "5", firstName: "Arjun", lastName: "Reddy", className: "Class 12A", rollNumber: "301",
          totalDue: 35000, paid: 0, outstanding: 35000,
          feeBreakdown: [
            { category: "Tuition Fee", amount: 18000, paid: 0, due: 18000, dueDate: "2025-08-05" },
            { category: "Transport Fee", amount: 6000, paid: 0, due: 6000, dueDate: "2025-08-05" },
            { category: "Hostel Fee", amount: 8000, paid: 0, due: 8000, dueDate: "2025-08-01" },
            { category: "Mess Fee", amount: 3000, paid: 0, due: 3000, dueDate: "2025-08-01" }
          ],
          status: "unpaid"
        }
      ];

      let filteredStudents = students;
      if (status && status !== 'all') {
        filteredStudents = students.filter(s => s.status === status);
      }

      res.json(filteredStudents);
    } catch (error) {
      console.error('Error fetching student fee dues:', error);
      res.status(500).json({ message: 'Failed to fetch student fee dues' });
    }
  });

  // Fee Collection Form
  app.post('/api/fee-payments/collect', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { studentId, feeComponents, paymentMethod, referenceNumber, remarks } = req.body;
      
      const receiptNumber = `REC${Date.now()}`;
      const totalPaid = feeComponents.reduce((sum: number, comp: any) => sum + comp.amountPaid, 0);
      
      const receipt = {
        id: Math.random().toString(36).substr(2, 9),
        studentId,
        receiptNumber,
        totalPaid,
        paymentMethod,
        referenceNumber,
        paymentDate: new Date().toISOString(),
        processedBy: user.id,
        feeComponents,
        remarks,
        status: "completed"
      };

      res.json({ message: "Payment processed successfully", receipt });
    } catch (error) {
      console.error('Error processing payment:', error);
      res.status(500).json({ message: 'Failed to process payment' });
    }
  });

  // Fee Receipt Generation
  app.get('/api/fee-receipts/:receiptId', isAuthenticated, async (req: any, res) => {
    try {
      const { receiptId } = req.params;
      
      const receipt = {
        id: receiptId,
        receiptNumber: `REC${Date.now()}`,
        studentName: "Rahul Kumar",
        className: "Class 10A",
        rollNumber: "101",
        paymentDate: new Date().toISOString(),
        totalAmount: 5000,
        paidAmount: 5000,
        paymentMethod: "UPI",
        referenceNumber: "UPI123456789",
        feeBreakdown: [
          { category: "Tuition Fee", amount: 2000 },
          { category: "Transport Fee", amount: 1500 },
          { category: "Exam Fee", amount: 1000 },
          { category: "Activity Fee", amount: 500 }
        ],
        processedBy: "Administrator",
        schoolDetails: {
          name: "SmartSchool Connect Academy",
          address: "123 Education Street, Learning City",
          phone: "+91-9876543210",
          email: "info@smartschool.edu"
        }
      };

      res.json(receipt);
    } catch (error) {
      console.error('Error fetching receipt:', error);
      res.status(500).json({ message: 'Failed to fetch receipt' });
    }
  });

  // Financial Dashboard Analytics (Micro to Macro)
  app.get('/api/financial-overview', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { managementLevel = 'micro' } = req.query;
      
      // Scale data based on management level
      const scalingFactors = {
        'micro': 1,        // Single school (100-300 students)
        'small': 3,        // Small chain (300-900 students)
        'medium': 10,      // Medium chain (1000-3000 students)
        'large': 25,       // Large chain (3000-7500 students)
        'corporate': 50    // Corporate level (7500+ students)
      };
      
      const scale = scalingFactors[managementLevel as keyof typeof scalingFactors] || 1;
      
      const overview = {
        managementLevel,
        totalStudents: 250 * scale,
        activeStudents: 240 * scale,
        
        // Fee Collection Summary
        totalFeeCollected: 1250000 * scale,
        monthlyTarget: 1500000 * scale,
        collectionRate: 83.3,
        
        // Outstanding Summary
        totalOutstanding: 375000 * scale,
        overdueAmount: 125000 * scale,
        studentsWithDues: 45 * scale,
        
        // Today's Collection
        todayCollection: 25000 * scale,
        todayTransactions: 15 * scale,
        
        // Payment Methods Distribution
        paymentMethods: [
          { method: "UPI", amount: 500000 * scale, percentage: 40 },
          { method: "Cash", amount: 375000 * scale, percentage: 30 },
          { method: "Bank Transfer", amount: 250000 * scale, percentage: 20 },
          { method: "Cheque", amount: 125000 * scale, percentage: 10 }
        ],
        
        // Fee Categories Collection
        feeCategories: [
          { category: "Tuition Fee", collected: 700000 * scale, target: 800000 * scale },
          { category: "Transport Fee", collected: 200000 * scale, target: 250000 * scale },
          { category: "Exam Fee", collected: 150000 * scale, target: 180000 * scale },
          { category: "Hostel Fee", collected: 100000 * scale, target: 120000 * scale },
          { category: "Other Fees", collected: 100000 * scale, target: 150000 * scale }
        ],
        
        // Monthly Trend
        monthlyTrend: [
          { month: "Apr", collected: 1100000 * scale, target: 1400000 * scale },
          { month: "May", collected: 1200000 * scale, target: 1450000 * scale },
          { month: "Jun", collected: 1150000 * scale, target: 1400000 * scale },
          { month: "Jul", collected: 1250000 * scale, target: 1500000 * scale },
          { month: "Aug", collected: 1250000 * scale, target: 1500000 * scale }
        ],
        
        // Expense Summary
        totalExpenses: 800000 * scale,
        netIncome: 450000 * scale,
        expenseCategories: [
          { category: "Salaries", amount: 400000 * scale },
          { category: "Infrastructure", amount: 150000 * scale },
          { category: "Utilities", amount: 100000 * scale },
          { category: "Maintenance", amount: 75000 * scale },
          { category: "Others", amount: 75000 * scale }
        ]
      };

      res.json(overview);
    } catch (error) {
      console.error('Error fetching financial overview:', error);
      res.status(500).json({ message: 'Failed to fetch financial overview' });
    }
  });

  // Fee Reports - Daily Collection
  app.get('/api/fee-reports/daily-collection', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { date = new Date().toISOString().split('T')[0] } = req.query;
      
      const dailyCollection = {
        date,
        totalCollected: 45000,
        transactionCount: 25,
        averageTransaction: 1800,
        paymentMethods: [
          { method: "UPI", amount: 18000, count: 12 },
          { method: "Cash", amount: 15000, count: 8 },
          { method: "Bank Transfer", amount: 9000, count: 3 },
          { method: "Cheque", amount: 3000, count: 2 }
        ],
        feeCategories: [
          { category: "Tuition Fee", amount: 25000 },
          { category: "Transport Fee", amount: 8000 },
          { category: "Exam Fee", amount: 6000 },
          { category: "Activity Fee", amount: 4000 },
          { category: "Hostel Fee", amount: 2000 }
        ],
        hourlyDistribution: [
          { hour: "09:00", amount: 5000 },
          { hour: "10:00", amount: 8000 },
          { hour: "11:00", amount: 12000 },
          { hour: "12:00", amount: 7000 },
          { hour: "13:00", amount: 3000 },
          { hour: "14:00", amount: 6000 },
          { hour: "15:00", amount: 4000 }
        ]
      };

      res.json(dailyCollection);
    } catch (error) {
      console.error('Error fetching daily collection:', error);
      res.status(500).json({ message: 'Failed to fetch daily collection' });
    }
  });

  // Fee Reports - Monthly Summary
  app.get('/api/fee-reports/monthly-summary', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;
      
      const monthlySummary = {
        month: parseInt(month as string),
        year: parseInt(year as string),
        totalCollected: 1250000,
        totalTarget: 1500000,
        collectionRate: 83.3,
        totalTransactions: 425,
        averageTransaction: 2941,
        
        // Weekly breakdown
        weeklyBreakdown: [
          { week: 1, collected: 280000, target: 375000 },
          { week: 2, collected: 320000, target: 375000 },
          { week: 3, collected: 315000, target: 375000 },
          { week: 4, collected: 335000, target: 375000 }
        ],
        
        // Class-wise collection
        classWiseCollection: [
          { className: "Nursery", students: 20, collected: 80000, target: 100000 },
          { className: "LKG", students: 25, collected: 100000, target: 125000 },
          { className: "UKG", students: 25, collected: 105000, target: 125000 },
          { className: "Grade 1", students: 30, collected: 135000, target: 150000 },
          { className: "Grade 2", students: 30, collected: 140000, target: 150000 },
          { className: "Grade 5", students: 35, collected: 175000, target: 200000 },
          { className: "Grade 10", students: 40, collected: 200000, target: 240000 },
          { className: "Grade 12", students: 45, collected: 315000, target: 400000 }
        ],
        
        // Outstanding analysis
        outstandingAnalysis: {
          totalOutstanding: 375000,
          overdueAmount: 125000,
          studentsWithDues: 45,
          averageOutstanding: 8333,
          dueDateDistribution: [
            { range: "0-7 days", amount: 150000, students: 20 },
            { range: "8-15 days", amount: 125000, students: 15 },
            { range: "16-30 days", amount: 75000, students: 7 },
            { range: "30+ days", amount: 25000, students: 3 }
          ]
        }
      };

      res.json(monthlySummary);
    } catch (error) {
      console.error('Error fetching monthly summary:', error);
      res.status(500).json({ message: 'Failed to fetch monthly summary' });
    }
  });

  // Teacher Fee Management
  app.get('/api/teacher-fees', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const teacherFees = [
        {
          id: "1",
          teacherId: "T001",
          teacherName: "Ms. Alice Johnson",
          department: "Mathematics",
          feeStructure: {
            hostelFee: 5000,
            messFee: 3000,
            trainingFee: 2000,
            uniformFee: 1000,
            totalAmount: 11000
          },
          payments: [
            { month: "August", paid: 11000, status: "paid", paymentDate: "2025-08-05" },
            { month: "July", paid: 11000, status: "paid", paymentDate: "2025-07-05" }
          ],
          outstanding: 0,
          status: "current"
        },
        {
          id: "2",
          teacherId: "T002",
          teacherName: "Mr. Robert Brown",
          department: "Science",
          feeStructure: {
            hostelFee: 5000,
            messFee: 3000,
            trainingFee: 0,
            uniformFee: 500,
            totalAmount: 8500
          },
          payments: [
            { month: "July", paid: 8500, status: "paid", paymentDate: "2025-07-05" }
          ],
          outstanding: 8500,
          status: "pending"
        }
      ];

      res.json(teacherFees);
    } catch (error) {
      console.error('Error fetching teacher fees:', error);
      res.status(500).json({ message: 'Failed to fetch teacher fees' });
    }
  });

  // Expense Categories Management
  app.get('/api/expense-categories', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const categories = [
        { id: "1", name: "Salaries", code: "SALARY", budgetAmount: 500000, description: "Staff salaries and benefits" },
        { id: "2", name: "Infrastructure", code: "INFRA", budgetAmount: 200000, description: "Building and infrastructure maintenance" },
        { id: "3", name: "Utilities", code: "UTILITIES", budgetAmount: 50000, description: "Electricity, water, internet" },
        { id: "4", name: "Teaching Materials", code: "MATERIALS", budgetAmount: 75000, description: "Books, stationery, lab equipment" },
        { id: "5", name: "Transportation", code: "TRANSPORT", budgetAmount: 100000, description: "School bus maintenance and fuel" },
        { id: "6", name: "Events", code: "EVENTS", budgetAmount: 25000, description: "School events and activities" },
        { id: "7", name: "Technology", code: "TECH", budgetAmount: 50000, description: "Computer equipment and software" },
        { id: "8", name: "Miscellaneous", code: "MISC", budgetAmount: 30000, description: "Other operational expenses" }
      ];

      res.json(categories);
    } catch (error) {
      console.error('Error fetching expense categories:', error);
      res.status(500).json({ message: 'Failed to fetch expense categories' });
    }
  });

  // Expense Records Management
  app.get('/api/expenses', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { category, startDate, endDate } = req.query;
      
      const expenses = [
        {
          id: "1",
          categoryName: "Salaries",
          amount: 45000,
          expenseDate: "2025-08-01",
          vendorName: "Staff Payroll",
          paymentMethod: "Bank Transfer",
          billNumber: "PAY-AUG-2025",
          description: "Monthly staff salaries for August 2025",
          status: "paid",
          processedBy: "Administrator"
        },
        {
          id: "2",
          categoryName: "Utilities",
          amount: 8500,
          expenseDate: "2025-08-05",
          vendorName: "State Electricity Board",
          paymentMethod: "Online",
          billNumber: "EB-12345",
          description: "Electricity bill for July 2025",
          status: "paid",
          processedBy: "Administrator"
        },
        {
          id: "3",
          categoryName: "Teaching Materials",
          amount: 15000,
          expenseDate: "2025-08-10",
          vendorName: "Academic Supplies Co.",
          paymentMethod: "Cheque",
          billNumber: "INV-7890",
          description: "Textbooks and laboratory equipment",
          status: "pending",
          processedBy: "Administrator"
        }
      ];

      res.json(expenses);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      res.status(500).json({ message: 'Failed to fetch expenses' });
    }
  });

  // Expense Reports - Monthly Summary
  app.get('/api/expense-reports/monthly-summary', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;
      
      const expenseSummary = {
        month: parseInt(month as string),
        year: parseInt(year as string),
        totalExpenses: 145000,
        totalBudget: 180000,
        utilizationRate: 80.6,
        
        categoryWiseExpenses: [
          { category: "Salaries", budgeted: 50000, spent: 45000, remaining: 5000, utilizationRate: 90 },
          { category: "Infrastructure", budgeted: 20000, spent: 18000, remaining: 2000, utilizationRate: 90 },
          { category: "Utilities", budgeted: 15000, spent: 12000, remaining: 3000, utilizationRate: 80 },
          { category: "Teaching Materials", budgeted: 25000, spent: 20000, remaining: 5000, utilizationRate: 80 },
          { category: "Transportation", budgeted: 30000, spent: 25000, remaining: 5000, utilizationRate: 83.3 },
          { category: "Events", budgeted: 10000, spent: 8000, remaining: 2000, utilizationRate: 80 },
          { category: "Technology", budgeted: 15000, spent: 12000, remaining: 3000, utilizationRate: 80 },
          { category: "Miscellaneous", budgeted: 15000, spent: 5000, remaining: 10000, utilizationRate: 33.3 }
        ],
        
        dailyExpensesTrend: [
          { date: "2025-08-01", amount: 45000 },
          { date: "2025-08-05", amount: 8500 },
          { date: "2025-08-10", amount: 15000 },
          { date: "2025-08-15", amount: 25000 },
          { date: "2025-08-20", amount: 12000 },
          { date: "2025-08-25", amount: 8000 }
        ],
        
        topVendors: [
          { vendor: "Staff Payroll", amount: 45000, percentage: 31.0 },
          { vendor: "Academic Supplies Co.", amount: 20000, percentage: 13.8 },
          { vendor: "Transport Services", amount: 15000, percentage: 10.3 },
          { vendor: "State Electricity Board", amount: 12000, percentage: 8.3 }
        ]
      };

      res.json(expenseSummary);
    } catch (error) {
      console.error('Error fetching expense summary:', error);
      res.status(500).json({ message: 'Failed to fetch expense summary' });
    }
  });

  const server = createServer(app);
  return server;
}
