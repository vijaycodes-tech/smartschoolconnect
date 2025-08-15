// SmartSchool Connect API Client
import { apiRequest } from './queryClient';

// Base API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Helper function to parse API responses
const parseResponse = async (response: Response) => {
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} - ${response.statusText}`);
  }
  
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return await response.json();
  }
  
  return response;
};

// Dashboard API
export const dashboardAPI = {
  getQuickStats: async () => {
    const response = await apiRequest('/api/dashboard/stats');
    return parseResponse(response);
  },
  getRecentActivities: async () => {
    const response = await apiRequest('/api/dashboard/recent-activities');
    return parseResponse(response);
  },
  getSystemHealth: async () => {
    const response = await apiRequest('/api/dashboard/system-health');
    return parseResponse(response);
  },
  getDashboardStats: async () => {
    const response = await apiRequest('/api/dashboard/stats');
    return parseResponse(response);
  },
};

// User API
export const userAPI = {
  // Authentication
  login: async (credentials: { username: string; password: string }) => {
    const response = await apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
    return parseResponse(response);
  },
  
  logout: async () => {
    const response = await apiRequest('/api/auth/logout', { method: 'POST' });
    return parseResponse(response);
  },
  
  getCurrentUser: async () => {
    const response = await apiRequest('/api/auth/user');
    return parseResponse(response);
  },
  
  // User Management
  getAllUsers: async () => {
    const response = await apiRequest('/api/users');
    return parseResponse(response);
  },
  
  getUserById: async (id: number) => {
    const response = await apiRequest(`/api/users/${id}`);
    return parseResponse(response);
  },
  
  getUserByUsername: async (username: string) => {
    const response = await apiRequest(`/api/users/username/${username}`);
    return parseResponse(response);
  },
  
  registerUser: async (userData: any) => {
    const response = await apiRequest('/api/users/register', { method: 'POST', body: JSON.stringify(userData) });
    return parseResponse(response);
  },
  
  updateUser: async (id: number, userData: any) => {
    const response = await apiRequest(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(userData) });
    return parseResponse(response);
  },
  
  deleteUser: async (id: number) => {
    const response = await apiRequest(`/api/users/${id}`, { method: 'DELETE' });
    return parseResponse(response);
  },
  
  assignRole: async (userId: number, roleName: string) => {
    const response = await apiRequest(`/api/users/${userId}/roles/${roleName}`, { method: 'POST' });
    return parseResponse(response);
  },
  
  removeRole: async (userId: number, roleName: string) => {
    const response = await apiRequest(`/api/users/${userId}/roles/${roleName}`, { method: 'DELETE' });
    return parseResponse(response);
  },
  
  getUsersByRole: async (roleName: string) => {
    const response = await apiRequest(`/api/users/role/${roleName}`);
    return parseResponse(response);
  },
  
  searchUsers: async (query: string) => {
    const response = await apiRequest(`/api/users/search?query=${encodeURIComponent(query)}`);
    return parseResponse(response);
  },
  
  getUserStats: async () => {
    const response = await apiRequest('/api/users/stats');
    return parseResponse(response);
  },
};

// Admin API
export const adminAPI = {
  getAllAdmins: async () => {
    const response = await apiRequest('/api/admins');
    return parseResponse(response);
  },
  
  getAdminById: async (id: number) => {
    const response = await apiRequest(`/api/admins/${id}`);
    return parseResponse(response);
  },
  
  createAdmin: async (adminData: any) => {
    const response = await apiRequest('/api/admins', { method: 'POST', body: JSON.stringify(adminData) });
    return parseResponse(response);
  },
  
  updateAdmin: async (id: number, adminData: any) => {
    const response = await apiRequest(`/api/admins/${id}`, { method: 'PUT', body: JSON.stringify(adminData) });
    return parseResponse(response);
  },
  
  deleteAdmin: async (id: number) => {
    const response = await apiRequest(`/api/admins/${id}`, { method: 'DELETE' });
    return parseResponse(response);
  },
  
  getSystemLogs: async () => {
    const response = await apiRequest('/api/admins/system-logs');
    return parseResponse(response);
  },
  
  getAdminStats: async () => {
    const response = await apiRequest('/api/admins/stats');
    return parseResponse(response);
  },
  
  // Payment Management for Super Admin
  getPaymentStats: async () => {
    const response = await apiRequest('/api/super-admin/payment-stats');
    return parseResponse(response);
  },
  
  getUserStats: async () => {
    const response = await apiRequest('/api/admin/user-stats');
    return parseResponse(response);
  },
};

// Fee Management API
export const feeAPI = {
  // Parent/Student view
  getStudentFees: async (studentId: number) => {
    const response = await apiRequest(`/api/fees/student/${studentId}`);
    return parseResponse(response);
  },
  
  getFeeStructure: async (studentId: number) => {
    const response = await apiRequest(`/api/fees/structure/${studentId}`);
    return parseResponse(response);
  },
  
  getPaymentHistory: async (studentId: number) => {
    const response = await apiRequest(`/api/fees/payments/${studentId}`);
    return parseResponse(response);
  },
  
  // Admin fee management (school-level only)
  getAdminFees: async () => {
    const response = await apiRequest('/api/admin/fees');
    return parseResponse(response);
  },
  
  getAdminOverdueFees: async () => {
    const response = await apiRequest('/api/admin/fees/overdue');
    return parseResponse(response);
  },

  getAdminFeeAnalytics: async () => {
    const response = await apiRequest('/api/admin/fees/analytics');
    return parseResponse(response);
  },

  // Super Admin fee management (multi-jurisdiction)
  getSuperAdminFees: async () => {
    const response = await apiRequest('/api/super-admin/fees');
    return parseResponse(response);
  },
  
  getSuperAdminOverdueFees: async () => {
    const response = await apiRequest('/api/super-admin/fees/overdue');
    return parseResponse(response);
  },

  getSuperAdminFeeAnalytics: async () => {
    const response = await apiRequest('/api/super-admin/fees/analytics');
    return parseResponse(response);
  },
  
  createFeeStructure: async (feeData: any) => {
    const response = await apiRequest('/api/admin/fees/structure', { method: 'POST', body: JSON.stringify(feeData) });
    return parseResponse(response);
  },
  
  updateFeeStructure: async (id: number, feeData: any) => {
    const response = await apiRequest(`/api/admin/fees/structure/${id}`, { method: 'PUT', body: JSON.stringify(feeData) });
    return parseResponse(response);
  },
  
  processPayment: async (paymentData: any) => {
    const response = await apiRequest('/api/admin/fees/process-payment', { method: 'POST', body: JSON.stringify(paymentData) });
    return parseResponse(response);
  },
  
  // Automated reminders
  sendFeeReminder: async (studentId: number, reminderData: any) => {
    const response = await apiRequest(`/api/admin/fees/send-reminder/${studentId}`, { method: 'POST', body: JSON.stringify(reminderData) });
    return parseResponse(response);
  },
  
  sendBulkReminders: async (filters: any) => {
    const response = await apiRequest('/api/admin/fees/bulk-reminders', { method: 'POST', body: JSON.stringify(filters) });
    return parseResponse(response);
  },
  
  getReminderHistory: async (studentId?: number) => {
    const url = studentId ? `/api/admin/fees/reminders/${studentId}` : '/api/admin/fees/reminders';
    const response = await apiRequest(url);
    return parseResponse(response);
  },
  
  // IVR call management
  scheduleIvrCall: async (studentId: number, callData: any) => {
    const response = await apiRequest(`/api/admin/fees/ivr-call/${studentId}`, { method: 'POST', body: JSON.stringify(callData) });
    return parseResponse(response);
  },
  
  getIvrCallLogs: async (studentId?: number) => {
    const url = studentId ? `/api/admin/fees/ivr-logs/${studentId}` : '/api/admin/fees/ivr-logs';
    const response = await apiRequest(url);
    return parseResponse(response);
  },
  
  // Generic fee analytics (detects user role automatically)
  getFeeAnalytics: async (userRole?: string) => {
    const endpoint = userRole === 'super_admin' ? '/api/super-admin/fees/analytics' : '/api/admin/fees/analytics';
    const response = await apiRequest(endpoint);
    return parseResponse(response);
  },

  getAllFees: async (userRole?: string) => {
    const endpoint = userRole === 'super_admin' ? '/api/super-admin/fees' : '/api/admin/fees';
    const response = await apiRequest(endpoint);
    return parseResponse(response);
  },

  getOverdueFees: async (userRole?: string) => {
    const endpoint = userRole === 'super_admin' ? '/api/super-admin/fees/overdue' : '/api/admin/fees/overdue';
    const response = await apiRequest(endpoint);
    return parseResponse(response);
  },
  
  getCollectionReport: async (dateRange: any) => {
    const response = await apiRequest('/api/admin/fees/collection-report', { method: 'POST', body: JSON.stringify(dateRange) });
    return parseResponse(response);
  },
};

// Teacher API
export const teacherAPI = {
  getAllTeachers: async () => {
    const response = await apiRequest('/api/teachers');
    return parseResponse(response);
  },
  
  getTeacherById: async (id: number) => {
    const response = await apiRequest(`/api/teachers/${id}`);
    return parseResponse(response);
  },
  
  getTeacherByUserId: async (userId: string | number) => {
    const response = await apiRequest(`/api/teachers/user/${userId}`);
    return parseResponse(response);
  },
  
  createTeacher: async (teacherData: any) => {
    const response = await apiRequest('/api/teachers', { method: 'POST', body: JSON.stringify(teacherData) });
    return parseResponse(response);
  },
  
  updateTeacher: async (id: number, teacherData: any) => {
    const response = await apiRequest(`/api/teachers/${id}`, { method: 'PUT', body: JSON.stringify(teacherData) });
    return parseResponse(response);
  },
  
  deleteTeacher: async (id: number) => {
    const response = await apiRequest(`/api/teachers/${id}`, { method: 'DELETE' });
    return parseResponse(response);
  },
  
  getTeachersBySubject: async (subjectId: number) => {
    const response = await apiRequest(`/api/teachers/subject/${subjectId}`);
    return parseResponse(response);
  },
  
  getTeacherClasses: async (teacherId: number) => {
    const response = await apiRequest(`/api/teachers/${teacherId}/classes`);
    return parseResponse(response);
  },
  
  assignSubject: async (teacherId: number, subjectId: number) => {
    const response = await apiRequest(`/api/teachers/${teacherId}/subjects/${subjectId}`, { method: 'POST' });
    return parseResponse(response);
  },
  
  getTeacherStats: async () => {
    const response = await apiRequest('/api/teachers/stats');
    return parseResponse(response);
  },
};

// Student API
export const studentAPI = {
  getAllStudents: async () => {
    const response = await apiRequest('/api/students');
    return parseResponse(response);
  },
  
  getStudentById: async (id: number) => {
    const response = await apiRequest(`/api/students/${id}`);
    return parseResponse(response);
  },
  
  getStudentByUserId: async (userId: string | number) => {
    const response = await apiRequest(`/api/students/user/${userId}`);
    return parseResponse(response);
  },
  
  createStudent: async (studentData: any) => {
    const response = await apiRequest('/api/students', { method: 'POST', body: JSON.stringify(studentData) });
    return parseResponse(response);
  },
  
  updateStudent: async (id: number, studentData: any) => {
    const response = await apiRequest(`/api/students/${id}`, { method: 'PUT', body: JSON.stringify(studentData) });
    return parseResponse(response);
  },
  
  deleteStudent: async (id: number) => {
    const response = await apiRequest(`/api/students/${id}`, { method: 'DELETE' });
    return parseResponse(response);
  },
  
  getStudentsByClass: async (classId: number) => {
    const response = await apiRequest(`/api/students/class/${classId}`);
    return parseResponse(response);
  },
  
  enrollStudent: async (studentId: number, classId: number) => {
    const response = await apiRequest(`/api/students/${studentId}/enroll/${classId}`, { method: 'POST' });
    return parseResponse(response);
  },
  
  getStudentStats: async () => {
    const response = await apiRequest('/api/students/stats');
    return parseResponse(response);
  },
};

// Assignment API
export const assignmentAPI = {
  getAllAssignments: async () => {
    const response = await apiRequest('/api/assignments');
    return parseResponse(response);
  },
  
  getAssignmentById: async (id: number) => {
    const response = await apiRequest(`/api/assignments/${id}`);
    return parseResponse(response);
  },
  
  getAssignmentsByTeacher: async (teacherId: number) => {
    const response = await apiRequest(`/api/assignments/teacher/${teacherId}`);
    return parseResponse(response);
  },
  
  getAssignmentsByStudent: async (studentId: number) => {
    const response = await apiRequest(`/api/assignments/student/${studentId}`);
    return parseResponse(response);
  },
  
  getUpcomingAssignments: async (teacherId: number) => {
    const response = await apiRequest(`/api/assignments/teacher/${teacherId}/upcoming`);
    return parseResponse(response);
  },
  
  createAssignment: async (assignmentData: any) => {
    const response = await apiRequest('/api/assignments', { method: 'POST', body: JSON.stringify(assignmentData) });
    return parseResponse(response);
  },
  
  updateAssignment: async (id: number, assignmentData: any) => {
    const response = await apiRequest(`/api/assignments/${id}`, { method: 'PUT', body: JSON.stringify(assignmentData) });
    return parseResponse(response);
  },
  
  deleteAssignment: async (id: number) => {
    const response = await apiRequest(`/api/assignments/${id}`, { method: 'DELETE' });
    return parseResponse(response);
  },
  
  submitAssignment: async (assignmentId: number, submissionData: any) => {
    const response = await apiRequest(`/api/assignments/${assignmentId}/submit`, { method: 'POST', body: JSON.stringify(submissionData) });
    return parseResponse(response);
  },
  
  gradeAssignment: async (submissionId: number, gradeData: any) => {
    const response = await apiRequest(`/api/assignments/submissions/${submissionId}/grade`, { method: 'POST', body: JSON.stringify(gradeData) });
    return parseResponse(response);
  },
  
  getAssignmentStats: async () => {
    const response = await apiRequest('/api/assignments/stats');
    return parseResponse(response);
  },
};

// Attendance API
export const attendanceAPI = {
  getAttendanceByStudent: async (studentId: number) => {
    const response = await apiRequest(`/api/attendance/student/${studentId}`);
    return parseResponse(response);
  },
  
  getAttendanceByClass: async (classId: number, date: string) => {
    const response = await apiRequest(`/api/attendance/class/${classId}?date=${date}`);
    return parseResponse(response);
  },
  
  markAttendance: async (attendanceData: any) => {
    const response = await apiRequest('/api/attendance', { method: 'POST', body: JSON.stringify(attendanceData) });
    return parseResponse(response);
  },
  
  updateAttendance: async (id: number, attendanceData: any) => {
    const response = await apiRequest(`/api/attendance/${id}`, { method: 'PUT', body: JSON.stringify(attendanceData) });
    return parseResponse(response);
  },
  
  getAttendanceStats: async () => {
    const response = await apiRequest('/api/attendance/stats');
    return parseResponse(response);
  },
  
  getStudentAttendanceStats: async (studentId: number, startDate: string, endDate: string) => {
    const response = await apiRequest(`/api/attendance/student/${studentId}/stats?startDate=${startDate}&endDate=${endDate}`);
    return parseResponse(response);
  },
  
  getClassAttendanceReport: async (classId: number, startDate: string, endDate: string) => {
    const response = await apiRequest(`/api/attendance/class/${classId}/report?startDate=${startDate}&endDate=${endDate}`);
    return parseResponse(response);
  },
};

// Notification API
export const notificationAPI = {
  getAllNotifications: async () => {
    const response = await apiRequest('/api/notifications');
    return parseResponse(response);
  },
  
  getNotificationById: async (id: number) => {
    const response = await apiRequest(`/api/notifications/${id}`);
    return parseResponse(response);
  },
  
  getUserNotifications: async (userId: number) => {
    const response = await apiRequest(`/api/notifications/user/${userId}`);
    return parseResponse(response);
  },
  
  createNotification: async (notificationData: any) => {
    const response = await apiRequest('/api/notifications', { method: 'POST', body: JSON.stringify(notificationData) });
    return parseResponse(response);
  },
  
  sendBulkNotification: async (notificationData: any) => {
    const response = await apiRequest('/api/notifications/bulk', { method: 'POST', body: JSON.stringify(notificationData) });
    return parseResponse(response);
  },
  
  markAsRead: async (notificationId: number) => {
    const response = await apiRequest(`/api/notifications/${notificationId}/read`, { method: 'POST' });
    return parseResponse(response);
  },
  
  getNotificationStats: async () => {
    const response = await apiRequest('/api/notifications/stats');
    return parseResponse(response);
  },
  
  getDeliveryStatus: async (notificationId: number) => {
    const response = await apiRequest(`/api/notifications/${notificationId}/delivery-status`);
    return parseResponse(response);
  },
};

// Class API
export const classAPI = {
  getAllClasses: async () => {
    const response = await apiRequest('/api/classes');
    return parseResponse(response);
  },
  
  getClassById: async (id: number) => {
    const response = await apiRequest(`/api/classes/${id}`);
    return parseResponse(response);
  },
  
  createClass: async (classData: any) => {
    const response = await apiRequest('/api/classes', { method: 'POST', body: JSON.stringify(classData) });
    return parseResponse(response);
  },
  
  updateClass: async (id: number, classData: any) => {
    const response = await apiRequest(`/api/classes/${id}`, { method: 'PUT', body: JSON.stringify(classData) });
    return parseResponse(response);
  },
  
  deleteClass: async (id: number) => {
    const response = await apiRequest(`/api/classes/${id}`, { method: 'DELETE' });
    return parseResponse(response);
  },
  
  getClassStudents: async (classId: number) => {
    const response = await apiRequest(`/api/classes/${classId}/students`);
    return parseResponse(response);
  },
  
  getClassStats: async () => {
    const response = await apiRequest('/api/classes/stats');
    return parseResponse(response);
  },
};