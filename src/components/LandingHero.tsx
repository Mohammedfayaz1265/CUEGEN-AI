import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, BookOpen, Layers } from 'lucide-react';
import { getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface LandingHeroProps {
  isDark: boolean;
  onStartGenerator: () => void;
  onOpenTemplates: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  isDark,
  onStartGenerator,
  onOpenTemplates,
}) => {
  const [activeUsers, setActiveUsers] = useState<number>(1);
  const [totalUsers, setTotalUsers] = useState<number>(2);
  const [totalPrompts, setTotalPrompts] = useState<number>(1);

  // Live heartbeat for real-time online counter
  useEffect(() => {
    let sessionId = sessionStorage.getItem('cuegen_session_id');
    if (!sessionId) {
      sessionId = 'sess-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      sessionStorage.setItem('cuegen_session_id', sessionId);
    }

    const sendHeartbeat = async () => {
      try {
        const res = await fetch('/api/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.activeUsers === 'number') setActiveUsers(data.activeUsers);
          if (typeof data.totalPrompts === 'number') {
            setTotalPrompts(data.totalPrompts);
            setTotalUsers(Math.max(2, data.activeUsers + 1));
          }
        }
      } catch {
        // Fallback
      }
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col items-center justify-center py-16 px-4 sm:px-6 lg:px-8 overflow-hidden text-center">
      {/* Subtle Ambient Radial Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-blue-500/10 via-purple-500/10 to-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
        {/* Status Pill Badge (Matching Image 1) */}
        <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-slate-700/60 bg-[#12161f]/80 backdrop-blur-md shadow-sm mb-8 text-xs font-mono text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <strong className="text-white">{activeUsers}</strong> Active User Online
          </span>
          <span className="text-slate-600">•</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-400" />
            <strong className="text-purple-300">{totalUsers}</strong> Total Users
          </span>
          <span className="text-slate-600">•</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <strong className="text-blue-300">{totalPrompts}</strong>{' '}
            {totalPrompts === 1 ? 'Prompt Generated' : 'Prompts Generated'}
          </span>
        </div>

        {/* Hero Title (Matching Image 1) */}
        <h1 className={`text-4xl sm:text-6xl lg:text-7xl font-heading font-black tracking-tight leading-[1.1] mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          Transform Raw Ideas
          <br />
          Into
          <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Master AI Prompts
          </span>
        </h1>

        {/* Subtitle Description */}
        <p className={`max-w-2xl text-base sm:text-lg leading-relaxed mb-10 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
          CUEGEN AI is an <strong className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Intent Understanding Engine</strong>. It analyzes context, uncovers hidden requirements, ingests multimodal files, and compiles expert prompts tailored for <strong className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>18+ AI platforms</strong>.
        </p>

        {/* Call to Action Buttons (Matching Image 1) */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          {/* Primary CTA: Get Started */}
          <button
            onClick={onStartGenerator}
            className="flex items-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-500 shadow-[0_0_30px_rgba(37,99,235,0.5)] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Secondary CTA: Explore Templates */}
          <button
            onClick={onOpenTemplates}
            className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border ${
              isDark
                ? 'bg-[#151922] hover:bg-[#202634] text-slate-200 border-slate-700/80'
                : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300 shadow-sm'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>Explore Templates</span>
          </button>
        </div>
      </div>
    </div>
  );
};
