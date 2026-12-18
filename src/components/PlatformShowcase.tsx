import React, { useState } from 'react';
import { AI_PLATFORMS } from '../data/platforms';
import { PlatformCategory } from '../types';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';
import { Sparkles, MessageSquare, Image, Video, Code, Search, CheckCircle } from 'lucide-react';

interface PlatformShowcaseProps {
  isDark: boolean;
  onSelectPlatform?: (platformId: string) => void;
}

export const PlatformShowcase: React.FC<PlatformShowcaseProps> = ({ isDark, onSelectPlatform }) => {
  const [selectedCategory, setSelectedCategory] = useState<PlatformCategory | 'all'>('all');

  const categories: { id: PlatformCategory | 'all'; label: string; icon: any }[] = [
    { id: 'all', label: 'All 18 Platforms', icon: Sparkles },
    { id: 'llm', label: 'LLMs & Reasoning', icon: MessageSquare },
    { id: 'image', label: 'Image Generators', icon: Image },
    { id: 'video', label: 'Video & Animation', icon: Video },
    { id: 'code', label: 'Code & Dev', icon: Code },
    { id: 'search', label: 'Search & Citations', icon: Search },
  ];

  const filteredPlatforms = selectedCategory === 'all'
    ? AI_PLATFORMS
    : AI_PLATFORMS.filter((p) => p.category === selectedCategory);

  return (
    <section id="platforms-section" className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-heading font-black tracking-tight mb-3">
            Supported <span className="text-purple-500">18+ AI Platform Ecosystems</span>
          </h2>
          <p className={`text-base ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Every AI platform speaks a different syntax. CUEGEN AI translates your master prompt into exact native parameters for each model.
          </p>
        </div>

        {/* Category Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={getNeumorphicButtonStyle(isDark, 'primary', isActive)}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-500' : 'text-slate-400'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Platforms Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlatforms.map((platform) => (
            <div
              key={platform.id}
              onClick={() => onSelectPlatform && onSelectPlatform(platform.id)}
              className={`p-5 ${getNeumorphicCardStyle(isDark, true)} cursor-pointer group flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                      isDark ? 'bg-[#141820] text-blue-400 border border-slate-700/60' : 'bg-[#e2e8f0] text-blue-600 border border-white'
                    }`}>
                      {platform.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className={`font-heading font-bold text-base group-hover:text-blue-500 transition-colors ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {platform.name}
                      </h4>
                      <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                        {platform.company}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    platform.category === 'llm'
                      ? 'bg-blue-500/10 text-blue-400'
                      : platform.category === 'image'
                      ? 'bg-pink-500/10 text-pink-400'
                      : platform.category === 'video'
                      ? 'bg-purple-500/10 text-purple-400'
                      : platform.category === 'code'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {platform.category}
                  </span>
                </div>

                <p className={`text-xs leading-relaxed mb-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {platform.description}
                </p>
              </div>

              <div className={`p-2.5 rounded-xl text-[11px] font-mono leading-tight ${
                isDark ? 'bg-[#12161e] text-slate-400 border border-slate-800' : 'bg-[#d8e0ed] text-slate-700 border border-slate-300/60'
              }`}>
                <span className="text-blue-400 font-bold">Syntax: </span>
                {platform.syntaxGuide}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
