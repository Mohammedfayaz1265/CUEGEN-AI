import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Zap, ShieldCheck, Cpu, Layers, CheckCircle, Flame } from 'lucide-react';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface LandingHeroProps {
  isDark: boolean;
  onStartGenerator: () => void;
  onOpenVideo: () => void;
  onOpenTemplates: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  isDark,
  onStartGenerator,
  onOpenVideo,
  onOpenTemplates,
}) => {
  // Live user counter simulation
  const [activeUsers, setActiveUsers] = useState(14298);
  const [totalPrompts, setTotalPrompts] = useState(1842910);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveUsers((prev) => prev + Math.floor(Math.random() * 5) - 2);
      setTotalPrompts((prev) => prev + Math.floor(Math.random() * 3) + 1);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative overflow-hidden py-12 lg:py-20">
      {/* Background Aurora Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Live Counter Badge */}
        <div className="flex justify-center mb-6">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold ${
            isDark 
              ? 'bg-[#1a1f28]/80 border-slate-700/60 text-slate-200 shadow-[4px_4px_10px_rgba(10,12,16,0.8),-4px_-4px_10px_rgba(32,38,50,0.6)]'
              : 'bg-[#e6ecf5]/90 border-white/80 text-slate-700 shadow-[4px_4px_10px_rgba(160,174,196,0.6),-4px_-4px_10px_rgba(255,255,255,0.9)]'
          }`}>
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span>
              <strong className="text-emerald-500 font-bold">{activeUsers.toLocaleString()}</strong> Active Prompt Engineers Online
            </span>
            <span className="mx-1 text-slate-400">•</span>
            <span>
              <strong className="text-blue-500 font-bold">{totalPrompts.toLocaleString()}</strong> Prompts Generated
            </span>
          </div>
        </div>

        {/* Hero Headlines */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-heading font-black tracking-tight leading-none">
            Transform Raw Ideas Into <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500">
              Master AI Prompts
            </span>
          </h1>

          <p className={`text-lg sm:text-xl font-body max-w-2xl mx-auto leading-relaxed ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}>
            CUEGEN AI is an <strong>Intent Understanding Engine</strong>. It analyzes context, uncovers hidden requirements, ingests multimodal files, and compiles expert prompts tailored for <strong>18+ AI platforms</strong>.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={onStartGenerator}
              className={getNeumorphicButtonStyle(isDark, 'accent')}
            >
              <Sparkles className="w-5 h-5 text-amber-300 animate-spin" />
              <span className="text-base font-bold">Get Started</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </button>

            <button
              onClick={onOpenTemplates}
              className={getNeumorphicButtonStyle(isDark, 'primary')}
            >
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Explore Templates</span>
            </button>
          </div>
        </div>

        {/* Tactile Preview Card Showcase */}
        <div className="mt-14 max-w-4xl mx-auto">
          <div className={`p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)}`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/20 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className={`text-xs font-mono font-medium ml-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  CUEGEN Intent Compiler v3.0 • 18 Target AI Architectures
                </span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" /> 98.4% Quality Score
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* User Input Column */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-xs uppercase tracking-wider font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    1. Unstructured User Idea
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono">Input: Text + PDF</span>
                </div>
                <div className={`p-4 rounded-xl text-sm italic font-body ${
                  isDark ? 'bg-[#141820] text-slate-300 border border-slate-800' : 'bg-[#d8e0ed] text-slate-700 border border-slate-300/60'
                }`}>
                  "Create a viral marketing campaign for our new React SaaS product launch targeting founders and CTOs..."
                </div>
              </div>

              {/* CUEGEN Output Column */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-xs uppercase tracking-wider font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    2. Compiled Master Prompt
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">18 Platform Prompts</span>
                </div>
                <div className={`p-4 rounded-xl text-xs font-mono space-y-1.5 ${
                  isDark ? 'bg-[#12161e] text-blue-300 border border-blue-500/30' : 'bg-white text-slate-800 border border-blue-200'
                }`}>
                  <p className="font-bold text-indigo-400">[ROLE]: Lead SaaS Growth Strategist & Copywriter</p>
                  <p><span className="text-emerald-400">[CONTEXT]:</span> High-converting B2B SaaS launch pipeline.</p>
                  <p><span className="text-amber-400">[CONSTRAINTS]:</span> Zero jargon, explicit viral hooks, platform specific syntax tags.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Badges */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { icon: Cpu, title: 'Deep Intent Engine', desc: 'Discovers missing specs' },
            { icon: Layers, title: '18 AI Platforms', desc: 'ChatGPT, Claude, Midjourney' },
            { icon: ShieldCheck, title: 'Quality Scoring', desc: '6-dimensional audit' },
            { icon: Zap, title: 'Multimodal Files', desc: 'Code, Images, PDF, Audio' },
          ].map((item, idx) => (
            <div
              key={idx}
              className={`p-4 text-center ${getNeumorphicCardStyle(isDark, true)}`}
            >
              <item.icon className="w-6 h-6 mx-auto mb-2 text-blue-500" />
              <h4 className="font-heading font-bold text-sm mb-1">{item.title}</h4>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
