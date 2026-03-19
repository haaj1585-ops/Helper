import { useState, useEffect, ReactNode, FormEvent, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, ListTodo, Brain, Plus, Search, Settings, Bell, BellOff, X, Save, Info, Camera, Image as ImageIcon, Trash2, Moon, Sun, Calendar, RefreshCcw } from 'lucide-react';
import { DEFAULT_FORMULAS, Formula, NDA_CHAPTERS, ChapterStatus } from './types';
import FormulaCard from './components/FormulaCard';
import NDAChapters from './components/NDAChapters';
import Quiz from './components/Quiz';

type Tab = 'library' | 'nda-chapters' | 'quiz';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [ndaChapters, setNdaChapters] = useState<ChapterStatus[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationInterval, setNotificationInterval] = useState(300000); // Default 5 mins
  const [newFormula, setNewFormula] = useState({ name: '', formula: '', category: 'Custom', imageUrl: '' });
  const [showSettings, setShowSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [examDate, setExamDate] = useState('2026-04-12'); // Next NDA Exam

  // Load formulas and settings from localStorage
  useEffect(() => {
    const savedFormulas = localStorage.getItem('trig_formulas');
    if (savedFormulas) {
      setFormulas(JSON.parse(savedFormulas));
    } else {
      setFormulas(DEFAULT_FORMULAS);
    }

    const savedInterval = localStorage.getItem('trig_interval');
    if (savedInterval) {
      setNotificationInterval(parseInt(savedInterval));
    }

    const savedChapters = localStorage.getItem('nda_chapters');
    if (savedChapters) {
      setNdaChapters(JSON.parse(savedChapters));
    } else {
      setNdaChapters(NDA_CHAPTERS.map((name, index) => ({
        id: `chapter-${index}`,
        name,
        ticks: 0
      })));
    }

    const savedDarkMode = localStorage.getItem('trig_dark_mode');
    if (savedDarkMode) {
      setIsDarkMode(savedDarkMode === 'true');
    }

    const savedExamDate = localStorage.getItem('trig_exam_date');
    if (savedExamDate) {
      setExamDate(savedExamDate);
    }
  }, []);

  // Save formulas to localStorage
  useEffect(() => {
    if (formulas.length > 0) {
      localStorage.setItem('trig_formulas', JSON.stringify(formulas));
    }
  }, [formulas]);

  // Save interval to localStorage
  useEffect(() => {
    localStorage.setItem('trig_interval', notificationInterval.toString());
  }, [notificationInterval]);

  // Save chapters to localStorage
  useEffect(() => {
    if (ndaChapters.length > 0) {
      localStorage.setItem('nda_chapters', JSON.stringify(ndaChapters));
    }
  }, [ndaChapters]);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('trig_dark_mode', isDarkMode.toString());
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('trig_exam_date', examDate);
  }, [examDate]);

  // Notification Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (notificationsEnabled && formulas.length > 0) {
      interval = setInterval(() => {
        const randomFormula = formulas[Math.floor(Math.random() * formulas.length)];
        if (Notification.permission === 'granted') {
          new Notification('Trig Reminder!', {
            body: `${randomFormula.name}: ${randomFormula.formula}`,
            icon: '/favicon.ico',
            image: randomFormula.imageUrl
          } as any);
        }
      }, notificationInterval);
    }
    return () => clearInterval(interval);
  }, [notificationsEnabled, formulas, notificationInterval]);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support desktop notifications');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setNotificationsEnabled(true);
    }
  };

  const handleAddFormula = (e: FormEvent) => {
    e.preventDefault();
    if (!newFormula.name || (!newFormula.formula && !newFormula.imageUrl)) return;
    
    const formula: Formula = {
      id: Date.now().toString(),
      ...newFormula
    };
    
    setFormulas([formula, ...formulas]);
    setNewFormula({ name: '', formula: '', category: 'Custom', imageUrl: '' });
    setIsAddModalOpen(false);
  };

  const handleDeleteFormula = (id: string) => {
    setFormulas(formulas.filter(f => f.id !== id));
  };

  const handleToggleChapter = (id: string) => {
    setNdaChapters(ndaChapters.map(chapter => {
      if (chapter.id === id) {
        const nextTicks = (chapter.ticks + 1) % 4 as 0 | 1 | 2 | 3;
        return { ...chapter, ticks: nextTicks };
      }
      return chapter;
    }));
  };

  const handleResetData = () => {
    if (window.confirm('Are you sure you want to clear all formulas and progress? This cannot be undone.')) {
      setFormulas([]);
      setNdaChapters(NDA_CHAPTERS.map((name, index) => ({
        id: `chapter-${index}`,
        name,
        ticks: 0
      })));
      localStorage.clear();
      window.location.reload();
    }
  };

  const getDaysToExam = () => {
    const today = new Date();
    const exam = new Date(examDate);
    const diffTime = exam.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const handleImageCapture = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Limit image size to prevent localStorage overflow
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 400;
          const scale = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          const base64 = canvas.toDataURL('image/jpeg', 0.7);
          setNewFormula({ ...newFormula, imageUrl: base64 });
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredFormulas = formulas.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.formula.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`min-h-screen font-sans flex flex-col max-w-md mx-auto shadow-2xl border-x transition-colors duration-300 ${
      isDarkMode ? 'bg-slate-950 text-slate-100 border-slate-800' : 'bg-slate-50 text-slate-900 border-slate-200'
    }`}>
      {/* Header */}
      <header className={`px-6 pt-8 pb-4 border-b sticky top-0 z-10 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
      }`}>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className={`text-2xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>NDA TrigReminder</h1>
            <p className="text-xs text-slate-500 font-medium">Your Personal Formula Vault</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-full transition-colors ${
                isDarkMode ? 'bg-slate-800 text-indigo-400 hover:bg-slate-700' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
              }`}
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {showSettings && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className={`mb-4 p-4 rounded-xl text-xs leading-relaxed flex flex-col gap-4 shadow-xl border ${
              isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-indigo-600 border-indigo-500 text-white'
            }`}
          >
            <div className="flex justify-between items-center">
              <h3 className="font-bold uppercase tracking-widest text-[10px] opacity-80">Settings & Tools</h3>
              <button onClick={() => setShowSettings(false)}><X size={14} /></button>
            </div>

            {/* Dark Mode Toggle */}
            <div className={`p-3 rounded-lg flex items-center justify-between ${isDarkMode ? 'bg-slate-900' : 'bg-white/10'}`}>
              <div className="flex items-center gap-2">
                {isDarkMode ? <Moon size={14} /> : <Sun size={14} />}
                <span className="font-medium">Dark Mode</span>
              </div>
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`w-10 h-5 rounded-full relative transition-colors ${isDarkMode ? 'bg-indigo-600' : 'bg-white/30'}`}
              >
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isDarkMode ? 'right-1' : 'left-1'}`} />
              </button>
            </div>

            {/* Exam Countdown */}
            <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-900' : 'bg-white/10'}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Calendar size={14} />
                  <span className="font-medium">NDA Exam Date</span>
                </div>
                <span className="font-bold text-sm">{getDaysToExam()} Days Left</span>
              </div>
              <input 
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className={`w-full p-2 rounded text-xs border-none focus:ring-0 ${
                  isDarkMode ? 'bg-slate-800 text-white' : 'bg-white/20 text-white placeholder:text-white/50'
                }`}
              />
            </div>

            {/* Reminder Timer */}
            <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-slate-900' : 'bg-white/10'}`}>
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <Bell size={14} />
                  <span className="font-medium">Reminder Timer</span>
                </div>
                <span className="font-mono">
                  {notificationInterval >= 3600000 
                    ? `${(notificationInterval / 3600000).toFixed(1)} hrs` 
                    : `${notificationInterval / 60000} min`}
                </span>
              </div>
              <input 
                type="range"
                min="1"
                max="180"
                step="1"
                value={notificationInterval / 60000}
                onChange={(e) => setNotificationInterval(parseInt(e.target.value) * 60000)}
                className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
              />
              <div className="flex justify-between text-[8px] mt-1 opacity-60">
                <span>1 min</span>
                <span>3 hours</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={notificationsEnabled ? () => setNotificationsEnabled(false) : requestNotificationPermission}
                className={`py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
                  notificationsEnabled 
                    ? (isDarkMode ? 'bg-slate-700 text-white' : 'bg-indigo-500 text-white') 
                    : 'bg-white text-indigo-600 shadow-lg'
                }`}
              >
                {notificationsEnabled ? <BellOff size={14} /> : <Bell size={14} />}
                {notificationsEnabled ? 'Stop Study' : 'Start Study'}
              </button>
              <button 
                onClick={handleResetData}
                className={`py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
                  isDarkMode ? 'bg-rose-900/30 text-rose-400 border border-rose-900/50' : 'bg-rose-500 text-white shadow-lg'
                }`}
              >
                <RefreshCcw size={14} />
                Reset All
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === 'library' && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search your formulas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'library' && (
            <motion.div
              key="library"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center px-2">
                <h2 className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  {formulas.length} Formulas Saved
                </h2>
              </div>
              {filteredFormulas.length > 0 ? (
                filteredFormulas.map(formula => (
                  <div key={formula.id}>
                    <FormulaCard formula={formula} onDelete={handleDeleteFormula} isDarkMode={isDarkMode} />
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-400 text-sm">No formulas found. Add your first one!</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'nda-chapters' && (
            <motion.div
              key="nda-chapters"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <NDAChapters chapters={ndaChapters} onToggle={handleToggleChapter} isDarkMode={isDarkMode} />
            </motion.div>
          )}

          {activeTab === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Quiz formulas={formulas} isDarkMode={isDarkMode} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Add Formula Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden ${
                isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'
              }`}
            >
              <div className={`p-6 border-b flex justify-between items-center ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                <h3 className="text-lg font-bold">Add New Formula</h3>
                <button onClick={() => setIsAddModalOpen(false)} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddFormula} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Name</label>
                  <input 
                    required
                    value={newFormula.name}
                    onChange={e => setNewFormula({...newFormula, name: e.target.value})}
                    placeholder="e.g. Sine Double Angle"
                    className={`w-full px-4 py-3 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all ${
                      isDarkMode ? 'bg-slate-800 text-white placeholder:text-slate-600' : 'bg-slate-50 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Formula (Text)</label>
                  <input 
                    value={newFormula.formula}
                    onChange={e => setNewFormula({...newFormula, formula: e.target.value})}
                    placeholder="e.g. sin(2θ) = 2sinθcosθ"
                    className={`w-full px-4 py-3 border-none rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500 transition-all ${
                      isDarkMode ? 'bg-slate-800 text-white placeholder:text-slate-600' : 'bg-slate-50 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Formula (Picture)</label>
                  <div className="flex gap-2">
                    <label className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl cursor-pointer transition-all border-2 border-dashed ${
                      isDarkMode ? 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}>
                      <Camera size={18} />
                      <span className="text-xs font-bold">Take Picture</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        capture="environment" 
                        onChange={handleImageCapture}
                        className="hidden"
                      />
                    </label>
                    {newFormula.imageUrl && (
                      <div className={`relative w-12 h-12 rounded-xl overflow-hidden border ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                        <img src={newFormula.imageUrl} className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => setNewFormula({...newFormula, imageUrl: ''})}
                          className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Category</label>
                  <select 
                    value={newFormula.category}
                    onChange={e => setNewFormula({...newFormula, category: e.target.value})}
                    className={`w-full px-4 py-3 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all ${
                      isDarkMode ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-900'
                    }`}
                  >
                    <option>Custom</option>
                    <option>Basic</option>
                    <option>Pythagorean</option>
                    <option>Double Angle</option>
                    <option>Reciprocal</option>
                  </select>
                </div>
                <button 
                  type="submit"
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  Save Formula
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Navigation Bar */}
      <nav className={`border-t px-6 py-4 flex justify-around items-center sticky bottom-0 transition-colors duration-300 ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
      }`}>
        <NavButton 
          active={activeTab === 'library'} 
          onClick={() => setActiveTab('library')}
          icon={<BookOpen size={20} />}
          label="Library"
          isDarkMode={isDarkMode}
        />
        <NavButton 
          active={activeTab === 'nda-chapters'} 
          onClick={() => setActiveTab('nda-chapters')}
          icon={<ListTodo size={20} />}
          label="Chapters"
          isDarkMode={isDarkMode}
        />
        <NavButton 
          active={activeTab === 'quiz'} 
          onClick={() => setActiveTab('quiz')}
          icon={<Brain size={20} />}
          label="Quiz"
          isDarkMode={isDarkMode}
        />
        
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-95 ${
            isDarkMode ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          <Plus size={24} />
        </button>
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label, isDarkMode }: { active: boolean, onClick: () => void, icon: ReactNode, label: string, isDarkMode: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-colors ${
        active 
          ? (isDarkMode ? 'text-indigo-400' : 'text-indigo-600') 
          : (isDarkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600')
      }`}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      {active && (
        <motion.div 
          layoutId="nav-indicator"
          className={`w-1 h-1 rounded-full mt-0.5 ${isDarkMode ? 'bg-indigo-400' : 'bg-indigo-600'}`}
        />
      )}
    </button>
  );
}
