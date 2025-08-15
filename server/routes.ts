import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { updateUserRole } from "./roleManager";
import { insertAssignmentSchema, insertAttendanceSchema, insertAnnouncementSchema } from "@shared/schema";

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

  // Student API endpoints
  app.get('/api/students', isAuthenticated, async (req, res) => {
    try {
      const students = [
        { id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@school.com', grade: 'A', classSize: 30 },
        { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@school.com', grade: 'B+', classSize: 28 }
      ];
      res.json(students);
    } catch (error) {
      console.error('Error fetching students:', error);
      res.status(500).json({ message: 'Failed to fetch students' });
    }
  });

  app.get('/api/students/user/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const currentUserId = req.user?.claims?.sub;
      
      console.log(`Student lookup: requested=${userId}, current=${currentUserId}`);
      
      // Mock student data based on user ID
      const student = {
        id: 1,
        userId: userId,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@school.com',
        grade: 'A',
        classSize: 30,
        enrollmentDate: new Date().toISOString()
      };
      res.json(student);
    } catch (error) {
      console.error('Error fetching student:', error);
      res.status(500).json({ message: 'Failed to fetch student' });
    }
  });

  // Teacher API endpoints
  app.get('/api/teachers', isAuthenticated, async (req, res) => {
    try {
      const teachers = [
        { id: 1, firstName: 'Alice', lastName: 'Johnson', email: 'alice.johnson@school.com', subject: 'Mathematics' },
        { id: 2, firstName: 'Bob', lastName: 'Wilson', email: 'bob.wilson@school.com', subject: 'Science' }
      ];
      res.json(teachers);
    } catch (error) {
      console.error('Error fetching teachers:', error);
      res.status(500).json({ message: 'Failed to fetch teachers' });
    }
  });

  app.get('/api/teachers/user/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const currentUserId = req.user?.claims?.sub;
      
      console.log(`Teacher lookup: requested=${userId}, current=${currentUserId}`);
      
      // Mock teacher data based on user ID
      const teacher = {
        id: 1,
        userId: userId,
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice.johnson@school.com',
        subject: 'Mathematics',
        department: 'STEM',
        experience: 5
      };
      res.json(teacher);
    } catch (error) {
      console.error('Error fetching teacher:', error);
      res.status(500).json({ message: 'Failed to fetch teacher' });
    }
  });

  app.get('/api/teachers/:teacherId/classes', isAuthenticated, async (req, res) => {
    try {
      const { teacherId } = req.params;
      const classes = [
        { 
          id: 1, 
          name: 'Mathematics 101', 
          subject: 'Mathematics', 
          studentsCount: 25, 
          attendanceRate: 92,
          schedule: 'Mon, Wed, Fri 10:00 AM'
        },
        { 
          id: 2, 
          name: 'Algebra Advanced', 
          subject: 'Mathematics', 
          studentsCount: 18, 
          attendanceRate: 88,
          schedule: 'Tue, Thu 2:00 PM'
        }
      ];
      res.json(classes);
    } catch (error) {
      console.error('Error fetching teacher classes:', error);
      res.status(500).json({ message: 'Failed to fetch teacher classes' });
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
      const assignments = [
        {
          id: 1,
          title: 'Math Quiz 1',
          description: 'Basic algebra quiz',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          submissions: 15,
          totalStudents: 25,
          maxGrade: 100
        }
      ];
      res.json(assignments);
    } catch (error) {
      console.error('Error fetching teacher assignments:', error);
      res.status(500).json({ message: 'Failed to fetch teacher assignments' });
    }
  });

  app.get('/api/assignments/teacher/:teacherId/upcoming', isAuthenticated, async (req, res) => {
    try {
      const { teacherId } = req.params;
      const upcomingAssignments = [
        {
          id: 1,
          title: 'Math Quiz 1',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending'
        }
      ];
      res.json(upcomingAssignments);
    } catch (error) {
      console.error('Error fetching upcoming assignments:', error);
      res.status(500).json({ message: 'Failed to fetch upcoming assignments' });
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

      // Mock payment statistics for super admin
      const paymentStats = {
        totalRevenue: 125000,
        monthlyRevenue: 15000,
        pendingAmount: 8500,
        overdueAmount: 2300,
        paidStudents: 85,
        totalStudents: 100,
        paymentRate: 0.85
      };
      
      res.json(paymentStats);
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

      // Mock user statistics for admin/super admin
      const userStats = {
        totalUsers: 150,
        activeUsers: 142,
        verifiedUsers: 138,
        inactiveUsers: 8,
        admins: 3,
        teachers: 15,
        students: 132
      };
      
      res.json(userStats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
