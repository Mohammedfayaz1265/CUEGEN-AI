import React from 'react';
import { Sparkles, Sun, Moon, Database, History, User, Cpu, BookOpen, Layers } from 'lucide-react';
import { UserProfile, AIMemory } from '../types';
import { getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onOpenMemory: () => void;
  onOpenHistory: () => void;
  onOpenTemplates: () => void;
  activeTab: 'landing' | 'studio';
  onChangeTab: (tab: 'landing' | 'studio') => void;
  savedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  isDark,
  onToggleTheme,
  user,
  onOpenAuth,
  onOpenMemory,
  onOpenHistory,
  onOpenTemplates,
  activeTab,
  onChangeTab,
  savedCount,
}) => {
  return (
    <header className={`sticky top-0 z-40 transition-colors duration-200 ${
      isDark ? 'bg-[#171b22]/90 backdrop-blur-md border-b border-slate-800/80' : 'bg-[#e0e5ec]/90 backdrop-blur-md border-b border-white/60'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onChangeTab('landing')}>
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-xl ${
            isDark 
              ? 'bg-[#1e2430] text-blue-400 border border-slate-700/60 shadow-[4px_4px_10px_rgba(10,12,16,0.9),-4px_-4px_10px_rgba(32,38,50,0.7)]'
              : 'bg-[#e6ecf5] text-blue-600 border border-white/80 shadow-[4px_4px_10px_rgba(160,174,196,0.65),-4px_-4px_10px_rgba(255,255,255,0.9)]'
          }`}>
            <Cpu className="w-6 h-6 text-blue-500 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500">
                CUEGEN
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                isDark ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-blue-100 text-blue-700 border border-blue-300'
              }`}>
                AI
              </span>
            </div>
            <p className={`text-[10px] tracking-widest font-medium uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Intent Understanding Engine
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-2 p-1.5 rounded-2xl border transition-all">
          <button
            onClick={() => onChangeTab('landing')}
            className={getNeumorphicButtonStyle(isDark, 'primary', activeTab === 'landing')}
          >
            <Sparkles className="w-4 h-4" />
            <span>Overview</span>
          </button>
          <button
            onClick={() => onChangeTab('studio')}
            className={getNeumorphicButtonStyle(isDark, 'accent', activeTab === 'studio')}
          >
            <Layers className="w-4 h-4" />
            <span>Prompt Studio</span>
          </button>
          <button
            onClick={onOpenTemplates}
            className={getNeumorphicButtonStyle(isDark, 'primary', false)}
          >
            <BookOpen className="w-4 h-4 text-purple-400" />
            <span>Templates</span>
          </button>
        </nav>

        {/* Actions & User Control */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* History Button */}
          <button
            onClick={onOpenHistory}
            className={`relative ${getNeumorphicButtonStyle(isDark, 'primary', false)}`}
            title="Saved Prompts History"
          >
            <History className="w-4 h-4 text-indigo-400" />
            <span className="hidden sm:inline">History</span>
            {savedCount > 0 && (
              <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-indigo-500 text-white font-bold">
                {savedCount}
              </span>
            )}
          </button>

          {/* AI Memory Button */}
          <button
            onClick={onOpenMemory}
            className={getNeumorphicButtonStyle(isDark, 'primary', false)}
            title="AI Memory Preferences"
          >
            <Database className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Memory</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className={getNeumorphicButtonStyle(isDark, 'primary', false)}
            title={isDark ? 'Switch to Light Neumorphism' : 'Switch to Dark Neumorphism'}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* User Auth */}
          {user ? (
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
              isDark ? 'bg-[#1e2430] text-slate-200 border-slate-700/60' : 'bg-white text-slate-800 border-slate-200'
            }`}>
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden md:inline max-w-[100px] truncate">{user.name}</span>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className={getNeumorphicButtonStyle(isDark, 'primary', false)}
            >
              <User className="w-4 h-4 text-blue-400" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
