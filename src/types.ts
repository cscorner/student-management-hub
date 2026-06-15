export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'admin';
  securityQuestion?: string;
  securityAnswerHash?: string;
  createdAt: string;
}

export interface Student {
  id: string;
  studentId: string; // e.g. STU2026001
  fullName: string;
  email: string;
  phone: string;
  department: string;
  semester: string;
  address: string;
  gender: string;
  dateOfBirth: string;
  profileImage: string;
  createdAt: string;
}

export interface Faculty {
  id: string;
  facultyId: string; // e.g. FAC2026001
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  address: string;
  gender: string;
  createdAt: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: 'Present' | 'Absent' | 'Late';
  remarks?: string;
}

export interface Marks {
  id: string;
  studentId: string;
  subjectName: string;
  obtainedMarks: number;
  totalMarks: number;
  grade: string;
  remarks?: string;
  examType: string; // e.g. Midterm, Final
  date: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  category: 'student' | 'faculty' | 'attendance' | 'marks' | 'system' | 'auth';
  message: string;
  userEmail: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalCourses: number;
  attendancePercentage: number;
  recentActivities: ActivityLog[];
  performanceAnalytics: {
    subject: string;
    averageScore: number;
  }[];
  monthlyAttendance: {
    month: string;
    rate: number;
  }[];
  genderDistribution: {
    sub: string;
    value: number;
  }[];
}
