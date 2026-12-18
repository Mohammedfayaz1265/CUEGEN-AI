import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Printer,
  Sparkles,
  Layers,
  ShieldCheck,
  Cpu,
  FileText,
  Code,
  MessageSquare,
  RefreshCw,
  Share2,
  Sliders,
  Flame,
  AlertCircle,
  HelpCircle,
  Star,
  ExternalLink,
} from 'lucide-react';
import { PromptGenerationResult, PlatformCategory, PlatformPrompt } from '../types';
import { AI_PLATFORMS } from '../data/platforms';
import { getNeumorphicCardStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface OutputPanelProps {
  isDark: boolean;
  result: PromptGenerationResult;
  onRefine: (instruction: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenAssistant: () => void;
  onOpenSandbox: () => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({
  isDark,
  result,
  onRefine,
  onToggleFavorite,
  onOpenAssistant,
  onOpenSandbox,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<'master' | 'platforms' | 'report' | 'improvements'>('master');
  const [platformCategoryFilter, setPlatformCategoryFilter] = useState<PlatformCategory | 'all'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [refineText, setRefineText] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  // Copy helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    onShowToast('Copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Download Word (.doc) file
  const handleDownloadWord = () => {
    const content = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><title>CUEGEN AI Master Prompt</title></head>
      <body>
        <h1>CUEGEN AI - Master Prompt Report</h1>
        <p><strong>Query:</strong> ${result.userQuery}</p>
        <hr/>
        <h2>Master Prompt</h2>
        <pre>${result.masterPrompt.fullRawPrompt}</pre>
        <h2>Quality Score: ${result.quality.overallScore}%</h2>
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff', content], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cuegen-master-prompt-${Date.now()}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Word document downloaded!', 'success');
  };

  // Download PDF / Print
  const handlePrintPDF = () => {
    window.print();
  };

  // Export JSON or Markdown
  const handleExportMarkdown = () => {
    let md = `# CUEGEN AI Master Prompt Report\n\n`;
    md += `**Query:** ${result.userQuery}\n`;
    md += `**Overall Score:** ${result.quality.overallScore}%\n\n`;
    md += `## Master Prompt\n\`\`\`markdown\n${result.masterPrompt.fullRawPrompt}\n\`\`\`\n\n`;
    md += `## Platform Prompts\n`;
    (Object.values(result.platformPrompts || {}) as PlatformPrompt[]).forEach((p: PlatformPrompt) => {
      md += `### ${p.platformName}\n\`\`\`\n${p.formattedPrompt}\n\`\`\`\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cuegen-prompt-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Markdown file exported!', 'success');
  };

  const handleRefineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineText.trim()) return;
    setIsRefining(true);
    await onRefine(refineText);
    setRefineText('');
    setIsRefining(false);
  };

  const platformList: PlatformPrompt[] = Object.values(result.platformPrompts || {});
  const filteredPlatforms = platformCategoryFilter === 'all'
    ? platformList
    : platformList.filter((p) => p.category === platformCategoryFilter);

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">
      {/* Top Banner & Quick Controls */}
      <div className={`p-6 ${getNeumorphicCardStyle(isDark, false)} flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
            <Flame className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`font-heading font-black text-xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Generated Master Prompt
              </h3>
              <button
                onClick={() => onToggleFavorite(result.id)}
                className={`p-1.5 rounded-lg transition-colors ${
                  result.isFavorite ? 'text-amber-400' : 'text-slate-400 hover:text-amber-400'
                }`}
                title="Star Prompt"
              >
                <Star className={`w-5 h-5 ${result.isFavorite ? 'fill-amber-400' : ''}`} />
              </button>
            </div>
            <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Intent Score: <strong className="text-emerald-400 font-bold">{result.quality.overallScore}%</strong> • 18 Platform Compilations Ready
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenAssistant}
            className={getNeumorphicButtonStyle(isDark, 'primary')}
          >
            <MessageSquare className="w-4 h-4 text-blue-400" />
            <span>AI Advisor</span>
          </button>

          <button
            onClick={onOpenSandbox}
            className={getNeumorphicButtonStyle(isDark, 'primary')}
          >
            <Sliders className="w-4 h-4 text-purple-400" />
            <span>A/B Sandbox</span>
          </button>

          <button
            onClick={handleDownloadWord}
            className={getNeumorphicButtonStyle(isDark, 'primary')}
            title="Download Word File"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">.DOC</span>
          </button>

          <button
            onClick={handleExportMarkdown}
            className={getNeumorphicButtonStyle(isDark, 'primary')}
            title="Export Markdown File"
          >
            <FileText className="w-4 h-4 text-indigo-400" />
            <span className="hidden sm:inline">.MD</span>
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-700/20 pb-2">
        {[
          { id: 'master', label: 'Master Prompt', icon: Sparkles },
          { id: 'platforms', label: `18 Platform Versions (${platformList.length})`, icon: Layers },
          { id: 'report', label: 'Quality Audit Report', icon: ShieldCheck },
          { id: 'improvements', label: 'Intent & Gap Analysis', icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={getNeumorphicButtonStyle(isDark, 'primary', isActive)}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : isDark ? 'text-slate-300' : 'text-slate-600'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Master Prompt */}
      {activeTab === 'master' && (
        <div className="space-y-6">
          <div className={`p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)} relative`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/20 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold font-mono tracking-wider text-blue-400">
                  Universal Structured Architecture
                </span>
              </div>
              <button
                onClick={() => handleCopy(result.masterPrompt.fullRawPrompt, 'master')}
                className={getNeumorphicButtonStyle(isDark, 'accent')}
              >
                {copiedId === 'master' ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-white" />
                    <span>Copy Master Prompt</span>
                  </>
                )}
              </button>
            </div>

            {/* Structured Sections */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className={`p-4 rounded-xl text-xs font-mono ${
                isDark ? 'bg-[#13161c] border border-slate-800/80 shadow-[inset_5px_5px_10px_#0a0c0f,inset_-5px_-5px_10px_#1c2029]' : 'bg-[#e0e5ec] text-[#44475a] border border-[#a3b1c6]/30 shadow-[inset_5px_5px_10px_#a3b1c6,inset_-5px_-5px_10px_#ffffff]'
              }`}>
                <span className="text-blue-400 font-bold block mb-1">[ROLE SPECIFICATION]</span>
                <p className={isDark ? 'text-slate-200' : 'text-[#44475a]'}>{result.masterPrompt.role}</p>
              </div>

              <div className={`p-4 rounded-xl text-xs font-mono ${
                isDark ? 'bg-[#13161c] border border-slate-800/80 shadow-[inset_5px_5px_10px_#0a0c0f,inset_-5px_-5px_10px_#1c2029]' : 'bg-[#e0e5ec] text-[#44475a] border border-[#a3b1c6]/30 shadow-[inset_5px_5px_10px_#a3b1c6,inset_-5px_-5px_10px_#ffffff]'
              }`}>
                <span className="text-purple-400 font-bold block mb-1">[CONTEXT & GOALS]</span>
                <p className={isDark ? 'text-slate-200' : 'text-[#44475a]'}>{result.masterPrompt.context}</p>
              </div>
            </div>

            {/* Raw Full Master Prompt Box */}
            <div className="relative">
              <pre className={`p-5 rounded-2xl text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto ${
                isDark
                  ? 'bg-[#12161e] text-blue-200 border border-slate-800/80 shadow-[inset_6px_6px_12px_#0a0c0f,inset_-6px_-6px_12px_#1c2029]'
                  : 'bg-[#e0e5ec] text-[#44475a] border border-[#a3b1c6]/40 shadow-[inset_6px_6px_12px_#a3b1c6,inset_-6px_-6px_12px_#ffffff]'
              }`}>
                {result.masterPrompt.fullRawPrompt}
              </pre>
            </div>
          </div>

          {/* Quick Refine Bar */}
          <div className={`p-5 ${getNeumorphicCardStyle(isDark, false)}`}>
            <h4 className={`font-heading font-bold text-sm mb-2 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <RefreshCw className="w-4 h-4 text-blue-400" />
              Quick Refine Master Prompt
            </h4>
            <form onSubmit={handleRefineSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. 'Make tone more formal', 'Add negative constraints', 'Shorten code comments'..."
                value={refineText}
                onChange={(e) => setRefineText(e.target.value)}
                disabled={isRefining}
                className={`flex-1 px-4 py-2 text-xs ${getNeumorphicButtonStyle(isDark, 'primary')}`}
              />
              <button
                type="submit"
                disabled={!refineText.trim() || isRefining}
                className={getNeumorphicButtonStyle(isDark, 'accent')}
              >
                {isRefining ? 'Refining...' : 'Apply Refinement'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: 18 Platform Grid */}
      {activeTab === 'platforms' && (
        <div className="space-y-6">
          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['all', 'llm', 'image', 'video', 'code', 'search'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setPlatformCategoryFilter(cat)}
                  className={getNeumorphicButtonStyle(isDark, 'primary', platformCategoryFilter === cat)}
                >
                  <span className="uppercase text-xs">{cat}</span>
                </button>
              ))}
            </div>
            <span className={`text-xs font-mono font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Showing {filteredPlatforms.length} platform prompts
            </span>
          </div>

          {/* Platforms Cards Grid */}
          <div className="grid md:grid-cols-2 gap-5">
            {filteredPlatforms.map((p) => {
              const meta = AI_PLATFORMS.find((item) => item.id === p.platformId);
              return (
                <div
                  key={p.platformId}
                  className={`p-5 ${getNeumorphicCardStyle(isDark, false)} flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-700/20">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-xs">
                          {p.platformName.charAt(0)}
                        </div>
                        <div>
                          <h4 className={`font-heading font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {p.platformName}
                          </h4>
                          <span className={`text-[10px] uppercase font-mono font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                            {p.category}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleCopy(p.formattedPrompt, p.platformId)}
                        className={getNeumorphicButtonStyle(isDark, 'primary')}
                        title="Copy Prompt"
                      >
                        {copiedId === p.platformId ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className={`w-4 h-4 ${isDark ? 'text-slate-300' : 'text-slate-500'}`} />
                        )}
                      </button>
                    </div>

                    <pre className={`p-3.5 rounded-xl text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto ${
                      isDark ? 'bg-[#12161e] text-slate-100 border border-slate-800' : 'bg-white text-slate-800 border border-slate-200'
                    }`}>
                      {p.formattedPrompt}
                    </pre>
                  </div>

                  <div className={`mt-3 pt-2 text-[11px] font-mono flex items-center justify-between ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                    <span>{p.tuningExplanation}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Quality Audit Report */}
      {activeTab === 'report' && (
        <div className={`p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)} space-y-6`}>
          <div className="flex items-center justify-between pb-4 border-b border-slate-700/20">
            <div>
              <h3 className={`font-heading font-black text-2xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
                6-Dimension Quality Score
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                Evaluated by CUEGEN Prompt Engineering Neural Heuristics.
              </p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-black font-heading text-emerald-400">
                {result.quality.overallScore}%
              </span>
              <p className={`text-[10px] uppercase tracking-wider font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>Overall Score</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { label: 'Clarity & Precision', score: result.quality.clarity },
              { label: 'Context Completeness', score: result.quality.completeness },
              { label: 'Constraint Specificity', score: result.quality.specificity },
              { label: 'Creative Depth', score: result.quality.creativity },
              { label: 'Platform Compatibility', score: result.quality.compatibility },
              { label: 'Safety & Boundaries', score: result.quality.constraints },
            ].map((metric, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className={isDark ? 'text-slate-100' : 'text-slate-700'}>{metric.label}</span>
                  <span className="text-blue-400 font-mono">{metric.score}%</span>
                </div>
                <div className={`w-full h-3 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${metric.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Intent & Gap Analysis */}
      {activeTab === 'improvements' && (
        <div className={`p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)} space-y-6`}>
          <div className="pb-4 border-b border-slate-700/20">
            <h3 className={`font-heading font-black text-2xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Deep Intent & Gap Discovery
            </h3>
            <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Hidden requirements detected by CUEGEN Intent Understanding Engine.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className={`p-4 rounded-xl text-xs ${isDark ? 'bg-[#141820] border border-slate-800' : 'bg-[#d8e0ed]'}`}>
              <span className={`font-bold block uppercase mb-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Content Type</span>
              <span className="text-blue-400 font-mono font-bold uppercase">{result.intent.contentType}</span>
            </div>
            <div className={`p-4 rounded-xl text-xs ${isDark ? 'bg-[#141820] border border-slate-800' : 'bg-[#d8e0ed]'}`}>
              <span className={`font-bold block uppercase mb-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Tone Analysis</span>
              <span className="text-purple-400 font-mono font-bold uppercase">{result.intent.tone}</span>
            </div>
            <div className={`p-4 rounded-xl text-xs ${isDark ? 'bg-[#141820] border border-slate-800' : 'bg-[#d8e0ed]'}`}>
              <span className={`font-bold block uppercase mb-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Primary Goal</span>
              <span className="text-emerald-400 font-mono font-bold truncate block">{result.intent.primaryGoal}</span>
            </div>
          </div>

          {/* Suggested Improvements List */}
          <div className="space-y-3">
            <h4 className={`font-heading font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Actionable Gap Enhancements
            </h4>
            {result.suggestedImprovements?.map((imp, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                  isDark ? 'bg-[#151921] border-slate-750 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>{imp}</span>
                </div>
                <button
                  onClick={() => onRefine(`Incorporate improvement: ${imp}`)}
                  className={getNeumorphicButtonStyle(isDark, 'primary')}
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  <span>Apply</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
