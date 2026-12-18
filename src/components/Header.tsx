import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Sun,
  Moon,
  User,
  Layers,
  LogOut,
  ChevronDown,
  Mail,
  Phone,
  ShieldCheck,
  PanelLeft,
} from 'lucide-react';
import { CuegenLogo } from './CuegenLogo';
import { UserProfile } from '../types';
import { getNeumorphicButtonStyle, getNeumorphicCardStyle } from '../utils/neumorphicStyles';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
  activeTab: 'landing' | 'studio';
  onChangeTab: (tab: 'landing' | 'studio') => void;
}

export const Header: React.FC<HeaderProps> = ({
  isDark,
  onToggleTheme,
  user,
  onOpenAuth,
  onLogout,
  onToggleSidebar,
  activeTab,
  onChangeTab,
}) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full max-w-full transition-colors duration-200 ${
        isDark
          ? 'bg-[#141820]/90 backdrop-blur-md border-b border-slate-800/80'
          : 'bg-[#e2e8f2]/90 backdrop-blur-md border-b border-white/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
        {/* Left Section: Sidebar Toggle & Brand Logo */}
        <div className="flex items-center gap-3">
          {/* Interactive Sidebar Trigger Button */}
          <button
            onClick={onToggleSidebar}
            className={`p-2.5 rounded-xl border transition-all duration-150 flex items-center justify-center ${
              isDark
                ? 'bg-[#1a1f28] hover:bg-[#232936] text-slate-300 hover:text-white border-slate-700/80 shadow-[3px_3px_8px_#0b0e13,-3px_-3px_8px_#232b39] active:scale-95'
                : 'bg-[#e2e8f2] hover:bg-white text-slate-700 hover:text-black border-white/80 shadow-[3px_3px_8px_#bcc7d6,-3px_-3px_8px_#ffffff] active:scale-95'
            }`}
            title="Open navigation sidebar"
            aria-label="Toggle navigation sidebar"
          >
            <PanelLeft className="w-5 h-5 text-blue-500" />
          </button>

          {/* Main Logo & Home Link */}
          <div className="cursor-pointer" onClick={() => onChangeTab('landing')}>
            <CuegenLogo size={38} showText={true} isDark={isDark} />
          </div>
        </div>

        {/* Center: Clean uncluttered Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-2 p-1 rounded-2xl border transition-all">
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
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className={getNeumorphicButtonStyle(isDark, 'primary', false)}
            title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
            aria-label="Toggle color theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* User Auth Profile / Login Menu */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all duration-150 ${
                  isDark
                    ? 'bg-[#1a1f28] hover:bg-[#222834] text-slate-200 border-slate-700/80 shadow-[3px_3px_8px_#0b0e13,-3px_-3px_8px_#232b39]'
                    : 'bg-[#e2e8f2] hover:bg-white text-slate-800 border-white/80 shadow-[3px_3px_8px_#bcc7d6,-3px_-3px_8px_#ffffff]'
                }`}
                title="Account Menu"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-blue-400/40"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-extrabold shadow-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isProfileMenuOpen ? 'rotate-180 text-blue-400' : 'text-slate-400'
                  }`}
                />
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-72 max-w-[calc(100vw-24px)] p-4 rounded-2xl shadow-2xl z-50 border animate-fadeIn ${getNeumorphicCardStyle(
                    isDark,
                    false
                  )}`}
                >
                  <div className="flex items-center gap-3 pb-3 mb-3 border-b border-slate-700/40">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-blue-500 shadow-md"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-base shadow-md">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="overflow-hidden">
                      <h4 className={`font-heading font-bold text-sm truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {user.name}
                      </h4>
                      <div className={`flex items-center gap-1 text-[11px] truncate mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        <Mail className={`w-3 h-3 flex-shrink-0 ${isDark ? 'text-slate-300' : 'text-slate-400'}`} />
                        <span className="truncate">{user.email}</span>
                      </div>
                      {user.phone && (
                        <div className={`flex items-center gap-1 text-[11px] truncate mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          <Phone className={`w-3 h-3 flex-shrink-0 ${isDark ? 'text-slate-300' : 'text-slate-400'}`} />
                          <span className="truncate">{user.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className={`px-3 py-2 rounded-xl mb-3 flex items-center gap-2 text-[11px] ${
                      isDark
                        ? 'bg-[#13161c] text-emerald-400 border border-emerald-500/30'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                    <span>Firebase Auth Synced</span>
                  </div>

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      onLogout();
                    }}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                      isDark
                        ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 active:scale-95'
                        : 'bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 active:scale-95'
                    }`}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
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
