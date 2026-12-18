import React, { useState } from 'react';
import { CuegenLogo } from './CuegenLogo';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';
import { Check, Copy, Download, Layers, ShieldCheck, Sparkles, Smartphone, Globe, Palette, Monitor } from 'lucide-react';

interface BrandAssetShowcaseProps {
  isDark: boolean;
  onClose?: () => void;
}

export const BrandAssetShowcase: React.FC<BrandAssetShowcaseProps> = ({ isDark, onClose }) => {
  const [copiedSvg, setCopiedSvg] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'specs' | 'svg'>('preview');

  const rawSvgCode = `<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="2" y="2" width="96" height="96" rx="24" fill="#0f172a" stroke="#4c1d95" stroke-width="1.5"/>
  <path d="M 50 12 A 38 38 0 1 1 16 58" fill="none" stroke="url(#cyan)" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="16" cy="58" r="4" fill="#06b6d4"/>
  <path d="M 82 42 A 34 34 0 0 1 28 82" fill="none" stroke="url(#pink)" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="82" cy="42" r="3.5" fill="#ec4899"/>
  <circle cx="50" cy="50" r="19" fill="#1e1b4b" stroke="#818cf8" stroke-width="2"/>
  <text x="50" y="56" text-anchor="middle" fill="#ffffff" font-size="17" font-weight="900" font-family="sans-serif">FS</text>
</svg>`;

  const handleCopySvg = () => {
    navigator.clipboard.writeText(rawSvgCode);
    setCopiedSvg(true);
    setTimeout(() => setCopiedSvg(false), 2000);
  };

  return (
    <div className={`p-4 sm:p-8 rounded-3xl my-8 max-w-full overflow-hidden ${getNeumorphicCardStyle(isDark, false)}`}>
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-700/30">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-purple-500/20 text-purple-400 border border-purple-500/30">
              Brand Identity System
            </span>
            <span className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>• CUEGEN AI Asset Suite</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-heading font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Adapted & Optimized Brand App Icon
          </h2>
          <p className={`text-xs sm:text-sm mt-1 max-w-2xl ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
            Transformed from original complex grid artwork into a high-contrast, scalable production vector asset engineered for iOS, Android, Web Favicons, and in-app navigation headers.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl border border-slate-700/40 bg-slate-900/40">
          <button
            onClick={() => setActiveTab('preview')}
            className={getNeumorphicButtonStyle(isDark, 'primary', activeTab === 'preview')}
          >
            <Monitor className="w-4 h-4" />
            <span>App Preview</span>
          </button>
          <button
            onClick={() => setActiveTab('specs')}
            className={getNeumorphicButtonStyle(isDark, 'primary', activeTab === 'specs')}
          >
            <Palette className="w-4 h-4" />
            <span>Tokens & Specs</span>
          </button>
          <button
            onClick={() => setActiveTab('svg')}
            className={getNeumorphicButtonStyle(isDark, 'primary', activeTab === 'svg')}
          >
            <Layers className="w-4 h-4" />
            <span>SVG Code</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'preview' && (
        <div className="space-y-8">
          {/* Icon Scale Matrix */}
          <div>
            <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
              <Smartphone className="w-4 h-4 text-cyan-400" />
              Environment & Resolution Scaling Matrix
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* iOS Squircle */}
              <div className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 ${isDark ? 'bg-[#13161c]' : 'bg-[#e0e5ec]'}`}>
                <div className="w-20 h-20 rounded-[22%] bg-gradient-to-br from-purple-950 via-slate-950 to-indigo-950 p-2 shadow-xl border border-purple-500/30 flex items-center justify-center">
                  <CuegenLogo size={64} />
                </div>
                <div>
                  <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-slate-900'}`}>iOS / macOS Squircle</span>
                  <span className={`text-[10px] ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>1024 × 1024px App Store</span>
                </div>
              </div>

              {/* Android Adaptive */}
              <div className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 ${isDark ? 'bg-[#13161c]' : 'bg-[#e0e5ec]'}`}>
                <div className="w-20 h-20 rounded-full bg-slate-900 p-2 shadow-xl border border-cyan-500/30 flex items-center justify-center">
                  <CuegenLogo size={60} />
                </div>
                <div>
                  <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-slate-900'}`}>Android Adaptive Icon</span>
                  <span className={`text-[10px] ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>512 × 512px Circle Clip</span>
                </div>
              </div>

              {/* Web Favicon */}
              <div className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 ${isDark ? 'bg-[#13161c]' : 'bg-[#e0e5ec]'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-900 p-1 flex items-center justify-center border border-slate-700">
                    <CuegenLogo size={24} />
                  </div>
                  <div className="w-5 h-5 rounded bg-slate-900 p-0.5 flex items-center justify-center border border-slate-700">
                    <CuegenLogo size={16} />
                  </div>
                </div>
                <div>
                  <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-slate-900'}`}>Web Favicon & Tab</span>
                  <span className={`text-[10px] ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>32px / 16px Scaled Clarity</span>
                </div>
              </div>

              {/* In-App Header Badge */}
              <div className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 ${isDark ? 'bg-[#13161c]' : 'bg-[#e0e5ec]'}`}>
                <div className="p-2 rounded-xl bg-slate-900/80 border border-purple-500/20">
                  <CuegenLogo size={36} showText={true} isDark={isDark} />
                </div>
                <div>
                  <span className={`text-xs font-bold block ${isDark ? 'text-white' : 'text-slate-900'}`}>Header / Branding</span>
                  <span className={`text-[10px] ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>In-App Navbar Emblem</span>
                </div>
              </div>
            </div>
          </div>

          {/* Core Optimization Highlights */}
          <div className="grid md:grid-cols-3 gap-4 pt-4">
            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#151921] border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-2 font-bold">
                01
              </div>
              <h4 className={`font-bold text-sm mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>Clarity at Micro Scale</h4>
              <p className={`text-xs ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                Removed background noise grids, thin lines, and muddy gradient artifacts so the orbital arcs remain sharp at 16x16px tab sizes.
              </p>
            </div>

            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#151921] border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="w-8 h-8 rounded-lg bg-pink-500/20 text-pink-400 flex items-center justify-center mb-2 font-bold">
                02
              </div>
              <h4 className={`font-bold text-sm mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>Preserved Brand Identity</h4>
              <p className={`text-xs ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                Maintained the core "FS" central monogram, orbital trajectory rings, and vibrant multi-neon node palette from the original design.
              </p>
            </div>

            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#151921] border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center mb-2 font-bold">
                03
              </div>
              <h4 className={`font-bold text-sm mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>Production Vector Specs</h4>
              <p className={`text-xs ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                Engineered as pure SVG code with standardized geometry bounding boxes (`0 0 100 100`) for instantaneous web rendering.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'specs' && (
        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Palette className="w-4 h-4 text-purple-400" />
            Official Brand Design Tokens & Palette
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {/* Color 1 */}
            <div className="p-3 rounded-2xl bg-[#0f172a] border border-slate-800 text-white">
              <div className="w-full h-10 rounded-xl bg-[#2e1065] mb-2 border border-purple-500/40"></div>
              <span className="text-xs font-bold block">Cosmic Violet</span>
              <span className="text-[10px] text-slate-400 font-mono">#2E1065</span>
            </div>

            {/* Color 2 */}
            <div className="p-3 rounded-2xl bg-[#0f172a] border border-slate-800 text-white">
              <div className="w-full h-10 rounded-xl bg-[#06b6d4] mb-2"></div>
              <span className="text-xs font-bold block">Neon Cyan</span>
              <span className="text-[10px] text-slate-400 font-mono">#06B6D4</span>
            </div>

            {/* Color 3 */}
            <div className="p-3 rounded-2xl bg-[#0f172a] border border-slate-800 text-white">
              <div className="w-full h-10 rounded-xl bg-[#ec4899] mb-2"></div>
              <span className="text-xs font-bold block">Electric Magenta</span>
              <span className="text-[10px] text-slate-400 font-mono">#EC4899</span>
            </div>

            {/* Color 4 */}
            <div className="p-3 rounded-2xl bg-[#0f172a] border border-slate-800 text-white">
              <div className="w-full h-10 rounded-xl bg-[#a3e635] mb-2"></div>
              <span className="text-xs font-bold block">Lime Pulse</span>
              <span className="text-[10px] text-slate-400 font-mono">#A3E635</span>
            </div>

            {/* Color 5 */}
            <div className="p-3 rounded-2xl bg-[#0f172a] border border-slate-800 text-white">
              <div className="w-full h-10 rounded-xl bg-[#1e1b4b] mb-2 border border-indigo-400"></div>
              <span className="text-xs font-bold block">Deep Indigo Badge</span>
              <span className="text-[10px] text-slate-400 font-mono">#1E1B4B</span>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border font-mono text-xs ${isDark ? 'bg-[#13161c] border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-800'}`}>
            <h4 className="font-sans font-bold text-sm mb-2 text-purple-400">Typography & Geometry Guidelines</h4>
            <ul className="space-y-1.5 list-disc list-inside text-[11px]">
              <li><strong>Monogram Font:</strong> High-contrast Serif or Bold Geometrical Sans ("FS" centered at 50,56).</li>
              <li><strong>Primary Brand Font:</strong> Plus Jakarta Sans or Inter Black (900 weight) for "CUEGEN AI".</li>
              <li><strong>Corner Radius Rule:</strong> Icon squircle container rx="24" on 100x100 bounding box.</li>
              <li><strong>Minimum Touch Target:</strong> 44px x 44px on mobile viewports.</li>
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'svg' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Production Vector Markup
            </h3>
            <button
              onClick={handleCopySvg}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                copiedSvg ? 'bg-emerald-500 text-white' : getNeumorphicButtonStyle(isDark, 'accent')
              }`}
            >
              {copiedSvg ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSvg ? 'Copied to Clipboard!' : 'Copy SVG Markup'}</span>
            </button>
          </div>

          <pre className={`p-4 rounded-2xl text-xs font-mono overflow-x-auto border ${
            isDark ? 'bg-[#0f131a] text-cyan-300 border-slate-800' : 'bg-slate-900 text-cyan-200 border-slate-800'
          }`}>
            {rawSvgCode}
          </pre>
        </div>
      )}
    </div>
  );
};
