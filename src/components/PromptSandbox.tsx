import React, { useState } from 'react';
import { X, Sliders, Copy, Check, Sparkles, ArrowRight } from 'lucide-react';
import { PromptGenerationResult } from '../types';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface PromptSandboxProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  currentResult: PromptGenerationResult | null;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export const PromptSandbox: React.FC<PromptSandboxProps> = ({
  isOpen,
  isDark,
  onClose,
  currentResult,
  onShowToast,
}) => {
  const [variantBText, setVariantBText] = useState(
    currentResult?.masterPrompt.fullRawPrompt
      ? `${currentResult.masterPrompt.fullRawPrompt}\n\n[ADDITIONAL CONSTRAINTS]: Focus heavily on concise bullet points and direct code snippets.`
      : ''
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen || !currentResult) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    onShowToast('Copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-5xl h-[700px] p-6 ${getNeumorphicCardStyle(isDark, false)} flex flex-col justify-between`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/20">
          <div className="flex items-center gap-2">
            <Sliders className="w-6 h-6 text-purple-500" />
            <div>
              <h3 className={`font-heading font-bold text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>
                A/B Prompt Comparison Sandbox
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                Compare Master Prompt variations side-by-side to evaluate prompt structure diffs.
              </p>
            </div>
          </div>
          <button onClick={onClose} className={`p-2 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Side-by-Side Grid */}
        <div className="grid md:grid-cols-2 gap-4 flex-1 my-4 overflow-hidden">
          {/* Variant A */}
          <div className={`p-4 rounded-2xl flex flex-col justify-between ${
            isDark ? 'bg-[#141820] border border-slate-800' : 'bg-[#d8e0ed] border border-slate-300'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-blue-500 font-mono">
                  Variant A (Original Master Prompt)
                </span>
                <button
                  onClick={() => handleCopy(currentResult.masterPrompt.fullRawPrompt, 'var-a')}
                  className={getNeumorphicButtonStyle(isDark, 'primary')}
                >
                  {copiedId === 'var-a' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <pre className={`p-3 rounded-xl text-xs font-mono whitespace-pre-wrap h-[450px] overflow-y-auto ${
                isDark ? 'bg-[#101319] text-blue-300' : 'bg-white text-slate-900'
              }`}>
                {currentResult.masterPrompt.fullRawPrompt}
              </pre>
            </div>
          </div>

          {/* Variant B */}
          <div className={`p-4 rounded-2xl flex flex-col justify-between ${
            isDark ? 'bg-[#141820] border border-slate-800' : 'bg-[#d8e0ed] border border-slate-300'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-purple-500 font-mono">
                  Variant B (Experimental Tuning)
                </span>
                <button
                  onClick={() => handleCopy(variantBText, 'var-b')}
                  className={getNeumorphicButtonStyle(isDark, 'primary')}
                >
                  {copiedId === 'var-b' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <textarea
                value={variantBText}
                onChange={(e) => setVariantBText(e.target.value)}
                className={`w-full p-3 rounded-xl text-xs font-mono whitespace-pre-wrap h-[450px] overflow-y-auto resize-none ${
                  isDark ? 'bg-[#101319] text-purple-300 border border-slate-800' : 'bg-white text-slate-900 border border-slate-300'
                }`}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button onClick={onClose} className={getNeumorphicButtonStyle(isDark, 'accent')}>
            <span>Done Testing</span>
          </button>
        </div>
      </div>
    </div>
  );
};
