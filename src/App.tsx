import { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  LayoutDashboard, 
  Users, 
  Clock, 
  Award, 
  Building2, 
  FileText, 
  Settings as SettingsIcon, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X,
  User as UserIcon,
  Activity,
  RefreshCw
} from 'lucide-react';
import Auth from './components/Auth.tsx';
import Dashboard from './components/Dashboard.tsx';
import Students from './components/Students.tsx';
import FacultyComponent from './components/Faculty.tsx';
import Attendance from './components/Attendance.tsx';
import MarksComponent from './components/Marks.tsx';
import Departments from './components/Departments.tsx';
import Reports from './components/Reports.tsx';
import Settings from './components/Settings.tsx';
import { Student, Faculty, Attendance as AttendanceType, Marks, Department, DashboardStats } from './types.ts';

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('sms_auth_token'));
  const [currentUser, setCurrentUser] = useState<{ fullName: string; email: string; role: string; securityQuestion?: string; hasSecurityRecovery?: boolean } | null>(null);
  
  // UI Preferences
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('sms_dark_mode');
    return saved ? saved === 'true' : true; // Default dark mode for visual impact
  });
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Data layers
  const [students, setStudents] = useState<Student[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [allMarks, setAllMarks] = useState<Marks[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [attendance, setAttendance] = useState<AttendanceType[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  
  const [loading, setLoading] = useState(false);

  // Time ticker
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Save dark mode
  useEffect(() => {
    localStorage.setItem('sms_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // Auth bootstrap check
  useEffect(() => {
    if (token) {
      bootstrapSession();
    }
  }, [token]);

  const bootstrapSession = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data);
        await refreshAllData();
      } else {
        // Token expired/invalid
        handleLogout();
      }
    } catch (err) {
      console.error('Bootstrap session error:', err);
      handleLogout();
    } finally {
      setLoading(false);
    }
  };

  const refreshAllData = async () => {
    if (!token) return;
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      // Fetch stats
      const statsRes = await fetch('/api/dashboard/stats', { headers });
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
      
      // Fetch students
      const studRes = await fetch('/api/students', { headers });
      if (studRes.ok) {
        setStudents(await studRes.json());
      }

      // Fetch faculty
      const facRes = await fetch('/api/faculty', { headers });
      if (facRes.ok) {
        setFaculty(await facRes.json());
      }

      // Fetch marks
      const marksRes = await fetch('/api/marks', { headers });
      if (marksRes.ok) {
        setAllMarks(await marksRes.json());
      }

      // Fetch departments
      const deptsRes = await fetch('/api/departments', { headers });
      if (deptsRes.ok) {
        setDepartments(await deptsRes.json());
      }

      // Fetch general attendance records list
      const attRes = await fetch('/api/marks', { headers }); // We fetch actual marks for list layout
      
    } catch (err) {
      console.error('Error loading collections reports:', err);
    }
  };

  const handleLoginSuccess = (newToken: string, user: any) => {
    localStorage.setItem('sms_auth_token', newToken);
    setToken(newToken);
    setCurrentUser(user);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('sms_auth_token');
    setToken(null);
    setCurrentUser(null);
    setStudents([]);
    setFaculty([]);
    setAllMarks([]);
    setDepartments([]);
    setAttendance([]);
    setStats(null);
  };

  // --- Student operations proxies ---
  const handleAddStudent = async (studentData: Partial<Student>) => {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(studentData)
    });
    const data = await res.json();
    if (res.ok) {
      await refreshAllData();
      return data;
    }
    throw new Error(data.message || 'Failed to add student.');
  };

  const handleEditStudent = async (id: string, studentData: Partial<Student>) => {
    const res = await fetch(`/api/students/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(studentData)
    });
    const data = await res.json();
    if (res.ok) {
      await refreshAllData();
      return data;
    }
    throw new Error(data.message || 'Failed to edit student.');
  };

  const handleDeleteStudent = async (id: string) => {
    const res = await fetch(`/api/students/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      await refreshAllData();
      return true;
    }
    return false;
  };

  // --- Faculty Operations ---
  const handleAddFaculty = async (facData: Partial<Faculty>) => {
    const res = await fetch('/api/faculty', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(facData)
    });
    const data = await res.json();
    if (res.ok) {
      await refreshAllData();
      return data;
    }
    throw new Error(data.message || 'Failed to add faculty.');
  };

  const handleEditFaculty = async (id: string, facData: Partial<Faculty>) => {
    const res = await fetch(`/api/faculty/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(facData)
    });
    const data = await res.json();
    if (res.ok) {
      await refreshAllData();
      return data;
    }
    throw new Error(data.message || 'Failed to edit faculty.');
  };

  const handleDeleteFaculty = async (id: string) => {
    const res = await fetch(`/api/faculty/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      await refreshAllData();
      return true;
    }
    return false;
  };

  // --- Marks Operations ---
  const handleAddMarks = async (marksData: Partial<Marks>) => {
    const res = await fetch('/api/marks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(marksData)
    });
    const data = await res.json();
    if (res.ok) {
      await refreshAllData();
      return data;
    }
    throw new Error(data.message || 'Failed to record marks.');
  };

  const handleEditMarks = async (id: string, examData: Partial<Marks>) => {
    const res = await fetch(`/api/marks/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(examData)
    });
    const data = await res.json();
    if (res.ok) {
      await refreshAllData();
      return data;
    }
    throw new Error(data.message || 'Failed to edit mark.');
  };

  const handleDeleteMarks = async (id: string) => {
    const res = await fetch(`/api/marks/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      await refreshAllData();
      return true;
    }
    return false;
  };

  // --- Department Operations ---
  const handleAddDepartment = async (deptData: Partial<Department>) => {
    const res = await fetch('/api/departments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(deptData)
    });
    const data = await res.json();
    if (res.ok) {
      await refreshAllData();
      return data;
    }
    throw new Error(data.message || 'Failed to create department.');
  };

  const handleDeleteDepartment = async (id: string) => {
    const res = await fetch(`/api/departments/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      await refreshAllData();
      return true;
    }
    return false;
  };

  // --- Attendance Fetch & Bulk Save ---
  const handleFetchAttendanceRoster = async (date: string, department: string, semester: string) => {
    const res = await fetch(`/api/attendance?date=${date}&department=${department}&semester=${semester}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      return await res.json();
    }
    throw new Error('Could not fetch daily attendance list.');
  };

  const handleSaveAttendanceRoster = async (date: string, records: any[]) => {
    const res = await fetch('/api/attendance/bulk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ date, records })
    });
    if (res.ok) {
      await refreshAllData();
      return true;
    }
    return false;
  };

  // --- Settings modifications ---
  const handleUpdateProfile = async (profileData: any) => {
    const res = await fetch('/api/settings/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(profileData)
    });
    const data = await res.json();
    if (res.ok) {
      setToken(data.token);
      localStorage.setItem('sms_auth_token', data.token);
      setCurrentUser(data.user);
      return data;
    }
    throw new Error(data.message || 'Could not update profile details.');
  };

  const handleUpdateSecurity = async (securityData: any) => {
    const res = await fetch('/api/settings/security', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(securityData)
    });
    const data = await res.json();
    if (res.ok) {
      return data;
    }
    throw new Error(data.message || 'Error updating password.');
  };

  // --- If unauthenticated, show Cover Register/Login screen ---
  if (!token) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  const menuItems = [
    { id: 'dashboard', label: 'Overview Metrics', icon: LayoutDashboard },
    { id: 'students', label: 'Students Workspace', icon: GraduationCap },
    { id: 'faculty', label: 'Faculty Directory', icon: Users },
    { id: 'attendance', label: 'Attendance Ledger', icon: Clock },
    { id: 'marks', label: 'Marks & Evaluations', icon: Award },
    { id: 'departments', label: 'Departments Allocation', icon: Building2 },
    { id: 'reports', label: 'Reporting & Documents', icon: FileText },
    { id: 'settings', label: 'Systems Settings', icon: SettingsIcon }
  ];

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-950 via-zinc-900 to-slate-900 text-slate-100' 
        : 'bg-gradient-to-br from-slate-50 via-zinc-100/50 to-slate-100 text-slate-800'
    }`}>
      
      {/* Structural layout wrapper */}
      <div id="main-admin-layout" className="flex">
        
        {/* Left Sidebar Layout (Desktop) */}
        <aside className={`hidden xl:flex flex-col w-72 h-screen sticky top-0 border-r border-dashed ${
          isDarkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-white border-slate-200'
        } shrink-0 overflow-y-auto`}>
          {/* Logo Heading */}
          <div className="p-6 border-b border-dashed border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-3 mb-1">
              <div className="p-2 bg-blue-500 rounded-xl shadow-lg shadow-blue-500/20 text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-sm font-black tracking-tight leading-none uppercase text-blue-500">
                  Registrar Hub
                </h1>
                <span className="text-[10px] uppercase font-bold text-slate-400">SaaS Suite</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 flex-1 space-y-1.5 focus-indigo-300">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                      : isDarkMode 
                        ? 'text-slate-400 hover:text-white hover:bg-slate-900/40' 
                        : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Active Operator Status Box */}
          <div className="p-4 border-t border-dashed border-slate-100 dark:border-slate-850 bg-white/5 backdrop-blur-md">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-emerald-500 font-extrabold text-sm border border-emerald-500/30 shrink-0">
                <UserIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black truncate">{currentUser?.fullName || 'Academic Admin'}</p>
                <p className="text-[9px] text-slate-400 font-bold truncate">{currentUser?.email || 'admin@school.com'}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-2 border rounded-xl text-xs font-semibold hover:bg-red-500/10 hover:border-red-500/20 text-red-500 transition-colors flex items-center justify-center space-x-1"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out Session</span>
            </button>
          </div>
        </aside>

        {/* Core Screen Frame (Right Side) */}
        <div id="core-screen-frame" className="flex-1 min-w-0 min-h-screen flex flex-col">
          
          {/* Top Header Panel bar */}
          <header className={`sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b border-dashed ${
            isDarkMode ? 'bg-slate-950/70 border-slate-800 backdrop-blur-lg' : 'bg-white/80 border-slate-200 backdrop-blur-lg'
          }`}>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="xl:hidden p-2 rounded-xl text-slate-500 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-850 shrink-0 transition-colors cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              
              <div>
                <h2 className="text-lg font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-500">
                  {menuItems.find(m => m.id === activeTab)?.label || 'Administration Console'}
                </h2>
                <p className="hidden sm:block text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                  Live ledger data active
                </p>
              </div>
            </div>

            {/* Time badge and preferences toolbar */}
            <div className="flex items-center space-x-3">
              
              {/* GMT Clock */}
              <div className={`hidden md:block px-4 py-1.5 rounded-xl border text-[11px] font-mono ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'
              }`}>
                ⏰ UTC {currentTime.toISOString().replace('T', ' ').substring(0, 19)}
              </div>

              {/* Preferences dark mode toggle */}
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2.5 rounded-xl border text-slate-450 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors cursor-pointer ${
                  isDarkMode ? 'border-slate-805' : 'border-slate-205'
                }`}
              >
                {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </header>

          {/* Active Workstation Board */}
          <main className="p-6 md:p-8 flex-1">
            {stats && (
              <>
                {activeTab === 'dashboard' && <Dashboard stats={stats} isDarkMode={isDarkMode} />}
                
                {activeTab === 'students' && (
                  <Students
                    students={students}
                    departments={departments}
                    isDarkMode={isDarkMode}
                    onAddStudent={handleAddStudent}
                    onEditStudent={handleEditStudent}
                    onDeleteStudent={handleDeleteStudent}
                    onAddMarks={handleAddMarks}
                    onEditMarks={handleEditMarks}
                    onDeleteMarks={handleDeleteMarks}
                    allMarks={allMarks}
                    allAttendance={attendance}
                  />
                )}

                {activeTab === 'faculty' && (
                  <FacultyComponent
                    faculty={faculty}
                    departments={departments}
                    isDarkMode={isDarkMode}
                    onAddFaculty={handleAddFaculty}
                    onEditFaculty={handleEditFaculty}
                    onDeleteFaculty={handleDeleteFaculty}
                  />
                )}

                {activeTab === 'attendance' && (
                  <Attendance
                    departments={departments}
                    isDarkMode={isDarkMode}
                    onFetchRoster={handleFetchAttendanceRoster}
                    onSaveRoster={handleSaveAttendanceRoster}
                  />
                )}

                {activeTab === 'marks' && (
                  <MarksComponent
                    marks={allMarks}
                    students={students}
                    isDarkMode={isDarkMode}
                    onAddMarks={handleAddMarks}
                    onEditMarks={handleEditMarks}
                    onDeleteMarks={handleDeleteMarks}
                  />
                )}

                {activeTab === 'departments' && (
                  <Departments
                    departments={departments}
                    students={students}
                    faculty={faculty}
                    isDarkMode={isDarkMode}
                    onAddDepartment={handleAddDepartment}
                    onDeleteDepartment={handleDeleteDepartment}
                  />
                )}

                {activeTab === 'reports' && (
                  <Reports
                    students={students}
                    attendance={attendance}
                    marks={allMarks}
                    departments={departments}
                    isDarkMode={isDarkMode}
                  />
                )}

                {activeTab === 'settings' && (
                  <Settings
                    currentUser={currentUser}
                    isDarkMode={isDarkMode}
                    onUpdateProfile={handleUpdateProfile}
                    onUpdateSecurity={handleUpdateSecurity}
                  />
                )}
              </>
            )}

            {!stats && (
              <div className="text-center py-24">
                <RefreshCw className="mx-auto h-12 w-12 text-blue-500 animate-spin mb-3" />
                <p className="text-sm font-semibold">Synchronizing scholastic ledger sheets...</p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Slide-out Mobile Navigation drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          {/* Overlay fade background */}
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          ></div>

          {/* Drawer Menu Canvas */}
          <aside className={`relative flex flex-col w-72 h-full p-5 shadow-2xl ${
            isDarkMode ? 'bg-slate-950 text-white' : 'bg-white text-slate-800'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-dashed border-slate-200 dark:border-slate-800 mb-6">
              <span className="font-extrabold text-blue-500">Registrar Console</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-blue-500 text-white shadow-lg'
                        : isDarkMode ? 'text-slate-400 hover:text-white hover:bg-slate-900/40' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-6 border-t border-dashed border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-sm border border-blue-500/20 shrink-0">
                  U
                </div>
                <div>
                  <p className="text-xs font-extrabold">{currentUser?.fullName || 'Johnathan Doe'}</p>
                  <p className="text-[10px] text-slate-400 truncate">{currentUser?.email || 'admin@school.com'}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 border rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/10 transition-colors flex items-center justify-center space-x-1"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
