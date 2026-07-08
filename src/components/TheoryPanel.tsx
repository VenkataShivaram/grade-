import { useState } from 'react';
import { HelpCircle, ChevronDown, BookOpen, AlertCircle, CheckCircle2, Star, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function TheoryPanel() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const qaData = [
    {
      id: 1,
      question: "How do we prevent duplicate unique Roll Numbers when both adding new records and performing inline edits?",
      difficulty: "When adding a new student, verifying Roll Number uniqueness is simple (checking the whole list). However, in 'Inline Edit Mode', if a user edits a row, they might change the Name or Marks but keep the Roll Number. If we do a blind search for the Roll Number in the array, it will match itself and falsely flag it as a duplicate, preventing saving. Conversely, if we skip validation on edits, the user can change a Roll Number to one that is already assigned, corrupting the unique constraint.",
      countermeasure: "We solved this by implementing a dual-context validation engine. The function takes the 'target id' as an optional parameter. When adding, there is no ID, so we reject if the Roll Number exists anywhere. When editing, we check if the new Roll Number exists in any record *except* the one currently being edited (i.e., we filter by `student.id !== targetId` first, then check if the roll number exists). This ensures strict data integrity across both creation and modification phases."
    },
    {
      id: 2,
      question: "How do we build a real-time 'Last Saved' relative ticker without triggering excessive React re-renders or memory leaks?",
      difficulty: "We want to display an indicator like 'Last saved: 5s ago' that updates every second, which requires a `setInterval`. If we naive-trigger a state change on a 1s ticker, we might accidentally re-run heavy operations (like sorting, filtering, or calculating analytics) on every tick, causing performance issues. Furthermore, if the user navigates away or hot-reloads, active intervals can trigger state updates on unmounted components, causing React memory leaks.",
      countermeasure: "We decoupled the 'saving state' from the 'time tracking'. We write to localStorage only when the `students` array updates and record a primitive timestamp (`Date.now()`). We then set up a separate 1-second interval inside a dedicated `useEffect` that updates only a lightweight `secondsAgo` primitive state. We wrap the interval creation in a cleanup function that strictly clears the interval on unmount. By storing students state separately, the ticking only updates the tiny relative label and leaves the rest of the layout untouched."
    },
    {
      id: 3,
      question: "How do we style an interactive, responsive analytics dashboard for professional print reports without introducing visual artifacts?",
      difficulty: "When a user clicks 'Print Report', using `window.print()` out of the box results in broken layouts. Form input boxes appear half-filled, interactive buttons (Edit, Delete, Save, CSV Export) clutter the output, charts appear pixelated or truncated, scrollable tables get clipped with no pagination, and dark mode backgrounds waste ink or look messy in grayscale.",
      countermeasure: "We designed a robust print stylesheet using Tailwind's print modifiers (`print:`) and native CSS `@media print` rules. We hide the form cards, action buttons, search fields, dark mode toggles, and accordions entirely (`print:hidden`). We expand the main scrollable tables to 100% width and disable horizontal scroll limits so everything prints inline. We use `break-inside-avoid` to ensure cards and tables do not fracture awkwardly across page breaks, and force a high-contrast grayscale light theme for print output."
    }
  ];

  const toggleQuestion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div 
      id="theory-qa-panel" 
      className="bg-brand-muted/95 border-8 border-brand-purple rounded-3xl p-6 sm:p-8 shadow-brutal-orange transition-all duration-300 relative overflow-hidden rotate-1 hover:rotate-0"
    >
      <div className="absolute top-0 right-0 w-24 h-24 pattern-stripes opacity-15 pointer-events-none" />
      
      <div className="flex items-center gap-4 mb-8 border-b-4 border-dashed border-brand-magenta pb-5">
        <div className="p-3.5 bg-brand-purple border-2 border-white rounded-2xl text-white shrink-0 shadow-lg animate-wiggle">
          <BookOpen className="h-7 w-7 stroke-[2.5px]" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight font-display text-shadow-single">
            TECHNICAL DEEP-DIVE Q&A
          </h2>
          <p className="text-xs text-brand-cyan font-black uppercase tracking-wider font-mono mt-1 leading-relaxed">
            Explaining complex React architectures, state synchronization & print mechanics!
          </p>
        </div>
      </div>

      <div className="space-y-5 relative z-10">
        {qaData.map((item, idx) => (
          <div 
            key={item.id}
            id={`theory-accordion-item-${item.id}`}
            className="border-4 border-slate-950 rounded-2xl overflow-hidden bg-brand-bg/85 shadow-[4px_4px_0px_#00F5D4]"
          >
            <button
              id={`theory-trigger-${item.id}`}
              onClick={() => toggleQuestion(idx)}
              className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-brand-muted to-brand-purple hover:from-brand-magenta hover:to-brand-purple text-left transition-all cursor-pointer select-none"
            >
              <div className="flex items-start gap-4">
                <HelpCircle className="h-6 w-6 mt-0.5 text-brand-yellow shrink-0 stroke-[2.5px]" />
                <span className="font-black text-white text-sm sm:text-base uppercase tracking-wide pr-4 leading-tight font-display">
                  {item.question}
                </span>
              </div>
              <ChevronDown 
                className={`h-6 w-6 text-brand-cyan shrink-0 transition-transform duration-300 stroke-[3px] ${
                  openIndex === idx ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {openIndex === idx && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden bg-brand-bg"
                >
                  <div className="p-6 border-t-4 border-slate-950 space-y-5 text-sm">
                    
                    {/* The Challenge panel */}
                    <div className="p-5 border-4 border-brand-orange bg-brand-orange/10 rounded-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 px-3 py-1 bg-brand-orange text-slate-950 text-[9px] font-black uppercase tracking-widest font-mono rounded-bl-xl border-l-2 border-b-2 border-slate-950">
                        CHALLENGE
                      </div>
                      <div className="flex gap-3">
                        <div className="p-1.5 mt-0.5 bg-brand-orange text-slate-950 rounded-xl h-fit shrink-0 border-2 border-white shadow-sm">
                          <AlertCircle className="h-4.5 w-4.5 stroke-[2.5px]" />
                        </div>
                        <div>
                          <p className="text-white/90 font-bold leading-relaxed">{item.difficulty}</p>
                        </div>
                      </div>
                    </div>

                    {/* Our Solution panel */}
                    <div className="p-5 border-4 border-brand-cyan bg-brand-cyan/10 rounded-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 px-3 py-1 bg-brand-cyan text-slate-950 text-[9px] font-black uppercase tracking-widest font-mono rounded-bl-xl border-l-2 border-b-2 border-slate-950">
                        SOLUTION
                      </div>
                      <div className="flex gap-3">
                        <div className="p-1.5 mt-0.5 bg-brand-cyan text-slate-950 rounded-xl h-fit shrink-0 border-2 border-white shadow-sm">
                          <CheckCircle2 className="h-4.5 w-4.5 stroke-[3px]" />
                        </div>
                        <div>
                          <p className="text-white/95 font-bold leading-relaxed">{item.countermeasure}</p>
                        </div>
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Footer Sparkle note inside panel */}
      <div className="mt-8 flex items-center gap-2 justify-center text-[11px] font-black text-brand-yellow uppercase tracking-widest font-mono bg-brand-bg/90 border-2 border-brand-purple py-2 rounded-full">
        <Sparkles className="h-4 w-4 text-brand-magenta" />
        Built with extreme type safety & dopamine design standards
        <Star className="h-4 w-4 text-brand-cyan fill-brand-cyan animate-spin-slow" />
      </div>
    </div>
  );
}
