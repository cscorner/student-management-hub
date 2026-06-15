import React, { useState } from 'react';
import { Award, Plus, Search, Filter, Edit, Trash2, BookOpen, User, CheckCircle, AlertCircle } from 'lucide-react';
import { Marks, Student } from '../types.js';

interface MarksProps {
  marks: Marks[];
  students: Student[];
  isDarkMode: boolean;
  onAddMarks: (m: Partial<Marks>) => Promise<any>;
  onEditMarks: (id: string, m: Partial<Marks>) => Promise<any>;
  onDeleteMarks: (id: string) => Promise<boolean>;
}

export default function MarksComponent({
  marks,
  students,
  isDarkMode,
  onAddMarks,
  onEditMarks,
  onDeleteMarks
}: MarksProps) {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [markToDelete, setMarkToDelete] = useState<{ id: string; name: string; subject: string } | null>(null);

  // Form State
  const [form, setForm] = useState({
    studentId: '',
    subjectName: 'Computer Networks',
    obtainedMarks: '',
    totalMarks: '100',
    examType: 'Midterm',
    remarks: ''
  });

  const uniqueSubjects = Array.from(new Set(marks.map(m => m.subjectName)));

  const filteredMarks = marks.filter(m => {
    const student = students.find(s => s.id === m.studentId);
    const matchesSearch = 
      (student && student.fullName.toLowerCase().includes(search.toLowerCase())) ||
      (student && student.studentId.toLowerCase().includes(search.toLowerCase())) ||
      m.subjectName.toLowerCase().includes(search.toLowerCase());

    const matchesSubject = subjectFilter === 'All' || m.subjectName === subjectFilter;

    return matchesSearch && matchesSubject;
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({
      studentId: students[0]?.id || '',
      subjectName: 'Computer Networks',
      obtainedMarks: '',
      totalMarks: '100',
      examType: 'Midterm',
      remarks: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (m: Marks) => {
    setEditingId(m.id);
    setForm({
      studentId: m.studentId,
      subjectName: m.subjectName,
      obtainedMarks: String(m.obtainedMarks),
      totalMarks: String(m.totalMarks),
      examType: m.examType,
      remarks: m.remarks || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!form.studentId) {
        alert('Please enroll a student first.');
        return;
      }
      const numObtained = Number(form.obtainedMarks);
      const numTotal = Number(form.totalMarks);

      if (numObtained > numTotal) {
        alert('Obtained marks cannot exceed total examination marks.');
        return;
      }

      const body = {
        studentId: form.studentId,
        subjectName: form.subjectName,
        obtainedMarks: numObtained,
        totalMarks: numTotal,
        examType: form.examType,
        remarks: form.remarks
      };

      if (editingId) {
        await onEditMarks(editingId, body);
      } else {
        await onAddMarks(body);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('Error updating score records.');
    }
  };

  const handleDelete = async (id: string, name: string, subject: string) => {
    setMarkToDelete({ id, name, subject });
  };

  const confirmDeleteMark = async () => {
    if (!markToDelete) return;
    await onDeleteMarks(markToDelete.id);
    setMarkToDelete(null);
  };

  return (
    <div id="marks-section" className="space-y-6">
      {/* Action Toolbar */}
      <div id="marks-toolbar" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
          <input
            type="text"
            placeholder="Search core evaluations by student name or subject course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none ${
              isDarkMode ? 'bg-slate-900/40 border-slate-800 text-white focus:border-blue-500' : 'bg-white border-slate-200 text-slate-800 focus:border-blue-500'
            }`}
          />
        </div>

        {/* Filter List */}
        <div className="flex items-center space-x-3">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className={`px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none ${
              isDarkMode ? 'bg-slate-900/40 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <option value="All">All Courses</option>
            {uniqueSubjects.map((sub, idx) => (
              <option key={idx} value={sub}>{sub}</option>
            ))}
          </select>

          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Evaluate Score</span>
          </button>
        </div>
      </div>

      {/* Main Scoring spreadsheet Card */}
      <div className={`p-6 rounded-2xl border ${
        isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100 shadow-md'
      }`}>
        <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
          Examination Evaluation Board
        </h3>

        {filteredMarks.length > 0 ? (
          <div id="evaluations-board" className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase text-slate-400 dark:text-slate-500">
                  <th className="pb-3 pr-2">Student Profile</th>
                  <th className="pb-3 px-2">Subject Title</th>
                  <th className="pb-3 px-2 text-center">Semester / Term</th>
                  <th className="pb-3 px-2 text-center">Raw Mark</th>
                  <th className="pb-3 px-2 text-center">GPA Grade</th>
                  <th className="pb-3 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-sm">
                {filteredMarks.map((m) => {
                  const s = students.find(stud => stud.id === m.studentId);
                  const pct = Math.round((m.obtainedMarks / m.totalMarks) * 100);
                  
                  let gradeBadge = 'bg-slate-100 text-slate-600';
                  if (pct >= 90) gradeBadge = 'bg-emerald-500/10 text-emerald-500 font-extrabold';
                  else if (pct >= 80) gradeBadge = 'bg-blue-500/10 text-blue-500 font-extrabold';
                  else if (pct >= 70) gradeBadge = 'bg-cyan-500/10 text-cyan-500 font-extrabold';
                  else if (pct >= 60) gradeBadge = 'bg-amber-500/10 text-amber-500 font-extrabold';
                  else if (pct >= 50) gradeBadge = 'bg-orange-500/10 text-orange-500 font-extrabold';
                  else gradeBadge = 'bg-red-500/10 text-red-500 font-extrabold';

                  return (
                    <tr key={m.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-800/5">
                      <td className="py-3.5 pr-2">
                        <div className="flex items-center space-x-3">
                          {s?.profileImage && (
                            <img src={s.profileImage} alt="" className="w-8 h-8 rounded-lg object-cover bg-slate-150" />
                          )}
                          <div>
                            <p className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{s ? s.fullName : 'Unknown student'}</p>
                            <p className="text-[10px] text-slate-450 dark:text-slate-500">{s ? s.studentId : 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-2 font-medium">
                        <div>
                          <p className={isDarkMode ? 'text-slate-200' : 'text-slate-800'}>{m.subjectName}</p>
                          {m.remarks && <p className="text-[10px] text-slate-400 mt-0.5 max-w-xs truncate">{m.remarks}</p>}
                        </div>
                      </td>
                      <td className="py-3.5 px-2 text-center text-xs">
                        <span className="px-2.5 py-0.5 rounded-full font-semibold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350">
                          {m.examType}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-center font-semibold">
                        <span>{m.obtainedMarks}</span>
                        <span className={`text-[11px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>/ {m.totalMarks}</span>
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-lg text-xs ${gradeBadge}`}>
                          {m.grade} ({pct}%)
                        </span>
                      </td>
                      <td className="py-3.5 pl-2 text-right">
                        <div className="flex items-center justify-end space-x-1.5_wrap">
                          <button
                            onClick={() => handleOpenEdit(m)}
                            className="p-1 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(m.id, s?.fullName || 'Student', m.subjectName)}
                            className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
          </div>
        ) : (
          <div id="no-marks" className="text-center py-20">
            <BookOpen className="mx-auto h-12 w-12 text-slate-400 mb-2" />
            <p className={`text-sm font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              No academic scores evaluations logged.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Click the 'Evaluate Score' button to record grade ledger metrics.
            </p>
          </div>
        )}
      </div>

      {/* Grade Evaluate Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl border ${
            isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
          } shadow-2xl`}>
            <h3 className="text-lg font-bold mb-4">
              {editingId ? 'Modify Exam Evaluation Score' : 'Add Academic Examination Score'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingId && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Select Student Profile</label>
                  <select
                    required
                    value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  >
                    <option value="" disabled>-- Choose Enrolled Student --</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.studentId} - {s.fullName} ({s.department})</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Subject / Course Name</label>
                <input
                  type="text"
                  required
                  value={form.subjectName}
                  onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
                  placeholder="Computer Networks"
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                  } focus:outline-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Obtained Mark</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="85"
                    value={form.obtainedMarks}
                    onChange={(e) => setForm({ ...form, obtainedMarks: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Total Mark</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="100"
                    value={form.totalMarks}
                    onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Term Classification</label>
                <select
                  value={form.examType}
                  onChange={(e) => setForm({ ...form, examType: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                  } focus:outline-none`}
                >
                  <option value="Midterm">Midterm Exam</option>
                  <option value="Final">Final Examination</option>
                  <option value="Quiz/Practical">Quiz / Project Practical</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Remarks</label>
                <input
                  type="text"
                  placeholder="E.g., Exceptional technical implementation"
                  value={form.remarks}
                  onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                  } focus:outline-none`}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-dashed border-slate-150 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border ${isDarkMode ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white"
                >
                  Commit Exam Grade
                </button>
              </div>
            </form>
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
              <h3 className="text-lg font-bold mb-2">Delete Assessment Score?</h3>
              <p className={`text-sm mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Are you sure you want to remove the <strong className="font-semibold text-red-500">{markToDelete.subject}</strong> assessment score for <strong className="font-semibold text-red-500">{markToDelete.name}</strong>? This action cannot be undone.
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
                  Delete Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
