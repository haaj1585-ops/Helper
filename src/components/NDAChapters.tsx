import { motion } from 'motion/react';
import { Check, CheckCheck, ListChecks } from 'lucide-react';
import { ChapterStatus } from '../types';

interface NDAChaptersProps {
  chapters: ChapterStatus[];
  onToggle: (id: string) => void;
  isDarkMode?: boolean;
}

export default function NDAChapters({ chapters, onToggle, isDarkMode }: NDAChaptersProps) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center px-2 mb-4">
        <h2 className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          NDA Math Chapters
        </h2>
      </div>
      
      {chapters.map((chapter) => (
        <motion.div
          key={chapter.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => onToggle(chapter.id)}
          className={`p-4 rounded-xl shadow-sm border flex items-center justify-between cursor-pointer transition-all active:scale-[0.98] ${
            isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-indigo-500' : 'bg-white border-slate-100 hover:border-indigo-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${chapter.ticks > 0 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'}`} />
            <span className={`text-sm font-medium ${chapter.ticks > 0 ? (isDarkMode ? 'text-slate-200' : 'text-slate-900') : 'text-slate-500'}`}>
              {chapter.name}
            </span>
          </div>
          
          <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${isDarkMode ? 'bg-slate-800 text-indigo-400' : 'bg-slate-50 text-indigo-600'}`}>
            {chapter.ticks === 1 && <Check size={18} />}
            {chapter.ticks === 2 && <CheckCheck size={18} />}
            {chapter.ticks === 3 && <ListChecks size={18} />}
            {chapter.ticks === 0 && <div className={`w-4 h-4 rounded-full border-2 ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`} />}
          </div>
        </motion.div>
      ))}
      
      <div className={`p-6 text-center text-[10px] uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
        Tap a chapter to cycle through proficiency levels
      </div>
    </div>
  );
}
