import React, { useState, useMemo } from 'react';
import { 
  Search, ArrowUpDown, ArrowUp, ArrowDown, Edit2, Trash2, Check, X, 
  User, Hash, GraduationCap, FileWarning, Filter, Star 
} from 'lucide-react';
import { Student, SortField, SortDirection } from '../types';

interface StudentTableProps {
  students: Student[];
  onDeleteStudent: (id: string) => void;
  onEditSave: (id: string, updatedFields: Omit<Student, 'id'>) => boolean;
  addToast: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  checkDuplicateRollNumber: (rollNum: string, excludeId?: string) => boolean;
}

// Sub-component to highlight matched search text in bright neon
function HighlightText({ text, search }: { text: string; search: string }) {
  if (!search.trim()) return <>{text}</>;
  const escapedSearch = search.trim().replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escapedSearch})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === search.trim().toLowerCase() ? (
          <mark key={i} className="bg-brand-magenta text-white rounded-md px-1 py-0.5 font-black border-2 border-white">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}

// Compute letter grade from marks with beautiful neon stickers
const getGrade = (marks: number): { char: string; color: string } => {
  if (marks >= 90) return { char: 'A', color: 'bg-brand-cyan text-slate-950 border-brand-yellow font-black shadow-[2px_2px_0px_#FF3AF2]' };
  if (marks >= 80) return { char: 'B', color: 'bg-brand-magenta text-white border-white font-black shadow-[2px_2px_0px_#FFE600]' };
  if (marks >= 70) return { char: 'C', color: 'bg-brand-purple text-white border-brand-cyan font-black shadow-[2px_2px_0px_#FF6B35]' };
  if (marks >= 60) return { char: 'D', color: 'bg-brand-orange text-slate-950 border-white font-black shadow-[2px_2px_0px_#7B2FFF]' };
  return { char: 'F', color: 'bg-rose-600 text-white border-brand-yellow font-black shadow-[2px_2px_0px_#00F5D4] animate-wiggle inline-block' };
};

export default function StudentTable({ 
  students, onDeleteStudent, onEditSave, addToast, checkDuplicateRollNumber 
}: StudentTableProps) {
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('rollNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRoll, setEditRoll] = useState('');
  const [editName, setEditName] = useState('');
  const [editMarks, setEditMarks] = useState('');
  const [editErrors, setEditErrors] = useState<{ roll?: string; name?: string; marks?: string }>({});

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : sortDirection === 'desc' ? null : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Filter & Sort student records
  const filteredAndSortedStudents = useMemo(() => {
    let result = [...students];

    // 1. Text Search Filter across Roll No, Name, and Marks
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (s) =>
          s.rollNumber.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.marks.toString().includes(q)
      );
    }

    // 2. Grade Bucket Filter
    if (gradeFilter !== 'ALL') {
      result = result.filter((s) => {
        const grade = getGrade(s.marks).char;
        return grade === gradeFilter;
      });
    }

    // 3. Sorting
    if (sortField && sortDirection) {
      result.sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortDirection === 'asc' 
            ? valA.localeCompare(valB) 
            : valB.localeCompare(valA);
        }

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA;
        }

        return 0;
      });
    }

    return result;
  }, [students, searchQuery, sortField, sortDirection, gradeFilter]);

  // Initiate Inline Edit
  const startEditing = (student: Student) => {
    setEditingId(student.id);
    setEditRoll(student.rollNumber);
    setEditName(student.name);
    setEditMarks(student.marks.toString());
    setEditErrors({});
  };

  // Cancel Inline Edit
  const cancelEditing = () => {
    setEditingId(null);
    setEditErrors({});
  };

  // Inline Edit Validation & Save
  const handleInlineSave = (id: string) => {
    const errors: typeof editErrors = {};
    const trimmedRoll = editRoll.trim().toUpperCase();
    const trimmedName = editName.trim();

    // 1. Validate Roll
    if (!trimmedRoll) {
      errors.roll = 'Required';
    } else if (!/^[a-zA-Z0-9-]+$/.test(trimmedRoll)) {
      errors.roll = 'Alphanumeric';
    } else if (checkDuplicateRollNumber(trimmedRoll, id)) {
      errors.roll = 'Registered';
    }

    // 2. Validate Name
    if (!trimmedName) {
      errors.name = 'Required';
    } else if (trimmedName.length < 2) {
      errors.name = 'Too short';
    } else if (!/^[a-zA-Z\s]+$/.test(trimmedName)) {
      errors.name = 'Letters only';
    }

    // 3. Validate Marks
    if (editMarks === '') {
      errors.marks = 'Required';
    } else {
      const num = Number(editMarks);
      if (isNaN(num)) {
        errors.marks = 'Not a number';
      } else if (!Number.isInteger(num)) {
        errors.marks = 'Must be integer';
      } else if (num < 0 || num > 100) {
        errors.marks = 'Range 0-100';
      }
    }

    setEditErrors(errors);

    if (Object.keys(errors).length > 0) {
      addToast('💥 ERROR: Resolve table issues first!', 'error');
      return;
    }

    const success = onEditSave(id, {
      rollNumber: trimmedRoll,
      name: trimmedName,
      marks: parseInt(editMarks, 10)
    });

    if (success) {
      setEditingId(null);
    }
  };

  // Utility component to render Sort Arrow
  const SortArrow = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 ml-2 opacity-50 text-brand-cyan" />;
    if (sortDirection === 'asc') return <ArrowUp className="h-4 w-4 ml-2 text-brand-yellow stroke-[3px]" />;
    if (sortDirection === 'desc') return <ArrowDown className="h-4 w-4 ml-2 text-brand-magenta stroke-[3px]" />;
    return <ArrowUpDown className="h-4 w-4 ml-2 opacity-50 text-brand-cyan" />;
  };

  return (
    <div 
      id="student-table-container" 
      className="bg-brand-muted/95 border-8 border-brand-cyan rounded-3xl shadow-brutal-magenta overflow-hidden transition-all duration-300 relative"
    >
      {/* Decorative diagonal stripe overlay */}
      <div className="absolute top-0 right-0 w-32 h-32 pattern-stripes opacity-20 pointer-events-none" />

      {/* Search & Filter Header bar */}
      <div className="p-6 border-b-8 border-dashed border-brand-purple flex flex-col xl:flex-row gap-5 justify-between items-stretch xl:items-center bg-brand-muted">
        <div>
          <h3 className="font-black text-white text-2xl uppercase tracking-tight font-display text-shadow-cyan">
            STUDENT DIRECTORY
          </h3>
          <p className="text-xs text-brand-yellow font-black uppercase tracking-wider font-mono mt-1">
            Search, sort & edit records dynamically!
          </p>
        </div>

        {/* Search Input Box */}
        <div className="flex flex-col sm:flex-row gap-4 shrink-0 xl:max-w-xl w-full xl:w-auto">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-brand-cyan stroke-[2.5px]" />
            <input
              id="directory-search-input"
              type="text"
              placeholder="Search by name, roll, or score..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-md bg-brand-bg border-4 border-brand-yellow rounded-2xl py-3 pl-12 pr-4 outline-none focus:border-brand-magenta focus:ring-4 focus:ring-brand-magenta/30 transition-all text-white font-bold"
            />
          </div>

          {/* Grade Bucket Filter Dropdown */}
          <div className="relative shrink-0 flex items-center gap-2 bg-brand-bg border-4 border-brand-magenta rounded-2xl px-4 py-3">
            <Filter className="h-4.5 w-4.5 text-brand-magenta stroke-[2.5px]" />
            <select
              id="grade-filter-select"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="text-xs font-black text-brand-yellow uppercase tracking-widest bg-transparent border-none outline-none pr-2 cursor-pointer font-mono"
            >
              <option value="ALL" className="bg-brand-bg text-white font-bold">ALL GRADES</option>
              <option value="A" className="bg-brand-bg text-white font-bold">GRADE A (90+)</option>
              <option value="B" className="bg-brand-bg text-white font-bold">GRADE B (80-89)</option>
              <option value="C" className="bg-brand-bg text-white font-bold">GRADE C (70-79)</option>
              <option value="D" className="bg-brand-bg text-white font-bold">GRADE D (60-69)</option>
              <option value="F" className="bg-brand-bg text-white font-bold">GRADE F (&lt;60)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table Content */}
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse" id="student-records-table">
          <thead>
            <tr className="bg-brand-purple border-b-8 border-slate-950 text-xs font-black text-white uppercase tracking-widest select-none">
              <th className="py-5 px-6 text-center w-14 print:hidden border-r-4 border-slate-950">#</th>
              
              <th 
                onClick={() => handleSort('rollNumber')}
                className="py-5 px-6 cursor-pointer hover:bg-brand-magenta hover:text-slate-950 transition-colors w-36 border-r-4 border-slate-950"
              >
                <div className="flex items-center">
                  ROLL NUMBER
                  <SortArrow field="rollNumber" />
                </div>
              </th>

              <th 
                onClick={() => handleSort('name')}
                className="py-5 px-6 cursor-pointer hover:bg-brand-magenta hover:text-slate-950 transition-colors border-r-4 border-slate-950"
              >
                <div className="flex items-center">
                  FULL NAME
                  <SortArrow field="name" />
                </div>
              </th>

              <th 
                onClick={() => handleSort('marks')}
                className="py-5 px-6 cursor-pointer hover:bg-brand-magenta hover:text-slate-950 transition-colors w-32 border-r-4 border-slate-950"
              >
                <div className="flex items-center">
                  MARKS (100)
                  <SortArrow field="marks" />
                </div>
              </th>

              <th className="py-5 px-6 w-32 text-center border-r-4 border-slate-950">GRADE</th>
              <th className="py-5 px-6 w-36 text-center border-r-4 border-slate-950">STATUS</th>
              <th className="py-5 px-6 w-40 text-right print:hidden">ACTIONS</th>
            </tr>
          </thead>

          <tbody className="divide-y-4 divide-slate-950 text-md font-bold text-white">
            {filteredAndSortedStudents.map((student, idx) => {
              const isEditing = student.id === editingId;
              const { char: gradeChar, color: gradeColor } = getGrade(student.marks);
              const isPassed = student.marks >= 40;

              return (
                <tr
                  key={student.id}
                  id={`student-row-${student.id}`}
                  className={`hover:bg-brand-purple/20 transition-all duration-150 ${
                    isEditing ? 'bg-brand-purple/40 border-l-8 border-brand-yellow' : ''
                  }`}
                >
                  {/* Index count */}
                  <td className="py-5 px-6 text-center text-xs font-black text-brand-cyan print:hidden border-r-4 border-slate-950 bg-brand-bg/50">
                    {idx + 1}
                  </td>

                  {/* Roll Number Cell */}
                  <td className="py-5 px-6 font-mono text-sm font-black tracking-wider text-brand-yellow border-r-4 border-slate-950">
                    {isEditing ? (
                      <div className="space-y-1.5">
                        <div className="relative">
                          <Hash className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-brand-cyan" />
                          <input
                            type="text"
                            value={editRoll}
                            onChange={(e) => setEditRoll(e.target.value)}
                            className={`w-full bg-brand-bg border-2 text-xs font-black rounded-lg pl-8 pr-2 py-2 outline-none text-white uppercase ${
                              editErrors.roll ? 'border-brand-orange' : 'border-brand-cyan focus:border-brand-magenta'
                            }`}
                          />
                        </div>
                        {editErrors.roll && (
                          <p className="text-[10px] text-brand-orange font-black uppercase leading-tight font-mono">{editErrors.roll}</p>
                        )}
                      </div>
                    ) : (
                      <HighlightText text={student.rollNumber} search={searchQuery} />
                    )}
                  </td>

                  {/* Student Name Cell */}
                  <td className="py-5 px-6 font-black tracking-tight text-white border-r-4 border-slate-950">
                    {isEditing ? (
                      <div className="space-y-1.5">
                        <div className="relative">
                          <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-brand-cyan" />
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => {
                              const filtered = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                              setEditName(filtered);
                            }}
                            className={`w-full bg-brand-bg border-2 text-xs font-black rounded-lg pl-8 pr-2 py-2 outline-none text-white ${
                              editErrors.name ? 'border-brand-orange' : 'border-brand-cyan focus:border-brand-magenta'
                            }`}
                          />
                        </div>
                        {editErrors.name && (
                          <p className="text-[10px] text-brand-orange font-black uppercase leading-tight font-mono">{editErrors.name}</p>
                        )}
                      </div>
                    ) : (
                      <HighlightText text={student.name} search={searchQuery} />
                    )}
                  </td>

                  {/* Student Marks Cell */}
                  <td className="py-5 px-6 font-black text-brand-cyan border-r-4 border-slate-950">
                    {isEditing ? (
                      <div className="space-y-1.5">
                        <div className="relative">
                          <GraduationCap className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-cyan" />
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={editMarks}
                            onChange={(e) => {
                              let val = e.target.value;
                              if (val !== '') {
                                const num = Number(val);
                                if (!isNaN(num)) {
                                  if (num > 100) {
                                    val = '100';
                                  } else if (num < 0) {
                                    val = '0';
                                  }
                                }
                              }
                              setEditMarks(val);
                            }}
                            className={`w-full bg-brand-bg border-2 text-xs font-black rounded-lg pl-8 pr-2 py-2 outline-none text-white ${
                              editErrors.marks ? 'border-brand-orange' : 'border-brand-cyan focus:border-brand-magenta'
                            }`}
                          />
                        </div>
                        {editErrors.marks && (
                          <p className="text-[10px] text-brand-orange font-black uppercase leading-tight font-mono">{editErrors.marks}</p>
                        )}
                      </div>
                    ) : (
                      <span className="font-mono text-md">
                        <HighlightText text={student.marks.toString()} search={searchQuery} />
                      </span>
                    )}
                  </td>

                  {/* Grade Bucket Badge (Calculated live) */}
                  <td className="py-5 px-6 text-center border-r-4 border-slate-950">
                    <span className={`px-4 py-2 text-xs font-black rounded-xl border-2 ${gradeColor}`}>
                      GRADE {gradeChar}
                    </span>
                  </td>

                  {/* Pass/Fail status pill */}
                  <td className="py-5 px-6 text-center border-r-4 border-slate-950">
                    <span className={`px-4 py-2 text-xs font-black rounded-full border-2 ${
                      isPassed 
                        ? 'bg-brand-cyan/20 border-brand-cyan text-brand-cyan' 
                        : 'bg-brand-orange/20 border-brand-orange text-brand-orange'
                    }`}>
                      {isPassed ? '🏆 PASSED' : '💀 FAILED'}
                    </span>
                  </td>

                  {/* Edit/Delete actions (Hidden for print) */}
                  <td className="py-5 px-6 text-right print:hidden">
                    {isEditing ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          id={`btn-save-inline-${student.id}`}
                          onClick={() => handleInlineSave(student.id)}
                          className="p-2 bg-brand-cyan text-slate-950 hover:scale-110 border-2 border-white rounded-xl transition-transform cursor-pointer"
                          title="Save changes"
                        >
                          <Check className="h-4.5 w-4.5 stroke-[3px]" />
                        </button>
                        <button
                          id={`btn-cancel-inline-${student.id}`}
                          onClick={cancelEditing}
                          className="p-2 bg-brand-orange text-slate-950 hover:scale-110 border-2 border-white rounded-xl transition-transform cursor-pointer"
                          title="Cancel edit"
                        >
                          <X className="h-4.5 w-4.5 stroke-[3px]" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          id={`btn-edit-${student.id}`}
                          onClick={() => startEditing(student)}
                          className="p-2.5 bg-brand-bg text-brand-cyan border-2 border-brand-cyan hover:bg-brand-cyan hover:text-slate-950 hover:scale-115 rounded-xl shadow-[2px_2px_0px_#7B2FFF] transition-all cursor-pointer"
                          title="Edit student"
                        >
                          <Edit2 className="h-4 w-4 stroke-[2.5px]" />
                        </button>
                        <button
                          id={`btn-delete-${student.id}`}
                          onClick={() => onDeleteStudent(student.id)}
                          className="p-2.5 bg-brand-bg text-brand-orange border-2 border-brand-orange hover:bg-brand-orange hover:text-slate-950 hover:scale-115 rounded-xl shadow-[2px_2px_0px_#FFE600] transition-all cursor-pointer"
                          title="Delete student record"
                        >
                          <Trash2 className="h-4 w-4 stroke-[2.5px]" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}

            {/* Empty table state */}
            {filteredAndSortedStudents.length === 0 && (
              <tr>
                <td colSpan={7} className="py-16 text-center bg-brand-bg/40">
                  <div className="flex flex-col items-center justify-center max-w-md mx-auto p-6 border-4 border-dashed border-brand-orange rounded-3xl">
                    <FileWarning className="h-12 w-12 text-brand-orange mb-3 animate-wiggle" />
                    <h4 className="text-lg font-black text-white uppercase tracking-tight font-display">No Students Located!</h4>
                    <p className="text-xs text-brand-yellow font-bold uppercase tracking-wider font-mono mt-2 leading-relaxed">
                      {students.length === 0 
                        ? "Enroll some students into the registry on the left first to spawn data records!"
                        : "No matches! Type another string or tweak the grade category filter."}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
