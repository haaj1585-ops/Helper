import { useState, useEffect } from 'react';
import { Formula } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, RotateCcw, BrainCircuit, Plus } from 'lucide-react';

interface QuizProps {
  formulas: Formula[];
  isDarkMode?: boolean;
}

export default function Quiz({ formulas, isDarkMode }: QuizProps) {
  const [currentFormula, setCurrentFormula] = useState<Formula | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isFinished, setIsFinished] = useState(false);

  const startNewQuestion = () => {
    if (formulas.length === 0) return;
    const randomIndex = Math.floor(Math.random() * formulas.length);
    setCurrentFormula(formulas[randomIndex]);
    setShowAnswer(false);
  };

  useEffect(() => {
    if (formulas.length > 0 && !currentFormula) {
      startNewQuestion();
    }
  }, [formulas]);

  const handleAnswer = (isCorrect: boolean) => {
    setScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));
    
    if (score.total + 1 >= 10) {
      setIsFinished(true);
    } else {
      startNewQuestion();
    }
  };

  const resetQuiz = () => {
    setScore({ correct: 0, total: 0 });
    setIsFinished(false);
    startNewQuestion();
  };

  if (formulas.length === 0) {
    return (
      <div className={`p-8 rounded-3xl shadow-sm border text-center ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
      }`}>
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
          isDarkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
        }`}>
          <BrainCircuit size={32} />
        </div>
        <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>No Formulas Saved</h2>
        <p className="text-slate-500 mb-6">
          Save some formulas in the Library to start the quiz!
        </p>
      </div>
    );
  }

  if (isFinished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`p-8 rounded-3xl shadow-lg border text-center ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
        }`}
      >
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
          isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-100 text-indigo-600'
        }`}>
          <BrainCircuit size={32} />
        </div>
        <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Quiz Complete!</h2>
        <p className={`mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          You scored <span className="font-bold text-indigo-600">{score.correct}</span> out of {score.total}
        </p>
        <button
          onClick={resetQuiz}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors"
        >
          <RotateCcw size={18} />
          Try Again
        </button>
      </motion.div>
    );
  }

  return (
    <div className={`p-4 rounded-2xl shadow-sm border ${
      isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
    }`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className={`text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>Memorization Quiz</h3>
        <span className="text-xs font-medium text-slate-400">
          Question {score.total + 1} / 10
        </span>
      </div>

      <AnimatePresence mode="wait">
        {currentFormula && (
          <motion.div
            key={currentFormula.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="min-h-[200px] flex flex-col justify-center items-center text-center"
          >
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-2">
              {currentFormula.category}
            </span>
            <h2 className={`text-xl font-bold mb-8 px-4 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
              What is the formula for <span className={isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}>{currentFormula.name}</span>?
            </h2>

            {!showAnswer ? (
              <button
                onClick={() => setShowAnswer(true)}
                className={`px-8 py-3 rounded-xl font-medium shadow-md transition-all ${
                  isDarkMode ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                Show Answer
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
              >
                {currentFormula.formula && (
                  <div className={`p-6 rounded-2xl border mb-4 font-mono text-2xl ${
                    isDarkMode ? 'bg-slate-950 border-slate-800 text-indigo-400' : 'bg-indigo-50 border-indigo-100 text-indigo-700'
                  }`}>
                    {currentFormula.formula}
                  </div>
                )}
                {currentFormula.imageUrl && (
                  <div className={`rounded-2xl overflow-hidden border mb-8 ${
                    isDarkMode ? 'border-slate-800 bg-slate-950' : 'border-slate-100 bg-slate-50'
                  }`}>
                    <img src={currentFormula.imageUrl} className="w-full h-auto object-contain" />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleAnswer(false)}
                    className={`py-3 rounded-xl font-semibold flex items-center justify-center gap-2 border transition-colors ${
                      isDarkMode ? 'bg-rose-950/20 text-rose-400 border-rose-900/30 hover:bg-rose-950/40' : 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100'
                    }`}
                  >
                    <XCircle size={18} />
                    I Forgot
                  </button>
                  <button
                    onClick={() => handleAnswer(true)}
                    className={`py-3 rounded-xl font-semibold flex items-center justify-center gap-2 border transition-colors ${
                      isDarkMode ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/30 hover:bg-emerald-950/40' : 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                    }`}
                  >
                    <CheckCircle2 size={18} />
                    I Knew It
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`mt-8 w-full h-1.5 rounded-full overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(score.total / 10) * 100}%` }}
          className="h-full bg-indigo-600"
        />
      </div>
    </div>
  );
}
