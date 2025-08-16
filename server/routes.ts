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
          name: '10th Standard', 
          subject: 'Mathematics', 
          studentsCount: 25, 
          attendanceRate: 92,
          schedule: 'Mon, Wed, Fri 10:00 AM'
        },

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
          schoolId: user.schoolId // Only their school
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
          schoolId: user.schoolId // Only their school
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
          schoolId: user.schoolId // Only their school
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
        schoolName: user.schoolName || "Your School",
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

  const httpServer = createServer(app);
  return httpServer;

  // Helper function to get jurisdiction scaling
  function getJurisdictionScaling(level: string): number {
    switch (level) {
      case 'school': return 1;
      case 'district': return 25;
      case 'state': return 500;
      case 'national': return 10000;
      default: return 1;
    }
  }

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
    return jurisdictions[level] || 'Unknown Jurisdiction';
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
        enteredBy: req.user.claims.sub,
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
        { id: "6", name: "Library Fee", code: "LIBRARY", description: "Library usage charges", isActive: true }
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
          totalDue: 15000, paid: 12000, outstanding: 3000,
          feeBreakdown: [
            { category: "Tuition Fee", amount: 8000, paid: 8000, due: 0, dueDate: "2025-08-05" },
            { category: "Transport Fee", amount: 3000, paid: 2000, due: 1000, dueDate: "2025-08-05" },
            { category: "Exam Fee", amount: 2000, paid: 1000, due: 1000, dueDate: "2025-08-10" },
            { category: "Activity Fee", amount: 2000, paid: 1000, due: 1000, dueDate: "2025-08-15" }
          ],
          status: "partial"
        },
        {
          id: "2", firstName: "Priya", lastName: "Singh", className: "Class 10A", rollNumber: "102",
          totalDue: 15000, paid: 15000, outstanding: 0,
          feeBreakdown: [
            { category: "Tuition Fee", amount: 8000, paid: 8000, due: 0, dueDate: "2025-08-05" },
            { category: "Transport Fee", amount: 3000, paid: 3000, due: 0, dueDate: "2025-08-05" },
            { category: "Exam Fee", amount: 2000, paid: 2000, due: 0, dueDate: "2025-08-10" },
            { category: "Activity Fee", amount: 2000, paid: 2000, due: 0, dueDate: "2025-08-15" }
          ],
          status: "paid"
        },
        {
          id: "3", firstName: "Amit", lastName: "Sharma", className: "Class 10B", rollNumber: "103",
          totalDue: 15000, paid: 0, outstanding: 15000,
          feeBreakdown: [
            { category: "Tuition Fee", amount: 8000, paid: 0, due: 8000, dueDate: "2025-08-05" },
            { category: "Transport Fee", amount: 3000, paid: 0, due: 3000, dueDate: "2025-08-05" },
            { category: "Exam Fee", amount: 2000, paid: 0, due: 2000, dueDate: "2025-08-10" },
            { category: "Activity Fee", amount: 2000, paid: 0, due: 2000, dueDate: "2025-08-15" }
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
        receiptNumber,
        studentId,
        totalAmount: totalPaid,
        paymentMethod,
        referenceNumber,
        remarks,
        feeComponents,
        processedBy: user.id,
        processedAt: new Date().toISOString(),
        pdfPath: `/receipts/${receiptNumber}.pdf`
      };

      res.json({ 
        message: "Payment collected successfully", 
        receipt,
        actions: {
          printReceipt: true,
          emailReceipt: true,
          downloadPdf: true
        }
      });
    } catch (error) {
      console.error('Error collecting payment:', error);
      res.status(500).json({ message: 'Failed to collect payment' });
    }
  });

  // Fee Receipts Management
  app.get('/api/fee-receipts', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { startDate, endDate, studentId, paymentMethod } = req.query;
      const receipts = [
        {
          id: "1", receiptNumber: "REC1755345001", studentName: "Rahul Kumar", 
          totalAmount: 5000, paymentMethod: "UPI", referenceNumber: "UPI123456",
          processedBy: "Accounts Team", createdAt: "2025-08-16T10:30:00Z"
        },
        {
          id: "2", receiptNumber: "REC1755345002", studentName: "Priya Singh",
          totalAmount: 8000, paymentMethod: "Cash", referenceNumber: null,
          processedBy: "Accounts Team", createdAt: "2025-08-16T11:15:00Z"
        }
      ];
      res.json(receipts);
    } catch (error) {
      console.error('Error fetching receipts:', error);
      res.status(500).json({ message: 'Failed to fetch receipts' });
    }
  });

  // Fee Reports
  app.get('/api/fee-reports/daily-collection', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { date } = req.query;
      const report = {
        date: date || new Date().toISOString().split('T')[0],
        totalCollection: 45000,
        totalStudents: 25,
        paymentMethods: {
          cash: 15000,
          upi: 20000,
          bankTransfer: 8000,
          cheque: 2000
        },
        feeCategories: {
          tuitionFee: 25000,
          transportFee: 10000,
          examFee: 6000,
          activityFee: 4000
        },
        collections: [
          { receiptNumber: "REC001", studentName: "Rahul Kumar", amount: 5000, time: "10:30 AM" },
          { receiptNumber: "REC002", studentName: "Priya Singh", amount: 8000, time: "11:15 AM" }
        ]
      };
      res.json(report);
    } catch (error) {
      console.error('Error generating daily collection report:', error);
      res.status(500).json({ message: 'Failed to generate report' });
    }
  });

  app.get('/api/fee-reports/monthly-summary', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { month, year } = req.query;
      const report = {
        month: month || new Date().getMonth() + 1,
        year: year || new Date().getFullYear(),
        totalExpected: 500000,
        totalCollected: 425000,
        collectionRate: 85,
        pendingAmount: 75000,
        classwiseBreakdown: [
          { className: "Class 1A", expected: 50000, collected: 45000, pending: 5000 },
          { className: "Class 2A", expected: 55000, collected: 50000, pending: 5000 },
          { className: "Class 3A", expected: 60000, collected: 52000, pending: 8000 }
        ],
        dailyTrend: [
          { date: "01", collection: 15000 },
          { date: "02", collection: 18000 },
          { date: "03", collection: 22000 }
        ]
      };
      res.json(report);
    } catch (error) {
      console.error('Error generating monthly summary:', error);
      res.status(500).json({ message: 'Failed to generate summary' });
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
        { id: "1", name: "Salaries", code: "SAL", description: "Staff salaries and wages", budgetAmount: 200000, isActive: true },
        { id: "2", name: "Maintenance", code: "MAINT", description: "Building and equipment maintenance", budgetAmount: 50000, isActive: true },
        { id: "3", name: "Electricity", code: "ELEC", description: "Electricity and utilities", budgetAmount: 25000, isActive: true },
        { id: "4", name: "Events", code: "EVENT", description: "School events and functions", budgetAmount: 30000, isActive: true },
        { id: "5", name: "Purchases", code: "PURCH", description: "Books, stationery, equipment", budgetAmount: 40000, isActive: true },
        { id: "6", name: "Miscellaneous", code: "MISC", description: "Other expenses", budgetAmount: 15000, isActive: true }
      ];
      res.json(categories);
    } catch (error) {
      console.error('Error fetching expense categories:', error);
      res.status(500).json({ message: 'Failed to fetch expense categories' });
    }
  });

  // Expense Entry
  app.post('/api/expenses', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { expenseCategoryId, amount, expenseDate, paymentMethod, vendorName, recipientName, description, billNumber, attachmentPath, remarks } = req.body;
      
      const expense = {
        id: Math.random().toString(36).substr(2, 9),
        expenseCategoryId,
        amount,
        expenseDate,
        paymentMethod,
        vendorName,
        recipientName,
        description,
        billNumber,
        attachmentPath,
        status: "pending",
        processedBy: user.id,
        remarks,
        createdAt: new Date().toISOString()
      };

      res.json({ message: "Expense recorded successfully", expense });
    } catch (error) {
      console.error('Error recording expense:', error);
      res.status(500).json({ message: 'Failed to record expense' });
    }
  });

  // Expense Records
  app.get('/api/expenses', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { categoryId, startDate, endDate, status } = req.query;
      const expenses = [
        {
          id: "1", categoryName: "Salaries", amount: 50000, expenseDate: "2025-08-01",
          paymentMethod: "bank_transfer", vendorName: "Staff Payroll", description: "Monthly salary payment",
          status: "paid", processedBy: "Admin"
        },
        {
          id: "2", categoryName: "Maintenance", amount: 5000, expenseDate: "2025-08-10",
          paymentMethod: "cash", vendorName: "ABC Repairs", description: "Classroom fan repair",
          status: "approved", processedBy: "Admin"
        },
        {
          id: "3", categoryName: "Electricity", amount: 8000, expenseDate: "2025-08-05",
          paymentMethod: "upi", vendorName: "Power Company", description: "Monthly electricity bill",
          status: "paid", processedBy: "Admin"
        }
      ];
      res.json(expenses);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      res.status(500).json({ message: 'Failed to fetch expenses' });
    }
  });

  // Monthly Expense Summary
  app.get('/api/expense-reports/monthly-summary', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { month, year } = req.query;
      const summary = {
        month: month || new Date().getMonth() + 1,
        year: year || new Date().getFullYear(),
        totalExpenses: 158000,
        totalBudget: 360000,
        utilizationRate: 44,
        categoryBreakdown: [
          { category: "Salaries", budgeted: 200000, spent: 100000, remaining: 100000 },
          { category: "Maintenance", budgeted: 50000, spent: 25000, remaining: 25000 },
          { category: "Electricity", budgeted: 25000, spent: 18000, remaining: 7000 },
          { category: "Events", budgeted: 30000, spent: 10000, remaining: 20000 },
          { category: "Purchases", budgeted: 40000, spent: 5000, remaining: 35000 }
        ],
        dailyTrend: [
          { date: "01", amount: 50000 },
          { date: "05", amount: 8000 },
          { date: "10", amount: 5000 }
        ]
      };
      res.json(summary);
    } catch (error) {
      console.error('Error generating expense summary:', error);
      res.status(500).json({ message: 'Failed to generate expense summary' });
    }
  });

  // Financial Overview (Income vs Expenses)
  app.get('/api/financial-overview', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || !['admin', 'super_admin'].includes(user.role)) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { month, year } = req.query;
      const overview = {
        month: month || new Date().getMonth() + 1,
        year: year || new Date().getFullYear(),
        totalIncome: 425000,
        totalExpenses: 158000,
        netProfit: 267000,
        profitMargin: 62.8,
        incomeBreakdown: {
          feeCollection: 400000,
          donations: 15000,
          grants: 10000
        },
        expenseBreakdown: {
          salaries: 100000,
          maintenance: 25000,
          utilities: 18000,
          events: 10000,
          purchases: 5000
        },
        monthlyTrend: [
          { month: "Jun", income: 380000, expenses: 145000, profit: 235000 },
          { month: "Jul", income: 420000, expenses: 152000, profit: 268000 },
          { month: "Aug", income: 425000, expenses: 158000, profit: 267000 }
        ]
      };
      res.json(overview);
    } catch (error) {
      console.error('Error generating financial overview:', error);
      res.status(500).json({ message: 'Failed to generate financial overview' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
