'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Activity, AlertTriangle, RefreshCcw } from 'lucide-react';
import { generateWeeklyReview, WeeklyReviewReport } from '@/lib/mockAI';
import { translations, Language } from '@/lib/translations';
import { supabase } from '@/lib/supabase';

interface WeeklyReviewProps {
  lang: Language;
  userId: string | null;
}

export default function WeeklyReview({ lang, userId }: WeeklyReviewProps) {
  const [report, setReport] = useState<WeeklyReviewReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const t = translations[lang];

  useEffect(() => {
    generateReport();
  }, [lang, userId]);

  const generateReport = async () => {
    setIsGenerating(true);
    
    if (userId) {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoISO = sevenDaysAgo.toISOString();

      try {
        const [questsRes, journalsRes] = await Promise.all([
          supabase
            .from('distraction_logs')
            .select('*')
            .eq('user_id', userId)
            .eq('type', 'quest')
            .gte('created_at', sevenDaysAgoISO),
          supabase
            .from('journal_entries')
            .select('content')
            .eq('user_id', userId)
            .gte('created_at', sevenDaysAgoISO)
        ]);

        if (questsRes.error) throw questsRes.error;
        if (journalsRes.error) throw journalsRes.error;

        const quests = (questsRes.data || []).map((row: any) => ({
          date: new Date(row.created_at).toDateString(),
          completed: true
        }));
        
        const journals = (journalsRes.data || []).map((row: any) => row.content);

        const result = generateWeeklyReview(quests, journals);
        setReport(result);
      } catch (err) {
        console.error('Error generating weekly report:', err);
      } finally {
        setIsGenerating(false);
      }
    } else {
      setTimeout(() => {
        const quests = JSON.parse(localStorage.getItem('identity_os_quest_log') || '[]');
        const journals = JSON.parse(localStorage.getItem('identity_os_journal_log') || '[]');
        const result = generateWeeklyReview(quests, journals);
        setReport(result);
        setIsGenerating(false);
      }, 1000);
    }
  };

  const getMyanmarWeakness = (weak: string) => {
    if (weak.includes("dopamine")) return "အာရုံလွင့်ပျံ့စေသော dopamine လှုံ့ဆော်မှုများကို စိတ်မရှည်ဘဲ ဝင်ရောက်သုံးစွဲမိခြင်း။";
    if (weak.includes("burnout")) return "အလွန်အမင်း စံနှုန်းမြှင့်တင်ခြင်းကြောင့် ပင်ပန်းနွမ်းနယ်မှု (Burnout) ဖြစ်နိုင်ခြေ ရှိခြင်း။";
    if (weak.includes("distractions")) return "နေ့စဉ် အာရုံစူးစိုက်ချိန်အတွင်း အာရုံလွင့်ပျံ့မှုများအား ခွင့်ပြုမိနေခြင်း။";
    if (weak.includes("Energy supply")) return "စွမ်းအင်ချို့ယွင်းမှုနှင့် အိပ်ရေးမဝမှုတို့ကြောင့် စိတ်ဓာတ်ထိန်းချုပ်နိုင်စွမ်း လျော့ကျခြင်း။";
    if (weak.includes("Ego defense")) return "ကြောက်ရွံ့မှုကြောင့် အဓိကတာဝန်များကို လုပ်ဆောင်ရန် နှောင့်နှေးကြန့်ကြာနေခြင်း။";
    return weak;
  };

  const getMyanmarAdjustment = (adj: string) => {
    if (adj.includes("morning")) return "နေ့စဉ် နံနက်ခင်းတစ်ချိန်တည်းတွင် အာရုံစိုက်ချိန် block အား မပျက်မကွက် သတ်မှတ်ပါ။";
    if (adj.includes("offline window")) return "စိတ်ဦးနှောက်ပြန်လည်ကောင်းမွန်စေရန် ညဦးပိုင်းတွင် အွန်လိုင်းအော့ဖ်လိုင်း ကန့်သတ်ချက်များ သတ်မှတ်ပါ။";
    if (adj.includes("45-minute")) return "နေ့စဉ်တာဝန်ကို နံနက်ပိုင်း ၄၅ မိနစ်ခန့် မဖြစ်မနေ အပြီးသတ်လုပ်ဆောင်ရန်သာ ဦးစားပေးပါ။";
    if (adj.includes("screens off")) return "အိပ်ရာမဝင်မီ ၆၀ မိနစ်ခန့် ဖုန်းနှင့် စခရင်များအားလုံးကို လုံးဝပိတ်ထားပါ။";
    if (adj.includes("Before writing code")) return "အလုပ်မစတင်မီ စိတ်ရှင်းလင်းစေရန် အတွေးများကို ဂျာနယ်တွင် အရင်ချရေးပါ။";
    return adj;
  };

  return (
    <div className="w-full max-w-[840px] mx-auto p-4 animate-fade-in space-y-6 text-[#0f172a]">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-4 mb-4 gap-2">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-800 uppercase tracking-wider">
            {t.weeklyAudit}
          </h2>
          <p className="text-[9px] text-slate-400 font-mono">
            {t.evaluatingMetrics}
          </p>
        </div>

        <button
          onClick={generateReport}
          disabled={isGenerating}
          className="flex items-center gap-1.5 text-[10px] font-mono uppercase border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded transition-all disabled:opacity-40"
        >
          <RefreshCcw size={12} className={isGenerating ? 'animate-spin' : ''} /> {t.recalculate}
        </button>
      </div>

      {isGenerating ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-card-border bg-white/20 flex flex-col items-center justify-center min-h-[320px]">
          <span className="w-8 h-8 border-2 border-accent-cyan border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-xs font-mono text-slate-400 uppercase tracking-widest">
            {t.compilingReview}
          </p>
        </div>
      ) : report ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Growth Score Gauge */}
          <div className="md:col-span-4 glass-panel rounded-2xl p-6 border border-card-border bg-white/70 flex flex-col justify-center items-center text-center relative overflow-hidden min-h-[260px] shadow-sm">
            <div className="absolute top-0 left-0 w-full h-full bg-sky-500/[0.01] blur-2xl pointer-events-none" />
            
            <div className="relative space-y-4">
              <span className="text-[9px] uppercase tracking-widest font-mono text-slate-400 font-bold block">
                {t.growthIndex}
              </span>
              
              {/* Circular Gauge */}
              <div className="w-32 h-32 rounded-full border border-slate-200 flex items-center justify-center relative bg-white shadow-inner">
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="var(--accent-cyan)"
                    strokeWidth="2.5"
                    fill="transparent"
                    strokeDasharray="283"
                    initial={{ strokeDashoffset: 283 }}
                    animate={{ strokeDashoffset: 283 - (283 * (report.growthScore / 100)) }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </svg>
                <div className="text-3xl font-bold font-mono text-slate-800">
                  {report.growthScore}
                </div>
              </div>

              <span className="text-[10px] text-accent-cyan font-mono font-bold block uppercase tracking-wider">
                {t.alignmentScore}
              </span>
            </div>
          </div>

          {/* Growth Summary Details */}
          <div className="md:col-span-8 glass-panel rounded-2xl p-6 border border-card-border bg-white/70 space-y-5 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/[0.01] rounded-full blur-3xl pointer-events-none" />

            <div className="space-y-1">
              <span className="text-[9px] uppercase tracking-widest text-slate-400 font-mono font-bold block">
                {t.auditorSummary}
              </span>
              <p className="text-xs text-slate-700 leading-relaxed font-mono whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-100">
                {lang === 'en' 
                  ? report.weeklySummary 
                  : `ဒီတစ်ပတ်တာအတွင်း သတ်မှတ်ထားတဲ့ နေ့စဉ်တာဝန်များ ပြီးမြောက်မှုနှုန်းဟာ ${report.growthScore}% ရှိပါတယ်။ ${
                    report.growthScore > 70 
                      ? "သင်ဟာ လက်ရှိအချိန်မှာ အလွန်ကောင်းမွန်တဲ့ တိုးတက်မှု အရှိန်အဟုန်ကို ပြသနေပြီး သင့်ရဲ့ လုပ်ဆောင်ချက်တွေဟာ ပုံရိပ်သစ်ကို အထောက်အကူပြုနေပါတယ်။" 
                      : "သင်ဟာ လက်ရှိအချိန်မှာ ပုံစံဟောင်း အကျင့်ဆိုးတွေနဲ့ ရုန်းကန်နေရဆဲ ဖြစ်ပါတယ်။ ပွတ်တိုက်မှုများကို လျှော့ချနိုင်ဖို့ သင့်ရဲ့ အာရုံစိုက်မှု ပတ်ဝန်းကျင်ကို ပြန်လည်ပြုပြင်ပါ။"
                  }`}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Identified Weaknesses */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-widest text-rose-500 font-mono font-bold flex items-center gap-1">
                  <AlertTriangle size={12} /> {t.weaknessesDetected}
                </span>
                <ul className="space-y-1 text-[11px] text-slate-500 leading-relaxed">
                  {report.weaknessesIdentified.map((weak, i) => (
                    <li key={i} className="flex items-start gap-1">
                      <span className="text-rose-500 shrink-0">•</span>
                      <span>{lang === 'en' ? weak : getMyanmarWeakness(weak)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Environment Adjustments */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-widest text-accent-cyan font-mono font-bold flex items-center gap-1">
                  <Activity size={12} /> {t.actionAdjustments}
                </span>
                <ul className="space-y-1 text-[11px] text-slate-500 leading-relaxed">
                  {report.recommendedAdjustments.map((rec, i) => (
                    <li key={i} className="flex items-start gap-1">
                      <span className="text-accent-cyan shrink-0">•</span>
                      <span>{lang === 'en' ? rec : getMyanmarAdjustment(rec)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Shift Analysis */}
            <div className="border-t border-slate-100 pt-4 space-y-1">
              <span className="text-[9px] uppercase tracking-widest text-accent-purple font-mono font-bold block">
                {t.mindsetPhase}
              </span>
              <p className="text-xs text-slate-800 font-medium font-mono leading-relaxed">
                {lang === 'en' 
                  ? report.mindsetShift 
                  : (report.growthScore > 70 ? "တိုးတက်မှု အဆင့်ဆင့် ပေါင်းစပ်ခြင်းအဆင့်။ စံနှုန်းသစ်များသည် သဘာဝအလျောက် အကျင့်ဖြစ်လာနေသည်။" : "ခံနိုင်ရည် မြင့်မားနေသောအဆင့်။ ပုံရိပ်ဟောင်းသည် နေ့စဉ်ဆုံးဖြတ်ချက်များအပေါ် လွှမ်းမိုးထားဆဲဖြစ်သည်။")}
              </p>
            </div>
          </div>

        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-12 text-center border border-card-border bg-white/30 text-slate-400 text-xs italic">
          {t.noWeeklyReport}
        </div>
      )}
    </div>
  );
}
