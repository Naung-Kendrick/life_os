'use client';
 
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Eye, ShieldAlert, Sparkles, BookOpen, Clock, Trash2 } from 'lucide-react';
import { analyzeJournalEntry, JournalAnalysis } from '@/lib/mockAI';
import { translations, Language } from '@/lib/translations';
import { supabase } from '@/lib/supabase';

interface JournalEntry {
  id: string;
  date: string;
  content: string;
  analysis: JournalAnalysis;
}

interface DeepReflectionJournalProps {
  enemyName: string;
  lang: Language;
  userId: string | null;
}

export default function DeepReflectionJournal({ enemyName, lang, userId }: DeepReflectionJournalProps) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentText, setCurrentText] = useState('');
  const [activeAnalysis, setActiveAnalysis] = useState<JournalAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const t = translations[lang];

  useEffect(() => {
    if (userId) {
      const fetchSupabaseEntries = async () => {
        const { data, error } = await supabase
          .from('journal_entries')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });
        
        if (error) {
          console.warn('Error fetching journals:', error);
        } else if (data) {
          const mapped: JournalEntry[] = data.map((row: any) => ({
            id: row.id,
            date: new Date(row.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            content: row.content,
            analysis: {
              mindsetTrend: row.mindset_trend,
              score: row.score,
              insights: row.insights || [],
              patternsDetected: row.patterns_detected || [],
              coachResponse: row.coach_response,
              suggestedAction: row.suggested_action
            }
          }));
          setEntries(mapped);
          if (mapped.length > 0) {
            setActiveAnalysis(mapped[0].analysis);
          }
        }
      };
      fetchSupabaseEntries();
    } else {
      const saved = localStorage.getItem('identity_os_journal_entries');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setEntries(parsed);
          if (parsed.length > 0) {
            setActiveAnalysis(parsed[0].analysis);
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [userId]);

  const handleAnalyze = () => {
    if (!currentText.trim()) return;
    
    setIsAnalyzing(true);
    // Simulate AI computing friction delay
    setTimeout(async () => {
      const analysis = analyzeJournalEntry(currentText, enemyName);
      
      if (userId) {
        const { data, error } = await supabase
          .from('journal_entries')
          .insert({
            user_id: userId,
            content: currentText,
            mindset_trend: analysis.mindsetTrend,
            score: analysis.score,
            insights: analysis.insights,
            patterns_detected: analysis.patternsDetected,
            coach_response: analysis.coachResponse,
            suggested_action: analysis.suggestedAction
          })
          .select()
          .single();

        if (error) {
          console.error('Error inserting journal entry:', error);
        } else if (data) {
          const mappedEntry: JournalEntry = {
            id: data.id,
            date: new Date(data.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            content: data.content,
            analysis
          };
          setEntries(prev => [mappedEntry, ...prev]);
        }
      } else {
        const newEntry: JournalEntry = {
          id: Date.now().toString(),
          date: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
          content: currentText,
          analysis
        };
        const updated = [newEntry, ...entries];
        setEntries(updated);
        localStorage.setItem('identity_os_journal_entries', JSON.stringify(updated));

        // Track active entries for weekly review
        const loggedJournals = JSON.parse(localStorage.getItem('identity_os_journal_log') || '[]');
        localStorage.setItem('identity_os_journal_log', JSON.stringify([...loggedJournals, currentText]));
      }

      setActiveAnalysis(analysis);
      setCurrentText('');
      setIsAnalyzing(false);
    }, 1200);
  };

  const deleteEntry = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (userId) {
      const { error } = await supabase
        .from('journal_entries')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Error deleting journal entry:', error);
        return;
      }
    }

    const filtered = entries.filter(entry => entry.id !== id);
    setEntries(filtered);
    
    if (!userId) {
      localStorage.setItem('identity_os_journal_entries', JSON.stringify(filtered));
    }

    if (activeAnalysis && entries.find(entry => entry.id === id)?.analysis === activeAnalysis) {
      setActiveAnalysis(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full max-w-[1100px] mx-auto p-4 animate-fade-in text-[#0f172a]">
      
      {/* Left Column: Input and History */}
      <div className="lg:col-span-7 space-y-6">
        <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
            <BookOpen className="text-accent-cyan" size={18} />
            <h3 className="text-xs uppercase font-mono tracking-widest text-slate-800 font-bold">
              {t.journalConsole}
            </h3>
          </div>

          <p className="text-xs text-slate-500 mb-4 leading-relaxed font-mono">
            {t.journalDesc}
          </p>

          <div className="bg-slate-50/60 border border-card-border p-3.5 rounded-lg text-[10px] text-slate-500 font-mono space-y-2 mb-4 leading-relaxed">
            <span className="font-bold text-slate-700 uppercase tracking-widest block">
              {lang === 'en' ? "Dan Koe's Evening Synthesis Prompts" : "ညနေခင်း ပေါင်းစပ်သုံးသပ်ချက် မေးခွန်းများ"}
            </span>
            <ul className="list-disc list-inside space-y-1">
              <li>
                {lang === 'en' 
                  ? "After today, what feels most true about why you've been stuck?" 
                  : "ဒီနေ့ကုန်ဆုံးချိန်မှာ သင်ဘာကြောင့် တိုးတက်မှုနှောင့်နှေးနေတယ်လို့ အမှန်ကန်ဆုံး ခံစားရလဲ။"}
              </li>
              <li>
                {lang === 'en'
                  ? "What is the actual enemy (the internal pattern running the show)?"
                  : "တကယ့်ရန်သူက ဘာလဲ (သင့်ကို အဓိကထိန်းချုပ်နေတဲ့ အတွင်းစိတ်အကျင့်ဟောင်း)။"}
              </li>
              <li>
                {lang === 'en'
                  ? "Write a single sentence capturing what you refuse to let your life become (Anti-vision compressed)."
                  : "သင့်ဘဝကို ဘယ်လိုပုံစံမျိုးလုံးဝ အဖြစ်မခံဘူးလဲဆိုတဲ့ တစ်ကြောင်းတည်းသော စာကြောင်း (Anti-vision) ကို ရေးပါ။"}
              </li>
              <li>
                {lang === 'en'
                  ? "Write a single sentence capturing what you are building toward (Vision MVP)."
                  : "သင်ဘယ်လိုဘဝမျိုးဆီ တည်ဆောက်နေလဲဆိုတဲ့ တစ်ကြောင်းတည်းသော စာကြောင်း (Vision MVP) ကို ရေးပါ။"}
              </li>
            </ul>
          </div>

          <textarea
            className="w-full bg-white border border-card-border rounded-xl p-4 text-sm text-slate-800 focus:border-accent-cyan min-h-[160px] font-mono leading-relaxed transition-all shadow-inner"
            placeholder={t.journalPlh}
            value={currentText}
            onChange={(e) => setCurrentText(e.target.value)}
            disabled={isAnalyzing}
          />

          <div className="flex justify-between items-center mt-4">
            <span className="text-[10px] text-slate-400 font-mono">
              {t.words}: {currentText.split(/\s+/).filter(Boolean).length}
            </span>
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !currentText.trim()}
              className="flex items-center gap-1.5 text-xs font-mono uppercase bg-accent-cyan hover:bg-sky-500 text-white px-4 py-2.5 rounded-lg font-semibold transition-all disabled:opacity-40 disabled:pointer-events-none"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {t.parsingLoops}
                </>
              ) : (
                <>
                  <Send size={12} /> {t.submitCoach}
                </>
              )}
            </button>
          </div>
        </div>

        {/* History Log */}
        <div className="space-y-3">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block px-1">
            {t.historyLogs}
          </span>
          {entries.length === 0 ? (
            <div className="border border-dashed border-card-border rounded-xl p-8 text-center text-xs text-slate-400 italic bg-white/30">
              {t.noLogs}
            </div>
          ) : (
            <div className="max-h-[320px] overflow-y-auto space-y-2 pr-1">
              {entries.map(entry => (
                <div
                  key={entry.id}
                  onClick={() => setActiveAnalysis(entry.analysis)}
                  className={`p-4 rounded-xl border border-card-border bg-white/50 hover:bg-white transition-all cursor-pointer flex justify-between items-start gap-4 shadow-sm ${
                    activeAnalysis === entry.analysis ? 'border-accent-cyan/40 bg-sky-500/[0.01]' : ''
                  }`}
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                      <Clock size={10} />
                      {entry.date}
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold tracking-widest uppercase ${
                        entry.analysis.mindsetTrend === 'Growth' ? 'bg-green-50 text-green-600 border border-green-200' :
                        entry.analysis.mindsetTrend === 'Avoidance' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                        'bg-rose-50 text-rose-600 border border-rose-200'
                      }`}>
                        {entry.analysis.mindsetTrend === 'Growth' && (lang === 'en' ? 'Growth' : 'တိုးတက်မှု')}
                        {entry.analysis.mindsetTrend === 'Avoidance' && (lang === 'en' ? 'Avoidance' : 'ရွှေ့ဆိုင်းမှု')}
                        {entry.analysis.mindsetTrend === 'Defensive' && (lang === 'en' ? 'Defensive' : 'ခုခံမှု')}
                        {entry.analysis.mindsetTrend === 'Autopilot' && (lang === 'en' ? 'Autopilot' : 'အလိုအလျောက်')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-mono">
                      {entry.content}
                    </p>
                  </div>
                  <button
                    onClick={(e) => deleteEntry(entry.id, e)}
                    className="p-1 hover:text-rose-500 text-slate-400 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: AI Analysis Output */}
      <div className="lg:col-span-5">
        <AnimatePresence mode="wait">
          {activeAnalysis ? (
            <motion.div
              key={activeAnalysis.coachResponse}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 flex flex-col justify-between min-h-[420px] relative overflow-hidden shadow-sm"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-sky-500/[0.02] rounded-full blur-3xl pointer-events-none" />

              <div className="relative space-y-5">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="text-accent-cyan" size={16} />
                    <h4 className="text-xs uppercase font-mono tracking-widest text-accent-cyan font-bold">
                      {t.coachDiagnostic}
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold font-mono text-slate-800">{activeAnalysis.score}</span>
                    <span className="text-slate-400 text-[8px] font-mono uppercase block">{t.awarenessScore}</span>
                  </div>
                </div>

                {/* Coach Message */}
                <div className="space-y-1">
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 font-mono font-bold block">
                    {t.coachResponseLabel}
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed font-mono whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {activeAnalysis.coachResponse}
                  </p>
                </div>

                {/* Detected Patterns */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 font-mono font-bold block">
                      {t.mindsetMetric}
                    </span>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase ${
                      activeAnalysis.mindsetTrend === 'Growth' ? 'bg-green-50 text-green-600 border border-green-200' :
                      activeAnalysis.mindsetTrend === 'Avoidance' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                      'bg-rose-50 text-rose-600 border border-rose-200'
                    }`}>
                      {activeAnalysis.mindsetTrend === 'Growth' && (lang === 'en' ? 'Growth' : 'တိုးတက်မှု')}
                      {activeAnalysis.mindsetTrend === 'Avoidance' && (lang === 'en' ? 'Avoidance' : 'ရွှေ့ဆိုင်းမှု')}
                      {activeAnalysis.mindsetTrend === 'Defensive' && (lang === 'en' ? 'Defensive' : 'ခုခံမှု')}
                      {activeAnalysis.mindsetTrend === 'Autopilot' && (lang === 'en' ? 'Autopilot' : 'အလိုအလျောက်')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 font-mono font-bold block">
                      {t.frictionLoops}
                    </span>
                    <ul className="space-y-0.5">
                      {activeAnalysis.patternsDetected.map((pat, i) => (
                        <li key={i} className="text-[10px] text-rose-600 font-mono flex items-center gap-1">
                          <ShieldAlert size={10} className="shrink-0" /> {pat}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Coach Insights */}
                <div className="space-y-1">
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 font-mono font-bold block">
                    {t.patternInsight}
                  </span>
                  <ul className="space-y-1 text-slate-500 text-xs list-disc list-inside">
                    {activeAnalysis.insights.map((ins, i) => (
                      <li key={i} className="leading-relaxed">{ins}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* suggested action bottom bar */}
              <div className="border-t border-slate-100 mt-6 pt-4 space-y-2 relative">
                <span className="text-[9px] uppercase tracking-widest text-accent-cyan font-mono font-bold block">
                  {t.prescribedAction}
                </span>
                <p className="text-xs text-slate-800 font-medium leading-relaxed font-mono">
                  {activeAnalysis.suggestedAction}
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/30 text-center flex flex-col items-center justify-center min-h-[420px] text-slate-400 text-xs italic">
              <Eye size={24} className="mb-2 text-slate-400" />
              {t.noJournalFeedback}
            </div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
