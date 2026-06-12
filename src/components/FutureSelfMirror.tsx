'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Skull, Shield, Zap, Sparkles, AlertTriangle, BookOpen, Save } from 'lucide-react';
import { OnboardingAnswers, generateIdentityProfile } from '@/lib/mockAI';
import { translations, Language } from '@/lib/translations';
import { supabase } from '@/lib/supabase';

interface FutureSelfMirrorProps {
  answers: OnboardingAnswers;
  lang: Language;
  userId: string | null;
}

interface ExcavationData {
  dissatisfaction: string;
  complaints: string;
  observedWants: string;
  unbearableTruth: string;
  fiveYearTuesday: string;
  tenYearTuesday: string;
  endOfLifeCost: string;
  trajectoryComparison: string;
  identityGiveUp: string;
  embarrassingReason: string;
  protectionCost: string;
  threeYearVision: string;
  identityStatement: string;
  actionThisWeek: string;
}

export default function FutureSelfMirror({ answers, lang, userId }: FutureSelfMirrorProps) {
  const profile = generateIdentityProfile(answers);
  const { currentProfile, futureProfile, gapAnalysis } = profile;
  const t = translations[lang] as any;

  const [showWorkbook, setShowWorkbook] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [excavation, setExcavation] = useState<ExcavationData>({
    dissatisfaction: '',
    complaints: '',
    observedWants: '',
    unbearableTruth: '',
    fiveYearTuesday: '',
    tenYearTuesday: '',
    endOfLifeCost: '',
    trajectoryComparison: '',
    identityGiveUp: '',
    embarrassingReason: '',
    protectionCost: '',
    threeYearVision: '',
    identityStatement: '',
    actionThisWeek: ''
  });

  useEffect(() => {
    if (userId) {
      const fetchExcavation = async () => {
        const { data, error } = await supabase
          .from('reflection_excavations')
          .select('*')
          .eq('user_id', userId)
          .single();
        
        if (error && error.code !== 'PGRST116') {
          console.warn('Error fetching excavations:', error);
        } else if (data) {
          setExcavation({
            dissatisfaction: data.dissatisfaction || '',
            complaints: data.complaints || '',
            observedWants: data.observed_wants || '',
            unbearableTruth: data.unbearable_truth || '',
            fiveYearTuesday: data.five_year_tuesday || '',
            tenYearTuesday: data.ten_year_tuesday || '',
            endOfLifeCost: data.end_of_life_cost || '',
            trajectoryComparison: data.trajectory_comparison || '',
            identityGiveUp: data.identity_give_up || '',
            embarrassingReason: data.embarrassing_reason || '',
            protectionCost: data.protection_cost || '',
            threeYearVision: data.three_year_vision || '',
            identityStatement: data.identity_statement || '',
            actionThisWeek: data.action_this_week || ''
          });
        }
      };
      fetchExcavation();
    } else {
      const saved = localStorage.getItem('identity_os_excavation');
      if (saved) {
        try {
          setExcavation(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [userId]);

  const handleSaveWorkbook = async () => {
    setIsSaving(true);
    if (userId) {
      const { error } = await supabase
        .from('reflection_excavations')
        .upsert({
          user_id: userId,
          dissatisfaction: excavation.dissatisfaction,
          complaints: excavation.complaints,
          observed_wants: excavation.observedWants,
          unbearable_truth: excavation.unbearableTruth,
          five_year_tuesday: excavation.fiveYearTuesday,
          ten_year_tuesday: excavation.tenYearTuesday,
          end_of_life_cost: excavation.endOfLifeCost,
          trajectory_comparison: excavation.trajectoryComparison,
          identity_give_up: excavation.identityGiveUp,
          embarrassing_reason: excavation.embarrassingReason,
          protection_cost: excavation.protectionCost,
          three_year_vision: excavation.threeYearVision,
          identity_statement: excavation.identityStatement,
          action_this_week: excavation.actionThisWeek,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('Error saving excavation workbook:', error);
        alert(lang === 'en' ? 'Failed to sync to database.' : 'ဒေတာဘေ့စ်သို့ သိမ်းဆည်းရန် ပျက်ကွက်ခဲ့သည်။');
      } else {
        alert(t.excavationSaved);
      }
    } else {
      localStorage.setItem('identity_os_excavation', JSON.stringify(excavation));
      alert(t.excavationSaved);
    }
    setIsSaving(false);
  };

  const handleFieldChange = (field: keyof ExcavationData, val: string) => {
    setExcavation(prev => ({ ...prev, [field]: val }));
  };

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-[960px] mx-auto p-4 text-[#0f172a]">
      {/* Top Gap Analysis Meter */}
      <div className="glass-panel rounded-xl p-5 border border-card-border bg-white/70 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative">
          <div>
            <h3 className="text-xs uppercase font-mono tracking-widest text-accent-cyan font-semibold mb-1">
              {t.alignmentMeter}
            </h3>
            <p className="text-xs text-slate-500">
              {t.alignmentDesc}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-2xl font-bold font-display text-slate-800">{gapAnalysis.score}%</span>
              <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-mono">{t.currentSync}</span>
            </div>
            <div className="w-24 md:w-32 bg-slate-200 h-2 rounded-full overflow-hidden border border-slate-300">
              <motion.div 
                className="h-full bg-accent-cyan"
                initial={{ width: 0 }}
                animate={{ width: `${gapAnalysis.score}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            <button
              onClick={() => setShowWorkbook(!showWorkbook)}
              className="flex items-center gap-1.5 text-xs font-mono uppercase bg-accent-cyan hover:bg-sky-500 text-white px-3 py-1.5 rounded font-semibold transition-all shadow-sm shrink-0"
            >
              <BookOpen size={12} /> {showWorkbook ? t.hideExcavation : t.viewExcavation}
            </button>
          </div>
        </div>

        {/* Systemic bridge instructions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 mt-5 pt-4 text-xs">
          <div>
            <span className="text-slate-400 font-mono uppercase tracking-wider block mb-1">{t.frictionPoint}</span>
            <p className="text-slate-700 font-medium leading-relaxed">
              {lang === 'en' ? gapAnalysis.primaryFriction : "ကြောက်ရွံ့မှုများနှင့် dopamine အာရုံလွင့်ပျံ့မှုများက အနာဂတ်ပုံရိပ် တည်ဆောက်ရေးကို နှောင့်နှေးစေလျက်ရှိသည်။"}
            </p>
          </div>
          <div>
            <span className="text-slate-400 font-mono uppercase tracking-wider block mb-1">{t.keystoneLever}</span>
            <p className="text-accent-cyan font-medium leading-relaxed flex items-center gap-1">
              <Zap size={12} className="shrink-0" /> 
              {lang === 'en' ? gapAnalysis.keystoneAction : "နေ့စဉ်တာဝန် ၁ အား မနက်ပိုင်းတွင် မပျက်မကွက် စတင်လုပ်ဆောင်ပါ။"}
            </p>
          </div>
          <div>
            <span className="text-slate-400 font-mono uppercase tracking-wider block mb-1">{t.envConstraint}</span>
            <p className="text-accent-purple font-medium leading-relaxed">
              {lang === 'en' ? gapAnalysis.systemicFix : "ဆိုရှယ်မီဒီယာ ပိတ်ဆို့သည့်စနစ်များ သုံးစွဲပြီး အလုပ်လုပ်ချိန်အတွင်း ဖုန်းအား အဝေးတွင် ထားရှိပါ။"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Panel Toggle */}
      <AnimatePresence mode="wait">
        {showWorkbook ? (
          /* Ref reflections Workbook UI Form */
          <motion.div
            key="workbook"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="glass-panel rounded-2xl p-6 md:p-8 border border-card-border bg-white/70 relative space-y-8 shadow-md"
          >
            <div>
              <h3 className="text-lg font-bold font-display text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <BookOpen className="text-accent-cyan" size={20} /> {t.workbookTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed font-mono">
                {t.workbookDesc}
              </p>
            </div>

            {/* Form Fields grouped by sections */}
            <div className="space-y-8">
              
              {/* Section 1: Dissatisfactions & Complaints */}
              <div className="space-y-5 border-t border-slate-100 pt-5">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-accent-cyan">
                  Part 1.1: Pain & Friction excavation
                </h4>
                
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q1Dissatisfaction}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-cyan transition-all min-h-[75px]"
                    placeholder={t.q1DissatisfactionPlh}
                    value={excavation.dissatisfaction}
                    onChange={(e) => handleFieldChange('dissatisfaction', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q2Complaints}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-cyan transition-all min-h-[75px]"
                    placeholder={t.q2ComplaintsPlh}
                    value={excavation.complaints}
                    onChange={(e) => handleFieldChange('complaints', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q3ObservedWants}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-cyan transition-all min-h-[75px]"
                    placeholder={t.q3ObservedWantsPlh}
                    value={excavation.observedWants}
                    onChange={(e) => handleFieldChange('observedWants', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q4UnbearableTruth}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-cyan transition-all min-h-[75px]"
                    placeholder={t.q4UnbearableTruthPlh}
                    value={excavation.unbearableTruth}
                    onChange={(e) => handleFieldChange('unbearableTruth', e.target.value)}
                  />
                </div>
              </div>

              {/* Section 2: The Brutal Anti-Vision */}
              <div className="space-y-5 border-t border-slate-100 pt-5">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-rose-500">
                  Part 1.2: The Anti-Vision (What you refuse to tolerate)
                </h4>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q5FiveYearTuesday}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-rose-400 transition-all min-h-[85px]"
                    placeholder={t.q5FiveYearTuesdayPlh}
                    value={excavation.fiveYearTuesday}
                    onChange={(e) => handleFieldChange('fiveYearTuesday', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q6TenYearTuesday}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-rose-400 transition-all min-h-[85px]"
                    placeholder={t.q6TenYearTuesdayPlh}
                    value={excavation.tenYearTuesday}
                    onChange={(e) => handleFieldChange('tenYearTuesday', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q7EndOfLifeCost}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-rose-400 transition-all min-h-[85px]"
                    placeholder={t.q7EndOfLifeCostPlh}
                    value={excavation.endOfLifeCost}
                    onChange={(e) => handleFieldChange('endOfLifeCost', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q8TrajectoryComparison}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-rose-400 transition-all min-h-[85px]"
                    placeholder={t.q8TrajectoryComparisonPlh}
                    value={excavation.trajectoryComparison}
                    onChange={(e) => handleFieldChange('trajectoryComparison', e.target.value)}
                  />
                </div>
              </div>

              {/* Section 3: Identity & Embarrassing Obstacles */}
              <div className="space-y-5 border-t border-slate-100 pt-5">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">
                  Part 1.3: Identity Barriers
                </h4>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q9IdentityGiveUp}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-cyan transition-all min-h-[75px]"
                    placeholder={t.q9IdentityGiveUpPlh}
                    value={excavation.identityGiveUp}
                    onChange={(e) => handleFieldChange('identityGiveUp', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q10EmbarrassingReason}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-cyan transition-all min-h-[75px]"
                    placeholder={t.q10EmbarrassingReasonPlh}
                    value={excavation.embarrassingReason}
                    onChange={(e) => handleFieldChange('embarrassingReason', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q11ProtectionCost}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-cyan transition-all min-h-[75px]"
                    placeholder={t.q11ProtectionCostPlh}
                    value={excavation.protectionCost}
                    onChange={(e) => handleFieldChange('protectionCost', e.target.value)}
                  />
                </div>
              </div>

              {/* Section 4: Snapping Fingers Vision MVP */}
              <div className="space-y-5 border-t border-slate-100 pt-5">
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-accent-green">
                  Part 1.4: The Vision MVP
                </h4>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q12ThreeYearVision}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-green transition-all min-h-[85px]"
                    placeholder={t.q12ThreeYearVisionPlh}
                    value={excavation.threeYearVision}
                    onChange={(e) => handleFieldChange('threeYearVision', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q13IdentityStatement}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-green transition-all min-h-[75px]"
                    placeholder={t.q13IdentityStatementPlh}
                    value={excavation.identityStatement}
                    onChange={(e) => handleFieldChange('identityStatement', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {t.q14ActionThisWeek}
                  </label>
                  <textarea
                    className="w-full bg-white border border-card-border rounded-lg p-3 text-xs text-slate-800 focus:border-accent-green transition-all min-h-[75px]"
                    placeholder={t.q14ActionThisWeekPlh}
                    value={excavation.actionThisWeek}
                    onChange={(e) => handleFieldChange('actionThisWeek', e.target.value)}
                  />
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="border-t border-slate-100 pt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowWorkbook(false)}
                className="px-4 py-2 border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 rounded text-xs font-mono transition-colors"
              >
                {t.back}
              </button>
              <button
                onClick={handleSaveWorkbook}
                disabled={isSaving}
                className="flex items-center gap-1.5 text-xs font-mono uppercase bg-accent-cyan hover:bg-sky-500 text-white px-4 py-2 rounded font-semibold transition-colors disabled:opacity-40"
              >
                <Save size={14} /> {isSaving ? 'Saving...' : t.saveWorkbook}
              </button>
            </div>

          </motion.div>
        ) : (
          /* STANDARD COMPARATIVE CARDS SLIDES */
          <motion.div
            key="splitCards"
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Left Side: The costume / Enemy */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 relative hover:border-rose-300 transition-all shadow-sm"
            >
              <div className="absolute top-4 right-4 text-rose-500/20">
                <Skull size={40} />
              </div>
              
              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <AlertTriangle className="text-rose-500" size={16} />
                <h4 className="text-xs uppercase font-mono tracking-widest text-rose-500 font-bold">
                  {t.costumeTitle}
                </h4>
              </div>

              <h2 className="text-xl font-bold font-display text-slate-800 mb-2 uppercase tracking-wide">
                {currentProfile.archetype}
              </h2>
              
              <p className="text-slate-500 text-xs leading-relaxed mb-4">
                {lang === 'en' 
                  ? `Operating under the costume of "${currentProfile.archetype}". This identity is designed by your subconscious to protect your ego.`
                  : `"${currentProfile.archetype}" အပြုအမူဟောင်းကို ဝတ်ဆင်ထားသည်။ ဤအကျင့်ဟောင်းပုံစံသည် သင့်အတွင်းစိတ် မလုံခြုံမှုကို ကာကွယ်ရန် စိတ်က ဖန်တီးထားခြင်းဖြစ်သည်။`}
              </p>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 font-mono uppercase block mb-1">{t.rootFearLabel}</span>
                  <p className="text-rose-600 leading-relaxed font-mono">{currentProfile.rootFear}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-mono uppercase block mb-1">{t.defenseLabel}</span>
                  <p className="text-slate-600 leading-relaxed italic">"{currentProfile.primaryDefenseMechanism}"</p>
                </div>
                <div>
                  <span className="text-slate-400 font-mono uppercase block mb-1">{t.triggersLabel}</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {currentProfile.costumeTraits.map((t, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-rose-50 border border-rose-100 rounded text-rose-600 font-mono text-[10px]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Side: The Future Self */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-panel rounded-2xl p-6 border border-card-border bg-white/70 relative hover:border-cyan-400/30 transition-all shadow-sm"
            >
              <div className="absolute top-4 right-4 text-cyan-400/20">
                <Shield className="text-accent-cyan" size={40} />
              </div>

              <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
                <Sparkles className="text-accent-cyan" size={16} />
                <h4 className="text-xs uppercase font-mono tracking-widest text-accent-cyan font-bold">
                  {t.forgedTitle}
                </h4>
              </div>

              <h2 className="text-xl font-bold font-display text-slate-800 mb-2 uppercase tracking-wide">
                {futureProfile.avatarTitle}
              </h2>

              <p className="text-slate-500 text-xs leading-relaxed mb-4">
                {t.forgedDesc}
              </p>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 font-mono uppercase block mb-1">{t.yearLensLabel}</span>
                  <p className="text-sky-700 leading-relaxed font-mono">{futureProfile.avatarVision}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-mono uppercase block mb-1">{t.activeTraitsLabel}</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {futureProfile.principles.map((p, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-sky-50 border border-sky-100 rounded text-sky-700 font-mono text-[10px]">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 font-mono uppercase block mb-1">{t.standardsLabel}</span>
                  <ul className="space-y-1 mt-1 text-slate-600 list-disc list-inside">
                    {lang === 'en' ? (
                      futureProfile.standards.map((std, idx) => (
                        <li key={idx} className="leading-relaxed text-[11px]">{std}</li>
                      ))
                    ) : (
                      <>
                        <li className="leading-relaxed text-[11px]">နေ့စဉ်တာဝန်များ မပြီးမီ ဆိုရှယ်မီဒီယာ သုံးစွဲခြင်းမပြုရန်။</li>
                        <li className="leading-relaxed text-[11px]">ရှုပ်ထွေးသောအလုပ်များထက် အဓိကတိုးတက်စေမည့်တာဝန်ကို အရင်လုပ်ရန်။</li>
                        <li className="leading-relaxed text-[11px]">လက်ရှိလလုပ်ငန်းစဉ်: {answers.oneMonthLens} ကို အဓိက အာရုံစိုက်ရန်။</li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
