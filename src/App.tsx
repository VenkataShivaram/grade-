import { useState, useEffect, useRef } from 'react';
import { 
  GraduationCap, Download, Printer, Moon, Sun, RefreshCw, Star, Flame, Sparkles, Zap
} from 'lucide-react';
import { Student, Toast } from './types';
import StudentForm from './components/StudentForm';
import StudentTable from './components/StudentTable';
import Analytics from './components/Analytics';
import ToastContainer from './components/ToastContainer';
import TheoryPanel from './components/TheoryPanel';

// Realistic starter student data to populate visual charts on boot
const SEED_STUDENTS: Student[] = [
  { id: '1', rollNumber: 'CS-201', name: 'Alice Vance', marks: 94 },
  { id: '2', rollNumber: 'CS-202', name: 'Bob Sterling', marks: 82 },
  { id: '3', rollNumber: 'CS-203', name: 'Catherine Diaz', marks: 76 },
  { id: '4', rollNumber: 'EE-104', name: 'Daniel Finch', marks: 48 },
  { id: '5', rollNumber: 'ME-305', name: 'Emily Thorne', marks: 35 },
];

export default function App() {
  // 1. Core Students State with local persistence
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('sms_student_records');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing saved student records', e);
      }
    }
    return SEED_STUDENTS;
  });

  // 2. LocalStorage Saving Status Tracking (Decoupled ticker)
  const [lastSaved, setLastSaved] = useState<number>(Date.now());
  const [secondsSinceSave, setSecondsSinceSave] = useState<number>(0);
  const saveIndicatorRef = useRef<HTMLDivElement>(null);

  // Sync state changes to local storage and update last-saved timestamp
  useEffect(() => {
    localStorage.setItem('sms_student_records', JSON.stringify(students));
    setLastSaved(Date.now());
    setSecondsSinceSave(0);

    // Subtle feedback animation on the save indicator
    if (saveIndicatorRef.current) {
      saveIndicatorRef.current.classList.add('scale-110', 'text-brand-cyan');
      const t = setTimeout(() => {
        saveIndicatorRef.current?.classList.remove('scale-110', 'text-brand-cyan');
      }, 500);
      return () => clearTimeout(t);
    }
  }, [students]);

  // Save ticker interval timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsSinceSave(Math.floor((Date.now() - lastSaved) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [lastSaved]);

  // 3. Custom Toast Notification System state
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: Toast['type']) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // 4. Dark Mode Support (Enforced dark mode base as per dopamine styling, but supporting switching style aesthetics)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // 5. Data Actions
  
  // Validate duplicate roll number (across database)
  const checkDuplicateRollNumber = (rollNum: string, excludeId?: string): boolean => {
    const target = rollNum.trim().toUpperCase();
    return students.some((s) => s.rollNumber === target && s.id !== excludeId);
  };

  // Add new student record
  const handleAddStudent = (newStudent: Omit<Student, 'id'>): boolean => {
    const uppercaseRoll = newStudent.rollNumber.trim().toUpperCase();
    
    if (checkDuplicateRollNumber(uppercaseRoll)) {
      addToast(`Roll number ${uppercaseRoll} is already registered!`, 'error');
      return false;
    }

    const created: Student = {
      ...newStudent,
      rollNumber: uppercaseRoll,
      id: Date.now().toString(),
    };

    setStudents((prev) => [created, ...prev]);
    addToast(`⚡ ENROLLED: ${newStudent.name} is in the house! ⚡`, 'success');
    return true;
  };

  // Delete student record
  const handleDeleteStudent = (id: string) => {
    const studentToDelete = students.find((s) => s.id === id);
    if (!studentToDelete) return;

    setStudents((prev) => prev.filter((s) => s.id !== id));
    addToast(`🗑️ DELETED: Removed ${studentToDelete.name}'s record.`, 'info');
  };

  // Edit student record
  const handleEditSave = (id: string, updatedFields: Omit<Student, 'id'>): boolean => {
    const uppercaseRoll = updatedFields.rollNumber.trim().toUpperCase();

    if (checkDuplicateRollNumber(uppercaseRoll, id)) {
      addToast(`Roll number ${uppercaseRoll} belongs to someone else!`, 'error');
      return false;
    }

    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updatedFields, rollNumber: uppercaseRoll } : s))
    );
    addToast(`✏️ SAVED: ${updatedFields.name}'s details updated successfully!`, 'success');
    return true;
  };

  // 6. Report Export & Printing
  
  // Export Student Directory to CSV file
  const handleExportCSV = () => {
    if (students.length === 0) {
      addToast('Add students before exporting!', 'warning');
      return;
    }

    const headers = 'Roll Number,Full Name,Marks,Grade,Status\n';
    const rows = students.map((s) => {
      const isPassed = s.marks >= 40 ? 'Passed' : 'Failed';
      let grade = 'F';
      if (s.marks >= 90) grade = 'A';
      else if (s.marks >= 80) grade = 'B';
      else if (s.marks >= 70) grade = 'C';
      else if (s.marks >= 60) grade = 'D';

      const nameEscaped = s.name.includes(',') ? `"${s.name}"` : s.name;
      return `${s.rollNumber},${nameEscaped},${s.marks},Grade ${grade},${isPassed}`;
    }).join('\n');

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(headers + rows);
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', `Dopamine_Directory_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('🚀 EXPORTED! CSV generated and downloaded!', 'success');
  };

  // Trigger browser print dialog
  const handlePrintReport = () => {
    if (students.length === 0) {
      addToast('Nothing to print! Registry is empty.', 'warning');
      return;
    }
    window.print();
  };

  return (
    <div className="min-h-screen bg-brand-bg text-white pattern-mesh pattern-dots relative overflow-x-hidden pb-24 transition-colors duration-300">
      
      {/* MASSIVE BACKGROUND TYPOGRAPHY (Bleeding off edges for maximalism vibe) */}
      <div className="absolute top-10 -left-12 text-[14rem] sm:text-[22rem] font-black text-[#FF3AF2]/4 select-none pointer-events-none tracking-tighter leading-none z-0">
        SMS
      </div>
      <div className="absolute top-[35%] -right-16 text-[12rem] sm:text-[20rem] font-black text-[#00F5D4]/4 select-none pointer-events-none tracking-tighter leading-none z-0">
        A++
      </div>
      <div className="absolute bottom-20 -left-16 text-[15rem] sm:text-[24rem] font-black text-[#FFE600]/4 select-none pointer-events-none tracking-tighter leading-none z-0">
        WOW
      </div>
      <div className="absolute bottom-5 -right-12 text-[14rem] sm:text-[20rem] font-black text-[#7B2FFF]/5 select-none pointer-events-none tracking-tighter leading-none z-0">
        GRADES
      </div>

      {/* FLOATING DECORATIVE SHAPES & EMOJIS */}
      <div className="absolute top-[8%] left-[8%] animate-float pointer-events-none z-0 hidden sm:block">
        <Sparkles className="h-16 w-16 text-brand-yellow drop-shadow-[0_0_12px_#FFE600]" />
      </div>
      <div className="absolute top-[28%] right-[10%] animate-float-reverse pointer-events-none z-0 hidden sm:block">
        <Star className="h-20 w-20 text-brand-magenta drop-shadow-[0_0_15px_#FF3AF2] animate-wiggle" />
      </div>
      <div className="absolute bottom-[40%] left-[5%] animate-float pointer-events-none z-0 hidden sm:block">
        <Zap className="h-14 w-14 text-brand-cyan drop-shadow-[0_0_10px_#00F5D4]" />
      </div>
      <div className="absolute bottom-[15%] right-[6%] animate-float-reverse pointer-events-none z-0 hidden sm:block">
        <Flame className="h-16 w-16 text-brand-orange drop-shadow-[0_0_12px_#FF6B35] animate-bounce-subtle" />
      </div>

      {/* BIG FLOATING EMOJIS */}
      <div className="absolute top-[12%] right-[25%] text-7xl animate-bounce-subtle pointer-events-none z-0 select-none opacity-30">
        🚀
      </div>
      <div className="absolute bottom-[28%] left-[22%] text-8xl animate-wiggle pointer-events-none z-0 select-none opacity-20">
        👑
      </div>
      <div className="absolute bottom-[8%] right-[45%] text-6xl animate-float pointer-events-none z-0 select-none opacity-35">
        ⚡
      </div>

      {/* Visual Toast Notification overlay */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* PRINT-ONLY HEADER */}
      <div id="print-header" className="hidden border-b-8 border-[#FF3AF2] pb-6 mb-8 bg-[#0D0D1A] p-6 rounded-3xl">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black tracking-tight uppercase text-[#FF3AF2] text-shadow-single">
              ACADEMIC TRANSCRIPT REPORT
            </h1>
            <p className="text-md font-bold text-[#00F5D4] font-display">Student Records & Performance Metrics</p>
          </div>
          <div className="text-right text-xs text-white font-mono">
            <div>Date Generated: {new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}</div>
            <div>Registry Count: {students.length} Enrolments</div>
            <div>Verified Academic Ledger</div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div id="main-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12 relative z-10">
        
        {/* Navigation & Branding Header (Maximalist Hero Box) */}
        <header 
          id="app-header" 
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 p-8 border-8 border-brand-yellow rounded-3xl bg-brand-muted/90 backdrop-blur-md shadow-brutal-magenta relative overflow-hidden transition-all duration-300 print:hidden"
        >
          {/* Internal diagonal stripes background for absolute dopamine chaos */}
          <div className="absolute inset-0 pattern-stripes opacity-30 pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 relative z-10">
            <div className="p-4 bg-gradient-to-br from-brand-magenta via-brand-purple to-brand-cyan rounded-3xl border-4 border-white text-white shadow-lg animate-wiggle shrink-0">
              <GraduationCap className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter uppercase leading-none font-display">
                <span className="bg-gradient-to-r from-brand-magenta via-brand-purple to-brand-cyan bg-clip-text text-transparent animate-gradient-shift">
                  STUDENT LEDGER
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5">
                <span className="h-3.5 w-3.5 rounded-full bg-brand-cyan inline-block animate-ping" />
                <span className="text-xs font-black text-brand-cyan uppercase tracking-widest font-mono bg-brand-bg/90 border-2 border-brand-cyan px-2.5 py-0.5 rounded-full">
                  REGISTRY SIZE: {students.length}
                </span>
                
                <span className="text-brand-magenta font-black">★</span>
                <div 
                  ref={saveIndicatorRef} 
                  className="text-xs text-brand-yellow font-black uppercase tracking-wider font-mono flex items-center gap-1.5 transition-all duration-300 bg-brand-bg/90 border-2 border-brand-yellow px-2.5 py-0.5 rounded-full"
                >
                  <RefreshCw className="h-3 w-3 animate-spin duration-3000" />
                  {secondsSinceSave === 0 ? 'SYNCED' : `${secondsSinceSave}S AGO`}
                </div>
              </div>
            </div>
          </div>

          {/* Header Action Buttons with clashing border styles */}
          <div id="header-actions" className="flex flex-wrap items-center gap-3 relative z-10">
            
            {/* CSV Export */}
            <button
              id="header-btn-csv"
              onClick={handleExportCSV}
              className="flex items-center gap-2 text-xs font-black uppercase tracking-wider px-5 py-3.5 bg-gradient-to-r from-brand-magenta to-brand-purple border-4 border-brand-yellow rounded-full hover:scale-110 active:scale-95 text-white shadow-brutal-yellow transition-all duration-200 cursor-pointer"
              title="Download directory as CSV table"
            >
              <Download className="h-4.5 w-4.5 stroke-[2.5px]" />
              <span>Export CSV</span>
            </button>

            {/* Print Report */}
            <button
              id="header-btn-print"
              onClick={handlePrintReport}
              className="flex items-center gap-2 text-xs font-black uppercase tracking-wider px-5 py-3.5 bg-gradient-to-r from-brand-cyan to-brand-purple border-4 border-brand-magenta rounded-full hover:scale-110 active:scale-95 text-slate-950 shadow-brutal-cyan font-black transition-all duration-200 cursor-pointer"
              style={{ color: '#0D0D1A', backgroundImage: 'linear-gradient(to right, #00F5D4, #7B2FFF)' }}
              title="Print academic report transcript"
            >
              <Printer className="h-4.5 w-4.5 stroke-[2.5px] text-slate-950" />
              <span>Print Ledger</span>
            </button>
          </div>
        </header>

        {/* Analytics Live Dashboard Section */}
        <section id="section-analytics" className="relative">
          <Analytics students={students} isDarkMode={isDarkMode} />
        </section>

        {/* Workspace Form and Grid Table (Broken Symmetrical Grid Philosophy) */}
        <section id="section-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Add Student Form */}
          <div className="lg:col-span-4 print:hidden lg:sticky lg:top-6">
            <StudentForm 
              onAddStudent={handleAddStudent} 
              checkDuplicateRollNumber={checkDuplicateRollNumber} 
            />
          </div>

          {/* Student Records directory and table */}
          <div className="lg:col-span-8">
            <StudentTable 
              students={students}
              onDeleteStudent={handleDeleteStudent}
              onEditSave={handleEditSave}
              addToast={addToast}
              checkDuplicateRollNumber={checkDuplicateRollNumber}
            />
          </div>
        </section>

        {/* Interactive Theory accordion / QA section */}
        <section id="section-theory" className="print:hidden pt-4">
          <TheoryPanel />
        </section>
      </div>
    </div>
  );
}
