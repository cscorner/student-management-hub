import React, { useState } from 'react';
import { Search, Plus, Mail, Phone, MapPin, Calendar, User, Edit, Trash2, ArrowLeft, GraduationCap, Award, BookOpen, AlertCircle, FileText, Clock } from 'lucide-react';
import { Student, Marks, Attendance, Department } from '../types.js';

interface StudentsProps {
  students: Student[];
  departments: Department[];
  isDarkMode: boolean;
  onAddStudent: (student: Partial<Student>) => Promise<any>;
  onEditStudent: (id: string, student: Partial<Student>) => Promise<any>;
  onDeleteStudent: (id: string) => Promise<boolean>;
  onAddMarks: (marks: Partial<Marks>) => Promise<any>;
  onEditMarks: (id: string, marks: Partial<Marks>) => Promise<any>;
  onDeleteMarks: (id: string) => Promise<boolean>;
  allMarks: Marks[];
  allAttendance: Attendance[];
}

export default function Students({
  students,
  departments,
  isDarkMode,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onAddMarks,
  onEditMarks,
  onDeleteMarks,
  allMarks,
  allAttendance
}: StudentsProps) {
  // Navigation states
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedSem, setSelectedSem] = useState('All');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isRecordMarkModalOpen, setIsRecordMarkModalOpen] = useState(false);
  
  // Form States
  const [studentForm, setStudentForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: 'CSE',
    semester: 'Semester 1',
    address: '',
    gender: 'Male',
    dateOfBirth: '2005-01-01',
    profileImage: ''
  });

  const [markForm, setMarkForm] = useState({
    subjectName: 'Computer Networks',
    obtainedMarks: '',
    totalMarks: '100',
    examType: 'Midterm',
    remarks: ''
  });

  const [editingMarkId, setEditingMarkId] = useState<string | null>(null);
  const [isDeletingStudent, setIsDeletingStudent] = useState(false);
  const [markToDelete, setMarkToDelete] = useState<string | null>(null);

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

  // Filters calculation
  const filteredStudents = students.filter(s => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      s.fullName.toLowerCase().includes(query) ||
      s.studentId.toLowerCase().includes(query) ||
      s.email.toLowerCase().includes(query);

    const matchesDept = selectedDept === 'All' || s.department === selectedDept;
    const matchesSem = selectedSem === 'All' || s.semester === selectedSem;

    return matchesSearch && matchesDept && matchesSem;
  });

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  // Profile Analytics
  const studentMarks = allMarks.filter(m => m.studentId === selectedStudentId);
  const studentAttendance = allAttendance.filter(a => a.studentId === selectedStudentId);
  const totalDays = studentAttendance.length;
  const presentDays = studentAttendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
  const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

  // Average Marks Percentage
  const avgMarksPercent = studentMarks.length > 0 
    ? Math.round(studentMarks.reduce((acc, m) => acc + (m.obtainedMarks / m.totalMarks * 100), 0) / studentMarks.length)
    : 0;

  const handleOpenAddModal = () => {
    setStudentForm({
      fullName: '',
      email: '',
      phone: '',
      department: departments[0]?.code || 'CSE',
      semester: 'Semester 1',
      address: '',
      gender: 'Male',
      dateOfBirth: '2005-01-01',
      profileImage: ''
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = () => {
    if (!selectedStudent) return;
    setStudentForm({
      fullName: selectedStudent.fullName,
      email: selectedStudent.email,
      phone: selectedStudent.phone,
      department: selectedStudent.department,
      semester: selectedStudent.semester,
      address: selectedStudent.address,
      gender: selectedStudent.gender,
      dateOfBirth: selectedStudent.dateOfBirth,
      profileImage: selectedStudent.profileImage
    });
    setIsEditModalOpen(true);
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Pick dynamic avatar if none provided
      let finalAvatar = studentForm.profileImage;
      if (!finalAvatar) {
        finalAvatar = studentForm.gender === 'Female' 
          ? `https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150`
          : `https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150`;
      }

      const body = { ...studentForm, profileImage: finalAvatar };

      if (isAddModalOpen) {
        await onAddStudent(body);
        setIsAddModalOpen(false);
      } else {
        await onEditStudent(selectedStudentId!, body);
        setIsEditModalOpen(false);
      }
    } catch (err) {
      alert('Error updating student info.');
    }
  };

  const handleDelete = async () => {
    setIsDeletingStudent(true);
  };

  const confirmDeleteStudent = async () => {
    if (!selectedStudentId) return;
    const ok = await onDeleteStudent(selectedStudentId);
    if (ok) {
      setSelectedStudentId(null);
    }
    setIsDeletingStudent(false);
  };

  const handleMarkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    try {
      const data = {
        ...markForm,
        studentId: selectedStudentId,
        obtainedMarks: Number(markForm.obtainedMarks),
        totalMarks: Number(markForm.totalMarks)
      };

      if (editingMarkId) {
        await onEditMarks(editingMarkId, data);
      } else {
        await onAddMarks(data);
      }
      
      setIsRecordMarkModalOpen(false);
      setEditingMarkId(null);
      // Reset
      setMarkForm({
        subjectName: 'Computer Networks',
        obtainedMarks: '',
        totalMarks: '100',
        examType: 'Midterm',
        remarks: ''
      });
    } catch (err) {
      alert('Error saving marks.');
    }
  };

  const handleOpenRecordMarkModal = (existing?: Marks) => {
    if (existing) {
      setEditingMarkId(existing.id);
      setMarkForm({
        subjectName: existing.subjectName,
        obtainedMarks: String(existing.obtainedMarks),
        totalMarks: String(existing.totalMarks),
        examType: existing.examType,
        remarks: existing.remarks || ''
      });
    } else {
      setEditingMarkId(null);
      setMarkForm({
        subjectName: 'Computer Networks',
        obtainedMarks: '',
        totalMarks: '100',
        examType: 'Midterm',
        remarks: ''
      });
    }
    setIsRecordMarkModalOpen(true);
  };

  const handleDeleteMark = async (mId: string) => {
    setMarkToDelete(mId);
  };

  const confirmDeleteMark = async () => {
    if (!markToDelete) return;
    await onDeleteMarks(markToDelete);
    setMarkToDelete(null);
  };

  // Profile Workspace
  if (selectedStudentId && selectedStudent) {
    return (
      <div id="student-workspace" className="space-y-6">
        <button
          onClick={() => setSelectedStudentId(null)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium border ${
            isDarkMode ? 'bg-slate-900/40 hover:bg-slate-800 border-slate-800 text-slate-300' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
          } transition-colors`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Students List</span>
        </button>

        {/* Profile Card Header */}
        <div id="workspace-header" className={`relative rounded-3xl overflow-hidden border ${
          isDarkMode ? 'bg-slate-900/30 border-slate-800' : 'bg-white border-slate-100'
        } shadow-lg backdrop-blur-md`}>
          {/* Banner */}
          <div className="h-32 bg-gradient-to-r from-blue-500/30 via-indigo-500/30 to-purple-500/30"></div>

          {/* User details */}
          <div className="px-6 pb-6 pt-16 relative flex flex-col md:flex-row md:items-end justify-between md:space-x-6">
            <img
              src={selectedStudent.profileImage}
              alt={selectedStudent.fullName}
              onError={(e) => {
                // Fallback image
                e.currentTarget.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';
              }}
              className="w-28 h-28 rounded-2xl border-4 border-white dark:border-slate-800 object-cover absolute top-0 left-6 -translate-y-1/2 shadow-xl"
            />

            <div className="space-y-1 mt-4 md:mt-0">
              <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-blue-500/10 text-blue-500 uppercase">
                {selectedStudent.studentId}
              </span>
              <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {selectedStudent.fullName}
              </h2>
              <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {selectedStudent.department} Dept. • {selectedStudent.semester}
              </p>
            </div>

            <div className="flex space-x-2 mt-4 md:mt-0">
              <button
                onClick={handleOpenEditModal}
                className="flex items-center space-x-1.5 px-4 py-2 border rounded-xl text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/20 text-emerald-500 transition-colors"
              >
                <Edit className="h-3.5 w-3.5" />
                <span>Edit Profile</span>
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center space-x-1.5 px-4 py-2 border rounded-xl text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 border-red-500/20 text-red-500 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Disenroll Student</span>
              </button>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div id="workspace-two-cols" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Detailed Metadata Card */}
          <div className={`p-6 rounded-3xl border ${
            isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'
          } shadow-md backdrop-blur-md`}>
            <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              Directory Information
            </h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-sm">
                <Mail className="h-4.5 w-4.5 text-blue-500" />
                <div>
                  <p className={`text-[11px] uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Email Address</p>
                  <a href={`mailto:${selectedStudent.email}`} className={`font-semibold ${isDarkMode ? 'text-white' : 'text-slate-800'} hover:underline`}>
                    {selectedStudent.email}
                  </a>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Phone className="h-4.5 w-4.5 text-emerald-500" />
                <div>
                  <p className={`text-[11px] uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Phone Number</p>
                  <a href={`tel:${selectedStudent.phone}`} className={`font-semibold ${isDarkMode ? 'text-white' : 'text-slate-800'} hover:underline`}>
                    {selectedStudent.phone || 'N/A'}
                  </a>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <MapPin className="h-4.5 w-4.5 text-rose-500" />
                <div>
                  <p className={`text-[11px] uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Physical Address</p>
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {selectedStudent.address || 'Not Provided'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Calendar className="h-4.5 w-4.5 text-amber-500" />
                <div>
                  <p className={`text-[11px] uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Date of Birth</p>
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {new Date(selectedStudent.dateOfBirth).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <User className="h-4.5 w-4.5 text-purple-500" />
                <div>
                  <p className={`text-[11px] uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Gender Identity</p>
                  <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {selectedStudent.gender}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Summary Widgets */}
            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-dashed border-slate-200 dark:border-slate-800">
              <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 text-center">
                <Clock className="mx-auto h-5 w-5 text-indigo-500 mb-1" />
                <p className={`text-[10px] uppercase font-bold tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Attendance</p>
                <p className={`text-2xl font-black mt-1 ${isDarkMode ? 'text-white' : 'text-indigo-900'}`}>{attendanceRate}%</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-center">
                <Award className="mx-auto h-5 w-5 text-amber-500 mb-1" />
                <p className={`text-[10px] uppercase font-bold tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Avg Score</p>
                <p className={`text-2xl font-black mt-1 ${isDarkMode ? 'text-white' : 'text-amber-900'}`}>{avgMarksPercent}%</p>
              </div>
            </div>
          </div>

          {/* Academic Report Card (Result Dashboard) */}
          <div className={`lg:col-span-2 p-6 rounded-3xl border ${
            isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100'
          } shadow-md backdrop-blur-md`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                  Report Card & Core Grades
                </h3>
                <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Subject evaluations and exam ledger items
                </p>
              </div>
              <button
                onClick={() => handleOpenRecordMarkModal()}
                className="flex items-center space-x-1.5 px-3 py-1.5 border rounded-lg text-xs font-semibold bg-blue-500 hover:bg-blue-600 text-white transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Evaluate Grade</span>
              </button>
            </div>

            {/* List */}
            <div id="exam-grades" className="overflow-x-auto">
              {studentMarks.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`border-b text-xs uppercase font-semibold ${isDarkMode ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
                      <th className="pb-3 pr-2">Subject Name</th>
                      <th className="pb-3 px-2">Exam Type</th>
                      <th className="pb-3 px-2 text-center">Marks Obtained</th>
                      <th className="pb-3 px-2 text-center">Grade</th>
                      <th className="pb-3 pl-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-sm">
                    {studentMarks.map((m) => {
                      const pct = Math.round((m.obtainedMarks / m.totalMarks) * 100);
                      let gradeBadge = 'bg-red-500/10 text-red-500';
                      if (pct >= 90) gradeBadge = 'bg-emerald-500/10 text-emerald-500 font-bold';
                      else if (pct >= 80) gradeBadge = 'bg-blue-500/10 text-blue-500 font-bold';
                      else if (pct >= 70) gradeBadge = 'bg-cyan-500/10 text-cyan-500 font-bold';
                      else if (pct >= 60) gradeBadge = 'bg-amber-500/10 text-amber-500 font-bold';

                      return (
                        <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                          <td className="py-3.5 pr-2 font-medium">
                            <div>
                              <p className={isDarkMode ? 'text-white' : 'text-slate-800'}>{m.subjectName}</p>
                              {m.remarks && <p className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{m.remarks}</p>}
                            </div>
                          </td>
                          <td className="py-3.5 px-2">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {m.examType}
                            </span>
                          </td>
                          <td className="py-3.5 px-2 text-center">
                            <span className="font-semibold">{m.obtainedMarks} {isDarkMode ? ' ' : ''}</span>
                            <span className={`text-[11px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>/ {m.totalMarks}</span>
                          </td>
                          <td className="py-3.5 px-2 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${gradeBadge}`}>
                              {m.grade} ({pct}%)
                            </span>
                          </td>
                          <td className="py-3.5 pl-2 text-right">
                            <div className="flex items-center justify-end space-x-1">
                              <button
                                onClick={() => handleOpenRecordMarkModal(m)}
                                className="p-1 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteMark(m.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12">
                  <AlertCircle className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                  <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    No evaluated exam performance documents loaded.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Global Student Workspace Modals */}
        {isEditModalOpen && (
          <StudentFormModal
            title="Edit Student Profile Details"
            isDarkMode={isDarkMode}
            departments={departments}
            semestersList={semestersList}
            formData={studentForm}
            setFormData={setStudentForm}
            onSubmit={handleStudentSubmit}
            onClose={() => setIsEditModalOpen(false)}
          />
        )}

        {isRecordMarkModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className={`w-full max-w-md p-6 rounded-2xl border ${
              isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
            } shadow-2xl`}>
              <h3 className="text-lg font-bold mb-4">
                {editingMarkId ? 'Modify Score Item' : 'Evaluate Student Subject Grade'}
              </h3>
              <form onSubmit={handleMarkSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">Course Name</label>
                  <input
                    type="text"
                    required
                    value={markForm.subjectName}
                    onChange={(e) => setMarkForm({ ...markForm, subjectName: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider mb-1">Obtained Marks</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={markForm.obtainedMarks}
                      onChange={(e) => setMarkForm({ ...markForm, obtainedMarks: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-sm ${
                        isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                      } focus:outline-none`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider mb-1">Total Marks</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={markForm.totalMarks}
                      onChange={(e) => setMarkForm({ ...markForm, totalMarks: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-sm ${
                        isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                      } focus:outline-none`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">Evaluation Term</label>
                  <select
                    value={markForm.examType}
                    onChange={(e) => setMarkForm({ ...markForm, examType: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  >
                    <option value="Midterm">Midterm Exam</option>
                    <option value="Final">Final Examination</option>
                    <option value="Quiz/Practical">Practical Lab/Quiz</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider mb-1">Instructor remarks</label>
                  <input
                    type="text"
                    value={markForm.remarks}
                    onChange={(e) => setMarkForm({ ...markForm, remarks: e.target.value })}
                    placeholder="Excellent class contribution"
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  />
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsRecordMarkModalOpen(false)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border ${isDarkMode ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    Save Grade
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isDeletingStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className={`w-full max-w-md p-6 rounded-2xl border ${
              isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
            } shadow-2xl`}>
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
                  <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-lg font-bold mb-2">Confirm Disenrollment</h3>
                <p className={`text-sm mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Are you sure you want to disenroll <strong className="font-semibold text-red-500">{selectedStudent?.fullName}</strong> ({selectedStudent?.studentId})? This will permanently remove all of their academic grading ledger metrics and attendance sheets.
                </p>
                <div className="flex justify-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsDeletingStudent(false)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      isDarkMode ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmDeleteStudent}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors animate-pulse"
                  >
                    Confirm & Disenroll
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {markToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className={`w-full max-w-md p-6 rounded-2xl border ${
              isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
            } shadow-2xl`}>
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
                  <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-lg font-bold mb-2">Delete Score Item?</h3>
                <p className={`text-sm mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Are you sure you want to delete this recorded score assessment entry? This action cannot be undone.
                </p>
                <div className="flex justify-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setMarkToDelete(null)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      isDarkMode ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmDeleteMark}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors"
                  >
                    Delete Entry
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- Directory Layout List ---
  return (
    <div id="students-directory" className="space-y-6">
      {/* Header filter actions */}
      <div id="directory-toolbar" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
          <input
            type="text"
            placeholder="Search students directory by name, code, active email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none ${
              isDarkMode ? 'bg-slate-900/40 border-slate-850 text-white focus:border-blue-500' : 'bg-white border-slate-200 text-slate-800 focus:border-blue-500'
            }`}
          />
        </div>

        {/* Filter Selection Row */}
        <div className="flex items-center space-x-3">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className={`px-3 py-2.5 rounded-xl border text-xs font-medium focus:outline-none ${
              isDarkMode ? 'bg-slate-900/40 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <option value="All">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.code}>{d.code} - {d.name}</option>
            ))}
          </select>

          <select
            value={selectedSem}
            onChange={(e) => setSelectedSem(e.target.value)}
            className={`px-3 py-2.5 rounded-xl border text-xs font-medium focus:outline-none ${
              isDarkMode ? 'bg-slate-900/40 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <option value="All">All Semesters</option>
            {semestersList.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Student</span>
          </button>
        </div>
      </div>

      {/* Student List View Grid */}
      {filteredStudents.length > 0 ? (
        <div id="students-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((stud, index) => (
            <div
              key={stud.id}
              onClick={() => setSelectedStudentId(stud.id)}
              className={`p-5 rounded-2xl border cursor-pointer hover:shadow-xl transition-all hover:scale-[1.01] ${
                isDarkMode ? 'bg-slate-900/40 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-100 shadow-md hover:border-slate-200'
              }`}
            >
              <div className="flex items-center space-x-4">
                <img
                  src={index === 0 ? '/src/assets/images/regenerated_image_1781104164532.png' : stud.profileImage}
                  alt={stud.fullName}
                  className="w-14 h-14 rounded-xl object-cover bg-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <span className="inline-block px-2 py-0.5 text-[9px] font-bold rounded bg-blue-500/10 text-blue-500 uppercase tracking-wider">
                    {stud.studentId}
                  </span>
                  <h4 className={`text-base font-bold truncate mt-1 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {stud.fullName}
                  </h4>
                  <p className={`text-xs truncate ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {stud.department} • {stud.semester}
                  </p>
                </div>
              </div>

              {/* Mini details footer */}
              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-dashed border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center space-x-1.5 truncate">
                  <Mail className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                  <span className="truncate">{stud.email}</span>
                </div>
                <div className="flex items-center space-x-1.5 truncate">
                  <Phone className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span className="truncate">{stud.phone || 'No phone'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div id="no-students-view" className="text-center py-20">
          <GraduationCap className="mx-auto h-12 w-12 text-slate-400 mb-2 animate-pulse" />
          <p className={`text-sm font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            No students match your query.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Try adjusting your search query filters or register a new student account.
          </p>
        </div>
      )}

      {/* Student Form Creation/Editing Modal */}
      {isAddModalOpen && (
        <StudentFormModal
          title="Add New Student Profile"
          isDarkMode={isDarkMode}
          departments={departments}
          semestersList={semestersList}
          formData={studentForm}
          setFormData={setStudentForm}
          onSubmit={handleStudentSubmit}
          onClose={() => setIsAddModalOpen(false)}
        />
      )}
    </div>
  );
}

// Reusable Inner Modal Form component to avoid deep nesting and over-bloating
interface FormModalProps {
  title: string;
  isDarkMode: boolean;
  departments: Department[];
  semestersList: string[];
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

function StudentFormModal({
  title,
  isDarkMode,
  departments,
  semestersList,
  formData,
  setFormData,
  onSubmit,
  onClose
}: FormModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className={`w-full max-w-lg p-6 rounded-3xl border my-8 ${
        isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
      } shadow-2xl overflow-y-auto max-h-[90vh]`}>
        <h3 className="text-xl font-bold mb-4">{title}</h3>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Full Name</label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Johnathan Doe"
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Email Address</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="j.doe@school.com"
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Collegiate Dept</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              >
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.code}>
                    {dept.code} - {dept.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Semester Term</label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              >
                {semestersList.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Date of Birth</label>
              <input
                type="date"
                required
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Avatar Profile Photo URL</label>
              <input
                type="text"
                placeholder="https://images.unsplash.com/... (optional)"
                value={formData.profileImage}
                onChange={(e) => setFormData({ ...formData, profileImage: e.target.value })}
                className={`w-full px-3 py-2 rounded-xl border text-sm ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                } focus:outline-none`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Physical Mailing Address</label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="742 Evergreen Terrace, Springfield"
              className={`w-full px-3 py-2 rounded-xl border text-sm resize-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
              } focus:outline-none`}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-dashed border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border ${isDarkMode ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white"
            >
              Commit Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
