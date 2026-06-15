import React, { useState } from 'react';
import { Building2, Plus, Trash2, ShieldAlert, FileText } from 'lucide-react';
import { Department, Student, Faculty } from '../types.js';

interface DepartmentsProps {
  departments: Department[];
  students: Student[];
  faculty: Faculty[];
  isDarkMode: boolean;
  onAddDepartment: (dept: Partial<Department>) => Promise<any>;
  onDeleteDepartment: (id: string) => Promise<boolean>;
}

export default function Departments({
  departments,
  students,
  faculty,
  isDarkMode,
  onAddDepartment,
  onDeleteDepartment
}: DepartmentsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deptToDelete, setDeptToDelete] = useState<{ id: string; code: string; name: string } | null>(null);
  const [form, setForm] = useState({
    name: '',
    code: '',
    description: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.code) {
      alert('Department name and unique code prefix are required.');
      return;
    }
    
    try {
      const ok = await onAddDepartment(form);
      if (ok) {
        setIsModalOpen(false);
        setForm({ name: '', code: '', description: '' });
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error creating department.');
    }
  };

  const handleDelete = async (id: string, code: string, name: string) => {
    // Check if students/faculty are still assigned
    const studentsInDept = students.filter(s => s.department === code).length;
    const facultyInDept = faculty.filter(f => f.department === code).length;

    if (studentsInDept > 0 || facultyInDept > 0) {
      alert(`Cannot dissolve department ${code} (${name}): There are active mappings remaining inside the registry (${studentsInDept} students, ${facultyInDept} teachers).`);
      return;
    }

    setDeptToDelete({ id, code, name });
  };

  const confirmDeleteDept = async () => {
    if (!deptToDelete) return;
    await onDeleteDepartment(deptToDelete.id);
    setDeptToDelete(null);
  };

  return (
    <div id="departments-section" className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            Collegiate Academic Departments
          </h3>
          <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Manage college departments, code allocations, and registry assignments.
          </p>
        </div>
        
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Department</span>
        </button>
      </div>

      {/* Grid List */}
      <div id="departments-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {departments.map((dept) => {
          const sCount = students.filter(s => s.department === dept.code).length;
          const fCount = faculty.filter(f => f.department === dept.code).length;

          return (
            <div
              key={dept.id}
              className={`p-6 rounded-3xl border flex flex-col justify-between ${
                isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-100 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-500 rounded-xl">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-blue-500">{dept.code}</span>
                      <h4 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{dept.name}</h4>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(dept.id, dept.code, dept.name)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>

                <p className={`text-xs my-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-650'}`}>
                  {dept.description || 'No descriptive summary declared.'}
                </p>
              </div>

              {/* Ratios Metrics */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-dashed border-slate-100 dark:border-slate-800 text-xs">
                <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-slate-800/20' : 'bg-slate-50'} text-center`}>
                  <p className="font-extrabold text-blue-500 text-lg">{sCount}</p>
                  <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'} text-[10px] uppercase font-bold tracking-wider mt-0.5`}>Students Attached</p>
                </div>
                <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-slate-800/20' : 'bg-slate-50'} text-center`}>
                  <p className="font-extrabold text-emerald-500 text-lg">{fCount}</p>
                  <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'} text-[10px] uppercase font-bold tracking-wider mt-0.5`}>Faculty Staff</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Dept Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl border ${
            isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
          } shadow-2xl`}>
            <h3 className="text-xl font-bold mb-4">Establish New Collegiate Department</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Department Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Mechanical Engineering"
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                  } focus:outline-none`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Unique Code (Prefix)</label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="ME"
                  className={`w-full px-3 py-2 rounded-xl border text-sm uppercase ${
                    isDarkMode ? 'bg-slate-800 border-slate-700 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                  } focus:outline-none`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Description / Goals</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Focus on physical dynamics, materials, engine mechanisms..."
                  className={`w-full px-3 py-2 rounded-xl border text-sm resize-none ${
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
                  Establish Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deptToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={`w-full max-w-md p-6 rounded-2xl border ${
            isDarkMode ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-150 text-slate-800'
          } shadow-2xl`}>
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
                <ShieldAlert className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-bold mb-2">Dissolve Department?</h3>
              <p className={`text-sm mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Are you sure you want to dissolve collegiate department <strong className="font-semibold text-red-500">{deptToDelete.code} ({deptToDelete.name})</strong>? This option cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => setDeptToDelete(null)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    isDarkMode ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteDept}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors"
                >
                  Dissolve Department
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
