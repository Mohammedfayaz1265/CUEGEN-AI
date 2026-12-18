import React, { useState } from 'react';
import { X, Search, Star, Trash2, Calendar, FileText, ArrowRight, Sparkles, Layers, User, Lock } from 'lucide-react';
import { PromptGenerationResult, UserProfile } from '../types';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface SidebarHistoryProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  savedPrompts: PromptGenerationResult[];
  user: UserProfile | null;
  onOpenAuth?: () => void;
  onSelectPrompt: (result: PromptGenerationResult) => void;
  onToggleFavorite: (id: string) => void;
  onDeletePrompt: (id: string) => void;
  onClearAll: () => void;
}

export const SidebarHistory: React.FC<SidebarHistoryProps> = ({
  isOpen,
  isDark,
  onClose,
  savedPrompts,
  user,
  onOpenAuth,
  onSelectPrompt,
  onToggleFavorite,
  onDeletePrompt,
  onClearAll,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  if (!isOpen) return null;

  const filtered = savedPrompts.filter((item) => {
    const matchesSearch =
      item.userQuery.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.masterPrompt.fullRawPrompt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFav = onlyFavorites ? item.isFavorite : true;
    return matchesSearch && matchesFav;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className={`w-screen max-w-md ${isDark ? 'bg-[#181c24] text-slate-100' : 'bg-[#e2e8f0] text-slate-900'} p-6 shadow-2xl flex flex-col justify-between`}>
          {/* Header */}
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/20 mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-500" />
                <h3 className="font-heading font-black text-xl">
                  {user ? `${user.name.split(' ')[0]}'s Prompt Library` : 'Prompt Library'}
                </h3>
              </div>
              <button onClick={onClose} className="p-2 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Guest Banner if not logged in */}
            {!user ? (
              <div className={`p-6 rounded-2xl text-center space-y-4 my-6 border ${
                isDark ? 'bg-[#12161f] border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h4 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    No Personal History (Guest Mode)
                  </h4>
                  <p className={`text-xs mt-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    To protect user privacy, prompt chat history is only visible to logged-in users. Please log in to view your saved prompt history.
                  </p>
                </div>
                {onOpenAuth && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:from-blue-500 hover:to-indigo-500 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    <span>Login / Sign Up</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Search & Favorites Toggle */}
                <div className="space-y-3 mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search your saved prompts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl ${
                        isDark ? 'bg-[#141820] text-slate-200 border border-slate-800' : 'bg-white text-slate-900 border border-slate-300'
                      }`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold">
                    <button
                      onClick={() => setOnlyFavorites((prev) => !prev)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${
                        onlyFavorites
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                          : isDark
                          ? 'bg-[#141820] text-slate-400 border-slate-800'
                          : 'bg-white text-slate-600 border-slate-300'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-400 text-amber-400' : ''}`} />
                      <span>Starred Only</span>
                    </button>

                    {savedPrompts.length > 0 && (
                      <button
                        onClick={onClearAll}
                        className="text-rose-500 hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Clear History
                      </button>
                    )}
                  </div>
                </div>

                {/* List */}
                <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-220px)] pr-1">
                  {filtered.length === 0 ? (
                    <div className="text-center py-12 text-xs text-slate-400">
                      You have no saved prompts in your history yet.
                    </div>
                  ) : (
                    filtered.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isDark
                            ? 'bg-[#141820] border-slate-800 hover:border-blue-500/50'
                            : 'bg-white border-slate-300 hover:border-blue-500/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-mono text-blue-400 font-bold flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(item.timestamp).toLocaleDateString()}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavorite(item.id);
                              }}
                              className="p-1 text-slate-400 hover:text-amber-400"
                            >
                              <Star className={`w-3.5 h-3.5 ${item.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeletePrompt(item.id);
                              }}
                              className="p-1 text-slate-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p
                          onClick={() => {
                            onSelectPrompt(item);
                            onClose();
                          }}
                          className={`text-xs font-medium line-clamp-2 hover:text-blue-400 transition-colors ${
                            isDark ? 'text-slate-100' : 'text-slate-800'
                          }`}
                        >
                          "{item.userQuery}"
                        </p>

                        <div className={`mt-2 flex items-center justify-between text-[10px] font-mono ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                          <span>Score: {item.quality.overallScore}%</span>
                          <span className="text-emerald-400 font-bold">18 Platforms</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
