import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash, Mail, Phone, Briefcase, GraduationCap, Building2, AlertCircle } from 'lucide-react';
import { Faculty, Department } from '../types.js';

interface FacultyProps {
  faculty: Faculty[];
  departments: Department[];
  isDarkMode: boolean;
  onAddFaculty: (fac: Partial<Faculty>) => Promise<any>;
  onEditFaculty: (id: string, fac: Partial<Faculty>) => Promise<any>;
  onDeleteFaculty: (id: string) => Promise<boolean>;
}

export default function FacultyComponent({
  faculty,
  departments,
  isDarkMode,
  onAddFaculty,
  onEditFaculty,
  onDeleteFaculty
}: FacultyProps) {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [facultyToDelete, setFacultyToDelete] = useState<{ id: string; name: string } | null>(null);

  // Form State
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: 'CSE',
    designation: 'Professor',
    address: '',
    gender: 'Male'
  });

  const designations = [
    'Professor & HOD',
    'Professor',
    'Associate Professor',
    'Assistant Professor',
    'Lecturer',
    'Lab Instructor'
  ];

  const filteredFaculty = faculty.filter(f => {
    const matchesSearch = 
      f.fullName.toLowerCase().includes(search.toLowerCase()) ||
      f.email.toLowerCase().includes(search.toLowerCase()) ||
      f.facultyId.toLowerCase().includes(search.toLowerCase());

    const matchesDept = selectedDept === 'All' || f.department === selectedDept;

    return matchesSearch && matchesDept;
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm({
      fullName: '',
      email: '',
      phone: '',
      department: departments[0]?.code || 'CSE',
      designation: 'Professor',
      address: '',
      gender: 'Male'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (fac: Faculty) => {
    setEditingId(fac.id);
    setForm({
      fullName: fac.fullName,
      email: fac.email,
      phone: fac.phone,
      department: fac.department,
      designation: fac.designation,
      address: fac.address,
      gender: fac.gender
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await onEditFaculty(editingId, form);
      } else {
        await onAddFaculty(form);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('Error updating faculty record.');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setFacultyToDelete({ id, name });
  };

  const confirmDeleteFaculty = async () => {
    if (!facultyToDelete) return;
    await onDeleteFaculty(facultyToDelete.id);
    setFacultyToDelete(null);
  };

  return (
    <div id="faculty-section" className="space-y-6">
      {/* Action Toolbar */}
      <div id="faculty-toolbar" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
          <input
            type="text"
            placeholder="Search academic staff by name, registry key..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none ${
              isDarkMode ? 'bg-slate-900/40 border-slate-800 text-white focus:border-blue-500' : 'bg-white border-slate-200 text-slate-850 focus:border-blue-500'
            }`}
          />
        </div>

        {/* Filter Selection */}
        <div className="flex items-center space-x-3">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className={`px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none ${
              isDarkMode ? 'bg-slate-900/40 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <option value="All">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.code}>{d.code} - {d.name}</option>
            ))}
          </select>

          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Enroll Faculty</span>
          </button>
        </div>
      </div>

      {/* Grid List */}
      {filteredFaculty.length > 0 ? (
        <div id="faculty-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFaculty.map((item) => (
            <div
              key={item.id}
              className={`p-6 rounded-2xl border flex flex-col justify-between ${
                isDarkMode ? 'bg-slate-900/40 border-slate-800 shadow-md' : 'bg-white border-slate-100 shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-blue-500/10 text-blue-500 uppercase tracking-wider">
                    {item.facultyId}
                  </span>
                  
                  {/* Actions toolbar */}
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Briefcase className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.fullName)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                    {item.fullName}
                  </h4>
                  <p className={`text-xs flex items-center space-x-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    <Building2 className="h-3.5 w-3.5 text-blue-500" />
                    <span>{item.designation} • <strong>{item.department}</strong></span>
                  </p>
                </div>

                {/* Staff Contact */}
                <div className="space-y-1.5 mt-4 pt-4 border-t border-dashed border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center space-x-2 truncate">
                    <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{item.email}</span>
                  </div>
                  <div className="flex items-center space-x-2 truncate">
                    <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{item.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {item.address && (
                <div className={`mt-4 text-[11px] p-2 rounded-lg ${isDarkMode ? 'bg-slate-800/10 text-slate-500' : 'bg-slate-50 text-slate-500'} truncate`}>
                  📍 {item.address}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div id="no-faculty-view" className="text-center py-20">
          <GraduationCap className="mx-auto h-12 w-12 text-slate-400 mb-2" />
          <p className={`text-sm font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            No faculty registrants enrolled.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Enroll academic experts and assign department allocations to populate roster lists.
          </p>
        </div>
      )}

      {/* Faculty Add/Edit Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={`w-full max-w-lg p-6 rounded-3xl border ${
            isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
          } shadow-2xl`}>
            <h3 className="text-xl font-bold mb-4">
              {editingId ? 'Modify Faculty Registry Profile' : 'Enroll New Academic Faculty'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Dr. Grace Hopper"
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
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
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Official Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="g.hopper@school.com"
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 (555) 909-0202"
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Department Allocation</label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.code}>{d.code} - {d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Academic Rank</label>
                  <select
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-sm ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                    } focus:outline-none`}
                  >
                    {designations.map(rank => (
                      <option key={rank} value={rank}>{rank}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Physical Address / Office Suite</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Office 301, Turing Hall"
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
                  Confirm Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {facultyToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={`w-full max-w-md p-6 rounded-2xl border ${
            isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
          } shadow-2xl`}>
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
                <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-bold mb-2">Discharge Staff Member?</h3>
              <p className={`text-sm mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Are you sure you want to discharge <strong className="font-semibold text-red-500">{facultyToDelete.name}</strong>? This action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => setFacultyToDelete(null)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    isDarkMode ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteFaculty}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors"
                >
                  Discharge Staff
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
