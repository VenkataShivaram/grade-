import { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { Award, Trophy, Frown, Percent, BookOpen, Sparkles, Star } from 'lucide-react';
import { Student } from '../types';

interface AnalyticsProps {
  students: Student[];
  isDarkMode: boolean;
}

export default function Analytics({ students, isDarkMode }: AnalyticsProps) {
  // Compute analytics metrics
  const stats = useMemo(() => {
    if (students.length === 0) {
      return {
        average: 0,
        highest: null as Student | null,
        lowest: null as Student | null,
        passRate: 0,
        passCount: 0,
        failCount: 0,
        gradeBuckets: [
          { name: 'A Grade (90+)', value: 0, color: '#00F5D4' }, 
          { name: 'B Grade (80-89)', value: 0, color: '#FFE600' }, 
          { name: 'C Grade (70-79)', value: 0, color: '#FF3AF2' }, 
          { name: 'D Grade (60-69)', value: 0, color: '#FF6B35' }, 
          { name: 'F Grade (<60)', value: 0, color: '#7B2FFF' }, 
        ]
      };
    }

    let sum = 0;
    let highest = students[0];
    let lowest = students[0];
    let passCount = 0;

    const buckets = {
      A: 0, // >=90
      B: 0, // 80-89
      C: 0, // 70-79
      D: 0, // 60-69
      F: 0, // <60
    };

    students.forEach((s) => {
      sum += s.marks;
      if (s.marks > highest.marks) highest = s;
      if (s.marks < lowest.marks) lowest = s;
      if (s.marks >= 40) passCount++;

      if (s.marks >= 90) buckets.A++;
      else if (s.marks >= 80) buckets.B++;
      else if (s.marks >= 70) buckets.C++;
      else if (s.marks >= 60) buckets.D++;
      else buckets.F++;
    });

    const average = parseFloat((sum / students.length).toFixed(1));
    const passRate = parseFloat(((passCount / students.length) * 100).toFixed(1));

    const gradeBuckets = [
      { name: 'A Grade (90+)', value: buckets.A, color: '#00F5D4' }, // Cyan
      { name: 'B Grade (80-89)', value: buckets.B, color: '#FFE600' }, // Yellow
      { name: 'C Grade (70-79)', value: buckets.C, color: '#FF3AF2' }, // Magenta
      { name: 'D Grade (60-69)', value: buckets.D, color: '#FF6B35' }, // Orange
      { name: 'F Grade (<60)', value: buckets.F, color: '#7B2FFF' }, // Purple
    ].filter(b => b.value > 0); 

    const finalBuckets = gradeBuckets.length > 0 ? gradeBuckets : [
      { name: 'A Grade (90+)', value: 0, color: '#00F5D4' },
      { name: 'B Grade (80-89)', value: 0, color: '#FFE600' },
      { name: 'C Grade (70-79)', value: 0, color: '#FF3AF2' },
      { name: 'D Grade (60-69)', value: 0, color: '#FF6B35' },
      { name: 'F Grade (<60)', value: 0, color: '#7B2FFF' },
    ];

    return {
      average,
      highest,
      lowest,
      passRate,
      passCount,
      failCount: students.length - passCount,
      gradeBuckets: finalBuckets
    };
  }, [students]);

  // Styling config for Recharts matching our maximalist colors
  const chartStyles = {
    gridColor: 'rgba(123, 47, 255, 0.3)', // Purple grid line
    textColor: '#FFFFFF',
    tooltipBg: '#FFE600',
    tooltipBorder: '#FF3AF2',
  };

  return (
    <div id="analytics-dashboard" className="space-y-8">
      
      {/* Metrics Bento Grid with alternating, clashing styling */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 print:grid-cols-4">
        
        {/* Metric 1: Class Average (Yellow shadow, -rotate-1) */}
        <div 
          id="metric-class-avg" 
          className="bg-brand-muted/95 border-8 border-brand-yellow p-6 rounded-3xl shadow-brutal-magenta flex items-center gap-4 -rotate-1 hover:rotate-0 transition-all duration-300 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-8 h-8 bg-brand-yellow/10 pattern-stripes" />
          <div className="p-3.5 rounded-2xl bg-brand-yellow border-2 border-slate-950 text-slate-950 shrink-0 shadow-sm animate-bounce-subtle">
            <Award className="h-7 w-7 stroke-[2.5px]" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-black text-brand-cyan block uppercase tracking-widest font-mono">
              Class Average
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl sm:text-4xl font-black text-white text-shadow-yellow">{stats.average}</span>
              <span className="text-xs text-brand-yellow font-black font-mono">/ 100</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Highest Scorer (Magenta shadow, rotate-1) */}
        <div 
          id="metric-highest-scorer" 
          className="bg-brand-bg/95 border-8 border-brand-magenta p-6 rounded-3xl shadow-brutal-cyan flex items-center gap-4 rotate-1 hover:rotate-0 transition-all duration-300 relative overflow-hidden"
        >
          <div className="absolute bottom-0 right-0 w-8 h-8 bg-brand-magenta/10 pattern-dots" />
          <div className="p-3.5 rounded-2xl bg-brand-magenta border-2 border-white text-white shrink-0 shadow-md animate-wiggle">
            <Trophy className="h-7 w-7 stroke-[2.5px]" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-black text-brand-yellow block uppercase tracking-widest font-mono">
              Top Scorer
            </span>
            <div className="mt-1 min-w-0">
              {stats.highest ? (
                <>
                  <span className="text-lg sm:text-xl font-black text-white block truncate leading-none mb-1">
                    {stats.highest.name}
                  </span>
                  <span className="text-xs font-black text-brand-cyan block font-mono">
                    💥 {stats.highest.marks} MARKS ({stats.highest.rollNumber})
                  </span>
                </>
              ) : (
                <span className="text-sm font-black text-white/40 block font-mono">NO DATA</span>
              )}
            </div>
          </div>
        </div>

        {/* Metric 3: Lowest Scorer (Cyan shadow, -rotate-1) */}
        <div 
          id="metric-lowest-scorer" 
          className="bg-brand-muted/95 border-8 border-brand-orange p-6 rounded-3xl shadow-brutal-purple flex items-center gap-4 -rotate-1 hover:rotate-0 transition-all duration-300 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-8 h-8 bg-brand-orange/10 pattern-stripes" />
          <div className="p-3.5 rounded-2xl bg-brand-orange border-2 border-slate-950 text-slate-950 shrink-0 shadow-md">
            <Frown className="h-7 w-7 stroke-[2.5px]" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-black text-brand-magenta block uppercase tracking-widest font-mono">
              Lowest Scorer
            </span>
            <div className="mt-1 min-w-0">
              {stats.lowest ? (
                <>
                  <span className="text-lg sm:text-xl font-black text-white block truncate leading-none mb-1">
                    {stats.lowest.name}
                  </span>
                  <span className="text-xs font-black text-brand-orange block font-mono">
                    ⚠ {stats.lowest.marks} MARKS ({stats.lowest.rollNumber})
                  </span>
                </>
              ) : (
                <span className="text-sm font-black text-white/40 block font-mono">NO DATA</span>
              )}
            </div>
          </div>
        </div>

        {/* Metric 4: Pass Rate (Magenta shadow, rotate-1) */}
        <div 
          id="metric-pass-rate" 
          className="bg-brand-bg/95 border-8 border-brand-cyan p-6 rounded-3xl shadow-brutal-yellow flex items-center gap-4 rotate-1 hover:rotate-0 transition-all duration-300 relative overflow-hidden"
        >
          <div className="absolute bottom-0 left-0 w-8 h-8 bg-brand-cyan/10 pattern-dots-cyan" />
          <div className="p-3.5 rounded-2xl bg-brand-cyan border-2 border-slate-950 text-slate-950 shrink-0 shadow-md animate-pulse-glow">
            <Percent className="h-7 w-7 stroke-[2.5px]" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-black text-brand-yellow block uppercase tracking-widest font-mono">
              Pass Ratio
            </span>
            <div className="mt-1">
              <span className="text-3xl sm:text-4xl font-black text-white text-shadow-cyan leading-none block">
                {stats.passRate}%
              </span>
              <div className="w-full bg-slate-950 border-2 border-brand-cyan h-3.5 rounded-full mt-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-brand-cyan to-brand-magenta h-full rounded-full transition-all duration-500" 
                  style={{ width: `${students.length > 0 ? stats.passRate : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:grid-cols-3">
        
        {/* Student Marks Overview Bar Chart */}
        <div 
          id="chart-marks-bar" 
          className="bg-brand-muted/95 border-8 border-brand-magenta p-6 sm:p-8 rounded-3xl shadow-brutal-yellow lg:col-span-2 flex flex-col justify-between transition-all duration-300 relative overflow-hidden"
        >
          <div className="absolute inset-0 pattern-stripes opacity-10 pointer-events-none" />
          
          <div className="border-b-4 border-dashed border-brand-purple pb-4 mb-6 relative z-10">
            <h4 className="font-black text-white text-xl uppercase tracking-tight font-display text-shadow-single flex items-center gap-2">
              <Star className="h-5 w-5 text-brand-yellow fill-brand-yellow" />
              STUDENT MARKS COMPARISON
            </h4>
            <p className="text-xs text-brand-cyan font-bold uppercase tracking-wider font-mono mt-1">
              Dynamic individual score charts and pass status visualization
            </p>
          </div>

          <div className="h-72 w-full relative z-10">
            {students.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 border-4 border-dashed border-brand-purple rounded-3xl">
                <BookOpen className="h-12 w-12 text-brand-purple mb-3 animate-wiggle" />
                <p className="text-md font-black text-white uppercase tracking-tight">NO ACADEMIC RECORDS FOUND</p>
                <p className="text-xs text-brand-yellow font-bold uppercase tracking-wider font-mono mt-1">
                  Add student details on the left to activate visual charts!
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={students} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={chartStyles.gridColor} />
                  <XAxis 
                    dataKey="rollNumber" 
                    tick={{ fill: chartStyles.textColor, fontSize: 11, fontWeight: '900', fontFamily: 'JetBrains Mono' }} 
                    stroke="#7B2FFF" 
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    tick={{ fill: chartStyles.textColor, fontSize: 11, fontWeight: '900', fontFamily: 'JetBrains Mono' }} 
                    stroke="#7B2FFF" 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#FFE600', 
                      borderColor: '#FF3AF2',
                      borderWidth: '4px',
                      borderRadius: '16px',
                      color: '#0D0D1A',
                      fontFamily: 'Space Grotesk',
                      fontWeight: '900',
                      boxShadow: '4px 4px 0px #FF3AF2'
                    }} 
                    labelClassName="text-slate-950 font-black mb-1 block uppercase tracking-wider"
                  />
                  <Bar 
                    dataKey="marks" 
                    fill="#00F5D4" 
                    radius={[8, 8, 0, 0]}
                    maxBarSize={36}
                    stroke="#000000"
                    strokeWidth={2}
                  >
                    {students.map((entry, index) => {
                      // Failed marks get vibrant orange, passed ones get cyan!
                      const color = entry.marks >= 40 ? '#00F5D4' : '#FF6B35';
                      return <Cell key={`cell-${index}`} fill={color} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Grade Distribution Donut Chart */}
        <div 
          id="chart-grades-donut" 
          className="bg-brand-muted/95 border-8 border-brand-yellow p-6 sm:p-8 rounded-3xl shadow-brutal-magenta flex flex-col justify-between transition-all duration-300 relative overflow-hidden"
        >
          <div className="absolute inset-0 pattern-dots opacity-10 pointer-events-none" />

          <div className="border-b-4 border-dashed border-brand-purple pb-4 mb-6 relative z-10">
            <h4 className="font-black text-white text-xl uppercase tracking-tight font-display text-shadow-single flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-magenta" />
              GRADE BRACKETS
            </h4>
            <p className="text-xs text-brand-cyan font-bold uppercase tracking-wider font-mono mt-1">
              Distribution of academic standings
            </p>
          </div>

          <div className="h-72 w-full relative flex flex-col justify-center z-10">
            {students.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 border-4 border-dashed border-brand-purple rounded-3xl">
                <BookOpen className="h-12 w-12 text-brand-purple mb-3 animate-wiggle" />
                <p className="text-md font-black text-white uppercase tracking-tight">NO GRADE DISTRIBUTION</p>
                <p className="text-xs text-brand-yellow font-bold uppercase tracking-wider font-mono mt-1">
                  Database is empty!
                </p>
              </div>
            ) : (
              <div className="flex flex-col h-full justify-between items-center">
                <div className="h-48 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.gradeBuckets}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="#0d0d1a"
                        strokeWidth={4}
                      >
                        {stats.gradeBuckets.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#00F5D4', 
                          borderColor: '#FF3AF2',
                          borderWidth: '4px',
                          borderRadius: '16px',
                          color: '#0D0D1A',
                          fontFamily: 'Space Grotesk',
                          fontWeight: '900',
                          boxShadow: '4px 4px 0px #FF3AF2'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  {/* Center metrics readout */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-black text-white text-shadow-yellow leading-none">{students.length}</span>
                    <span className="text-[10px] uppercase font-black text-brand-cyan tracking-widest font-mono mt-1">STUDENTS</span>
                  </div>
                </div>

                {/* Custom Legend as gorgeous sticker pills */}
                <div className="flex flex-wrap gap-2.5 justify-center max-w-xs mt-3">
                  {stats.gradeBuckets.map((bucket, index) => (
                    <div 
                      key={index} 
                      className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider font-mono px-2.5 py-1 rounded-full border-2 border-slate-950 shadow-[1px_1px_0px_rgba(255,255,255,0.1)]"
                      style={{ backgroundColor: bucket.color, color: '#0D0D1A' }}
                    >
                      <span>{bucket.name.split(' ')[0]}</span>
                      <span className="bg-slate-950 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px] font-bold">
                        {bucket.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
