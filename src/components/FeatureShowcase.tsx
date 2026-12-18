import React from 'react';
import { Cpu, Layers, Sparkles, ShieldCheck, Database, Mic, FileText, Share2, Check, Zap } from 'lucide-react';
import { getNeumorphicCardStyle } from '../utils/neumorphicStyles';

interface FeatureShowcaseProps {
  isDark: boolean;
}

export const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({ isDark }) => {
  const features = [
    {
      icon: Cpu,
      title: 'Intent Understanding Engine',
      description: 'Unlike basic text rewriters, CUEGEN AI analyzes underlying user goals, domain context, and target parameters before constructing prompts.',
      tag: 'Core Intelligence'
    },
    {
      icon: Layers,
      title: '18 Platform Synthesizers',
      description: 'Generates tailored prompts for ChatGPT, Claude, Gemini, DeepSeek, Grok, Midjourney, FLUX, Stable Diffusion, Sora, Veo, Perplexity, and 7 more.',
      tag: 'Universal AI'
    },
    {
      icon: ShieldCheck,
      title: '6-Dimension Quality Audit',
      description: 'Scores prompts on Clarity, Completeness, Specificity, Creativity, Compatibility, and Constraints with automated self-refinement.',
      tag: 'Quality Engine'
    },
    {
      icon: FileText,
      title: 'Multimodal File Ingestion',
      description: 'Upload PDFs, Word docs, code files, diagrams, or audio recordings. CUEGEN extracts key context and embeds it seamlessly.',
      tag: 'Multimodal Context'
    },
    {
      icon: Mic,
      title: 'Real-Time Voice Dictation',
      description: 'Speak your thoughts directly into the studio. CUEGEN captures voice notes and converts spoken ideas into structured master prompts.',
      tag: 'Speech-to-Prompt'
    },
    {
      icon: Database,
      title: 'Encrypted AI Memory System',
      description: 'Remembers your writing preferences, brand guidelines, target demographics, and preferred platforms across sessions.',
      tag: 'Personalized Memory'
    }
  ];

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-heading font-black tracking-tight mb-4">
            Engineered for <span className="text-blue-500">Unmatched Prompt Quality</span>
          </h2>
          <p className={`text-base sm:text-lg ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Most users know what they want but lack platform syntax expertise. CUEGEN AI bridges this gap with structured prompt engineering.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className={`p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, true)} flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    isDark ? 'bg-[#151921] text-blue-400 border border-slate-700/60' : 'bg-[#e2e8f0] text-blue-600 border border-white'
                  }`}>
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                    isDark ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {feature.tag}
                  </span>
                </div>

                <h3 className={`font-heading font-bold text-xl mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {feature.title}
                </h3>

                <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                  {feature.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-700/20 flex items-center text-xs font-semibold text-blue-500 gap-1.5">
                <Check className="w-4 h-4" /> Production Ready Output
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
