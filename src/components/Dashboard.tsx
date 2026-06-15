import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, GraduationCap, BookOpen, Clock, Activity, TrendingUp, Award } from 'lucide-react';
import { DashboardStats } from '../types.js';

interface DashboardProps {
  stats: DashboardStats;
  isDarkMode: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function Dashboard({ stats, isDarkMode }: DashboardProps) {
  const cards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: GraduationCap,
      color: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-500',
      desc: 'Enrolled students'
    },
    {
      title: 'Total Teachers',
      value: stats.totalTeachers,
      icon: Users,
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-500',
      desc: 'Active faculty members'
    },
    {
      title: 'Active Courses',
      value: stats.totalCourses,
      icon: BookOpen,
      color: 'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-500',
      desc: 'Subject departments'
    },
    {
      title: 'Attendance Rate',
      value: `${stats.attendancePercentage}%`,
      icon: Clock,
      color: 'from-rose-500/20 to-red-500/20 border-rose-500/30 text-rose-500',
      desc: 'Roll call average'
    }
  ];

  return (
    <div id="dashboard-container" className="space-y-6">
      {/* Cards Grid */}
      <div id="stat-cards-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div
            key={idx}
            id={`stat-card-${idx}`}
            className={`p-6 rounded-2xl border bg-gradient-to-tr ${card.color} ${
              isDarkMode ? 'bg-slate-900/40 backdrop-blur-md' : 'bg-white/80'
            } shadow-lg transition-transform hover:scale-[1.02] duration-300`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {card.title}
                </p>
                <h3 className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                  {card.value}
                </h3>
              </div>
              <div className={`p-3 rounded-xl bg-white/10 border border-white/20`}>
                <card.icon className="h-6 w-6" />
              </div>
            </div>
            <p className={`text-xs mt-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              • {card.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Panel */}
      <div id="charts-panel-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Attendance Chart */}
        <div
          id="attendance-chart-card"
          className={`lg:col-span-2 p-6 rounded-2xl border ${
            isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'
          } shadow-md backdrop-blur-md`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Attendance Rate Trend
              </h4>
              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Monthly rolling attendance performance percentage
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-indigo-500" />
          </div>

          <div id="attendance-chart-wrapper" className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.monthlyAttendance}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#334155' : '#f1f5f9'} />
                <XAxis dataKey="month" stroke={isDarkMode ? '#94a3b8' : '#64748b'} fontSize={12} />
                <YAxis domain={[70, 100]} stroke={isDarkMode ? '#94a3b8' : '#64748b'} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                    borderColor: isDarkMode ? '#475569' : '#e2e8f0',
                    color: isDarkMode ? '#f8fafc' : '#0f172a'
                  }}
                />
                <Legend verticalAlign="top" height={36} />
                <Line
                  type="monotone"
                  dataKey="rate"
                  name="Attendance %"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender Distribution Pie Chart */}
        <div
          id="gender-pie-chart-card"
          className={`p-6 rounded-2xl border ${
            isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'
          } shadow-md backdrop-blur-md`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Student Demographics
              </h4>
              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Gender ratio split (Male/Female/Other)
              </p>
            </div>
            <Users className="h-5 w-5 text-emerald-500" />
          </div>

          <div id="gender-pie-wrapper" className="h-64 sm:h-72 flex flex-col justify-between">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.genderDistribution}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="sub"
                  >
                    {stats.genderDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                      borderColor: isDarkMode ? '#475569' : '#e2e8f0',
                      color: isDarkMode ? '#f8fafc' : '#0f172a'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Pie Legends */}
            <div id="gender-pie-legend" className="grid grid-cols-3 gap-2 text-center text-xs">
              {stats.genderDistribution.map((entry, index) => (
                <div key={index} className="flex flex-col items-center">
                  <span className="flex items-center space-x-1">
                    <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>{entry.sub}</span>
                  </span>
                  <span className={`font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Panel: Performance Bar & Activities */}
      <div id="perf-activities-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject wise Performance Chart */}
        <div
          id="subject-bar-chart-card"
          className={`lg:col-span-2 p-6 rounded-2xl border ${
            isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'
          } shadow-md backdrop-blur-md`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Subject-wise Performance
              </h4>
              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Class-wide average GPA score percentage by course
              </p>
            </div>
            <Award className="h-5 w-5 text-amber-500" />
          </div>

          <div id="subject-bar-wrapper" className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.performanceAnalytics}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#334155' : '#f1f5f9'} />
                <XAxis dataKey="subject" stroke={isDarkMode ? '#94a3b8' : '#64748b'} fontSize={10} />
                <YAxis domain={[0, 100]} stroke={isDarkMode ? '#94a3b8' : '#64748b'} fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                    borderColor: isDarkMode ? '#475569' : '#e2e8f0',
                    color: isDarkMode ? '#f8fafc' : '#0f172a'
                  }}
                />
                <Legend verticalAlign="top" height={36} />
                <Bar dataKey="averageScore" name="Avg Percent" fill="#10b981" radius={[4, 4, 0, 0]}>
                  {stats.performanceAnalytics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activities Log */}
        <div
          id="recent-activities-card"
          className={`p-6 rounded-2xl border ${
            isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'
          } shadow-md backdrop-blur-md flex flex-col`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Recent Activities
              </h4>
              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Audit log trail of ledger adjustments
              </p>
            </div>
            <Activity className="h-5 w-5 text-rose-500" />
          </div>

          <div id="activities-scroll-box" className="space-y-4 max-h-[290px] overflow-y-auto pr-1 flex-1">
            {stats.recentActivities && stats.recentActivities.length > 0 ? (
              stats.recentActivities.map((log) => {
                let badgeColor = 'bg-slate-500/10 text-slate-500';
                if (log.category === 'student') badgeColor = 'bg-blue-500/10 text-blue-500';
                if (log.category === 'faculty') badgeColor = 'bg-emerald-500/10 text-emerald-500';
                if (log.category === 'attendance') badgeColor = 'bg-rose-500/10 text-rose-500';
                if (log.category === 'marks') badgeColor = 'bg-amber-500/10 text-amber-500';
                if (log.category === 'auth') badgeColor = 'bg-purple-500/10 text-purple-500';

                return (
                  <div key={log.id} className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${badgeColor}`}>
                        {log.category}
                      </span>
                      <span className={`text-[10px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className={`text-xs mt-1.5 font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      {log.message}
                    </p>
                    <p className={`text-[9px] mt-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                      By: {log.userEmail}
                    </p>
                  </div>
                );
              })
            ) : (
              <p className={`text-xs text-center py-8 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                No action records logged yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
