// Extended user type with role information
export interface ExtendedUser {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  role: 'student' | 'teacher' | 'admin';
  createdAt?: string;
  updatedAt?: string;
}

// Dashboard stats type
export interface DashboardStats {
  attendanceRate?: number;
  pendingAssignments?: number;
  averageGrade?: string;
  unreadMessages?: number;
  totalStudents?: number;
  presentToday?: number;
  activeAssignments?: number;
  totalTeachers?: number;
  feeCollection?: number;
}