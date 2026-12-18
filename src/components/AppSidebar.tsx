import React from 'react';
import {
  Plus,
  History as HistoryIcon,
  BookOpen,
  Layers,
  MessageSquare,
  X,
  User,
  LogOut,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Search,
  Cpu,
} from 'lucide-react';
import { CuegenLogo } from './CuegenLogo';
import { PromptGenerationResult, UserProfile } from '../types';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface AppSidebarProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onOpenHistory: () => void;
  onOpenTemplates: () => void;
  onOpenPlatforms: () => void;
  onOpenFeedback: () => void;
  recentPrompts: PromptGenerationResult[];
  onSelectPrompt: (prompt: PromptGenerationResult) => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  isOpen,
  isDark,
  onClose,
  onNewChat,
  onOpenHistory,
  onOpenTemplates,
  onOpenPlatforms,
  onOpenFeedback,
  recentPrompts,
  onSelectPrompt,
  user,
  onOpenAuth,
  onLogout,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex animate-fadeIn">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-out Sidebar container */}
      <aside
        className={`relative z-10 w-72 sm:w-80 h-full flex flex-col justify-between p-4 shadow-2xl transition-all duration-300 ${
          isDark
            ? 'bg-[#151922] text-slate-100 border-r border-slate-800'
            : 'bg-[#e4ebf5] text-slate-800 border-r border-slate-300'
        }`}
      >
        {/* Top Section */}
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {/* Header & Close Button */}
          <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-700/20">
            <div className="flex items-center gap-2">
              <CuegenLogo size={32} showText={true} isDark={isDark} />
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors ${
                isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-black hover:bg-slate-200'
              }`}
              title="Close sidebar"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Primary Action: + New Chat */}
          <div className="py-2">
            <button
              onClick={() => {
                onNewChat();
                onClose();
              }}
              className={`w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl font-bold text-sm transition-all duration-150 shadow-md ${
                isDark
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_4px_14px_rgba(37,99,235,0.4)] active:scale-[0.98]'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-[0_4px_14px_rgba(37,99,235,0.3)] active:scale-[0.98]'
              }`}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Chat</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="mt-3 space-y-1.5 font-medium text-xs">
            {/* History Link */}
            <button
              onClick={() => {
                onOpenHistory();
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                isDark
                  ? 'hover:bg-[#1e2430] text-slate-200 hover:text-white'
                  : 'hover:bg-slate-200/80 text-slate-700 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <HistoryIcon className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold text-sm">History</span>
              </div>
              {recentPrompts.length > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400">
                  {recentPrompts.length}
                </span>
              )}
            </button>

            {/* Explore Templates Link */}
            <button
              onClick={() => {
                onOpenTemplates();
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                isDark
                  ? 'hover:bg-[#1e2430] text-slate-200 hover:text-white'
                  : 'hover:bg-slate-200/80 text-slate-700 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-purple-400" />
                <span className="font-semibold text-sm">Explore Templates</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Supported 18+ AI Platform Ecosystems Link */}
            <button
              onClick={() => {
                onOpenPlatforms();
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                isDark
                  ? 'hover:bg-[#1e2430] text-slate-200 hover:text-white'
                  : 'hover:bg-slate-200/80 text-slate-700 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-sm">18+ AI Platform Ecosystems</span>
              </div>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
                18 Models
              </span>
            </button>

            {/* Feedback Section Link */}
            <button
              onClick={() => {
                onOpenFeedback();
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                isDark
                  ? 'hover:bg-[#1e2430] text-slate-200 hover:text-white'
                  : 'hover:bg-slate-200/80 text-slate-700 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span className="font-semibold text-sm">Feedback Section</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </nav>

          {/* Recent Prompts List (Matching reference screenshot) */}
          <div className="mt-5 flex-1 min-h-0 flex flex-col">
            <div className={`flex items-center justify-between px-2 pb-2 text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
              <span>Recent Prompts</span>
              <button
                onClick={() => {
                  onOpenHistory();
                  onClose();
                }}
                className="hover:underline text-[10px] text-blue-400 font-semibold"
              >
                View all
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
              {recentPrompts.length > 0 ? (
                recentPrompts.slice(0, 8).map((prompt) => (
                  <button
                    key={prompt.id}
                    onClick={() => {
                      onSelectPrompt(prompt);
                      onClose();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs truncate transition-all ${
                      isDark
                        ? 'text-slate-200 hover:bg-[#1e2430] hover:text-white'
                        : 'text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                    title={prompt.userQuery}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3 h-3 text-blue-400 flex-shrink-0" />
                      <span className="truncate">{prompt.userQuery || 'Untitled Prompt'}</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className={`p-4 text-center text-xs italic ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  No recent prompts yet. Start creating!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom User Profile Section (Matching reference image bottom left pill) */}
        <div className="pt-3 border-t border-slate-700/30">
          {user ? (
            <div
              className={`flex items-center justify-between p-2.5 rounded-xl border ${
                isDark ? 'bg-[#181d27] border-slate-800' : 'bg-slate-200/70 border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-blue-400/40"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-black shadow-sm flex-shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="overflow-hidden">
                  <p className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {user.name}
                  </p>
                  <p className={`text-[10px] truncate ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>{user.email}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  isDark ? 'text-slate-300 hover:text-rose-400' : 'text-slate-500 hover:text-rose-600'
                }`}
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                onOpenAuth();
                onClose();
              }}
              className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                isDark
                  ? 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Sign In / Create Account</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};
