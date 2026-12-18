import React, { useState } from 'react';
import { X, Database, Save, Trash2, Brain, Sparkles, Check } from 'lucide-react';
import { AIMemory } from '../types';
import { getNeumorphicCardStyle, getNeumorphicInsetStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface AIMemoryModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  memory: AIMemory;
  onSaveMemory: (newMemory: AIMemory) => void;
  onClearMemory: () => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export const AIMemoryModal: React.FC<AIMemoryModalProps> = ({
  isOpen,
  isDark,
  onClose,
  memory,
  onSaveMemory,
  onClearMemory,
  onShowToast,
}) => {
  const [formData, setFormData] = useState<AIMemory>(memory);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveMemory(formData);
    onShowToast('AI Memory preferences saved successfully!', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-lg p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)} relative max-h-[90vh] overflow-y-auto`}>
        <button onClick={onClose} className={`absolute top-4 right-4 p-2 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg">
            <Brain className="w-6 h-6" />
          </div>
          <h3 className={`font-heading font-black text-2xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Encrypted AI Memory System
          </h3>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
            Persists brand guidelines, tone, and audience context across all generations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
          <div>
            <label className={`block uppercase font-bold tracking-wider mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              Preferred Writing Style / Tone
            </label>
            <input
              type="text"
              placeholder="e.g. Professional, Persuasive, Technical, Visionary"
              value={formData.writingStyle}
              onChange={(e) => setFormData({ ...formData, writingStyle: e.target.value })}
              className={`w-full px-3.5 py-2.5 ${getNeumorphicInsetStyle(isDark)}`}
            />
          </div>

          <div>
            <label className={`block uppercase font-bold tracking-wider mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              Industry Focus
            </label>
            <input
              type="text"
              placeholder="e.g. B2B SaaS, AI & Technology, E-commerce, Healthcare"
              value={formData.industryFocus}
              onChange={(e) => setFormData({ ...formData, industryFocus: e.target.value })}
              className={`w-full px-3.5 py-2.5 ${getNeumorphicInsetStyle(isDark)}`}
            />
          </div>

          <div>
            <label className={`block uppercase font-bold tracking-wider mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              Target Audience
            </label>
            <input
              type="text"
              placeholder="e.g. CTOs, Founders, Software Engineers, Digital Marketers"
              value={formData.targetAudience}
              onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
              className={`w-full px-3.5 py-2.5 ${getNeumorphicInsetStyle(isDark)}`}
            />
          </div>

          <div>
            <label className={`block uppercase font-bold tracking-wider mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              Brand Colors & Aesthetic
            </label>
            <input
              type="text"
              placeholder="e.g. Electric Blue, Dark Neumorphism, Cyberpunk Neon"
              value={formData.brandColors}
              onChange={(e) => setFormData({ ...formData, brandColors: e.target.value })}
              className={`w-full px-3.5 py-2.5 ${getNeumorphicInsetStyle(isDark)}`}
            />
          </div>

          <div>
            <label className={`block uppercase font-bold tracking-wider mb-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              Custom Permanent Directives
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Always include step-by-step code blocks, avoid passive voice, format outputs as Markdown."
              value={formData.customInstructions}
              onChange={(e) => setFormData({ ...formData, customInstructions: e.target.value })}
              className={`w-full p-3.5 ${getNeumorphicInsetStyle(isDark)}`}
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={onClearMemory}
              className="text-rose-500 hover:underline flex items-center gap-1 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Memory
            </button>

            <button type="submit" className={getNeumorphicButtonStyle(isDark, 'accent')}>
              <Save className="w-4 h-4 text-white" />
              <span>Save AI Memory</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
