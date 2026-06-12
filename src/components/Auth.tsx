'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Mail, Lock, LogIn, UserPlus, AlertCircle, Languages, CheckCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Language } from '@/lib/translations';

interface AuthProps {
  lang: Language;
  onAuthSuccess: () => void;
  toggleLanguage: () => void;
}

export default function Auth({ lang, onAuthSuccess, toggleLanguage }: AuthProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Translations dictionary scoped locally for Auth component
  const t = {
    en: {
      welcome: "Step Into Your Potential",
      intro: "Life OS matches your daily actions with your future self standards. Sign in to sync your operating parameters.",
      email: "Email Address",
      password: "Password",
      signIn: "Sign In",
      signUp: "Create Account",
      toggleToSignUp: "Don't have an account? Sign Up",
      toggleToSignIn: "Already have an account? Sign In",
      loading: "Processing...",
      emptyFields: "Please fill in all credentials.",
      authSuccess: "Authentication successful. Accessing system..."
    },
    my: {
      welcome: "သင့်ဘဝအဆင့်အတန်းကို မြှင့်တင်ပါ",
      intro: "Life OS သည် သင်၏နေ့စဉ်လုပ်ဆောင်ချက်များကို အနာဂတ်စံနှုန်းများနှင့် ကိုက်ညီအောင် လမ်းညွှန်ပေးသည်။ သင့်စနစ်ကို စင့်ခ်လုပ်ရန် အကောင့်ဝင်ပါ။",
      email: "အီးမေးလ် လိပ်စာ",
      password: "လျှို့ဝှက်နံပါတ်",
      signIn: "ဆိုင်းအင်ဝင်မည်",
      signUp: "အကောင့်သစ်ဖွင့်မည်",
      toggleToSignUp: "အကောင့်မရှိသေးပါက အကောင့်ဖွင့်ပါ",
      toggleToSignIn: "အကောင့်ရှိပြီးသားဖြစ်ပါက ဆိုင်းအင်ဝင်ပါ",
      loading: "လုပ်ဆောင်နေသည်...",
      emptyFields: "အီးမေးလ်နှင့် လျှို့ဝှက်နံပါတ် ဖြည့်စွက်ပေးပါ။",
      authSuccess: "အကောင့်ဝင်ရောက်ခြင်း အောင်မြင်သည်။ စနစ်စတင်နေပါပြီ..."
    }
  }[lang];

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg(t.emptyFields);
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password
        });
        if (error) throw error;
        
        // Let user know they should check email or that registration was successful
        setSuccessMsg(lang === 'en' ? 'Registration successful! Check your email for validation or Sign In.' : 'အကောင့်ဖွင့်ခြင်း အောင်မြင်ပါသည်။ အကောင့်ထဲသို့ ဆိုင်းအင်ဝင်ရောက်နိုင်ပါပြီ။');
        setIsSignUp(false);
        setPassword('');
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;

        setSuccessMsg(t.authSuccess);
        setTimeout(() => {
          onAuthSuccess();
        }, 1000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] px-4 py-8 select-none text-[#0f172a] animate-fade-in relative">
      
      {/* Language Toggle in Auth */}
      <div className="absolute top-0 right-4">
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1 text-[10px] font-mono uppercase bg-white border border-card-border px-2.5 py-1 rounded-lg text-slate-500 hover:text-slate-800 transition-colors shadow-sm"
        >
          <Languages size={12} /> {lang === 'en' ? 'မြန်မာ' : 'EN'}
        </button>
      </div>

      <div className="flex flex-col items-center mb-6">
        <Cpu className="text-accent-cyan mb-2" size={28} />
        <h1 className="text-xl uppercase font-bold tracking-widest text-slate-800 font-display">
          Life OS
        </h1>
        <span className="text-[8px] font-mono text-slate-400 tracking-widest uppercase mt-0.5">
          Alpha Core v1.0
        </span>
      </div>

      <div className="glass-panel rounded-2xl p-6 border border-card-border bg-white/80 shadow-md space-y-6">
        <div className="text-center">
          <h2 className="text-lg font-bold font-display text-slate-800">{t.welcome}</h2>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed font-mono">
            {t.intro}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          
          {/* Email field */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Mail size={12} /> {t.email}
            </label>
            <input
              type="email"
              className="w-full bg-white border border-card-border rounded-lg p-2.5 text-xs text-slate-800 focus:border-accent-cyan"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {/* Password field */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Lock size={12} /> {t.password}
            </label>
            <input
              type="password"
              className="w-full bg-white border border-card-border rounded-lg p-2.5 text-xs text-slate-800 focus:border-accent-cyan"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {/* Errors / Success displays */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg flex items-start gap-2 text-[10px] text-rose-700 leading-relaxed font-mono animate-fade-in">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-green-50 border border-green-100 rounded-lg flex items-start gap-2 text-[10px] text-green-700 leading-relaxed font-mono animate-fade-in">
              <CheckCircle className="text-green-500 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Submit buttons */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 text-xs font-mono uppercase bg-accent-cyan hover:bg-sky-500 text-white py-2.5 rounded-lg font-bold transition-all disabled:opacity-40"
          >
            {loading ? t.loading : isSignUp ? <><UserPlus size={14} /> {t.signUp}</> : <><LogIn size={14} /> {t.signIn}</>}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="text-center pt-2">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className="text-[10px] font-mono uppercase text-slate-450 hover:text-slate-800 transition-colors"
          >
            {isSignUp ? t.toggleToSignIn : t.toggleToSignUp}
          </button>
        </div>
      </div>
    </div>
  );
}
