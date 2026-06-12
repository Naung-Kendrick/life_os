'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Skull, 
  Flame, 
  Target, 
  Compass, 
  ShieldAlert, 
  UserPlus, 
  Info,
  Activity
} from 'lucide-react';
import { OnboardingAnswers } from '@/lib/mockAI';
import { translations, Language } from '@/lib/translations';

interface IdentityAnalysisProps {
  onComplete: (answers: OnboardingAnswers) => void;
  initialData: OnboardingAnswers | null;
  lang: Language;
}

export default function IdentityAnalysis({ onComplete, initialData, lang }: IdentityAnalysisProps) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingAnswers>(() => {
    return initialData || {
      fears: '',
      limitingBeliefs: '',
      autopilotLoops: '',
      distractions: '',
      emotionalTriggers: '',
      coreDesires: '',
      enemyName: '',
      identityTitle: '',
      identityTraits: ['', '', ''],
      oneYearLens: '',
      oneMonthLens: '',
      dailyLevers: ['', '', ''],
    };
  });

  const t = translations[lang];

  const updateField = (field: keyof OnboardingAnswers, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const updateDailyLever = (index: number, value: string) => {
    const newLevers = [...data.dailyLevers];
    newLevers[index] = value;
    setData(prev => ({ ...prev, dailyLevers: newLevers }));
  };

  const updateTrait = (index: number, value: string) => {
    const newTraits = [...data.identityTraits];
    newTraits[index] = value;
    setData(prev => ({ ...prev, identityTraits: newTraits }));
  };

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(prev => prev + 1);
    } else {
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  const steps = [
    {
      title: t.step1Title,
      subtitle: t.step1Subtitle,
      icon: <Sparkles className="text-accent-cyan" size={24} />,
      content: (
        <div className="space-y-4">
          <p className="text-slate-600 leading-relaxed text-sm">
            {lang === 'en' 
              ? "Most self-improvement systems fail because they focus on changing actions while keeping the same underlying identity."
              : "အပြုအမူဟောင်းကို ပြုပြင်ပြောင်းလဲဖို့ ကြိုးစားပေမယ့် ကိုယ်ပိုင်ပုံရိပ်သစ် မတည်ဆောက်နိုင်ရင် ဘဝပြောင်းလဲမှုစနစ်တွေဟာ ကျရှုံးလေ့ရှိပါတယ်။"}
          </p>
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg flex gap-3 text-xs text-slate-500">
            <Info className="text-accent-cyan shrink-0" size={18} />
            <div>
              <p className="font-semibold text-slate-800 mb-1">{t.infoTitle}</p>
              {t.infoText}
            </div>
          </div>
          <p className="text-slate-600 leading-relaxed text-sm">
            {t.onboardingIntro}
          </p>
        </div>
      )
    },
    {
      title: t.step2Title,
      subtitle: t.step2Subtitle,
      icon: <Flame className="text-rose-500" size={24} />,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.qFears}
            </label>
            <textarea
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.qFearsPlh}
              value={data.fears}
              onChange={(e) => updateField('fears', e.target.value)}
              rows={3}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.qBeliefs}
            </label>
            <textarea
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.qBeliefsPlh}
              value={data.limitingBeliefs}
              onChange={(e) => updateField('limitingBeliefs', e.target.value)}
              rows={3}
            />
          </div>
        </div>
      )
    },
    {
      title: t.step3Title,
      subtitle: t.step3Subtitle,
      icon: <Compass className="text-accent-cyan" size={24} />,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.qAutopilot}
            </label>
            <textarea
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.qAutopilotPlh}
              value={data.autopilotLoops}
              onChange={(e) => updateField('autopilotLoops', e.target.value)}
              rows={3}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.qDistractions}
            </label>
            <input
              type="text"
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.qDistractionsPlh}
              value={data.distractions}
              onChange={(e) => updateField('distractions', e.target.value)}
            />
          </div>
        </div>
      )
    },
    {
      title: t.step4Title,
      subtitle: t.step4Subtitle,
      icon: <Activity className="text-accent-purple" size={24} />,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.qTriggers}
            </label>
            <textarea
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.qTriggersPlh}
              value={data.emotionalTriggers}
              onChange={(e) => updateField('emotionalTriggers', e.target.value)}
              rows={3}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.qDesires}
            </label>
            <textarea
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.qDesiresPlh}
              value={data.coreDesires}
              onChange={(e) => updateField('coreDesires', e.target.value)}
              rows={3}
            />
          </div>
        </div>
      )
    },
    {
      title: t.step5Title,
      subtitle: t.step5Subtitle,
      icon: <Skull className="text-rose-500" size={24} />,
      content: (
        <div className="space-y-4">
          <p className="text-slate-500 text-xs leading-relaxed">
            {t.enemyDesc}
          </p>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.enemyLabel}
            </label>
            <input
              type="text"
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.enemyPlh}
              value={data.enemyName}
              onChange={(e) => updateField('enemyName', e.target.value)}
            />
          </div>
          <div className="p-3 bg-rose-50 border border-rose-100 rounded text-xs text-rose-700 leading-relaxed">
            {t.enemyWarning}
          </div>
        </div>
      )
    },
    {
      title: t.step6Title,
      subtitle: t.step6Subtitle,
      icon: <Target className="text-accent-cyan" size={24} />,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1 font-mono">
              {t.lensYear}
            </label>
            <input
              type="text"
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.lensYearPlh}
              value={data.oneYearLens}
              onChange={(e) => updateField('oneYearLens', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1 font-mono">
              {t.lensMonth}
            </label>
            <input
              type="text"
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.lensMonthPlh}
              value={data.oneMonthLens}
              onChange={(e) => updateField('oneMonthLens', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1 font-mono">
              {t.lensDaily}
            </label>
            <div className="space-y-2 mt-1">
              {data.dailyLevers.map((lever, idx) => (
                <input
                  key={idx}
                  type="text"
                  className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
                  placeholder={idx === 0 ? t.lensDailyPlh1 : idx === 1 ? t.lensDailyPlh2 : t.lensDailyPlh3}
                  value={lever}
                  onChange={(e) => updateDailyLever(idx, e.target.value)}
                />
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      title: t.step7Title,
      subtitle: t.step7Subtitle,
      icon: <UserPlus className="text-accent-green" size={24} />,
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.charTitle}
            </label>
            <input
              type="text"
              className="w-full bg-white border border-card-border rounded p-3 text-sm text-slate-800 focus:border-accent-cyan transition-colors"
              placeholder={t.charTitlePlh}
              value={data.identityTitle}
              onChange={(e) => updateField('identityTitle', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2 font-mono">
              {t.charTraits}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {data.identityTraits.map((trait, idx) => (
                <input
                  key={idx}
                  type="text"
                  className="w-full bg-white border border-card-border rounded p-2 text-xs text-slate-800 focus:border-accent-cyan text-center transition-colors"
                  placeholder={lang === 'en' ? `Trait ${idx + 1}` : `အရည်အချင်း ${idx + 1}`}
                  value={trait}
                  onChange={(e) => updateTrait(idx, e.target.value)}
                />
              ))}
            </div>
          </div>
        </div>
      )
    }
  ];

  const currentStepData = steps[step];
  const progressPercent = ((step + 1) / steps.length) * 100;

  const isNextDisabled = () => {
    if (step === 1 && (!data.fears.trim() || !data.limitingBeliefs.trim())) return true;
    if (step === 2 && (!data.autopilotLoops.trim() || !data.distractions.trim())) return true;
    if (step === 3 && (!data.emotionalTriggers.trim() || !data.coreDesires.trim())) return true;
    if (step === 4 && !data.enemyName.trim()) return true;
    if (step === 5 && (!data.oneYearLens.trim() || !data.oneMonthLens.trim() || data.dailyLevers.filter(l => l.trim()).length < 2)) return true;
    if (step === 6 && (!data.identityTitle.trim() || data.identityTraits.filter(t => t.trim()).length < 2)) return true;
    return false;
  };

  return (
    <div className="w-full max-w-[640px] px-4 py-8 select-none animate-fade-in">
      {/* Upper Logo */}
      <div className="flex flex-col items-center mb-6">
        <span className="text-[9px] uppercase font-mono tracking-[0.25em] text-accent-cyan font-semibold mb-1">
          {t.appTitle} // {t.initializer}
        </span>
        <h1 className="text-2xl uppercase font-bold tracking-wider text-slate-900 font-display">
          {t.shedCostume}
        </h1>
      </div>

      {/* Progress */}
      <div className="w-full bg-slate-200 h-[2px] rounded-full overflow-hidden mb-8">
        <motion.div 
          className="h-full bg-accent-cyan"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Slide Container */}
      <div className="glass-panel rounded-2xl border border-card-border p-6 md:p-8 shadow-sm relative overflow-hidden bg-white/70">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="min-h-[260px] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-slate-50 border border-slate-100 rounded shrink-0">
                  {currentStepData.icon}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-800 font-display">
                    {currentStepData.title}
                  </h2>
                  <p className="text-[9px] text-slate-400 uppercase tracking-widest font-mono">
                    {currentStepData.subtitle}
                  </p>
                </div>
              </div>

              <div className="py-2">
                {currentStepData.content}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
          <button
            onClick={handleBack}
            disabled={step === 0}
            className="flex items-center gap-1.5 text-xs font-mono uppercase text-slate-400 hover:text-slate-800 transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <ArrowLeft size={14} /> {t.back}
          </button>
          <span className="text-[10px] font-mono text-slate-400">
            {step + 1} / {steps.length}
          </span>
          <button
            onClick={handleNext}
            disabled={isNextDisabled()}
            className="flex items-center gap-1.5 text-xs font-mono uppercase bg-accent-cyan hover:bg-sky-500 text-white px-4 py-2 rounded font-semibold transition-all shadow-sm disabled:opacity-40 disabled:pointer-events-none"
          >
            {step === steps.length - 1 ? t.forgeIdentity : t.next} <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
