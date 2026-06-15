import React, { useState, useEffect } from 'react';
import { Calendar, Save, CheckCircle, AlertOctagon, Clock, RefreshCw, Sparkles, Filter } from 'lucide-react';
import { Department } from '../types.js';

interface AttendanceRow {
  studentId: string;
  studentName: string;
  studentCode: string;
  department: string;
  semester: string;
  attendanceId: string;
  status: 'Present' | 'Absent' | 'Late' | '';
  remarks: string;
}

interface AttendanceProps {
  departments: Department[];
  isDarkMode: boolean;
  onFetchRoster: (date: string, department: string, semester: string) => Promise<AttendanceRow[]>;
  onSaveRoster: (date: string, records: { studentId: string; attendanceId: string; status: 'Present' | 'Absent' | 'Late'; remarks: string }[]) => Promise<boolean>;
}

export default function Attendance({
  departments,
  isDarkMode,
  onFetchRoster,
  onSaveRoster
}: AttendanceProps) {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [dept, setDept] = useState('All');
  const [semester, setSemester] = useState('All');
  
  const [roster, setRoster] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const semestersList = [
    'Semester 1',
    'Semester 2',
    'Semester 3',
    'Semester 4',
    'Semester 5',
    'Semester 6',
    'Semester 7',
    'Semester 8'
  ];

  const loadRoster = async () => {
    setLoading(true);
    setSuccessMsg('');
    try {
      const data = await onFetchRoster(date, dept, semester);
      setRoster(data);
    } catch (err) {
      console.error('Error fetching attendance roster:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoster();
  }, [date, dept, semester]);

  const updateStatus = (index: number, status: 'Present' | 'Absent' | 'Late') => {
    const updated = [...roster];
    updated[index].status = status;
    setRoster(updated);
  };

  const updateRemarks = (index: number, remarks: string) => {
    const updated = [...roster];
    updated[index].remarks = remarks;
    setRoster(updated);
  };

  const markAll = (status: 'Present' | 'Absent' | 'Late') => {
    const updated = roster.map(r => ({ ...r, status }));
    setRoster(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate all have a status
    const unselected = roster.filter(r => !r.status);
    if (unselected.length > 0) {
      alert(`Please select an attendance roll status for all students (${unselected.length} incomplete).`);
      return;
    }

    setSaving(true);
    setSuccessMsg('');
    try {
      const payload = roster.map(r => ({
        studentId: r.studentId,
        attendanceId: r.attendanceId,
        status: r.status as 'Present' | 'Absent' | 'Late',
        remarks: r.remarks
      }));

      const ok = await onSaveRoster(date, payload);
      if (ok) {
        setSuccessMsg('Attendance roll ledger saved to Cloud Run DB successfully!');
        // Refresh
        setTimeout(() => {
          setSuccessMsg('');
        }, 4000);
      }
    } catch (err) {
      alert('Failed to save daily Ledger.');
    } finally {
      setSaving(false);
    }
  };

  // Math metrics for roster
  const total = roster.length;
  const presentCount = roster.filter(r => r.status === 'Present').length;
  const lateCount = roster.filter(r => r.status === 'Late').length;
  const absentCount = roster.filter(r => r.status === 'Absent').length;
  const attendanceRate = total > 0 ? Math.round(((presentCount + lateCount) / total) * 100) : 0;

  return (
    <div id="attendance-section" className="space-y-6">
      {/* Roster query options */}
      <div id="attendance-roster-query" className={`p-6 rounded-2xl border ${
        isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100 shadow-md'
      }`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className={`block text-xs font-semibold mb-2 uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Attendance Roll Date
            </label>
            <div className="relative">
              <Calendar className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none ${
                  isDarkMode ? 'bg-slate-800/40 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                }`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-semibold mb-2 uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Department / Classroom
            </label>
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border text-sm font-medium focus:outline-none ${
                isDarkMode ? 'bg-slate-800/40 border-slate-700 text-slate-300 focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-700 focus:border-blue-500'
              }`}
            >
              <option value="All">All Departments</option>
              {departments.map(d => (
                <option key={d.id} value={d.code}>{d.code} - {d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={`block text-xs font-semibold mb-2 uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Semesters
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border text-sm font-medium focus:outline-none ${
                isDarkMode ? 'bg-slate-800/40 border-slate-700 text-slate-300 focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-700 focus:border-blue-500'
              }`}
            >
              <option value="All">All Semesters</option>
              {semestersList.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={loadRoster}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold border flex items-center justify-center space-x-2 transition-colors ${
                isDarkMode ? 'border-slate-800 hover:bg-slate-805 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Reload Roster</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-24">
          <RefreshCw className="mx-auto h-10 w-10 text-blue-500 animate-spin mb-3" />
          <p className="text-sm font-semibold">Generating daily roster roll sheet...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Quick Metrics Bar */}
          {total > 0 && (
            <div id="attendance-status-line" className={`grid grid-cols-2 md:grid-cols-5 gap-3 p-4 rounded-xl border ${
              isDarkMode ? 'bg-slate-900/20 border-slate-850' : 'bg-slate-50/50 border-slate-100'
            }`}>
              <div className="text-center md:border-r border-slate-200 dark:border-slate-800 last:border-0 p-2">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Stated</p>
                <p className={`text-xl font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{total}</p>
              </div>
              <div className="text-center md:border-r border-slate-200 dark:border-slate-800 last:border-0 p-2">
                <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Present</p>
                <p className="text-xl font-black mt-1 text-emerald-500">{presentCount}</p>
              </div>
              <div className="text-center md:border-r border-slate-200 dark:border-slate-800 last:border-0 p-2">
                <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Late</p>
                <p className="text-xl font-black mt-1 text-amber-500">{lateCount}</p>
              </div>
              <div className="text-center md:border-r border-slate-200 dark:border-slate-800 last:border-0 p-2">
                <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider">Absent</p>
                <p className="text-xl font-black mt-1 text-rose-500">{absentCount}</p>
              </div>
              <div className="text-center col-span-2 md:col-span-1 p-2">
                <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">Current Attendance</p>
                <p className="text-xl font-black mt-1 text-indigo-500">{attendanceRate}%</p>
              </div>
            </div>
          )}

          {/* Table Container */}
          <div className={`p-6 rounded-2xl border ${
            isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100 shadow-md'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800/60">
              <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Classroom Academic Roster Ledger
              </h3>
              
              {total > 0 && (
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-400 font-medium">Bulk Mark:</span>
                  <button
                    type="button"
                    onClick={() => markAll('Present')}
                    className="px-2.5 py-1 text-[10px] font-extrabold rounded-md border border-emerald-500/30 text-emerald-500 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors"
                  >
                    All Present
                  </button>
                  <button
                    type="button"
                    onClick={() => markAll('Absent')}
                    className="px-2.5 py-1 text-[10px] font-extrabold rounded-md border border-rose-500/30 text-rose-500 bg-rose-500/5 hover:bg-rose-500/10 transition-colors"
                  >
                    All Absent
                  </button>
                </div>
              )}
            </div>

            {roster.length > 0 ? (
              <div id="roster-spreadsheet" className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase text-slate-400 dark:text-slate-500">
                      <th className="pb-3 pr-2">Student Name</th>
                      <th className="pb-3 px-2">Department & Term</th>
                      <th className="pb-3 px-2 text-center">Mark Roll Status</th>
                      <th className="pb-3 pl-2 max-w-xs">Attendance log remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-105 dark:divide-slate-800/50">
                    {roster.map((row, index) => (
                      <tr key={row.studentId} className="hover:bg-slate-50/20 dark:hover:bg-slate-800/5">
                        <td className="py-3.5 pr-2">
                          <div>
                            <p className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{row.studentName}</p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500">{row.studentCode}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-2 text-xs">
                          <div>
                            <p className="font-semibold">{row.department}</p>
                            <p className="text-[10px] text-slate-400 shrink-0">{row.semester}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-2">
                          <div className="flex items-center justify-center space-x-1.5">
                            <button
                              type="button"
                              onClick={() => updateStatus(index, 'Present')}
                              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-all ${
                                row.status === 'Present'
                                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20'
                                  : isDarkMode ? 'border-slate-800 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <CheckCircle className="h-3 w-3 shrink-0" />
                              <span>Present</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(index, 'Late')}
                              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-all ${
                                row.status === 'Late'
                                  ? 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/20'
                                  : isDarkMode ? 'border-slate-800 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <Clock className="h-3 w-3 shrink-0" />
                              <span>Late</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(index, 'Absent')}
                              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-all ${
                                row.status === 'Absent'
                                  ? 'bg-red-500 border-red-500 text-white shadow-md shadow-red-500/20'
                                  : isDarkMode ? 'border-slate-800 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <AlertOctagon className="h-3 w-3 shrink-0" />
                              <span>Absent</span>
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 pl-2 max-w-xs">
                          <input
                            type="text"
                            placeholder="Add sick leave, transit delay notes..."
                            value={row.remarks}
                            onChange={(e) => updateRemarks(index, e.target.value)}
                            className={`w-full px-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
                              isDarkMode ? 'bg-slate-800/40 border-slate-705 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                            }`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-20">
                <Sparkles className="mx-auto h-10 w-10 text-slate-400 mb-2" />
                <p className={`text-sm font-semibold mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  No student roster profiles loaded.
                </p>
                <p className="text-xs text-slate-400">
                  Select a valid department or semester group filter to generate class lists.
                </p>
              </div>
            )}

            {/* Save Ledger CTA Bar */}
            {roster.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t border-dashed border-slate-100 dark:border-slate-800">
                {successMsg ? (
                  <p className="text-xs text-emerald-500 font-extrabold flex items-center space-x-1">
                    <CheckCircle className="h-4 w-4" />
                    <span>{successMsg}</span>
                  </p>
                ) : (
                  <p className="text-xs text-slate-450 dark:text-slate-500 font-medium">
                    Note: Submitting overrides matching dates, times, and previously written roll call indexes.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center space-x-1.5 px-6 py-2.5 rounded-xl text-xs font-extrabold bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 text-white shadow-lg transition-colors cursor-pointer"
                >
                  {saving ? (
                    <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                  ) : (
                    <Save className="h-4.5 w-4.5" />
                  )}
                  <span>{saving ? 'Saving System Ledger...' : 'Submit Daily Roll Ledger'}</span>
                </button>
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
