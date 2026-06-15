import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, Student, Faculty, Attendance, Marks, Department, ActivityLog, DashboardStats } from '../types.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'database.json');

interface DatabaseSchema {
  users: User[];
  students: Student[];
  faculty: Faculty[];
  attendance: Attendance[];
  marks: Marks[];
  departments: Department[];
  activities: ActivityLog[];
}

// Function to generate sample database state if file doesn't exist
function createInitialDatabase(): DatabaseSchema {
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('password123', salt);
  const securityAnswerHash = bcrypt.hashSync('springfield', salt);

  const adminUser: User = {
    id: 'usr_admin',
    fullName: 'Jane Doe (Administrator)',
    email: 'admin@school.com',
    passwordHash,
    role: 'admin',
    securityQuestion: 'What is your favorite book/city?',
    securityAnswerHash,
    createdAt: new Date().toISOString()
  };

  const departments: Department[] = [
    { id: 'dept_cse', name: 'Computer Science & Engineering', code: 'CSE', description: 'Study of computation, information, and automation.' },
    { id: 'dept_ece', name: 'Electronics & Communication', code: 'ECE', description: 'Study of electrical grids, circuits, and microprocessors.' },
    { id: 'dept_me', name: 'Mechanical Engineering', code: 'ME', description: 'Design, manufacture, and maintain mechanical systems.' },
    { id: 'dept_it', name: 'Information Technology', code: 'IT', description: 'Application of computers to store, study, transmit, and manipulate data.' }
  ];

  const faculty: Faculty[] = [
    {
      id: 'fac_1',
      facultyId: 'FAC2026001',
      fullName: 'Dr. Alan Turing',
      email: 'a.turing@school.com',
      phone: '+1 (555) 123-4567',
      department: 'CSE',
      designation: 'Professor & HOD',
      address: '102 Babbage Lane, Silicon Valley',
      gender: 'Male',
      createdAt: new Date().toISOString()
    },
    {
      id: 'fac_2',
      facultyId: 'FAC2026002',
      fullName: 'Prof. Grace Hopper',
      email: 'g.hopper@school.com',
      phone: '+1 (555) 987-6543',
      department: 'ECE',
      designation: 'Associate Professor',
      address: '505 Compiler Rd, Boston',
      gender: 'Female',
      createdAt: new Date().toISOString()
    },
    {
      id: 'fac_3',
      facultyId: 'FAC2026003',
      fullName: 'Dr. Richard Feynman',
      email: 'feynman@school.com',
      phone: '+1 (555) 456-7890',
      department: 'ME',
      designation: 'Lecturer',
      address: 'Quantum Ave, Pasadena',
      gender: 'Male',
      createdAt: new Date().toISOString()
    }
  ];

  const students: Student[] = [
    {
      id: 'stu_1',
      studentId: 'STU2026001',
      fullName: 'Alice Johnson',
      email: 'alice.j@school.com',
      phone: '+1 (555) 111-2222',
      department: 'CSE',
      semester: 'Semester 4',
      address: '123 Main St, Springfield',
      gender: 'Female',
      dateOfBirth: '2005-04-12',
      profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      createdAt: new Date().toISOString()
    },
    {
      id: 'stu_2',
      studentId: 'STU2026002',
      fullName: 'Bob Smith',
      email: 'bob.smith@school.com',
      phone: '+1 (555) 333-4444',
      department: 'ECE',
      semester: 'Semester 2',
      address: '456 Oak Ave, Springfield',
      gender: 'Male',
      dateOfBirth: '2006-08-22',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      createdAt: new Date().toISOString()
    },
    {
      id: 'stu_3',
      studentId: 'STU2026003',
      fullName: 'Charlie Davis',
      email: 'charlie.d@school.com',
      phone: '+1 (555) 555-6666',
      department: 'CSE',
      semester: 'Semester 6',
      address: '789 Pine Way, Riverdale',
      gender: 'Male',
      dateOfBirth: '2004-11-05',
      profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      createdAt: new Date().toISOString()
    },
    {
      id: 'stu_4',
      studentId: 'STU2026004',
      fullName: 'Diana Prince',
      email: 'diana.p@school.com',
      phone: '+1 (555) 777-8888',
      department: 'ME',
      semester: 'Semester 4',
      address: '1 Themyscira Blvd, Metropolis',
      gender: 'Female',
      dateOfBirth: '2005-09-18',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      createdAt: new Date().toISOString()
    },
    {
      id: 'stu_5',
      studentId: 'STU2026005',
      fullName: 'Evan Wright',
      email: 'evan.w@school.com',
      phone: '+1 (555) 222-3333',
      department: 'IT',
      semester: 'Semester 1',
      address: '44 Silicon Dunes, Austin',
      gender: 'Male',
      dateOfBirth: '2007-01-30',
      profileImage: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150',
      createdAt: new Date().toISOString()
    }
  ];

  const attendance: Attendance[] = [];
  const today = new Date();
  
  // Fill 15 days of attendance for each student
  for (let i = 0; i < 15; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateString = d.toISOString().split('T')[0];
    
    // Skip weekends
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    students.forEach((stu, index) => {
      // Determine status with some variance
      let status: 'Present' | 'Absent' | 'Late' = 'Present';
      const rand = Math.random();
      if (rand < 0.08) {
        status = 'Absent';
      } else if (rand < 0.15) {
        status = 'Late';
      }
      
      attendance.push({
        id: `att_${stu.id}_${dateString}`,
        studentId: stu.id,
        date: dateString,
        status,
        remarks: status === 'Absent' ? 'Unexcused leave' : status === 'Late' ? 'Late bus' : 'On time'
      });
    });
  }

  const marks: Marks[] = [
    // CSE subjects (Computer Networks, Database Systems, Data Structures)
    { id: 'mrk_1', studentId: 'stu_1', subjectName: 'Computer Networks', obtainedMarks: 88, totalMarks: 100, grade: 'A', examType: 'Midterm', date: '2026-05-15' },
    { id: 'mrk_2', studentId: 'stu_1', subjectName: 'Database Systems', obtainedMarks: 94, totalMarks: 100, grade: 'A+', examType: 'Midterm', date: '2026-05-18' },
    { id: 'mrk_3', studentId: 'stu_1', subjectName: 'Data Structures', obtainedMarks: 78, totalMarks: 100, grade: 'B', examType: 'Midterm', date: '2026-05-20' },
    
    { id: 'mrk_4', studentId: 'stu_3', subjectName: 'Computer Networks', obtainedMarks: 92, totalMarks: 100, grade: 'A+', examType: 'Midterm', date: '2026-05-15' },
    { id: 'mrk_5', studentId: 'stu_3', subjectName: 'Database Systems', obtainedMarks: 85, totalMarks: 100, grade: 'A', examType: 'Midterm', date: '2026-05-18' },
    { id: 'mrk_6', studentId: 'stu_3', subjectName: 'Data Structures', obtainedMarks: 91, totalMarks: 100, grade: 'A+', examType: 'Midterm', date: '2026-05-20' },

    // ECE subjects (Digital Electronics, Microprocessors)
    { id: 'mrk_7', studentId: 'stu_2', subjectName: 'Digital Electronics', obtainedMarks: 72, totalMarks: 100, grade: 'C+', examType: 'Midterm', date: '2026-05-16' },
    { id: 'mrk_8', studentId: 'stu_2', subjectName: 'Microprocessors', obtainedMarks: 81, totalMarks: 100, grade: 'B+', examType: 'Midterm', date: '2026-05-19' },

    // Mechanical subjects (Thermodynamics, Strength of Materials)
    { id: 'mrk_9', studentId: 'stu_4', subjectName: 'Thermodynamics', obtainedMarks: 95, totalMarks: 100, grade: 'A+', examType: 'Midterm', date: '2026-05-14' },
    { id: 'mrk_10', studentId: 'stu_4', subjectName: 'Strength of Materials', obtainedMarks: 89, totalMarks: 100, grade: 'A', examType: 'Midterm', date: '2026-05-17' },

    // IT subjects (Web Development)
    { id: 'mrk_11', studentId: 'stu_5', subjectName: 'Web Development', obtainedMarks: 84, totalMarks: 100, grade: 'A', examType: 'Midterm', date: '2026-05-22' }
  ];

  const activities: ActivityLog[] = [
    { id: 'act_1', timestamp: new Date().toISOString(), category: 'system', message: 'Student Management System database initialized', userEmail: 'admin@school.com' },
    { id: 'act_2', timestamp: new Date().toISOString(), category: 'student', message: 'Seeded initial 5 student profiles', userEmail: 'admin@school.com' },
    { id: 'act_3', timestamp: new Date().toISOString(), category: 'faculty', message: 'Allocated CSE department to Dr. Alan Turing', userEmail: 'admin@school.com' }
  ];

  return {
    users: [adminUser],
    students,
    faculty,
    attendance,
    marks,
    departments,
    activities
  };
}

// LowDb style simple file storage helper
export class LocalDB {
  private static data: DatabaseSchema | null = null;

  static init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialDatabase();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      this.data = initial;
    } else {
      try {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
      } catch (err) {
        console.error('Error reading database file, resetting database:', err);
        const initial = createInitialDatabase();
        fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
        this.data = initial;
      }
    }
  }

  private static load(): DatabaseSchema {
    if (!this.data) {
      this.init();
    }
    return this.data!;
  }

  private static save(newData: DatabaseSchema) {
    this.data = newData;
    fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  // Activity logging util
  static log(category: ActivityLog['category'], message: string, userEmail: string = 'system@school.com') {
    const db = this.load();
    const logItem: ActivityLog = {
      id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      category,
      message,
      userEmail
    };
    db.activities.unshift(logItem);
    // Keep logs constrained to last 100 entries to save disk/RAM
    if (db.activities.length > 100) {
      db.activities = db.activities.slice(0, 100);
    }
    this.save(db);
  }

  // --- Users Queries ---
  static getUsers(): User[] {
    return this.load().users;
  }

  static findUserByEmail(email: string): User | undefined {
    return this.load().users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  static saveUser(user: User): User {
    const db = this.load();
    const index = db.users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      db.users[index] = user;
    } else {
      db.users.push(user);
    }
    this.save(db);
    return user;
  }

  // --- Students Queries ---
  static getStudents(): Student[] {
    return this.load().students;
  }

  static findStudentById(id: string): Student | undefined {
    return this.load().students.find(s => s.id === id || s.studentId === id);
  }

  static saveStudent(student: Student): Student {
    const db = this.load();
    const index = db.students.findIndex(s => s.id === student.id);
    if (index >= 0) {
      db.students[index] = student;
    } else {
      db.students.push(student);
    }
    this.save(db);
    return student;
  }

  static deleteStudent(id: string): boolean {
    const db = this.load();
    const index = db.students.findIndex(s => s.id === id);
    if (index >= 0) {
      db.students.splice(index, 1);
      // Remove attendance/marks related to this student
      db.attendance = db.attendance.filter(a => a.studentId !== id);
      db.marks = db.marks.filter(m => m.studentId !== id);
      this.save(db);
      return true;
    }
    return false;
  }

  // --- Faculty Queries ---
  static getFaculty(): Faculty[] {
    return this.load().faculty;
  }

  static findFacultyById(id: string): Faculty | undefined {
    return this.load().faculty.find(f => f.id === id || f.facultyId === id);
  }

  static saveFaculty(fac: Faculty): Faculty {
    const db = this.load();
    const index = db.faculty.findIndex(f => f.id === fac.id);
    if (index >= 0) {
      db.faculty[index] = fac;
    } else {
      db.faculty.push(fac);
    }
    this.save(db);
    return fac;
  }

  static deleteFaculty(id: string): boolean {
    const db = this.load();
    const index = db.faculty.findIndex(f => f.id === id);
    if (index >= 0) {
      db.faculty.splice(index, 1);
      this.save(db);
      return true;
    }
    return false;
  }

  // --- Attendance Queries ---
  static getAttendance(): Attendance[] {
    return this.load().attendance;
  }

  static getAttendanceByDate(date: string): Attendance[] {
    return this.load().attendance.filter(a => a.date === date);
  }

  static saveAttendance(att: Attendance): Attendance {
    const db = this.load();
    const index = db.attendance.findIndex(a => a.id === att.id);
    if (index >= 0) {
      db.attendance[index] = att;
    } else {
      db.attendance.push(att);
    }
    this.save(db);
    return att;
  }

  static saveBulkAttendance(list: Attendance[]): void {
    const db = this.load();
    list.forEach(att => {
      const index = db.attendance.findIndex(a => a.id === att.id || (a.studentId === att.studentId && a.date === att.date));
      if (index >= 0) {
        db.attendance[index] = { ...db.attendance[index], ...att };
      } else {
        db.attendance.push(att);
      }
    });
    this.save(db);
  }

  // --- Marks Queries ---
  static getMarks(): Marks[] {
    return this.load().marks;
  }

  static getMarksByStudent(studentId: string): Marks[] {
    return this.load().marks.filter(m => m.studentId === studentId);
  }

  static saveMarks(mark: Marks): Marks {
    const db = this.load();
    const index = db.marks.findIndex(m => m.id === mark.id);
    if (index >= 0) {
      db.marks[index] = mark;
    } else {
      db.marks.push(mark);
    }
    this.save(db);
    return mark;
  }

  static deleteMarks(id: string): boolean {
    const db = this.load();
    const index = db.marks.findIndex(m => m.id === id);
    if (index >= 0) {
      db.marks.splice(index, 1);
      this.save(db);
      return true;
    }
    return false;
  }

  // --- Departments Queries ---
  static getDepartments(): Department[] {
    return this.load().departments;
  }

  static saveDepartment(dept: Department): Department {
    const db = this.load();
    const index = db.departments.findIndex(d => d.id === dept.id);
    if (index >= 0) {
      db.departments[index] = dept;
    } else {
      db.departments.push(dept);
    }
    this.save(db);
    return dept;
  }

  static deleteDepartment(id: string): boolean {
    const db = this.load();
    const index = db.departments.findIndex(d => d.id === id);
    if (index >= 0) {
      db.departments.splice(index, 1);
      this.save(db);
      return true;
    }
    return false;
  }

  // --- Activity Log Queries ---
  static getActivities(): ActivityLog[] {
    return this.load().activities;
  }

  // --- Dashboard Stats Calculations ---
  static getDashboardStats(): DashboardStats {
    const db = this.load();
    
    // Total Students & Teachers
    const totalStudents = db.students.length;
    const totalTeachers = db.faculty.length;
    
    // Total Unique Courses/Subjects
    const uniqueCourses = new Set(db.marks.map(m => m.subjectName));
    const totalCourses = uniqueCourses.size > 0 ? uniqueCourses.size : 4; // fallback

    // Overall Attendance Percentage
    const totalAttRecords = db.attendance.length;
    const presentRecords = db.attendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const attendancePercentage = totalAttRecords > 0 
      ? Math.round((presentRecords / totalAttRecords) * 100) 
      : 92; // default fallback

    // Performance Analytics (Avg marks per Subject)
    const subjectsMap: Record<string, { total: number; count: number }> = {};
    db.marks.forEach(m => {
      if (!subjectsMap[m.subjectName]) {
        subjectsMap[m.subjectName] = { total: 0, count: 0 };
      }
      subjectsMap[m.subjectName].total += m.obtainedMarks;
      subjectsMap[m.subjectName].count += 1;
    });

    const performanceAnalytics = Object.keys(subjectsMap).map(subject => ({
      subject,
      averageScore: Math.round(subjectsMap[subject].total / subjectsMap[subject].count)
    }));

    if (performanceAnalytics.length === 0) {
      performanceAnalytics.push(
        { subject: 'Computer Networks', averageScore: 82 },
        { subject: 'Database Systems', averageScore: 89 },
        { subject: 'Data Structures', averageScore: 78 },
        { subject: 'Web Development', averageScore: 85 }
      );
    }

    // Monthly Attendance Rate (Simulated trend/grouping from data)
    // We can group attendance record dates by Month Year
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIndex = new Date().getMonth();
    const monthlyAttendance = [
      { month: months[(currentMonthIndex - 4 + 12) % 12], rate: 94 },
      { month: months[(currentMonthIndex - 3 + 12) % 12], rate: 91 },
      { month: months[(currentMonthIndex - 2 + 12) % 12], rate: 95 },
      { month: months[(currentMonthIndex - 1 + 12) % 12], rate: 89 },
      { month: months[currentMonthIndex], rate: attendancePercentage }
    ];

    // Gender Distribution
    const genderCounts: Record<string, number> = { Male: 0, Female: 0, Other: 0 };
    db.students.forEach(s => {
      const g = s.gender === 'Male' || s.gender === 'Female' ? s.gender : 'Other';
      genderCounts[g]++;
    });
    const genderDistribution = Object.keys(genderCounts).map(g => ({
      sub: g,
      value: genderCounts[g]
    })).filter(item => item.value > 0);

    if (genderDistribution.length === 0) {
      genderDistribution.push({ sub: 'Male', value: 3 }, { sub: 'Female', value: 2 });
    }

    return {
      totalStudents,
      totalTeachers,
      totalCourses,
      attendancePercentage,
      recentActivities: db.activities.slice(0, 10),
      performanceAnalytics,
      monthlyAttendance,
      genderDistribution
    };
  }
}

LocalDB.init();
