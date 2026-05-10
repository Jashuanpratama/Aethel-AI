import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Target, 
  Clock, 
  Plus, 
  Trash2, 
  ChevronRight, 
  RefreshCw,
  Zap,
  Moon,
  Coffee,
  Book,
  Briefcase,
  Dumbbell,
  MessageCircle,
  ArrowRight
} from 'lucide-react';
import { UserGoal, DayPlan } from './types';
import { generateDayPlan, adjustDayPlan } from './services/geminiService';

const CATEGORY_ICONS: Record<string, any> = {
  productivity: Briefcase,
  wellness: Dumbbell,
  leisure: Coffee,
  essential: Moon,
  learning: Book,
};

const CATEGORY_LABELS: Record<string, string> = {
  productivity: 'Produktivitas',
  wellness: 'Kesehatan',
  leisure: 'Santai',
  essential: 'Penting',
  learning: 'Belajar',
};

const CATEGORY_COLORS: Record<string, string> = {
  productivity: 'bg-blue-100 text-blue-700 border-blue-200',
  wellness: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  leisure: 'bg-amber-100 text-amber-700 border-amber-200',
  essential: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  learning: 'bg-purple-100 text-purple-700 border-purple-200',
};

export default function App() {
  const [goals, setGoals] = useState<UserGoal[]>([]);
  const [newGoal, setNewGoal] = useState('');
  const [constraints, setConstraints] = useState('');
  const [plan, setPlan] = useState<DayPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [step, setStep] = useState<'onboarding' | 'dashboard'>('onboarding');

  const addGoal = () => {
    if (!newGoal.trim()) return;
    setGoals(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), text: newGoal, priority: 'medium' }]);
    setNewGoal('');
  };

  const removeGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const handleGenerate = async () => {
    if (goals.length === 0) return;
    setLoading(true);
    try {
      const generatedPlan = await generateDayPlan(goals, constraints);
      setPlan(generatedPlan);
      setStep('dashboard');
    } catch (error) {
      console.error('Failed to generate plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdjust = async () => {
    if (!feedback.trim() || !plan) return;
    setAdjusting(true);
    try {
      const updatedPlan = await adjustDayPlan(plan, feedback);
      setPlan(updatedPlan);
      setFeedback('');
    } catch (error) {
      console.error('Failed to adjust plan:', error);
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 md:px-8">
      <header className="max-w-4xl w-full mb-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zen-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Zap className="w-6 h-6 fill-current" />
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Aethel AI</h1>
        </div>
        {step === 'dashboard' && (
          <button 
            onClick={() => setStep('onboarding')}
            className="text-sm font-medium text-zen-900/60 hover:text-zen-900 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Ulangi
          </button>
        )}
      </header>

      <main className="max-w-4xl w-full">
        <AnimatePresence mode="wait">
          {step === 'onboarding' ? (
            <motion.section
              key="onboarding"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-4xl md:text-5xl font-display font-bold text-balance leading-tight">
                  Rancang hidup Anda, <span className="text-zen-accent">menit demi menit.</span>
                </h2>
                <p className="text-lg text-zen-900/60 max-w-2xl">
                  Beri tahu Aethel apa yang ingin Anda capai. Kami akan menyusun rutinitas 24 jam yang menyelaraskan tindakan Anda dengan aspirasi Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass-card p-8 rounded-3xl space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-5 h-5 text-zen-accent" />
                    <h3 className="font-display font-bold text-xl">Tujuan Utama</h3>
                  </div>
                  
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={newGoal}
                      onChange={(e) => setNewGoal(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addGoal()}
                      placeholder="misal: Kuasai React, Turun 5kg..."
                      className="flex-1 bg-zen-100 rounded-xl px-4 py-3 outline-none focus:ring-2 ring-zen-accent/20 transition-all"
                    />
                    <button 
                      onClick={addGoal}
                      className="bg-zen-900 text-white p-3 rounded-xl hover:bg-zen-900/90 transition-colors"
                    >
                      <Plus className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {goals.map((goal) => (
                      <motion.div 
                        key={goal.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center justify-between bg-white p-4 rounded-xl border border-zen-900/5 group"
                      >
                        <span className="font-medium">{goal.text}</span>
                        <button 
                          onClick={() => removeGoal(goal.id)}
                          className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                    {goals.length === 0 && (
                      <div className="text-center py-8 text-zen-900/30">
                        <p className="text-sm">Belum ada tujuan yang ditambahkan.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="glass-card p-8 rounded-3xl space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-zen-accent" />
                    <h3 className="font-display font-bold text-xl">Kendala</h3>
                  </div>
                  <p className="text-sm text-zen-900/50">Jelaskan jadwal tetap Anda (kerja, sekolah, perjalanan) atau kondisi khusus apa pun untuk hari ini.</p>
                  <textarea 
                    value={constraints}
                    onChange={(e) => setConstraints(e.target.value)}
                    placeholder="misal: Saya bekerja dari jam 9 pagi sampai 5 sore, saya lebih suka tidur jam 10 malam..."
                    className="w-full h-48 bg-zen-100 rounded-xl px-4 py-3 outline-none focus:ring-2 ring-zen-accent/20 transition-all resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-center pt-8">
                <button 
                  onClick={handleGenerate}
                  disabled={loading || goals.length === 0}
                  className="bg-zen-accent text-white px-10 py-5 rounded-full font-display font-bold text-lg shadow-xl shadow-blue-200 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-3"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Menyusun...
                    </>
                  ) : (
                    <>
                      Buat Rencana Hidup
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </motion.section>
          ) : (
            <motion.section
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12 pb-24"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4 max-w-2xl">
                  <h2 className="text-5xl font-display font-extrabold tracking-tight">Rencana <span className="text-zen-accent">24 Jam Anda.</span></h2>
                  <p className="text-lg text-zen-900/60 leading-relaxed italic border-l-2 border-zen-accent pl-6">
                    "{plan?.summary}"
                  </p>
                </div>
                <div className="bg-white rounded-2xl px-6 py-4 border border-zen-900/5 shadow-sm inline-flex items-center gap-3">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium tracking-widest uppercase opacity-60">Status: Aktif</span>
                </div>
              </div>

              <div className="relative space-y-4">
                <div className="timeline-line" />
                {plan?.tasks.map((task, index) => {
                  const Icon = CATEGORY_ICONS[task.category] || Sparkles;
                  return (
                    <motion.div 
                      key={task.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative grid grid-cols-[80px_1fr] gap-4"
                    >
                      <div className="flex flex-col items-center pt-2">
                        <span className="text-lg font-display font-bold">{task.time}</span>
                        <span className="text-[10px] uppercase tracking-tighter opacity-40 font-bold">{task.duration}m</span>
                      </div>
                      <div className="glass-card hover:bg-white p-6 rounded-2xl group cursor-default">
                        <div className="flex items-start justify-between mb-2">
                          <div className="space-y-1">
                            <h4 className="text-xl font-bold font-display group-hover:text-zen-accent transition-colors">{task.title}</h4>
                            <p className="text-zen-900/50 leading-relaxed">{task.description}</p>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${CATEGORY_COLORS[task.category]}`}>
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <Icon className="w-3 h-3" />
                              {CATEGORY_LABELS[task.category] || task.category}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Interaction Overlay */}
              <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50">
                <div className="glass-card p-4 rounded-3xl shadow-2xl flex gap-3 items-center ring-4 ring-white/50">
                  <div className="bg-zen-100 p-2 rounded-xl text-zen-accent shrink-0">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <input 
                    type="text" 
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdjust()}
                    placeholder="Beri tahu saya untuk menyesuaikan jadwal..."
                    className="flex-1 bg-transparent outline-none py-2 font-medium"
                  />
                  <button 
                    onClick={handleAdjust}
                    disabled={adjusting || !feedback.trim()}
                    className="bg-zen-accent text-white p-3 rounded-xl disabled:opacity-50 transition-all hover:scale-105 active:scale-95 shrink-0"
                  >
                    {adjusting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ChevronRight className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-24 pt-12 border-t border-zen-900/5 max-w-4xl w-full text-center">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-zen-900/30">
          Ditenagai oleh Aethel AI & Gemini | Antarmuka Produktivitas Zen
        </p>
      </footer>
    </div>
  );
}
