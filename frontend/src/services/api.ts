import axios, { AxiosResponse } from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: { username: string; password: string }): Promise<AxiosResponse> =>
    api.post('/auth/signin', credentials),
  
  register: (userData: {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
    preferredLanguage?: string;
    phoneNumber?: string;
  }): Promise<AxiosResponse> =>
    api.post('/auth/signup', userData),
  
  logout: (): Promise<AxiosResponse> =>
    api.post('/auth/signout'),
  
  getCurrentUser: (): Promise<AxiosResponse> =>
    api.get('/auth/user'),
};

// User API
export const userAPI = {
  getAllUsers: (): Promise<AxiosResponse> =>
    api.get('/users'),
  
  getUserById: (id: number): Promise<AxiosResponse> =>
    api.get(`/users/${id}`),
  
  updateUser: (id: number, userData: any): Promise<AxiosResponse> =>
    api.put(`/users/${id}`, userData),
  
  deleteUser: (id: number): Promise<AxiosResponse> =>
    api.delete(`/users/${id}`),
  
  searchUsers: (query: string): Promise<AxiosResponse> =>
    api.get(`/users/search?q=${query}`),
};

// Student API
export const studentAPI = {
  getAllStudents: (): Promise<AxiosResponse> =>
    api.get('/students'),
  
  getStudentById: (id: number): Promise<AxiosResponse> =>
    api.get(`/students/${id}`),
  
  getStudentProfile: (): Promise<AxiosResponse> =>
    api.get('/students/profile'),
  
  updateStudentProfile: (data: any): Promise<AxiosResponse> =>
    api.put('/students/profile', data),
  
  getStudentsByClass: (classId: number): Promise<AxiosResponse> =>
    api.get(`/students/class/${classId}`),
  
  enrollStudent: (studentData: any): Promise<AxiosResponse> =>
    api.post('/students', studentData),
};

// Teacher API
export const teacherAPI = {
  getAllTeachers: (): Promise<AxiosResponse> =>
    api.get('/teachers'),
  
  getTeacherById: (id: number): Promise<AxiosResponse> =>
    api.get(`/teachers/${id}`),
  
  getTeacherProfile: (): Promise<AxiosResponse> =>
    api.get('/teachers/profile'),
  
  updateTeacherProfile: (data: any): Promise<AxiosResponse> =>
    api.put('/teachers/profile', data),
  
  getTeachersBySubject: (subject: string): Promise<AxiosResponse> =>
    api.get(`/teachers/subject/${subject}`),
  
  createTeacher: (teacherData: any): Promise<AxiosResponse> =>
    api.post('/teachers', teacherData),
};

// Attendance API
export const attendanceAPI = {
  getAttendanceByStudent: (studentId: number, startDate?: string, endDate?: string): Promise<AxiosResponse> =>
    api.get(`/attendance/student/${studentId}`, { params: { startDate, endDate } }),
  
  getAttendanceByClass: (classId: number, date?: string): Promise<AxiosResponse> =>
    api.get(`/attendance/class/${classId}`, { params: { date } }),
  
  markAttendance: (attendanceData: {
    studentId: number;
    date: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY';
    remarks?: string;
  }): Promise<AxiosResponse> =>
    api.post('/attendance', attendanceData),
  
  updateAttendance: (id: number, attendanceData: any): Promise<AxiosResponse> =>
    api.put(`/attendance/${id}`, attendanceData),
  
  getAttendanceStats: (studentId: number, startDate: string, endDate: string): Promise<AxiosResponse> =>
    api.get(`/attendance/stats/${studentId}`, { params: { startDate, endDate } }),
  
  bulkMarkAttendance: (attendanceList: any[]): Promise<AxiosResponse> =>
    api.post('/attendance/bulk', attendanceList),
};

// Assignment API
export const assignmentAPI = {
  getAllAssignments: (): Promise<AxiosResponse> =>
    api.get('/assignments'),
  
  getAssignmentById: (id: number): Promise<AxiosResponse> =>
    api.get(`/assignments/${id}`),
  
  getAssignmentsByClass: (classId: number): Promise<AxiosResponse> =>
    api.get(`/assignments/class/${classId}`),
  
  getAssignmentsByTeacher: (teacherId: number): Promise<AxiosResponse> =>
    api.get(`/assignments/teacher/${teacherId}`),
  
  createAssignment: (assignmentData: any): Promise<AxiosResponse> =>
    api.post('/assignments', assignmentData),
  
  updateAssignment: (id: number, assignmentData: any): Promise<AxiosResponse> =>
    api.put(`/assignments/${id}`, assignmentData),
  
  deleteAssignment: (id: number): Promise<AxiosResponse> =>
    api.delete(`/assignments/${id}`),
  
  submitAssignment: (assignmentId: number, submissionData: any): Promise<AxiosResponse> =>
    api.post(`/assignments/${assignmentId}/submit`, submissionData),
  
  gradeSubmission: (submissionId: number, gradeData: any): Promise<AxiosResponse> =>
    api.put(`/assignments/submissions/${submissionId}/grade`, gradeData),
  
  getStudentAssignments: (): Promise<AxiosResponse> =>
    api.get('/assignments/student'),
  
  uploadFile: (file: File): Promise<AxiosResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/assignments/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// Notification API
export const notificationAPI = {
  getAllNotifications: (): Promise<AxiosResponse> =>
    api.get('/notifications'),
  
  getUnreadNotifications: (): Promise<AxiosResponse> =>
    api.get('/notifications/unread'),
  
  markAsRead: (id: number): Promise<AxiosResponse> =>
    api.put(`/notifications/${id}/read`),
  
  markAllAsRead: (): Promise<AxiosResponse> =>
    api.put('/notifications/read-all'),
  
  sendNotification: (notificationData: {
    recipientIds: number[];
    title: string;
    message: string;
    type: 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH' | 'IVR';
    priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  }): Promise<AxiosResponse> =>
    api.post('/notifications/send', notificationData),
  
  createAnnouncement: (announcementData: {
    title: string;
    content: string;
    type: string;
    priority: string;
    targetClassId?: number;
    publishAt?: string;
    expiresAt?: string;
  }): Promise<AxiosResponse> =>
    api.post('/notifications/announcements', announcementData),
  
  getAnnouncements: (): Promise<AxiosResponse> =>
    api.get('/notifications/announcements'),
};

// Dashboard API
export const dashboardAPI = {
  getDashboardStats: (): Promise<AxiosResponse> =>
    api.get('/dashboard/stats'),
  
  getStudentDashboard: (): Promise<AxiosResponse> =>
    api.get('/dashboard/student'),
  
  getTeacherDashboard: (): Promise<AxiosResponse> =>
    api.get('/dashboard/teacher'),
  
  getAdminDashboard: (): Promise<AxiosResponse> =>
    api.get('/dashboard/admin'),
};

// Class API
export const classAPI = {
  getAllClasses: (): Promise<AxiosResponse> =>
    api.get('/classes'),
  
  getClassById: (id: number): Promise<AxiosResponse> =>
    api.get(`/classes/${id}`),
  
  createClass: (classData: any): Promise<AxiosResponse> =>
    api.post('/classes', classData),
  
  updateClass: (id: number, classData: any): Promise<AxiosResponse> =>
    api.put(`/classes/${id}`, classData),
  
  deleteClass: (id: number): Promise<AxiosResponse> =>
    api.delete(`/classes/${id}`),
  
  getClassesByGrade: (grade: number): Promise<AxiosResponse> =>
    api.get(`/classes/grade/${grade}`),
};

export default api;