'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  BookOpen, 
  Sliders, 
  Award, 
  RotateCcw,
  User,
  Cpu,
  Power,
  Languages,
  LogOut
} from 'lucide-react';
import IdentityAnalysis from '@/components/IdentityAnalysis';
import FutureSelfMirror from '@/components/FutureSelfMirror';
import DeepReflectionJournal from '@/components/DeepReflectionJournal';
import DailyFocusDashboard from '@/components/DailyFocusDashboard';
import SystemsBuilder from '@/components/SystemsBuilder';
import WeeklyReview from '@/components/WeeklyReview';
import Auth from '@/components/Auth';
import { OnboardingAnswers } from '@/lib/mockAI';
import { translations, Language } from '@/lib/translations';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

type NavTab = 'dashboard' | 'mirror' | 'journal' | 'systems' | 'weekly';

export default function Home() {
  const [resetData, setResetData] = useState<OnboardingAnswers | null>(null);
  const [mode, setMode] = useState<'flow' | 'dashboard'>('flow');
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [xp, setXp] = useState<number>(0);
  const [lang, setLang] = useState<Language>('en');
  
  // Auth states
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [useSupabase, setUseSupabase] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const configured = isSupabaseConfigured();
    setUseSupabase(configured);

    if (!configured) {
      // Local fallback mode loading
      const saved = localStorage.getItem('identity_os_data');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setResetData(parsed);
          setMode('dashboard');
        } catch (e) {
          console.error(e);
        }
      }
      const savedXp = localStorage.getItem('identity_os_xp');
      if (savedXp) setXp(parseInt(savedXp, 10));
      const savedLang = localStorage.getItem('identity_os_lang');
      if (savedLang === 'en' || savedLang === 'my') setLang(savedLang);
      setAuthLoading(false);
      return;
    }

    // Get initial Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchSupabaseProfile(session.user.id);
      } else {
        setAuthLoading(false);
      }
    });

    // Listen to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchSupabaseProfile(session.user.id);
      } else {
        setResetData(null);
        setMode('flow');
        setAuthLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Sync XP changes
  useEffect(() => {
    if (isClient && !useSupabase) {
      localStorage.setItem('identity_os_xp', xp.toString());
    } else if (session && useSupabase) {
      supabase.from('profiles').update({ xp }).eq('id', session.user.id).then();
    }
  }, [xp, isClient, session, useSupabase]);

  const fetchSupabaseProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;

      if (data && data.identity_title) {
        // Map table fields to OnboardingAnswers
        const profileData: OnboardingAnswers = {
          fears: data.fears || '',
          limitingBeliefs: data.limiting_beliefs || '',
          autopilotLoops: data.autopilot_loops || '',
          distractions: data.distractions || '',
          emotionalTriggers: data.emotional_triggers || '',
          coreDesires: data.core_desires || '',
          enemyName: data.enemy_name || '',
          identityTitle: data.identity_title || '',
          identityTraits: data.identity_traits || ['', '', ''],
          oneYearLens: data.one_year_lens || '',
          oneMonthLens: data.one_month_lens || '',
          dailyLevers: data.daily_levers || ['', '', ''],
        };
        setResetData(profileData);
        setXp(data.xp || 0);
        setLang((data.lang === 'my' ? 'my' : 'en') as Language);
        setMode('dashboard');
      } else {
        // No profile completed yet
        setMode('flow');
      }
    } catch (err) {
      console.warn('Error fetching Supabase profile:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  const toggleLanguage = async () => {
    const nextLang = lang === 'en' ? 'my' : 'en';
    setLang(nextLang);
    
    if (useSupabase && session) {
      await supabase.from('profiles').update({ lang: nextLang }).eq('id', session.user.id);
    } else {
      localStorage.setItem('identity_os_lang', nextLang);
    }
  };

  const handleOnboardingComplete = async (answers: OnboardingAnswers) => {
    setResetData(answers);
    setMode('dashboard');
    const newXp = xp + 100; // onboarding completion bonus
    setXp(newXp);

    if (useSupabase && session) {
      // Upsert profile to PostgreSQL
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: session.user.id,
          identity_title: answers.identityTitle,
          identity_traits: answers.identityTraits,
          one_year_lens: answers.oneYearLens,
          one_month_lens: answers.oneMonthLens,
          daily_levers: answers.dailyLevers,
          enemy_name: answers.enemyName,
          enemy_beliefs: '',
          fears: answers.fears,
          limiting_beliefs: answers.limitingBeliefs,
          autopilot_loops: answers.autopilotLoops,
          distractions: answers.distractions,
          emotional_triggers: answers.emotionalTriggers,
          core_desires: answers.coreDesires,
          xp: newXp,
          lang,
          updated_at: new Date().toISOString()
        });

      if (error) console.error('Error syncing profile to Supabase:', error);
    } else {
      localStorage.setItem('identity_os_data', JSON.stringify(answers));
    }
  };

  const handleResetClick = () => {
    const confirmMsg = lang === 'en' 
      ? "Are you sure you want to reforge your identity? Your current parameters will be pre-filled, but your active levels will remain."
      : "ကိုယ်ပိုင်ပုံရိပ်သစ် ပြန်လည်တည်ဆောက်မှာ သေချာပါသလား။ လက်ရှိရေးသားချက်များကို ပြန်လည်ပြင်ဆင်နိုင်မည်ဖြစ်ပြီး သင်၏ လက်ရှိအဆင့်နှင့် XP များ မပျက်ပြယ်ပါ။";
    if (confirm(confirmMsg)) {
      setMode('flow');
    }
  };

  const handleLogout = async () => {
    if (useSupabase) {
      await supabase.auth.signOut();
      setSession(null);
      setResetData(null);
      setMode('flow');
    }
  };

  const handleClearData = () => {
    const confirmMsg = lang === 'en'
      ? "WARNING: This will completely wipe all your local records, journals, and XP. Proceed?"
      : "သတိပေးချက် - ဤလုပ်ဆောင်ချက်သည် သင့်ဒေသတွင်းမှတ်တမ်းများ၊ ဂျာနယ်များနှင့် XP အမှတ်များကို လုံးဝဖျက်ဆီးပစ်မည်။ ဆက်လုပ်မည် သေချာပါသလား။";
    if (confirm(confirmMsg)) {
      localStorage.clear();
      setResetData(null);
      setMode('flow');
      setXp(0);
      setActiveTab('dashboard');
      window.location.reload();
    }
  };

  const renderContent = () => {
    const userId = session?.user?.id || null;
    switch (activeTab) {
      case 'dashboard':
        return (
          <DailyFocusDashboard 
            answers={resetData!} 
            onReset={handleResetClick} 
            xp={xp} 
            setXp={setXp} 
            lang={lang} 
            userId={userId}
          />
        );
      case 'mirror':
        return (
          <FutureSelfMirror 
            answers={resetData!} 
            lang={lang} 
            userId={userId}
          />
        );
      case 'journal':
        return (
          <DeepReflectionJournal 
            enemyName={resetData?.enemyName || ''} 
            lang={lang} 
            userId={userId}
          />
        );
      case 'systems':
        return (
          <SystemsBuilder 
            lang={lang} 
            userId={userId}
          />
        );
      case 'weekly':
        return (
          <WeeklyReview 
            lang={lang} 
            userId={userId}
          />
        );
      default:
        return null;
    }
  };

  if (!isClient) return null;

  const t = translations[lang];

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <span className="w-8 h-8 border-2 border-accent-cyan border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-mono text-slate-500 uppercase tracking-widest animate-pulse">
          Life OS Initializing...
        </p>
      </div>
    );
  }

  // Render Auth form if Supabase configured but no session exists
  if (useSupabase && !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Auth 
          lang={lang} 
          onAuthSuccess={() => {}} 
          toggleLanguage={toggleLanguage} 
        />
      </div>
    );
  }

  if (mode === 'flow') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background relative">
        <div className="absolute top-4 right-4">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 text-xs font-mono uppercase bg-white border border-card-border px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-800 transition-colors shadow-sm"
          >
            <Languages size={14} /> {lang === 'en' ? 'MYANMAR' : 'ENGLISH'}
          </button>
        </div>

        <IdentityAnalysis 
          onComplete={handleOnboardingComplete} 
          initialData={resetData} 
          lang={lang}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background text-[#0f172a]">
      
      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className="w-64 border-r border-card-border bg-white flex flex-col justify-between p-4 hidden md:flex shrink-0">
        
        {/* Upper Brand Info */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2 py-1">
            <div className="flex items-center gap-2">
              <Cpu className="text-accent-cyan" size={20} />
              <div>
                <h1 className="font-bold font-display uppercase tracking-widest text-sm text-slate-800">
                  {t.appTitle}
                </h1>
                <span className="text-[8px] font-mono text-slate-400 tracking-widest block uppercase">
                  {useSupabase ? 'Cloud Sync Mode' : 'Local Backup Mode'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block px-2 mb-2">
              {t.commandSuite}
            </span>
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-sky-500/10 border border-sky-500/20 text-sky-700'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Target size={14} /> {t.dailyDashboard}
            </button>

            <button
              onClick={() => setActiveTab('mirror')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'mirror'
                  ? 'bg-sky-500/10 border border-sky-500/20 text-sky-700'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <User size={14} /> {t.identityMirror}
            </button>

            <button
              onClick={() => setActiveTab('journal')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'journal'
                  ? 'bg-sky-500/10 border border-sky-500/20 text-sky-700'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <BookOpen size={14} /> {t.coachJournal}
            </button>

            <button
              onClick={() => setActiveTab('systems')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'systems'
                  ? 'bg-sky-500/10 border border-sky-500/20 text-sky-700'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Sliders size={14} /> {t.lifeSopSystems}
            </button>

            <button
              onClick={() => setActiveTab('weekly')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'weekly'
                  ? 'bg-sky-500/10 border border-sky-500/20 text-sky-700'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Award size={14} /> {t.weeklyGrowth}
            </button>
          </nav>
        </div>

        {/* Lower Utility */}
        <div className="space-y-4 border-t border-slate-100 pt-4">
          {resetData && (
            <div className="px-2 py-1 space-y-1">
              <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest block">
                {t.activePersona}
              </span>
              <p className="text-[11px] font-semibold text-slate-700 truncate">{resetData.identityTitle}</p>
              <span className="text-[9px] font-mono text-accent-cyan">{t.lvl} {Math.floor(xp / 100) + 1}</span>
            </div>
          )}

          {/* Lang and reset buttons */}
          <div className="space-y-2">
            <button
              onClick={toggleLanguage}
              className="w-full flex items-center justify-center gap-1.5 text-[10px] font-mono uppercase border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 py-1.5 px-3 rounded-lg transition-colors"
            >
              <Languages size={10} /> {lang === 'en' ? 'မြန်မာဘာသာ' : 'English'}
            </button>

            <div className="flex gap-2">
              <button
                onClick={handleResetClick}
                className="flex items-center justify-center gap-1 text-[9px] font-mono uppercase border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 py-1 px-2 rounded-lg flex-1 transition-colors"
              >
                <RotateCcw size={10} /> {t.reforge}
              </button>
              {useSupabase ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center p-1.5 border border-slate-200 hover:border-rose-350 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                  title="Sign Out"
                >
                  <LogOut size={12} />
                </button>
              ) : (
                <button
                  onClick={handleClearData}
                  className="flex items-center justify-center p-1.5 border border-rose-100 hover:border-rose-300 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                  title="Factory Reset Local Data"
                >
                  <Power size={12} />
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER TAB NAVIGATION */}
      <div className="w-full flex flex-col md:hidden">
        <header className="border-b border-card-border bg-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Cpu className="text-accent-cyan" size={16} />
            <span className="font-bold text-xs uppercase font-display tracking-widest text-slate-850">{t.appTitle}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={toggleLanguage}
              className="text-[9px] font-mono uppercase bg-slate-100 px-2 py-1 rounded"
            >
              {lang === 'en' ? 'MY' : 'EN'}
            </button>
            <span className="text-[10px] font-mono text-accent-cyan bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded">
              {t.lvl} {Math.floor(xp / 100) + 1}
            </span>
            {useSupabase && (
              <button onClick={handleLogout} className="text-slate-400 hover:text-rose-500">
                <LogOut size={14} />
              </button>
            )}
          </div>
        </header>

        {/* Mobile Navigation bar */}
        <div className="border-b border-card-border bg-slate-50 p-2 flex justify-between overflow-x-auto gap-2">
          {[
            { id: 'dashboard', label: lang === 'en' ? 'Dash' : 'လုပ်ငန်းခွင်' },
            { id: 'mirror', label: lang === 'en' ? 'Mirror' : 'မှန်ပြင်' },
            { id: 'journal', label: lang === 'en' ? 'Journal' : 'ဂျာနယ်' },
            { id: 'systems', label: lang === 'en' ? 'SOPs' : 'စည်းမျဉ်း' },
            { id: 'weekly', label: lang === 'en' ? 'Review' : 'ဆန်းစစ်ချက်' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as NavTab)}
              className={`px-3 py-1.5 rounded font-mono text-[10px] uppercase transition-colors whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-sky-500/10 text-sky-700' 
                  : 'text-slate-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <main className="flex-1 overflow-y-auto bg-transparent py-6">
          {renderContent()}
        </main>
      </div>

      {/* DESKTOP MAIN CORE WORKSPACE CONTENT */}
      <main className="flex-1 overflow-y-auto bg-transparent py-10 hidden md:block">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

    </div>
  );
}
