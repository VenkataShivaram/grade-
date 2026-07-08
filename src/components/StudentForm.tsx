import React, { useState } from 'react';
import { UserPlus, Hash, User, GraduationCap, AlertCircle, Check, Star } from 'lucide-react';
import { Student } from '../types';

interface StudentFormProps {
  onAddStudent: (student: Omit<Student, 'id'>) => boolean;
  checkDuplicateRollNumber: (rollNum: string) => boolean;
}

export default function StudentForm({ onAddStudent, checkDuplicateRollNumber }: StudentFormProps) {
  const [rollNumber, setRollNumber] = useState('');
  const [name, setName] = useState('');
  const [marks, setMarks] = useState('');

  // Individual field validation states
  const [errors, setErrors] = useState<{
    rollNumber?: string;
    name?: string;
    marks?: string;
  }>({});

  const [touched, setTouched] = useState<{
    rollNumber?: boolean;
    name?: boolean;
    marks?: boolean;
  }>({});

  // Helper validation functions
  const validateField = (field: 'rollNumber' | 'name' | 'marks', val: string) => {
    const currentErrors = { ...errors };

    if (field === 'rollNumber') {
      const trimmed = val.trim();
      if (!trimmed) {
        currentErrors.rollNumber = 'Roll number is required';
      } else if (!/^[a-zA-Z0-9-]+$/.test(trimmed)) {
        currentErrors.rollNumber = 'Must be alphanumeric';
      } else if (checkDuplicateRollNumber(trimmed)) {
        currentErrors.rollNumber = 'Already registered!';
      } else {
        delete currentErrors.rollNumber;
      }
    }

    if (field === 'name') {
      const trimmed = val.trim();
      if (!trimmed) {
        currentErrors.name = 'Student name is required';
      } else if (trimmed.length < 2) {
        currentErrors.name = 'At least 2 characters';
      } else if (!/^[a-zA-Z\s]+$/.test(trimmed)) {
        currentErrors.name = 'Letters and spaces only';
      } else {
        delete currentErrors.name;
      }
    }

    if (field === 'marks') {
      const trimmed = val.trim();
      if (trimmed === '') {
        currentErrors.marks = 'Marks are required';
      } else {
        const num = Number(trimmed);
        if (isNaN(num)) {
          currentErrors.marks = 'Must be a valid number';
        } else if (!Number.isInteger(num)) {
          currentErrors.marks = 'Must be an integer';
        } else if (num < 0 || num > 100) {
          currentErrors.marks = 'Must be between 0 and 100';
        } else {
          delete currentErrors.marks;
        }
      }
    }

    setErrors(currentErrors);
  };

  const handleBlur = (field: 'rollNumber' | 'name' | 'marks') => {
    setTouched({ ...touched, [field]: true });
    const value = field === 'rollNumber' ? rollNumber : field === 'name' ? name : marks;
    validateField(field, value);
  };

  const handleChange = (field: 'rollNumber' | 'name' | 'marks', val: string) => {
    let finalVal = val;

    if (field === 'name') {
      finalVal = val.replace(/[^a-zA-Z\s]/g, '');
    }

    if (field === 'marks') {
      if (val !== '') {
        const num = Number(val);
        if (!isNaN(num)) {
          if (num > 100) {
            finalVal = '100';
          } else if (num < 0) {
            finalVal = '0';
          }
        }
      }
    }

    if (field === 'rollNumber') setRollNumber(finalVal);
    if (field === 'name') setName(finalVal);
    if (field === 'marks') setMarks(finalVal);

    // Validate on the fly if already touched
    if (touched[field]) {
      validateField(field, finalVal);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({ rollNumber: true, name: true, marks: true });

    // Validate all fields
    const newErrors: typeof errors = {};
    const trimmedRoll = rollNumber.trim();
    const trimmedName = name.trim();

    if (!trimmedRoll) {
      newErrors.rollNumber = 'Roll number is required';
    } else if (!/^[a-zA-Z0-9-]+$/.test(trimmedRoll)) {
      newErrors.rollNumber = 'Must be alphanumeric';
    } else if (checkDuplicateRollNumber(trimmedRoll)) {
      newErrors.rollNumber = 'Already registered!';
    }

    if (!trimmedName) {
      newErrors.name = 'Student name is required';
    } else if (trimmedName.length < 2) {
      newErrors.name = 'At least 2 characters';
    } else if (!/^[a-zA-Z\s]+$/.test(trimmedName)) {
      newErrors.name = 'Letters and spaces only';
    }

    if (marks === '') {
      newErrors.marks = 'Marks are required';
    } else {
      const num = Number(marks);
      if (isNaN(num)) {
        newErrors.marks = 'Must be a valid number';
      } else if (!Number.isInteger(num)) {
        newErrors.marks = 'Must be an integer';
      } else if (num < 0 || num > 100) {
        newErrors.marks = 'Must be between 0 and 100';
      }
    }

    setErrors(newErrors);

    // If there are errors, stop
    if (Object.keys(newErrors).length > 0) return;

    // Trigger action in parent
    const success = onAddStudent({
      rollNumber: trimmedRoll.toUpperCase(),
      name: trimmedName,
      marks: parseInt(marks, 10),
    });

    if (success) {
      // Clear form and state
      setRollNumber('');
      setName('');
      setMarks('');
      setErrors({});
      setTouched({});
    }
  };

  const isFormValid = rollNumber && name && marks && Object.keys(errors).length === 0;

  return (
    <div 
      id="student-form-card" 
      className="bg-brand-muted/90 border-8 border-brand-magenta rounded-3xl p-8 shadow-brutal-magenta h-full flex flex-col justify-between rotate-1 hover:rotate-0 transition-all duration-300 relative overflow-hidden"
    >
      {/* Absolute floating micro sparkle */}
      <div className="absolute -top-1 -right-1 p-2 bg-brand-yellow text-slate-900 border-b-4 border-l-4 border-brand-magenta rounded-bl-3xl">
        <Star className="h-5 w-5 animate-spin-slow text-slate-950 fill-brand-yellow" />
      </div>

      <div>
        <div className="flex items-center gap-4 mb-6 border-b-4 border-dashed border-brand-purple pb-5">
          <div className="p-3 bg-brand-magenta rounded-2xl border-2 border-white text-white shadow-lg shrink-0">
            <UserPlus className="h-6 w-6 stroke-[2.5px]" />
          </div>
          <div>
            <h3 className="font-black text-white text-2xl tracking-tight uppercase font-display text-shadow-single">
              ENROL STUDENT
            </h3>
            <p className="text-xs text-brand-cyan font-bold tracking-wider uppercase font-mono">
              Add Record into registry
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} id="student-add-form" className="space-y-5">
          
          {/* Roll Number Input */}
          <div className="space-y-2">
            <label className="text-xs font-black text-brand-yellow uppercase tracking-widest flex items-center gap-2 font-mono">
              <Hash className="h-4 w-4 text-brand-yellow stroke-[2.5px]" />
              Roll Number
            </label>
            <div className="relative">
              <input
                id="form-input-roll"
                type="text"
                placeholder="e.g. CS-101, 23CS04"
                value={rollNumber}
                onChange={(e) => handleChange('rollNumber', e.target.value)}
                onBlur={() => handleBlur('rollNumber')}
                className={`w-full text-md bg-brand-bg/80 border-4 rounded-2xl py-3 px-4 outline-none transition-all duration-200 text-white font-bold tracking-wide ${
                  touched.rollNumber && errors.rollNumber
                    ? 'border-brand-orange focus:ring-4 focus:ring-brand-orange/30'
                    : touched.rollNumber && !errors.rollNumber && rollNumber
                    ? 'border-brand-cyan focus:ring-4 focus:ring-brand-cyan/30'
                    : 'border-brand-purple focus:border-brand-magenta focus:ring-4 focus:ring-brand-magenta/30'
                }`}
              />
              {touched.rollNumber && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center">
                  {errors.rollNumber ? (
                    <AlertCircle className="h-5 w-5 text-brand-orange" />
                  ) : (
                    rollNumber && <Check className="h-5 w-5 text-brand-cyan stroke-[3px]" />
                  )}
                </div>
              )}
            </div>
            {touched.rollNumber && errors.rollNumber && (
              <p className="text-xs font-black text-brand-orange uppercase tracking-wider font-mono flex items-center gap-1.5">
                ⚠ {errors.rollNumber}
              </p>
            )}
          </div>

          {/* Student Name Input */}
          <div className="space-y-2">
            <label className="text-xs font-black text-brand-yellow uppercase tracking-widest flex items-center gap-2 font-mono">
              <User className="h-4 w-4 text-brand-yellow stroke-[2.5px]" />
              Full Name
            </label>
            <div className="relative">
              <input
                id="form-input-name"
                type="text"
                placeholder="e.g. Alice Smith"
                value={name}
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
                className={`w-full text-md bg-brand-bg/80 border-4 rounded-2xl py-3 px-4 outline-none transition-all duration-200 text-white font-bold tracking-wide ${
                  touched.name && errors.name
                    ? 'border-brand-orange focus:ring-4 focus:ring-brand-orange/30'
                    : touched.name && !errors.name && name
                    ? 'border-brand-cyan focus:ring-4 focus:ring-brand-cyan/30'
                    : 'border-brand-purple focus:border-brand-magenta focus:ring-4 focus:ring-brand-magenta/30'
                }`}
              />
              {touched.name && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center">
                  {errors.name ? (
                    <AlertCircle className="h-5 w-5 text-brand-orange" />
                  ) : (
                    name && <Check className="h-5 w-5 text-brand-cyan stroke-[3px]" />
                  )}
                </div>
              )}
            </div>
            {touched.name && errors.name && (
              <p className="text-xs font-black text-brand-orange uppercase tracking-wider font-mono flex items-center gap-1.5">
                ⚠ {errors.name}
              </p>
            )}
          </div>

          {/* Marks Input */}
          <div className="space-y-2">
            <label className="text-xs font-black text-brand-yellow uppercase tracking-widest flex items-center gap-2 font-mono">
              <GraduationCap className="h-4 w-4 text-brand-yellow stroke-[2.5px]" />
              Marks (out of 100)
            </label>
            <div className="relative">
              <input
                id="form-input-marks"
                type="number"
                min="0"
                max="100"
                placeholder="e.g. 85"
                value={marks}
                onChange={(e) => handleChange('marks', e.target.value)}
                onBlur={() => handleBlur('marks')}
                className={`w-full text-md bg-brand-bg/80 border-4 rounded-2xl py-3 px-4 outline-none transition-all duration-200 text-white font-bold tracking-wide ${
                  touched.marks && errors.marks
                    ? 'border-brand-orange focus:ring-4 focus:ring-brand-orange/30'
                    : touched.marks && !errors.marks && marks
                    ? 'border-brand-cyan focus:ring-4 focus:ring-brand-cyan/30'
                    : 'border-brand-purple focus:border-brand-magenta focus:ring-4 focus:ring-brand-magenta/30'
                }`}
              />
              {touched.marks && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center">
                  {errors.marks ? (
                    <AlertCircle className="h-5 w-5 text-brand-orange" />
                  ) : (
                    marks && <Check className="h-5 w-5 text-brand-cyan stroke-[3px]" />
                  )}
                </div>
              )}
            </div>
            {touched.marks && errors.marks && (
              <p className="text-xs font-black text-brand-orange uppercase tracking-wider font-mono flex items-center gap-1.5">
                ⚠ {errors.marks}
              </p>
            )}
          </div>

          <button
            id="form-submit-button"
            type="submit"
            disabled={!isFormValid}
            className={`w-full mt-6 flex items-center justify-center gap-3 py-4 rounded-full font-black text-md uppercase tracking-widest shadow-brutal-yellow border-4 border-slate-950 transition-all duration-200 ${
              isFormValid
                ? 'bg-gradient-to-r from-brand-yellow via-brand-orange to-brand-magenta text-slate-950 hover:scale-105 hover:-translate-y-1 cursor-pointer'
                : 'bg-brand-bg border-brand-purple text-brand-purple/40 cursor-not-allowed shadow-none'
            }`}
          >
            <UserPlus className="h-5 w-5 stroke-[2.5px]" />
            ENROLL STUDENT RECORD
          </button>
        </form>
      </div>

      <div className="mt-8 p-4 bg-brand-bg border-4 border-brand-purple rounded-2xl relative overflow-hidden">
        <h4 className="text-sm font-black text-brand-yellow uppercase tracking-wider mb-1.5 font-display">
          Grading Metric Standard
        </h4>
        <p className="text-xs text-white/80 font-medium leading-relaxed">
          Students with <span className="font-bold text-brand-cyan">marks &ge; 40</span> are marked as <span className="font-bold text-brand-cyan underline">Passed</span>. Grades are: A (90+), B (80-89), C (70-79), D (60-69), F (&lt;60).
        </p>
      </div>
    </div>
  );
}
