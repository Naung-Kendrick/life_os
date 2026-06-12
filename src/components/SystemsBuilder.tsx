'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle, Info, Heart, Lightbulb, TrendingUp, Briefcase, Users } from 'lucide-react';
import { translations, Language } from '@/lib/translations';

interface SystemCategory {
  id: string;
  nameKey: 'health' | 'learn' | 'wealth' | 'work' | 'relationships';
  icon: React.ReactNode;
  placeholderFriction: string;
  placeholderFrictionMy: string;
  placeholderStandard: string;
  placeholderStandardMy: string;
}

const CATEGORIES: SystemCategory[] = [
  {
    id: 'health',
    nameKey: 'health',
    icon: <Heart size={16} className="text-rose-500" />,
    placeholderFriction: 'Waking up dehydrated, eating processed foods when busy, screens before bed.',
    placeholderFrictionMy: 'ရေဓာတ်မပြည့်ဝဘဲ နိုးထခြင်း၊ အလုပ်များချိန်တွင် အဆင်သင့်အစားအစာများ စားသုံးခြင်း၊ အိပ်ရာမဝင်မီ ဖုန်းကြည့်ခြင်း။',
    placeholderStandard: 'Screens off by 10 PM. 3L water daily. 4 workouts per week. Hard constraint: No snacking after 8 PM.',
    placeholderStandardMy: 'မီးများ/ဖုန်းများ ည ၁၀ နာရီတွင် ပိတ်ရန်။ တစ်နေ့လျှင် ရေ ၃ လီတာသောက်ရန်။ တစ်ပတ် ၄ ကြိမ် အားကစားလုပ်ရန်။ ည ၈ နာရီနောက်ပိုင်း အစာမစားရန်။'
  },
  {
    id: 'learn',
    nameKey: 'learn',
    icon: <Lightbulb size={16} className="text-amber-500" />,
    placeholderFriction: 'Reading random articles, infinite tabs open, no dedicated study hours.',
    placeholderFrictionMy: 'အစီအစဉ်မရှိ စာများဖတ်ခြင်း၊ တက်ဘ်အများကြီး ဖွင့်ထားခြင်း၊ သီးခြားလေ့လာချိန် မရှိခြင်း။',
    placeholderStandard: 'Read 20 pages of core philosophy or code documentation every morning before opening email.',
    placeholderStandardMy: 'နံနက်တိုင်း အီးမေးလ်မဖွင့်မီ အဓိကနည်းပညာစာအုပ် သို့မဟုတ် ဒေါ့ကူမန့် စာမျက်နှာ ၂၀ ဖတ်ရန်။'
  },
  {
    id: 'wealth',
    nameKey: 'wealth',
    icon: <TrendingUp size={16} className="text-green-500" />,
    placeholderFriction: 'Impulse subscriptions, not checking bank statements, spending without a budget.',
    placeholderFrictionMy: 'မလိုအပ်ဘဲ လစဉ်ကြေးပေးသွင်းခြင်း၊ ငွေစာရင်းများ မစစ်ဆေးခြင်း၊ ဘတ်ဂျက်မရှိဘဲ သုံးစွဲခြင်း။',
    placeholderStandard: 'Audit all expenses on the 1st of the month. Save 30% of income. Limit online purchasing to weekends only.',
    placeholderStandardMy: 'လဆန်း ၁ ရက်နေ့တွင် အသုံးစရိတ်စစ်ဆေးရန်။ ဝင်ငွေ၏ ၃၀% ကို စုဆောင်းရန်။ အွန်လိုင်းစျေးဝယ်ခြင်းကို စနေ၊ တနင်္ဂနွေသာ ကန့်သတ်ရန်။'
  },
  {
    id: 'work',
    nameKey: 'work',
    icon: <Briefcase size={16} className="text-cyan-500" />,
    placeholderFriction: 'Spending mornings responding to low-value slack messages, working without intention.',
    placeholderFrictionMy: 'နံနက်ခင်းအချိန်များကို အရေးမကြီးသော မက်ဆေ့ခ်ျများ ဖြေကြားရင်း ကုန်ဆုံးစေခြင်း၊ ဦးတည်ချက်မရှိ အလုပ်လုပ်ခြင်း။',
    placeholderStandard: 'First 90 minutes of work is strictly offline, focused on the keystone 1-month lens project.',
    placeholderStandardMy: 'အလုပ်စတင်သည့် ပထမဆုံး မိနစ် ၉၀ တွင် အင်တာနက်မသုံးဘဲ အဓိကလစဉ်ပရောဂျက်ကိုသာ အာရုံစိုက်ရန်။'
  },
  {
    id: 'relationships',
    nameKey: 'relationships',
    icon: <Users size={16} className="text-purple-500" />,
    placeholderFriction: 'Double-booking focus blocks, ignoring messages, checking phone during conversations.',
    placeholderFrictionMy: 'အာရုံစိုက်ချိန်အတွင်း ချိန်းဆိုမှုများ ထပ်နေခြင်း၊ မက်ဆေ့ခ်ျများကို လျစ်လျူရှုခြင်း၊ စကားပြောချိန် ဖုန်းကြည့်ခြင်း။',
    placeholderStandard: 'No phones at the dinner table. Schedule one high-quality face-to-face meet per week.',
    placeholderStandardMy: 'ထမင်းစားပွဲတွင် ဖုန်းလုံးဝမသုံးရန်။ တစ်ပတ်လျှင် အနည်းဆုံးတစ်ကြိမ် မိသားစု/သူငယ်ချင်းများနှင့် တွေ့ဆုံရန်။'
  }
];

interface SavedSystem {
  friction: string;
  standard: string;
}

import { supabase } from '@/lib/supabase';

interface SystemsBuilderProps {
  lang: Language;
  userId: string | null;
}

export default function SystemsBuilder({ lang, userId }: SystemsBuilderProps) {
  const [systems, setSystems] = useState<{ [key: string]: SavedSystem }>({});
  const [editingId, setEditingId] = useState<string | null>('health');
  const [friction, setFriction] = useState('');
  const [standard, setStandard] = useState('');
  const t = translations[lang];

  useEffect(() => {
    if (userId) {
      const fetchSystems = async () => {
        const { data, error } = await supabase
          .from('life_systems')
          .select('*')
          .eq('user_id', userId);
        
        if (error) {
          console.warn('Error fetching systems:', error);
        } else if (data) {
          const mapped: { [key: string]: SavedSystem } = {};
          data.forEach((row: any) => {
            mapped[row.category_id] = {
              friction: row.friction || '',
              standard: row.standard || ''
            };
          });
          setSystems(mapped);
          if (mapped['health']) {
            setFriction(mapped['health'].friction);
            setStandard(mapped['health'].standard);
          }
        }
      };
      fetchSystems();
    } else {
      const saved = localStorage.getItem('identity_os_systems');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setSystems(parsed);
          if (parsed.health) {
            setFriction(parsed.health.friction);
            setStandard(parsed.health.standard);
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [userId]);

  const saveCategoryData = async (catId: string, frictionVal: string, standardVal: string) => {
    if (userId) {
      const { error } = await supabase
        .from('life_systems')
        .upsert({
          user_id: userId,
          category_id: catId,
          friction: frictionVal,
          standard: standardVal
        }, { onConflict: 'user_id,category_id' });
      if (error) console.error('Error saving system standard:', error);
    }
  };

  const selectCategory = (id: string) => {
    if (editingId) {
      const updated = {
        ...systems,
        [editingId]: { friction, standard }
      };
      setSystems(updated);
      if (userId) {
        saveCategoryData(editingId, friction, standard);
      } else {
        localStorage.setItem('identity_os_systems', JSON.stringify(updated));
      }
    }

    setEditingId(id);
    const categorySystem = systems[id] || { friction: '', standard: '' };
    setFriction(categorySystem.friction);
    setStandard(categorySystem.standard);
  };

  const handleSave = async () => {
    if (!editingId) return;
    const updated = {
      ...systems,
      [editingId]: { friction, standard }
    };
    setSystems(updated);
    
    if (userId) {
      await saveCategoryData(editingId, friction, standard);
    } else {
      localStorage.setItem('identity_os_systems', JSON.stringify(updated));
    }

    const savedMsg = lang === 'en' ? "System standards updated successfully." : "ဘဝစံနှုန်းစည်းမျဉ်းများကို အောင်မြင်စွာ သိမ်းဆည်းပြီးပါပြီ။";
    alert(savedMsg);
  };

  const activeCategory = CATEGORIES.find(c => c.id === editingId);

  const getCategoryName = (key: string) => {
    if (lang === 'my') {
      if (key === 'health') return 'ကျန်းမာရေးနှင့် စွမ်းအင်';
      if (key === 'learn') return 'လေ့လာသင်ယူမှုနှင့် အာရုံစိုက်မှု';
      if (key === 'wealth') return 'ငွေကြေးနှင့် ပိုင်ဆိုင်မှုများ';
      if (key === 'work') return 'လုပ်ငန်းခွင်နှင့် ဖန်တီးမှုစွမ်းရည်';
      return 'လူမှုဆက်ဆံရေးနှင့် ပတ်ဝန်းကျင်';
    }
    if (key === 'health') return 'Health & Energy';
    if (key === 'learn') return 'Learning & Focus';
    if (key === 'wealth') return 'Wealth & Assets';
    if (key === 'work') return 'Work & Creative Leverage';
    return 'Relationships & Community';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full max-w-[1000px] mx-auto p-4 animate-fade-in text-[#0f172a]">
      
      {/* Navigation panel */}
      <div className="md:col-span-4 space-y-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block px-1">
          {t.systemDomains}
        </span>
        <div className="glass-panel rounded-xl overflow-hidden border border-card-border bg-white/70 p-2 space-y-1 shadow-sm">
          {CATEGORIES.map(cat => {
            const hasSaved = systems[cat.id]?.standard.trim().length > 0;
            return (
              <button
                key={cat.id}
                onClick={() => selectCategory(cat.id)}
                className={`w-full text-left p-3 rounded-lg flex items-center justify-between transition-all text-xs font-mono font-medium ${
                  editingId === cat.id 
                    ? 'bg-sky-500/10 text-sky-700 border-l-2 border-accent-cyan pl-3.5' 
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {cat.icon}
                  <span>{getCategoryName(cat.nameKey)}</span>
                </div>
                {hasSaved && (
                  <CheckCircle size={12} className="text-accent-cyan shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Panel */}
      <div className="md:col-span-8">
        {activeCategory ? (
          <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 space-y-6 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 w-40 h-40 bg-sky-500/[0.01] rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="p-1.5 bg-slate-50 border border-slate-100 rounded shrink-0">
                {activeCategory.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-800 font-display">
                  {getCategoryName(activeCategory.nameKey)} {t.sopGuidelines}
                </h3>
              </div>
            </div>

            <div className="space-y-4">
              {/* Friction / default inputs */}
              <div className="space-y-1.5">
                <label className="block text-[9px] font-semibold font-mono uppercase tracking-wider text-slate-500">
                  {t.frictionLabel}
                </label>
                <textarea
                  className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-700 focus:border-accent-cyan font-mono leading-relaxed min-h-[90px] shadow-inner"
                  placeholder={lang === 'en' ? `E.g., ${activeCategory.placeholderFriction}` : `ဥပမာ- ${activeCategory.placeholderFrictionMy}`}
                  value={friction}
                  onChange={(e) => setFriction(e.target.value)}
                />
              </div>

              {/* Standard inputs */}
              <div className="space-y-1.5">
                <label className="block text-[9px] font-semibold font-mono uppercase tracking-wider text-accent-cyan">
                  {t.standardLabel}
                </label>
                <textarea
                  className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-cyan font-mono leading-relaxed min-h-[110px] shadow-inner"
                  placeholder={lang === 'en' ? `E.g., ${activeCategory.placeholderStandard}` : `ဥပမာ- ${activeCategory.placeholderStandardMy}`}
                  value={standard}
                  onChange={(e) => setStandard(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-slate-100 pt-4 gap-4">
              <div className="flex gap-2 text-[9px] text-slate-400 leading-relaxed max-w-[320px]">
                <Info size={14} className="text-accent-cyan shrink-0 mt-0.5" />
                <span>{t.sysInfo}</span>
              </div>
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 text-xs font-mono uppercase bg-accent-cyan hover:bg-sky-500 text-white px-4 py-2 rounded font-semibold transition-colors shrink-0"
              >
                {t.saveStandards}
              </button>
            </div>
          </div>
        ) : (
          <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/30 text-center flex flex-col items-center justify-center min-h-[320px] text-slate-400 text-xs italic">
            {t.systemsPlh}
          </div>
        )}
      </div>

    </div>
  );
}
