import { Formula } from '../types';
import { motion } from 'motion/react';
import { Trash2 } from 'lucide-react';

interface FormulaCardProps {
  formula: Formula;
  onDelete?: (id: string) => void;
  isDarkMode?: boolean;
}

export default function FormulaCard({ formula, onDelete, isDarkMode }: FormulaCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-4 rounded-xl shadow-sm border mb-3 transition-colors relative group ${
        isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-indigo-500' : 'bg-white border-slate-100 hover:border-indigo-200'
      }`}
    >
      {onDelete && (
        <button 
          onClick={() => onDelete(formula.id)}
          className={`absolute top-2 right-2 p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 ${
            isDarkMode ? 'text-slate-600 hover:text-rose-400 hover:bg-rose-950/30' : 'text-slate-300 hover:text-rose-500 hover:bg-rose-50'
          }`}
        >
          <Trash2 size={14} />
        </button>
      )}
      <h3 className={`text-sm font-medium mb-2 pr-6 ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>{formula.name}</h3>
      {formula.formula && (
        <div className={`p-3 rounded-lg text-center font-mono text-lg border mb-2 ${
          isDarkMode ? 'bg-slate-950 text-indigo-400 border-slate-800' : 'bg-slate-50 text-indigo-600 border-slate-100'
        }`}>
          {formula.formula}
        </div>
      )}
      {formula.imageUrl && (
        <div className={`rounded-lg overflow-hidden border mb-2 ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
          <img src={formula.imageUrl} className={`w-full h-auto object-contain ${isDarkMode ? 'bg-slate-950' : 'bg-slate-50'}`} />
        </div>
      )}
      {formula.description && (
        <p className={`mt-2 text-xs italic ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
          {formula.description}
        </p>
      )}
    </motion.div>
  );
}
