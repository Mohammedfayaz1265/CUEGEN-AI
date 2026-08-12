import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { LandingHero } from './components/LandingHero';
import { FeatureShowcase } from './components/FeatureShowcase';
import { PlatformShowcase } from './components/PlatformShowcase';
import { PromptStudio } from './components/PromptStudio';
import { OutputPanel } from './components/OutputPanel';
import { AuthModal } from './components/AuthModal';
import { AIMemoryModal } from './components/AIMemoryModal';
import { SidebarHistory } from './components/SidebarHistory';
import { TemplateLibraryModal } from './components/TemplateLibraryModal';
import { PromptAssistantChat } from './components/PromptAssistantChat';
import { PromptSandbox } from './components/PromptSandbox';
import { VideoModal } from './components/VideoModal';
import { Toast } from './components/Toast';
import { UserProfile, AIMemory, PromptGenerationResult, AttachedFile } from './types';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'landing' | 'studio'>('landing');

  // User Auth State
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('cuegen_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Prompt Generator State
  const [userQuery, setUserQuery] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [currentResult, setCurrentResult] = useState<PromptGenerationResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState(0);

  // Saved Prompts History State
  const [savedPrompts, setSavedPrompts] = useState<PromptGenerationResult[]>(() => {
    const saved = localStorage.getItem('cuegen_history');
    return saved ? JSON.parse(saved) : [];
  });

  // AI Memory System State
  const [userMemory, setUserMemory] = useState<AIMemory>(() => {
    const saved = localStorage.getItem('cuegen_memory');
    return saved
      ? JSON.parse(saved)
      : {
          writingStyle: 'Professional & Direct',
          brandColors: 'Electric Blue & Dark Neumorphism',
          targetAudience: 'Tech Founders, Marketers, Developers',
          industryFocus: 'Artificial Intelligence & SaaS',
          preferredPlatforms: ['chatgpt', 'claude', 'midjourney'],
          outputFormatPreference: 'Markdown with Code Blocks',
          customInstructions: 'Focus on production-ready prompts with explicit constraints.',
        };
  });

  // Modals & Drawers State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  // Toast Notification State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('cuegen_history', JSON.stringify(savedPrompts));
  }, [savedPrompts]);

  useEffect(() => {
    localStorage.setItem('cuegen_memory', JSON.stringify(userMemory));
  }, [userMemory]);

  // Primary Prompt Generation Handler
  const handleGeneratePrompt = async () => {
    if (!userQuery.trim()) {
      showToast('Please enter an idea or prompt request.', 'error');
      return;
    }

    setIsGenerating(true);
    setGenerationStage(1);

    // Stage progress ticker simulation
    const stageInterval = setInterval(() => {
      setGenerationStage((prev) => {
        if (prev < 4) return prev + 1;
        return prev;
      });
    }, 900);

    try {
      const response = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery,
          attachedFiles,
          userMemory,
        }),
      });

      clearInterval(stageInterval);
      setGenerationStage(5);

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate prompt');
      }

      const newResult: PromptGenerationResult = data;
      setCurrentResult(newResult);
      setSavedPrompts((prev) => [newResult, ...prev]);

      setActiveTab('studio');
      showToast('Master Prompt generated successfully across 18 platforms!', 'success');
    } catch (err: any) {
      clearInterval(stageInterval);
      showToast(err.message || 'Error generating prompt. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
      setGenerationStage(0);
    }
  };

  // Handle Prompt Refinement
  const handleRefinePrompt = async (instruction: string) => {
    if (!currentResult) return;
    try {
      showToast('Refining Master Prompt...', 'success');
      const response = await fetch('/api/refine-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentResult,
          instruction,
        }),
      });

      const updated = await response.json();
      if (!response.ok) throw new Error(updated.error || 'Refinement failed');

      setCurrentResult(updated);
      setSavedPrompts((prev) => [updated, ...prev.filter((p) => p.id !== currentResult.id)]);
      showToast('Prompt refined successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to refine prompt.', 'error');
    }
  };

  // Toggle Star / Favorite
  const handleToggleFavorite = (id: string) => {
    setSavedPrompts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item))
    );
    if (currentResult && currentResult.id === id) {
      setCurrentResult((prev) => (prev ? { ...prev, isFavorite: !prev.isFavorite } : null));
    }
  };

  // Delete Saved Prompt
  const handleDeletePrompt = (id: string) => {
    setSavedPrompts((prev) => prev.filter((p) => p.id !== id));
    if (currentResult && currentResult.id === id) {
      setCurrentResult(null);
    }
    showToast('Prompt deleted from library.', 'success');
  };

  // Clear History
  const handleClearHistory = () => {
    setSavedPrompts([]);
    showToast('Prompt library history cleared.', 'success');
  };

  return (
    <div className={`min-h-screen font-body transition-colors duration-200 ${
      isDark ? 'bg-[#171b22] text-slate-100' : 'bg-[#e0e5ec] text-[#44475a]'
    }`}>
      {/* Header Bar */}
      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenMemory={() => setIsMemoryOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenTemplates={() => setIsTemplatesOpen(true)}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        savedCount={savedPrompts.length}
      />

      {/* Main Content Area */}
      <main className="pb-20">
        {activeTab === 'landing' ? (
          <>
            <LandingHero
              isDark={isDark}
              onStartGenerator={() => setActiveTab('studio')}
              onOpenVideo={() => setIsVideoOpen(true)}
              onOpenTemplates={() => setIsTemplatesOpen(true)}
            />
            <FeatureShowcase isDark={isDark} />
            <PlatformShowcase isDark={isDark} onSelectPlatform={() => setActiveTab('studio')} />
          </>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
            {/* Studio Input Area */}
            <PromptStudio
              isDark={isDark}
              userQuery={userQuery}
              setUserQuery={setUserQuery}
              attachedFiles={attachedFiles}
              setAttachedFiles={setAttachedFiles}
              isGenerating={isGenerating}
              generationStage={generationStage}
              onGenerate={handleGeneratePrompt}
              userMemory={userMemory}
              onOpenTemplates={() => setIsTemplatesOpen(true)}
              onShowToast={showToast}
            />

            {/* Generated Output Panel */}
            {currentResult && (
              <OutputPanel
                isDark={isDark}
                result={currentResult}
                onRefine={handleRefinePrompt}
                onToggleFavorite={handleToggleFavorite}
                onOpenAssistant={() => setIsAssistantOpen(true)}
                onOpenSandbox={() => setIsSandboxOpen(true)}
                onShowToast={showToast}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={`py-8 border-t text-center text-xs ${
        isDark ? 'bg-[#13161c] border-slate-800/80 text-slate-500' : 'bg-[#e0e5ec] border-[#a3b1c6]/40 text-[#44475a]'
      }`}>
        <p>
          CUEGEN AI © {new Date().getFullYear()} • Intent Understanding Engine & Master Prompt Compiler
        </p>
        <p className="mt-1 font-mono text-[11px]">
          Optimized for 18+ AI Platform Architectures • Powered by Server-Side Gemini API
        </p>
      </footer>

      {/* Modals and Sidebars */}
      <AuthModal
        isOpen={isAuthOpen}
        isDark={isDark}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(u) => setUser(u)}
        onShowToast={showToast}
      />

      <AIMemoryModal
        isOpen={isMemoryOpen}
        isDark={isDark}
        onClose={() => setIsMemoryOpen(false)}
        memory={userMemory}
        onSaveMemory={(m) => setUserMemory(m)}
        onClearMemory={() => {
          setUserMemory({
            writingStyle: '',
            brandColors: '',
            targetAudience: '',
            industryFocus: '',
            preferredPlatforms: [],
            outputFormatPreference: '',
            customInstructions: '',
          });
          showToast('AI Memory reset.', 'success');
        }}
        onShowToast={showToast}
      />

      <SidebarHistory
        isOpen={isHistoryOpen}
        isDark={isDark}
        onClose={() => setIsHistoryOpen(false)}
        savedPrompts={savedPrompts}
        onSelectPrompt={(p) => {
          setCurrentResult(p);
          setUserQuery(p.userQuery);
          setActiveTab('studio');
        }}
        onToggleFavorite={handleToggleFavorite}
        onDeletePrompt={handleDeletePrompt}
        onClearAll={handleClearHistory}
      />

      <TemplateLibraryModal
        isOpen={isTemplatesOpen}
        isDark={isDark}
        onClose={() => setIsTemplatesOpen(false)}
        onSelectTemplate={(text) => {
          setUserQuery(text);
          setActiveTab('studio');
          showToast('Template loaded into Prompt Studio!', 'success');
        }}
      />

      <PromptAssistantChat
        isOpen={isAssistantOpen}
        isDark={isDark}
        onClose={() => setIsAssistantOpen(false)}
        currentResult={currentResult}
        onApplyUpdate={(instruction) => {
          handleRefinePrompt(instruction);
          setIsAssistantOpen(false);
        }}
      />

      <PromptSandbox
        isOpen={isSandboxOpen}
        isDark={isDark}
        onClose={() => setIsSandboxOpen(false)}
        currentResult={currentResult}
        onShowToast={showToast}
      />

      <VideoModal
        isOpen={isVideoOpen}
        isDark={isDark}
        onClose={() => setIsVideoOpen(false)}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          isDark={isDark}
        />
      )}
    </div>
  );
}
