import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import { LocalDB } from './src/server/db.js';
import { Student, Faculty, Attendance, Marks, Department, User } from './src/types.js';

// Extend Request type to include user
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'sms-jwt-super-secret-key-2026';

app.use(express.json());

// Logger Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Authentication Middleware
function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Access denied. Token missing.' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: string };
    req.user = verified;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Session expired or invalid login token.' });
  }
}

// --- API ROUTES ---

// 1. Health & Ping
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Auth Routes
app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const { fullName, email, password, securityQuestion, securityAnswer } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password.' });
    }

    const existingUser = LocalDB.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered. Please login.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    
    let securityAnswerHash = undefined;
    if (securityAnswer) {
      securityAnswerHash = bcrypt.hashSync(securityAnswer.trim().toLowerCase(), salt);
    }

    const newUser: User = {
      id: `usr_${Date.now()}`,
      fullName,
      email,
      passwordHash,
      role: 'admin',
      securityQuestion,
      securityAnswerHash,
      createdAt: new Date().toISOString()
    };

    LocalDB.saveUser(newUser);
    LocalDB.log('auth', `Administrator account registered for ${email}`, email);

    // Issue Token
    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({
      token,
      user: {
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error: any) {
    res.status(500).json({ message: error?.message || 'Server registration error' });
  }
});

app.post('/api/auth/login', (reqValue: Request, resValue: Response) => {
  try {
    const { email, password } = reqValue.body;

    if (!email || !password) {
      return resValue.status(400).json({ message: 'Please fill in both email and password.' });
    }

    const user = LocalDB.findUserByEmail(email);
    if (!user) {
      return resValue.status(400).json({ message: 'Invalid credentials. User does not exist.' });
    }

    const validPassword = bcrypt.compareSync(password, user.passwordHash);
    if (!validPassword) {
      return resValue.status(400).json({ message: 'Invalid credentials. Incorrect password.' });
    }

    // Issue Token
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    LocalDB.log('auth', `Administrator signed in: ${email}`, email);

    resValue.json({
      token,
      user: {
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    resValue.status(500).json({ message: error?.message || 'Server login error' });
  }
});

app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
  try {
    const { email, securityAnswer, newPassword } = req.body;

    if (!email || !securityAnswer || !newPassword) {
      return res.status(400).json({ message: 'Please provide email, security answer, and new password.' });
    }

    const user = LocalDB.findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'No registered account found with this email.' });
    }

    if (!user.securityAnswerHash) {
      return res.status(400).json({ message: 'Security password recovery not configured for this account.' });
    }

    const validAnswer = bcrypt.compareSync(securityAnswer.trim().toLowerCase(), user.securityAnswerHash);
    if (!validAnswer) {
      return res.status(400).json({ message: 'Incorrect recovery question answer.' });
    }

    // Update password
    const salt = bcrypt.genSaltSync(10);
    user.passwordHash = bcrypt.hashSync(newPassword, salt);
    LocalDB.saveUser(user);
    LocalDB.log('auth', `Password reset successful for ${email}`, email);

    res.json({ message: 'Password reset successful. Please login.' });
  } catch (error: any) {
    res.status(500).json({ message: error?.message || 'Forgot password reset error' });
  }
});

app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = LocalDB.findUserByEmail(req.user!.email);
    if (!user) {
      return res.status(404).json({ message: 'User session not found.' });
    }
    res.json({
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      securityQuestion: user.securityQuestion,
      hasSecurityRecovery: !!user.securityAnswerHash
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Me auth endpoint error' });
  }
});

// 3. Stats Dashboard Route
app.get('/api/dashboard/stats', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const stats = LocalDB.getDashboardStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ message: 'Could not fetch dashboard statistics.' });
  }
});

// 4. Student Management Routes
app.get('/api/students', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { search, department, semester } = req.query;
    let list = LocalDB.getStudents();

    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(s => 
        s.fullName.toLowerCase().includes(q) || 
        s.studentId.toLowerCase().includes(q) || 
        s.email.toLowerCase().includes(q)
      );
    }

    if (department && department !== 'All') {
      list = list.filter(s => s.department === department);
    }

    if (semester && semester !== 'All') {
      list = list.filter(s => s.semester === semester);
    }

    res.json(list);
  } catch (error: any) {
    res.status(500).json({ message: 'Error retrieving students.' });
  }
});

app.get('/api/students/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const student = LocalDB.findStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found.' });
    }

    // Attach student attendance analytics and grade list
    const studentAttendance = LocalDB.getAttendance().filter(a => a.studentId === student.id);
    const studentGrades = LocalDB.getMarks().filter(m => m.studentId === student.id);

    const totalDays = studentAttendance.length;
    const presentCount = studentAttendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const attendancePercentage = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 100;

    res.json({
      student,
      attendance: studentAttendance,
      grades: studentGrades,
      attendancePercentage
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching student profile details.' });
  }
});

app.post('/api/students', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const data = req.body;
    if (!data.fullName || !data.email || !data.department || !data.semester) {
      return res.status(400).json({ message: 'Please provide full name, email, department, and semester.' });
    }

    // Generate random studentId
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const newStudentId = `STU2026${randNum}`;

    const newStudent: Student = {
      id: `stu_${Date.now()}`,
      studentId: newStudentId,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone || '',
      department: data.department,
      semester: data.semester,
      address: data.address || '',
      gender: data.gender || 'Male',
      dateOfBirth: data.dateOfBirth || '2005-01-01',
      profileImage: data.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      createdAt: new Date().toISOString()
    };

    LocalDB.saveStudent(newStudent);
    LocalDB.log('student', `Added new student: ${newStudent.fullName} (${newStudent.studentId})`, req.user!.email);

    res.status(201).json(newStudent);
  } catch (error: any) {
    res.status(500).json({ message: 'Could not write new student record.' });
  }
});

app.put('/api/students/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const student = LocalDB.findStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const updated: Student = {
      ...student,
      ...req.body,
      id: student.id, // protect identifier
      studentId: student.studentId // protect studentId
    };

    LocalDB.saveStudent(updated);
    LocalDB.log('student', `Updated student record for ${updated.fullName} (${updated.studentId})`, req.user!.email);

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update student profile.' });
  }
});

app.delete('/api/students/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const student = LocalDB.findStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student match not found.' });
    }

    LocalDB.deleteStudent(student.id);
    LocalDB.log('student', `Deleted student: ${student.fullName} (${student.studentId})`, req.user!.email);

    res.json({ message: `Successfully deleted student ${student.fullName}.` });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to delete student record.' });
  }
});

// 5. Faculty / Teacher CRUD
app.get('/api/faculty', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { department } = req.query;
    let list = LocalDB.getFaculty();

    if (department && department !== 'All') {
      list = list.filter(f => f.department === department);
    }

    res.json(list);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching faculty list.' });
  }
});

app.post('/api/faculty', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const data = req.body;
    if (!data.fullName || !data.email || !data.department || !data.designation) {
      return res.status(400).json({ message: 'Please provide full name, email, department, and designation.' });
    }

    const randNum = Math.floor(100 + Math.random() * 900);
    const fId = `FAC2026${randNum}`;

    const newFac: Faculty = {
      id: `fac_${Date.now()}`,
      facultyId: fId,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone || '',
      department: data.department,
      designation: data.designation,
      address: data.address || '',
      gender: data.gender || 'Male',
      createdAt: new Date().toISOString()
    };

    LocalDB.saveFaculty(newFac);
    LocalDB.log('faculty', `Enrolled faculty member: ${newFac.fullName} (${newFac.designation})`, req.user!.email);

    res.status(201).json(newFac);
  } catch (errorValue: any) {
    res.status(500).json({ message: 'Error rolling up faculty record.' });
  }
});

app.put('/api/faculty/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = LocalDB.findFacultyById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Faculty member not found.' });
    }

    const updated: Faculty = {
      ...item,
      ...req.body,
      id: item.id,
      facultyId: item.facultyId
    };

    LocalDB.saveFaculty(updated);
    LocalDB.log('faculty', `Modified faculty profile: ${updated.fullName}`, req.user!.email);

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to update faculty member.' });
  }
});

app.delete('/api/faculty/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = LocalDB.findFacultyById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Faculty record not found.' });
    }

    LocalDB.deleteFaculty(item.id);
    LocalDB.log('faculty', `Discharged faculty member: ${item.fullName}`, req.user!.email);

    res.json({ message: 'Faculty record removed.' });
  } catch (e: any) {
    res.status(500).json({ message: 'Failed to remove faculty member.' });
  }
});

// 6. Attendance Routes
app.get('/api/attendance', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { date, department, semester } = req.query;
    
    if (!date) {
      return res.status(400).json({ message: 'Attendance date query parameter is required.' });
    }

    const dateStr = String(date);
    const existingRecords = LocalDB.getAttendanceByDate(dateStr);
    const students = LocalDB.getStudents();

    // Filter students by department & semester if specified
    let filteredStudents = students;
    if (department && department !== 'All') {
      filteredStudents = filteredStudents.filter(s => s.department === department);
    }
    if (semester && semester !== 'All') {
      filteredStudents = filteredStudents.filter(s => s.semester === semester);
    }

    // Build status list for students
    const report = filteredStudents.map(student => {
      const match = existingRecords.find(r => r.studentId === student.id);
      return {
        studentId: student.id,
        studentName: student.fullName,
        studentCode: student.studentId,
        department: student.department,
        semester: student.semester,
        attendanceId: match?.id || '',
        status: match?.status || '', // empty means not marked yet
        remarks: match?.remarks || ''
      };
    });

    res.json(report);
  } catch (error: any) {
    res.status(500).json({ message: 'Error retrieving status report.' });
  }
});

app.post('/api/attendance/bulk', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { date, records } = req.body;

    if (!date || !Array.isArray(records)) {
      return res.status(400).json({ message: 'Missing date or student list attributes.' });
    }

    const parsedRecords: Attendance[] = records.map((r: any) => ({
      id: r.attendanceId || `att_${r.studentId}_${date}`,
      studentId: r.studentId,
      date,
      status: r.status || 'Present',
      remarks: r.remarks || ''
    }));

    LocalDB.saveBulkAttendance(parsedRecords);
    LocalDB.log('attendance', `Marked attendance for ${parsedRecords.length} students on ${date}`, req.user!.email);

    res.json({ message: 'Attendance report saved successfully.' });
  } catch (e: any) {
    res.status(500).json({ message: 'Failed to submit bulk attendance.' });
  }
});

// 7. Marks & Subject Grades Routes
app.get('/api/marks', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { studentId, subject } = req.query;
    let list = LocalDB.getMarks();

    if (studentId) {
      list = list.filter(m => m.studentId === studentId);
    }
    if (subject && subject !== 'All') {
      list = list.filter(m => m.subjectName === subject);
    }

    const students = LocalDB.getStudents();
    const result = list.map(m => {
      const s = students.find(stud => stud.id === m.studentId);
      return {
        ...m,
        studentName: s?.fullName || 'Unknown Student',
        studentCode: s?.studentId || ''
      };
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ message: 'Error retrieving academic marks.' });
  }
});

app.post('/api/marks', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { studentId, subjectName, obtainedMarks, totalMarks, examType, remarks } = req.body;

    if (!studentId || !subjectName || obtainedMarks === undefined || !totalMarks) {
      return res.status(400).json({ message: 'Missing required grading details.' });
    }

    const percent = Math.round((obtainedMarks / totalMarks) * 100);
    // Grade calculation logic
    let grade = 'F';
    if (percent >= 90) grade = 'A+';
    else if (percent >= 80) grade = 'A';
    else if (percent >= 70) grade = 'B';
    else if (percent >= 60) grade = 'C';
    else if (percent >= 50) grade = 'D';

    const newMark: Marks = {
      id: `mrk_${Date.now()}`,
      studentId,
      subjectName,
      obtainedMarks: Number(obtainedMarks),
      totalMarks: Number(totalMarks),
      grade,
      examType: examType || 'Midterm',
      remarks: remarks || '',
      date: new Date().toISOString().split('T')[0]
    };

    LocalDB.saveMarks(newMark);
    
    const stu = LocalDB.findStudentById(studentId);
    LocalDB.log('marks', `Added ${subjectName} grade (${grade}) for student: ${stu?.fullName}`, req.user!.email);

    res.status(201).json(newMark);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to index performance grades.' });
  }
});

app.put('/api/marks/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const mark = LocalDB.getMarks().find(m => m.id === req.params.id);
    if (!mark) {
      return res.status(404).json({ message: 'Academic marks entry not found.' });
    }

    const { obtainedMarks, totalMarks, subjectName, examType, remarks } = req.body;

    const finalObtained = obtainedMarks !== undefined ? Number(obtainedMarks) : mark.obtainedMarks;
    const finalTotal = totalMarks ? Number(totalMarks) : mark.totalMarks;
    const percent = Math.round((finalObtained / finalTotal) * 100);

    let grade = 'F';
    if (percent >= 90) grade = 'A+';
    else if (percent >= 80) grade = 'A';
    else if (percent >= 70) grade = 'B';
    else if (percent >= 60) grade = 'C';
    else if (percent >= 50) grade = 'D';

    const updated: Marks = {
      ...mark,
      subjectName: subjectName || mark.subjectName,
      obtainedMarks: finalObtained,
      totalMarks: finalTotal,
      examType: examType || mark.examType,
      remarks: remarks || mark.remarks,
      grade
    };

    LocalDB.saveMarks(updated);
    const stu = LocalDB.findStudentById(mark.studentId);
    LocalDB.log('marks', `Updated academic score in ${updated.subjectName} for ${stu?.fullName}`, req.user!.email);

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ message: 'Failed to update academic entry.' });
  }
});

app.delete('/api/marks/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const mark = LocalDB.getMarks().find(m => m.id === req.params.id);
    if (!mark) {
      return res.status(404).json({ message: 'Performance record not found.' });
    }

    LocalDB.deleteMarks(mark.id);
    const stu = LocalDB.findStudentById(mark.studentId);
    LocalDB.log('marks', `Removed score item for student: ${stu?.fullName}`, req.user!.email);

    res.json({ message: 'Score entry deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to erase score entry.' });
  }
});

// 8. Department Routes
app.get('/api/departments', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    res.json(LocalDB.getDepartments());
  } catch (e) {
    res.status(500).json({ message: 'Failed to yield departments.' });
  }
});

app.post('/api/departments', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, code, description } = req.body;
    if (!name || !code) {
      return res.status(400).json({ message: 'Department name and unique code are required.' });
    }

    const list = LocalDB.getDepartments();
    if (list.some(d => d.code.toUpperCase() === code.toUpperCase())) {
      return res.status(400).json({ message: 'A department with this code already exists.' });
    }

    const newDept: Department = {
      id: `dept_${Date.now()}`,
      name,
      code: code.toUpperCase(),
      description: description || ''
    };

    LocalDB.saveDepartment(newDept);
    LocalDB.log('system', `Created new collegiate department: ${newDept.name} (${newDept.code})`, req.user!.email);

    res.status(201).json(newDept);
  } catch (err) {
    res.status(500).json({ message: 'Failed to declare department.' });
  }
});

app.delete('/api/departments/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const dept = LocalDB.getDepartments().find(d => d.id === req.params.id);
    if (!dept) {
      return res.status(404).json({ message: 'Department not found.' });
    }

    LocalDB.deleteDepartment(dept.id);
    LocalDB.log('system', `Dissolved collegiate department: ${dept.name}`, req.user!.email);

    res.json({ message: 'Department dissolved.' });
  } catch (e) {
    res.status(500).json({ message: 'Could not dismantle department.' });
  }
});

// 9. Settings Configuration Updates
app.put('/api/settings/profile', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = LocalDB.findUserByEmail(req.user!.email);
    if (!user) {
      return res.status(404).json({ message: 'Session user validation failed.' });
    }

    const { fullName, email, securityQuestion, securityAnswer } = req.body;

    if (!fullName || !email) {
      return res.status(400).json({ message: 'Full name and email cannot be blank.' });
    }

    user.fullName = fullName;
    user.email = email;
    
    if (securityQuestion) {
      user.securityQuestion = securityQuestion;
    }
    if (securityAnswer) {
      const salt = bcrypt.genSaltSync(10);
      user.securityAnswerHash = bcrypt.hashSync(securityAnswer.trim().toLowerCase(), salt);
    }

    LocalDB.saveUser(user);
    LocalDB.log('auth', `Updated user settings for Profile: ${email}`, email);

    // Re-issue JWT with potentially updated details
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

    res.json({
      message: 'Profile configurations synchronized successfully.',
      token,
      user: {
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (e: any) {
    res.status(500).json({ message: 'Could not write profile modifications.' });
  }
});

app.put('/api/settings/security', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = LocalDB.findUserByEmail(req.user!.email);
    if (!user) {
      return res.status(404).json({ message: 'User verification failed.' });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current password and new password are required.' });
    }

    const validCurrent = bcrypt.compareSync(currentPassword, user.passwordHash);
    if (!validCurrent) {
      return res.status(400).json({ message: 'The current password you input is incorrect.' });
    }

    const salt = bcrypt.genSaltSync(10);
    user.passwordHash = bcrypt.hashSync(newPassword, salt);
    
    LocalDB.saveUser(user);
    LocalDB.log('auth', `Password changed successfully for ${user.email}`, user.email);

    res.json({ message: 'Security password updated. Your account is secured.' });
  } catch (e: any) {
    res.status(500).json({ message: 'Global security password adjustment error.' });
  }
});


// Serve application bundle files
async function startServer() {
  if (process.env.DISABLE_HMR === 'true') {
    // Disable any Vite watcher logging
  }

  // Vite development middleware or static production serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started successfully on port ${PORT}`);
  });
}

startServer();
