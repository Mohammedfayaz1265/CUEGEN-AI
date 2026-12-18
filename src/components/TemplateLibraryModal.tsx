import React, { useState } from 'react';
import { X, Search, Layers, Sparkles, Rocket, Image, Code, Video, Briefcase, BookOpen, ArrowRight } from 'lucide-react';
import { PROMPT_TEMPLATES } from '../data/templates';
import { PromptTemplate } from '../types';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface TemplateLibraryModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  onSelectTemplate: (promptText: string) => void;
}

export const TemplateLibraryModal: React.FC<TemplateLibraryModalProps> = ({
  isOpen,
  isDark,
  onClose,
  onSelectTemplate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Marketing', 'Image', 'Code', 'Video', 'Business', 'Research'];

  const filteredTemplates = PROMPT_TEMPLATES.filter((t) => {
    const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-4xl p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)} relative max-h-[85vh] flex flex-col justify-between`}>
        {/* Close Button */}
        <button onClick={onClose} className={`absolute top-4 right-4 p-2 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
          <X className="w-5 h-5" />
        </button>

        <div>
          <div className="text-center mb-6">
            <h3 className={`font-heading font-black text-2xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Prompt Templates Library
            </h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
              Battle-tested prompt architecture blueprints across 6 key domains.
            </p>
          </div>

          {/* Search & Categories */}
          <div className="space-y-3 mb-6">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search templates (e.g. 'SaaS launch', 'Cyberpunk', 'React')..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 text-xs rounded-xl ${
                  isDark ? 'bg-[#141820] text-slate-100 border border-slate-700 placeholder-slate-400' : 'bg-white text-slate-900 border border-slate-300'
                }`}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={getNeumorphicButtonStyle(isDark, 'primary', selectedCategory === cat)}
                >
                  <span className="text-xs uppercase font-semibold">{cat}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="grid sm:grid-cols-2 gap-4 overflow-y-auto max-h-[420px] pr-1">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                onClick={() => {
                  onSelectTemplate(template.promptText);
                  onClose();
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer group ${
                  isDark ? 'bg-[#141820] border-slate-750 hover:border-blue-500/60' : 'bg-white border-slate-300 hover:border-blue-500/60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">
                    {template.category}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition-colors" />
                </div>

                <h4 className={`font-heading font-bold text-sm mb-1 group-hover:text-blue-400 transition-colors ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {template.title}
                </h4>

                <p className={`text-xs line-clamp-2 mb-3 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                  {template.description}
                </p>

                <div className="flex flex-wrap gap-1">
                  {template.tags.map((tag, i) => (
                    <span key={i} className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
