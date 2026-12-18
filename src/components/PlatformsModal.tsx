import React, { useState } from 'react';
import {
  X,
  Search,
  Sparkles,
  MessageSquare,
  Image as ImageIcon,
  Video,
  Code,
  CheckCircle2,
  Cpu,
  Layers,
  Copy,
  Check,
} from 'lucide-react';
import { AI_PLATFORMS } from '../data/platforms';
import { PlatformCategory } from '../types';
import { getNeumorphicCardStyle, getNeumorphicInsetStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface PlatformsModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  onSelectPlatform?: (platformId: string) => void;
  onShowToast?: (msg: string, type?: 'success' | 'error') => void;
}

export const PlatformsModal: React.FC<PlatformsModalProps> = ({
  isOpen,
  isDark,
  onClose,
  onSelectPlatform,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PlatformCategory | 'all'>('all');
  const [copiedSyntax, setCopiedSyntax] = useState<string | null>(null);

  if (!isOpen) return null;

  const categories: { id: PlatformCategory | 'all'; label: string; icon: any }[] = [
    { id: 'all', label: 'All 18 Platforms', icon: Sparkles },
    { id: 'llm', label: 'LLMs & Reasoning', icon: MessageSquare },
    { id: 'image', label: 'Image Generators', icon: ImageIcon },
    { id: 'video', label: 'Video & Motion', icon: Video },
    { id: 'code', label: 'Code & Dev', icon: Code },
    { id: 'search', label: 'Search & Citations', icon: Search },
  ];

  const filteredPlatforms = AI_PLATFORMS.filter((platform) => {
    const matchesCategory = selectedCategory === 'all' || platform.category === selectedCategory;
    const matchesSearch =
      platform.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      platform.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      platform.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopySyntax = (syntax: string, name: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(syntax);
      setCopiedSyntax(name);
      setTimeout(() => setCopiedSyntax(null), 2000);
      onShowToast?.(`Copied ${name} syntax tags to clipboard!`, 'success');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div
        className={`w-full max-w-4xl max-h-[90vh] flex flex-col p-6 sm:p-8 rounded-3xl ${getNeumorphicCardStyle(
          isDark,
          false
        )} relative overflow-hidden`}
      >
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${
            isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-black hover:bg-slate-200'
          }`}
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6 pr-8">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white mb-2 shadow-md">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className={`font-heading font-black text-2xl sm:text-3xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Supported 18+ AI Platform Ecosystems
          </h3>
          <p className={`text-xs sm:text-sm mt-1 max-w-xl mx-auto ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
            Every AI model operates with distinct syntax and token architectures. CUEGEN AI translates intent into precise native parameters.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="space-y-4 mb-6">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search platforms (e.g. 'Claude', 'Midjourney', 'Cursor', 'Sora')..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 text-sm ${getNeumorphicInsetStyle(isDark)}`}
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={getNeumorphicButtonStyle(isDark, 'primary', isActive)}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-500' : isDark ? 'text-slate-300' : 'text-slate-500'}`} />
                  <span className="text-xs font-semibold">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Platforms Grid (Scrollable) */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
          {filteredPlatforms.map((platform) => (
            <div
              key={platform.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between transition-all duration-200 hover:scale-[1.02] ${
                isDark
                  ? 'bg-[#151922] border-slate-750 hover:border-slate-600'
                  : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-sm'
              }`}
            >
              <div>
                {/* Platform Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm ${
                      isDark ? 'bg-[#141820] text-blue-400 border border-slate-700/60' : 'bg-[#e2e8f0] text-blue-600 border border-white'
                    }`}>
                      {platform.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className={`font-heading font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {platform.name}
                      </h4>
                      <p className={`text-[10px] font-mono ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>{platform.company}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                    {platform.category}
                  </span>
                </div>

                <p className={`text-xs line-clamp-2 mb-3 leading-relaxed ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>
                  {platform.description}
                </p>
              </div>

              {/* Syntax Tag & Action */}
              <div className="pt-2 border-t border-slate-700/20 flex items-center justify-between gap-2">
                <span className={`text-[10px] font-mono truncate max-w-[150px] ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                  Syntax: {platform.syntaxGuide}
                </span>

                <button
                  type="button"
                  onClick={() => handleCopySyntax(platform.syntaxGuide, platform.name)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 transition-colors"
                  title="Copy Platform Syntax"
                >
                  {copiedSyntax === platform.name ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedSyntax === platform.name ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div className={`pt-4 mt-3 border-t flex flex-wrap items-center justify-between text-xs ${
          isDark ? 'border-slate-800 text-slate-200' : 'border-slate-200 text-slate-600'
        }`}>
          <span>
            Displaying <strong>{filteredPlatforms.length}</strong> of 18 tailored AI platform compilers.
          </span>
          <button
            onClick={onClose}
            className="text-blue-500 hover:underline font-bold text-xs"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
};
