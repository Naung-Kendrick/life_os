'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  Flame, 
  RotateCcw, 
  Download, 
  Skull, 
  CheckCircle, 
  Shield, 
  Zap, 
  AlertCircle, 
  Play, 
  Pause, 
  Maximize2, 
  Minimize2,
  Trash2
} from 'lucide-react';
import { OnboardingAnswers } from '@/lib/mockAI';
import { translations, Language } from '@/lib/translations';

import { supabase } from '@/lib/supabase';

interface DailyFocusDashboardProps {
  answers: OnboardingAnswers;
  onReset: () => void;
  xp: number;
  setXp: React.Dispatch<React.SetStateAction<number>>;
  lang: Language;
  userId: string | null;
}

interface DistractionLog {
  id: string;
  time: string;
  type: 'avoided' | 'failed' | 'quest';
  description: string;
  xpEffect: number;
}

export default function DailyFocusDashboard({ answers, onReset, xp, setXp, lang, userId }: DailyFocusDashboardProps) {
  // Focus Timer States
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [immersiveFocus, setImmersiveFocus] = useState(false);
  const [timerInitialMinutes, setTimerInitialMinutes] = useState(25);

  // Quest states
  const [quests, setQuests] = useState<{ [key: number]: boolean }>({});
  
  // Distraction Tracker States
  const [distractionLogs, setDistractionLogs] = useState<DistractionLog[]>([]);
  const [scrollingTrapText, setScrollingTrapText] = useState('');

  // Contemplation State
  const [contemplation, setContemplation] = useState('');
  const [contemplationFading, setContemplationFading] = useState(false);

  const t = translations[lang];

  // Contemplations dictionary
  const CONTEMPLATIONS = [
    t.contemplation1 || "What am I avoiding right now by doing what I'm doing?",
    t.contemplation2 || "If someone filmed the last two hours, what would they conclude I want from my life?",
    t.contemplation3 || "Am I moving toward the life I hate or the life I want?",
    t.contemplation4 || "What's the most important thing I'm pretending isn't important?",
    t.contemplation5 || "What did I do today out of identity protection rather than genuine desire?",
    t.contemplation6 || "When did I feel most alive today? When did I feel most dead?",
    t.contemplation7 || "What would change if I stopped needing people to see me as my old costume?",
    t.contemplation8 || "Where in my life am I trading aliveness for safety?",
    t.contemplation9 || "What's the smallest version of the person I want to become that I could be tomorrow?"
  ];

  useEffect(() => {
    setContemplation(CONTEMPLATIONS[0]);
  }, [lang]);

  // Load state on mount/userId change
  useEffect(() => {
    const todayStr = new Date().toDateString();

    if (userId) {
      const fetchLogs = async () => {
        const { data, error } = await supabase
          .from('distraction_logs')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });
        
        if (error) {
          console.warn('Error fetching distraction logs:', error);
        } else if (data) {
          const todayQuests: { [key: number]: boolean } = {};
          const todayLogs: DistractionLog[] = [];

          data.forEach((row: any) => {
            const rowDate = new Date(row.created_at).toDateString();
            if (rowDate === todayStr) {
              if (row.type === 'quest') {
                const idx = answers.dailyLevers.findIndex(
                  lever => lever.trim() === row.description.trim()
                );
                if (idx !== -1) {
                  todayQuests[idx] = true;
                }
              } else {
                todayLogs.push({
                  id: row.id,
                  time: row.time,
                  type: row.type as 'avoided' | 'failed',
                  description: row.description,
                  xpEffect: row.xp_effect
                });
              }
            }
          });

          setQuests(todayQuests);
          setDistractionLogs(todayLogs);
        }
      };
      fetchLogs();
    } else {
      // Quests local load
      const savedQuests = localStorage.getItem('identity_os_completed_quests');
      if (savedQuests) {
        try {
          const parsed = JSON.parse(savedQuests);
          if (parsed.date === todayStr) {
            setQuests(parsed.quests);
          }
        } catch (e) {
          console.error(e);
        }
      }

      // Distractions local load
      const savedLogs = localStorage.getItem('identity_os_distraction_logs');
      if (savedLogs) {
        try {
          const parsed = JSON.parse(savedLogs);
          if (parsed.date === todayStr) {
            setDistractionLogs(parsed.logs);
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [userId, answers.dailyLevers]);

  // Fallback storage sync helpers
  const saveQuestsLocal = (newQuests: { [key: number]: boolean }) => {
    setQuests(newQuests);
    localStorage.setItem('identity_os_completed_quests', JSON.stringify({
      date: new Date().toDateString(),
      quests: newQuests
    }));
  };

  const saveDistractionLogsLocal = (newLogs: DistractionLog[]) => {
    setDistractionLogs(newLogs);
    localStorage.setItem('identity_os_distraction_logs', JSON.stringify({
      date: new Date().toDateString(),
      logs: newLogs
    }));
  };

  // Timer Tick Logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning) {
      interval = setInterval(() => {
        if (timerSeconds > 0) {
          setTimerSeconds(s => s - 1);
        } else if (timerMinutes > 0) {
          setTimerMinutes(m => m - 1);
          setTimerSeconds(59);
        } else {
          // Timer finished
          setTimerRunning(false);
          setXp(x => x + 100); // Massive XP for focus block
          setImmersiveFocus(false);
          const alertMsg = lang === 'en' 
            ? "Focus session complete. Current self has receded. +100 XP gained."
            : "အာရုံစိုက်မှု လုပ်ငန်းချိန် ပြီးဆုံးပါပြီ။ အကျင့်ဟောင်းများ လျော့နည်းသွားပါပြီ။ +100 XP ရရှိသည်။";
          alert(alertMsg);
          setTimerMinutes(timerInitialMinutes);
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, timerMinutes, timerSeconds]);

  const toggleTimer = () => {
    setTimerRunning(!timerRunning);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerMinutes(timerInitialMinutes);
    setTimerSeconds(0);
  };

  const handleQuestToggle = async (idx: number) => {
    const isCompleted = !quests[idx];
    const updated = { ...quests, [idx]: isCompleted };
    
    if (userId) {
      if (isCompleted) {
        const { error } = await supabase
          .from('distraction_logs')
          .insert({
            user_id: userId,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'quest',
            description: answers.dailyLevers[idx],
            xp_effect: 50
          });
        if (error) {
          console.error('Error toggling quest on:', error);
          return;
        }
      } else {
        const { error } = await supabase
          .from('distraction_logs')
          .delete()
          .eq('user_id', userId)
          .eq('type', 'quest')
          .eq('description', answers.dailyLevers[idx]);
        if (error) {
          console.error('Error toggling quest off:', error);
          return;
        }
      }
      setQuests(updated);
    } else {
      saveQuestsLocal(updated);
      
      if (isCompleted) {
        // Track quest logged for weekly review
        const loggedQuests = JSON.parse(localStorage.getItem('identity_os_quest_log') || '[]');
        localStorage.setItem('identity_os_quest_log', JSON.stringify([...loggedQuests, { date: new Date().toDateString(), completed: true }]));
      }
    }

    if (isCompleted) {
      setXp(x => x + 50);
    } else {
      setXp(x => Math.max(0, x - 50));
    }
  };

  const logGratification = async (type: 'avoided' | 'failed', desc: string) => {
    const effect = type === 'avoided' ? 20 : -15;
    const descMyanmar = desc === 'Resisted scrolling distractors' ? 'အာရုံလွင့်ပျံ့မှုကို တွန်းလှန်နိုင်ခဲ့သည်' :
                        desc === 'Delayed instant gratification' ? 'စိတ်အလိုလိုက်မှုကို ဆိုင်းငံ့နိုင်ခဲ့သည်' : desc;
    const finalDesc = lang === 'en' ? desc : descMyanmar;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (userId) {
      const { data, error } = await supabase
        .from('distraction_logs')
        .insert({
          user_id: userId,
          time: timeStr,
          type,
          description: finalDesc,
          xp_effect: effect
        })
        .select()
        .single();
      
      if (error) {
        console.error('Error logging distraction:', error);
      } else if (data) {
        const newLog: DistractionLog = {
          id: data.id,
          time: data.time,
          type: data.type as 'avoided' | 'failed',
          description: data.description,
          xpEffect: data.xp_effect
        };
        setDistractionLogs(prev => [newLog, ...prev]);
      }
    } else {
      const newLog: DistractionLog = {
        id: Date.now().toString(),
        time: timeStr,
        type,
        description: finalDesc,
        xpEffect: effect
      };
      const updated = [newLog, ...distractionLogs];
      saveDistractionLogsLocal(updated);
    }

    setXp(x => Math.max(0, x + effect));
    if (type === 'failed') setScrollingTrapText('');
  };

  const deleteDistractionLog = async (id: string) => {
    if (userId) {
      const { error } = await supabase
        .from('distraction_logs')
        .delete()
        .eq('id', id);
      if (error) {
        console.error('Error deleting distraction log:', error);
        return;
      }
    }

    const updated = distractionLogs.filter(log => log.id !== id);
    setDistractionLogs(updated);

    if (!userId) {
      localStorage.setItem('identity_os_distraction_logs', JSON.stringify({
        date: new Date().toDateString(),
        logs: updated
      }));
    }
  };

  const triggerPatternBreak = () => {
    setContemplationFading(true);
    setTimeout(() => {
      let nextPrompt = contemplation;
      while (nextPrompt === contemplation) {
        nextPrompt = CONTEMPLATIONS[Math.floor(Math.random() * CONTEMPLATIONS.length)];
      }
      setContemplation(nextPrompt);
      setContemplationFading(false);
      setXp(x => x + 10); // Reward mindfulness
    }, 250);
  };

  const activeQuestsList = answers.dailyLevers.filter(l => l.trim() !== '');
  const completedCount = activeQuestsList.reduce((acc, _, idx) => acc + (quests[idx] ? 1 : 0), 0);
  const isFullAlignment = completedCount === activeQuestsList.length && activeQuestsList.length > 0;

  // Level computation
  const currentLevel = Math.floor(xp / 100) + 1;
  const xpInCurrentLevel = xp % 100;

  return (
    <div className="w-full max-w-[1100px] mx-auto p-4 animate-fade-in relative text-[#0f172a]">
      <AnimatePresence>
        {immersiveFocus ? (
          /* IMMERSIVE FOCUS OVERLAY MODE */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#f8fafc] z-50 flex flex-col items-center justify-center p-4"
          >
            <div className="absolute top-8 right-8">
              <button
                onClick={() => setImmersiveFocus(false)}
                className="flex items-center gap-1.5 text-xs font-mono uppercase text-slate-500 hover:text-slate-900 transition-colors"
              >
                <Minimize2 size={16} /> {t.exitFocus}
              </button>
            </div>

            <div className="text-center space-y-8 max-w-[480px]">
              <div>
                <span className="text-[9px] tracking-[0.3em] font-mono text-accent-cyan font-bold block uppercase mb-1">
                  Focus Block // {answers.identityTitle.toUpperCase()}
                </span>
                <h2 className="text-xl font-display font-semibold text-slate-700">
                  {t.focusInstruction}
                </h2>
              </div>

              {/* Countdown clock with pulsing border container */}
              <div className="w-64 h-64 rounded-full border border-slate-200 flex flex-col items-center justify-center bg-white relative shadow-sm">
                {/* Visual Ambient Ring progress */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="47"
                    stroke="var(--accent-cyan)"
                    strokeWidth="1.5"
                    fill="transparent"
                    strokeDasharray="295"
                    animate={{
                      strokeDashoffset: 295 - (295 * ((timerMinutes * 60 + timerSeconds) / (timerInitialMinutes * 60)))
                    }}
                    transition={{ ease: "linear" }}
                    className="opacity-20"
                  />
                </svg>

                <div className="text-5xl font-mono text-slate-800 font-semibold">
                  {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                </div>
                <div className="text-[9px] font-mono text-slate-400 tracking-widest uppercase mt-2">
                  {t.remaining}
                </div>
              </div>

              <div className="flex justify-center gap-4">
                <button
                  onClick={toggleTimer}
                  className="flex items-center gap-1.5 text-xs font-mono uppercase bg-accent-cyan text-white px-4 py-2.5 rounded-lg font-bold hover:bg-sky-500 transition-colors"
                >
                  {timerRunning ? <><Pause size={14} /> {t.pauseBlock}</> : <><Play size={14} /> {t.resumeBlock}</>}
                </button>
                <button
                  onClick={resetTimer}
                  className="flex items-center gap-1.5 text-xs font-mono uppercase border border-slate-200 text-slate-500 hover:text-slate-800 px-4 py-2.5 rounded-lg transition-colors"
                >
                  <RotateCcw size={14} /> {t.reset}
                </button>
              </div>

              <p className="text-xs text-slate-500 italic font-mono max-w-[360px] mx-auto mt-4 leading-relaxed">
                "{contemplation}"
              </p>
            </div>
          </motion.div>
        ) : (
          /* STANDARD WORKSPACE DASHBOARD MODE */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Side: Game System */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Character HUD */}
              <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/[0.02] rounded-full blur-2xl pointer-events-none" />
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-bold block mb-1">
                      {t.activePersona}
                    </span>
                    <h2 className="text-2xl font-bold font-display text-slate-800 tracking-wide uppercase">
                      {answers.identityTitle}
                    </h2>
                    <div className="flex gap-2 mt-1">
                      {answers.identityTraits.filter(Boolean).map((t, i) => (
                        <span key={i} className="px-1.5 py-0.5 bg-sky-50 border border-sky-100 rounded text-[9px] text-sky-700 font-mono">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-left md:text-right">
                    <span className="text-xs font-mono text-accent-cyan font-bold uppercase tracking-widest">
                      {t.lvl} {currentLevel}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-mono">{t.totalXp}: {xp}</span>
                  </div>
                </div>

                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-6 border border-slate-200">
                  <div 
                    className="bg-gradient-to-r from-accent-cyan to-accent-purple h-full transition-all duration-500"
                    style={{ width: `${xpInCurrentLevel}%` }}
                  />
                </div>
              </div>

              {/* Focus Timer Card */}
              <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 relative shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                  <div className="flex items-center gap-2">
                    <Flame className="text-amber-500 animate-pulse" size={18} />
                    <h3 className="text-xs uppercase font-mono tracking-widest text-slate-800 font-bold">
                      {t.deepWorkBlock}
                    </h3>
                  </div>
                  <button
                    onClick={() => setImmersiveFocus(true)}
                    className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-400 hover:text-slate-800 transition-colors"
                  >
                    <Maximize2 size={12} /> {t.immersiveHud}
                  </button>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  {/* Digital Clock */}
                  <div className="flex flex-col items-center">
                    <div className="text-4xl font-mono text-slate-850 font-semibold">
                      {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                    </div>
                    {/* Timer selector preset */}
                    <div className="flex gap-2 mt-2">
                      {[15, 25, 45, 60].map(mins => (
                        <button
                          key={mins}
                          onClick={() => {
                            if (!timerRunning) {
                              setTimerMinutes(mins);
                              setTimerInitialMinutes(mins);
                              setTimerSeconds(0);
                            }
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                            timerInitialMinutes === mins ? 'bg-sky-50 border border-sky-100 text-sky-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          {mins}m
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={toggleTimer}
                      className="flex items-center gap-1.5 text-xs font-mono uppercase bg-accent-cyan hover:bg-sky-500 text-white px-4 py-2.5 rounded-lg font-bold shadow-sm transition-all"
                    >
                      {timerRunning ? <><Pause size={12} /> {t.pauseBlock}</> : <><Play size={12} /> {t.startBlock}</>}
                    </button>
                    <button
                      onClick={resetTimer}
                      className="flex items-center gap-1.5 text-xs font-mono uppercase border border-slate-200 text-slate-500 hover:text-slate-800 px-4 py-2.5 rounded-lg transition-colors"
                    >
                      <RotateCcw size={12} /> {t.reset}
                    </button>
                  </div>
                </div>
              </div>

              {/* Quest Log (Daily Levers) */}
              <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                  <div className="flex items-center gap-2">
                    <Trophy className="text-accent-green" size={18} />
                    <h3 className="text-xs uppercase font-mono tracking-widest text-slate-800 font-bold">
                      {t.dailyQuests}
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-accent-green bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                    {completedCount}/{activeQuestsList.length} {t.questsCompleted}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {activeQuestsList.map((quest, idx) => (
                    <div 
                      key={idx} 
                      className={`flex items-start gap-4 p-3 rounded-lg border transition-all ${
                        quests[idx] 
                          ? 'bg-green-500/[0.02] border-green-500/10 text-slate-400' 
                          : 'bg-white border-card-border text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        id={`quest-${idx}`} 
                        className="quest-checkbox shrink-0 mt-0.5"
                        checked={!!quests[idx]}
                        onChange={() => handleQuestToggle(idx)}
                      />
                      <div className="flex-1">
                        <label 
                          htmlFor={`quest-${idx}`} 
                          className={`text-xs font-medium cursor-pointer block select-none leading-relaxed ${
                            quests[idx] ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {quest}
                        </label>
                        <span className="text-[9px] text-slate-400 font-mono tracking-wider block mt-0.5">
                          {lang === 'en' ? 'REWARD: +50 XP' : 'ရရှိမည့်အမှတ်: +50 XP'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {isFullAlignment && (
                  <div className="mt-5 p-4 bg-green-50 border border-green-100 rounded-lg flex items-center gap-3 animate-fade-in">
                    <CheckCircle className="text-accent-green shrink-0" size={20} />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase font-display tracking-wide">{t.systemAligned}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                        {lang === 'en'
                          ? `Every leverage lever has been pulled. The old costume "${answers.enemyName}" was suppressed today.`
                          : `ယနေ့အတွက် အဓိကတာဝန်များ အားလုံးပြီးမြောက်ပါပြီ။ "${answers.enemyName}" အပြုအမူဟောင်းကို အောင်မြင်စွာ တားဆီးနိုင်ခဲ့သည်။`}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Distraction Tracker & Pattern Breaker */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Dopamine & Distraction Tracker */}
              <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                  <Skull className="text-rose-500" size={18} />
                  <h3 className="text-xs uppercase font-mono tracking-widest text-slate-800 font-bold">
                    {t.dopamineTracker}
                  </h3>
                </div>

                <p className="text-[10px] text-slate-500 mb-4 leading-relaxed">
                  {t.dopamineDesc}
                </p>

                {/* Log distraction actions */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <button
                    onClick={() => logGratification('avoided', 'Resisted scrolling distractors')}
                    className="px-3 py-2 bg-green-50 hover:bg-green-100/40 border border-green-200 text-green-700 rounded text-xs font-mono font-medium transition-colors"
                  >
                    {t.resistedImpulse}
                  </button>
                  <button
                    onClick={() => logGratification('avoided', 'Delayed instant gratification')}
                    className="px-3 py-2 bg-green-50 hover:bg-green-100/40 border border-green-200 text-green-700 rounded text-xs font-mono font-medium transition-colors"
                  >
                    {t.delayedDopamine}
                  </button>
                </div>

                {/* Log failure actions */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <span className="text-[9px] uppercase font-mono text-slate-400 tracking-wider font-bold block mb-1">
                    {t.failedBattle}
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="bg-white border border-card-border rounded p-2 text-xs text-slate-800 focus:border-rose-500 flex-1"
                      placeholder={t.failedPlh}
                      value={scrollingTrapText}
                      onChange={(e) => setScrollingTrapText(e.target.value)}
                    />
                    <button
                      onClick={() => logGratification('failed', scrollingTrapText || 'Fell into scrolling loop')}
                      className="px-3 py-2 bg-rose-50 hover:bg-rose-100/40 border border-rose-200 text-rose-700 rounded text-xs font-mono font-medium transition-colors"
                    >
                      {t.logBtn}
                    </button>
                  </div>
                </div>

                {/* Distraction battles list */}
                <div className="mt-5 space-y-2">
                  <span className="text-[9px] uppercase font-mono text-slate-400 tracking-wider block">
                    {t.attentionLedger}
                  </span>
                  {distractionLogs.length === 0 ? (
                    <div className="text-center text-[10px] text-slate-400 italic p-3 border border-dashed border-card-border rounded-lg bg-white/40">
                      {t.noLedger}
                    </div>
                  ) : (
                    <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1">
                      {distractionLogs.map(log => (
                        <div 
                          key={log.id} 
                          className={`flex justify-between items-center p-2 rounded text-[10px] font-mono border ${
                            log.type === 'avoided' 
                              ? 'bg-green-50 border-green-100 text-green-750' 
                              : 'bg-rose-50 border-rose-100 text-rose-750'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-slate-400 text-[8px]">{log.time}</span>
                            <span className="truncate">{log.description}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-semibold">{log.xpEffect > 0 ? `+${log.xpEffect}` : log.xpEffect} XP</span>
                            <button
                              onClick={() => deleteDistractionLog(log.id)}
                              className="text-slate-450 hover:text-slate-600 transition-colors"
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Pattern Breaker */}
              <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                  <Zap className="text-accent-purple" size={18} />
                  <h3 className="text-xs uppercase font-mono tracking-widest text-slate-800 font-bold">
                    {t.patternBreaker}
                  </h3>
                </div>

                <p className="text-[10px] text-slate-500 mb-4 leading-relaxed">
                  {t.patternDesc}
                </p>

                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 min-h-[64px] flex items-center justify-center mb-4 transition-all duration-300">
                  <p className={`text-xs text-center leading-relaxed italic text-purple-750 font-mono transition-opacity duration-200 ${contemplationFading ? 'opacity-0' : 'opacity-100'}`}>
                    "{contemplation}"
                  </p>
                </div>

                <button
                  onClick={triggerPatternBreak}
                  className="w-full bg-purple-50 hover:bg-purple-100/40 border border-purple-200 text-purple-750 text-xs font-mono font-medium py-2 rounded transition-colors"
                >
                  {t.breakAutopilot}
                </button>
              </div>

            </div>

          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
