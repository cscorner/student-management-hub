import React, { useState } from 'react';
import { FileText, Download, Printer, Filter, ShieldAlert, CheckCircle, GraduationCap, Clock, Award } from 'lucide-react';
import { Student, Attendance, Marks, Department } from '../types.js';

interface ReportsProps {
  students: Student[];
  attendance: Attendance[];
  marks: Marks[];
  departments: Department[];
  isDarkMode: boolean;
}

export default function Reports({
  students,
  attendance,
  marks,
  departments,
  isDarkMode
}: ReportsProps) {
  const [reportType, setReportType] = useState<'students' | 'attendance' | 'results'>('students');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedSem, setSelectedSem] = useState('All');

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

  // Filters
  const filteredStudents = students.filter(s => {
    const matchesDept = selectedDept === 'All' || s.department === selectedDept;
    const matchesSem = selectedSem === 'All' || s.semester === selectedSem;
    return matchesDept && matchesSem;
  });

  const getAttendanceSummary = () => {
    return filteredStudents.map(s => {
      const sAtt = attendance.filter(a => a.studentId === s.id);
      const total = sAtt.length;
      const present = sAtt.filter(a => a.status === 'Present' || a.status === 'Late').length;
      const rate = total > 0 ? Math.round((present / total) * 100) : 100;
      return {
        id: s.id,
        name: s.fullName,
        code: s.studentId,
        department: s.department,
        semester: s.semester,
        totalClasses: total,
        presentCount: present,
        absentCount: total - present,
        attendanceRate: `${rate}%`
      };
    });
  };

  const getResultsSummary = () => {
    return filteredStudents.map(s => {
      const sMarks = marks.filter(m => m.studentId === s.id);
      const totalExams = sMarks.length;
      const totalObtained = sMarks.reduce((acc, current) => acc + current.obtainedMarks, 0);
      const totalPoints = sMarks.reduce((acc, current) => acc + current.totalMarks, 0);
      const avgPercentage = totalPoints > 0 ? Math.round((totalObtained / totalPoints) * 100) : 0;
      
      let letterGrade = 'F';
      if (avgPercentage >= 90) letterGrade = 'A+';
      else if (avgPercentage >= 80) letterGrade = 'A';
      else if (avgPercentage >= 70) letterGrade = 'B';
      else if (avgPercentage >= 60) letterGrade = 'C';
      else if (avgPercentage >= 50) letterGrade = 'D';

      return {
        id: s.id,
        name: s.fullName,
        code: s.studentId,
        department: s.department,
        semester: s.semester,
        examsTaken: totalExams,
        gpaPercentage: avgPercentage,
        finalGrade: letterGrade
      };
    });
  };

  // CSV Generator Exporter
  const exportToCSV = () => {
    let headers: string[] = [];
    let rows: any[] = [];
    let title = '';

    if (reportType === 'students') {
      title = 'Student_Directory_Report';
      headers = ['Student ID', 'Full Name', 'Email', 'Phone', 'Department', 'Semester', 'Enrollment Date'];
      rows = filteredStudents.map(s => [
        s.studentId,
        s.fullName,
        s.email,
        s.phone || 'N/A',
        s.department,
        s.semester,
        s.createdAt.split('T')[0]
      ]);
    } else if (reportType === 'attendance') {
      title = 'Student_Attendance_Ledger_Report';
      headers = ['Student ID', 'Full Name', 'Department', 'Semester', 'Classes Taken', 'Present Roll', 'Absent Roll', 'Roll Percentage'];
      rows = getAttendanceSummary().map(a => [
        a.code,
        a.name,
        a.department,
        a.semester,
        a.totalClasses,
        a.presentCount,
        a.absentCount,
        a.attendanceRate
      ]);
    } else {
      title = 'Student_Academic_Results_Report';
      headers = ['Student ID', 'Full Name', 'Department', 'Semester', 'Assessed Papers', 'Grade GPA Percent', 'Letter Rating'];
      rows = getResultsSummary().map(r => [
        r.code,
        r.name,
        r.department,
        r.semester,
        r.examsTaken,
        `${r.gpaPercentage}%`,
        r.finalGrade
      ]);
    }

    // Wrap RFC 4180 style
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${title}_${selectedDept}_${selectedSem}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Direct Browser Printing (which handles saving to physical PDF beautifully!)
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div id="reports-section" className="space-y-6">
      {/* Filtering control */}
      <div id="report-type-card" className={`p-6 rounded-3xl border ${
        isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100 shadow-md'
      }`}>
        <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
          Information Document Reporting Station
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className={`block text-xs font-semibold mb-2 uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Report Category
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              className={`w-full px-3 py-2.5 rounded-xl border text-sm font-medium focus:outline-none ${
                isDarkMode ? 'bg-slate-800/40 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="students">Student Registry Directory</option>
              <option value="attendance">Attendance Activity Ledgers</option>
              <option value="results">Academic Evaluation Score Cards</option>
            </select>
          </div>

          <div>
            <label className={`block text-xs font-semibold mb-2 uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Department Filter
            </label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border text-sm font-medium focus:outline-none ${
                isDarkMode ? 'bg-slate-800/40 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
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
              Semester Term
            </label>
            <select
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border text-sm font-medium focus:outline-none ${
                isDarkMode ? 'bg-slate-800/40 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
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
              onClick={exportToCSV}
              className="flex-1 flex items-center justify-center space-x-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-blue-500 hover:bg-blue-605 transition-colors shadow-md shadow-blue-500/10 cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={triggerPrint}
              style={{ contentVisibility: 'auto' }}
              className={`flex items-center justify-center space-x-1 py-2.5 px-4 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                isDarkMode ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-650'
              }`}
            >
              <Printer className="h-4 w-4 shrink-0" />
              <span>Print PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Report preview sheet and printable layout wrappers */}
      <div
        id="printable-report-card"
        className={`p-8 rounded-3xl border print:border-none print:shadow-none print:p-0 ${
          isDarkMode ? 'bg-slate-900/40 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800 shadow-xl'
        }`}
      >
        {/* Printable Header - hidden by default, visible during print */}
        <div className="hidden print:block mb-8 border-b pb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-black text-slate-900">Student Management System SaaS</h1>
              <p className="text-xs text-slate-500 font-medium">Registrar Administration Evaluation Ledger</p>
            </div>
            <div className="text-right text-xs text-slate-400 font-medium">
              <p>Generated At: {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
              <p>Issuer: Academic Administration Hub</p>
            </div>
          </div>
        </div>

        {/* Regular Report Card Board */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-dashed border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-lg font-black uppercase text-blue-500">
              {reportType === 'students' && 'Student Directory Ledger'}
              {reportType === 'attendance' && 'Attendance Roll Tracking Summary'}
              {reportType === 'results' && 'Cumulative Gpa Grades Standings'}
            </h4>
            <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} mt-1`}>
              Showing records matching: <strong>{selectedDept}</strong> Dept. • Semester {selectedSem} • {filteredStudents.length} records found
            </p>
          </div>

          <FileText className="h-6 w-6 text-slate-400 shrink-0 hidden sm:block" />
        </div>

        {filteredStudents.length > 0 ? (
          <div className="overflow-x-auto print:overflow-visible">
            {/* 1. Student Directory Table */}
            {reportType === 'students' && (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">
                    <th className="pb-3 pr-2">Student ID</th>
                    <th className="pb-3 px-2">Full Name</th>
                    <th className="pb-3 px-2">Official Email</th>
                    <th className="pb-3 px-2">Semester Term</th>
                    <th className="pb-3 px-2">Department</th>
                    <th className="pb-3 pl-2 text-right">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/10 dark:hover:bg-slate-800/5">
                      <td className="py-3 pr-2 font-mono text-xs font-bold text-blue-500">{s.studentId}</td>
                      <td className="py-3 px-2 font-semibold text-slate-850 dark:text-slate-200">{s.fullName}</td>
                      <td className="py-3 px-2 text-slate-500 dark:text-slate-400 font-medium">{s.email}</td>
                      <td className="py-3 px-2 text-slate-500 dark:text-slate-400">{s.semester}</td>
                      <td className="py-3 px-2 font-semibold">{s.department}</td>
                      <td className="py-3 pl-2 text-right text-xs text-slate-400">{s.createdAt.split('T')[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* 2. Attendance Roll Table */}
            {reportType === 'attendance' && (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">
                    <th className="pb-3 pr-2">ID</th>
                    <th className="pb-3 px-2">Full Name</th>
                    <th className="pb-3 px-2">Dept</th>
                    <th className="pb-3 px-2 text-center">Classes Assessed</th>
                    <th className="pb-3 px-2 text-center">Present Days</th>
                    <th className="pb-3 px-2 text-center">Absences</th>
                    <th className="pb-3 pl-2 text-right">Attendance Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {getAttendanceSummary().map((row) => {
                    const rateVal = parseInt(row.attendanceRate);
                    let color = 'text-slate-800 dark:text-slate-250';
                    if (rateVal >= 90) color = 'text-emerald-500 font-extrabold';
                    else if (rateVal >= 75) color = 'text-blue-500 font-extrabold';
                    else color = 'text-red-500 font-extrabold';

                    return (
                      <tr key={row.id} className="hover:bg-slate-50/10 dark:hover:bg-slate-800/5">
                        <td className="py-3 pr-2 font-mono text-xs text-slate-400">{row.code}</td>
                        <td className="py-3 px-2 font-semibold">{row.name}</td>
                        <td className="py-3 px-2">{row.department}</td>
                        <td className="py-3 px-2 text-center">{row.totalClasses}</td>
                        <td className="py-3 px-2 text-center text-emerald-500 font-bold">{row.presentCount}</td>
                        <td className="py-3 px-2 text-center text-red-400">{row.absentCount}</td>
                        <td className={`py-3 pl-2 text-right font-black ${color}`}>{row.attendanceRate}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* 3. GPA Grades Stands Table */}
            {reportType === 'results' && (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">
                    <th className="pb-3 pr-2">ID</th>
                    <th className="pb-3 px-2">Full Name</th>
                    <th className="pb-3 px-2">Dept & Semester</th>
                    <th className="pb-3 px-2 text-center">Graded Exams</th>
                    <th className="pb-3 px-2 text-center">GPA Average</th>
                    <th className="pb-3 pl-2 text-right">Calculated Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {getResultsSummary().map((row) => {
                    let badge = 'text-emerald-500 bg-emerald-500/10';
                    if (row.finalGrade === 'F') badge = 'text-red-500 bg-red-500/10';
                    else if (row.finalGrade === 'D' || row.finalGrade === 'C') badge = 'text-amber-500 bg-amber-505/10';

                    return (
                      <tr key={row.id} className="hover:bg-slate-50/10 dark:hover:bg-slate-800/5">
                        <td className="py-3 pr-2 font-mono text-xs text-slate-400">{row.code}</td>
                        <td className="py-3 px-2 font-semibold text-slate-800 dark:text-white">{row.name}</td>
                        <td className="py-3 px-2 text-xs">{row.department} • {row.semester}</td>
                        <td className="py-3 px-2 text-center font-bold">{row.examsTaken}</td>
                        <td className="py-3 px-2 text-center font-black">{row.gpaPercentage}%</td>
                        <td className="py-3 pl-2 text-right">
                          <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-black uppercase ${badge}`}>
                            {row.finalGrade}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div className="text-center py-20">
            <ShieldAlert className="mx-auto h-12 w-12 text-slate-400 mb-2" />
            <p className={`text-sm font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-650'}`}>
              No registry details available matching search query filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
