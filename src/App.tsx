import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AppSidebar } from './components/AppSidebar';
import { LandingHero } from './components/LandingHero';
import { FeatureShowcase } from './components/FeatureShowcase';
import { PlatformShowcase } from './components/PlatformShowcase';
import { PromptStudio } from './components/PromptStudio';
import { OutputPanel } from './components/OutputPanel';
import { AuthModal } from './components/AuthModal';
import { SidebarHistory } from './components/SidebarHistory';
import { TemplateLibraryModal } from './components/TemplateLibraryModal';
import { PlatformsModal } from './components/PlatformsModal';
import { FeedbackModal } from './components/FeedbackModal';
import { PromptAssistantChat } from './components/PromptAssistantChat';
import { PromptSandbox } from './components/PromptSandbox';
import { Toast } from './components/Toast';
import { FeedbackSection } from './components/FeedbackSection';
import { UserProfile, AIMemory, PromptGenerationResult, AttachedFile } from './types';
import { auth, logOutFirebase, mapFirebaseUser, testFirestoreConnection } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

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

  // Interactive Sidebar & Modals State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isPlatformsOpen, setIsPlatformsOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);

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

  // Sync background color and dark class with document
  useEffect(() => {
    const bg = isDark ? '#141820' : '#e2e8f2';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Test Firestore connection on boot
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const mapped = mapFirebaseUser(fbUser);
        const stored = localStorage.getItem('cuegen_user');
        let fullProfile = mapped;
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            fullProfile = {
              ...mapped,
              phone: parsed.phone || mapped.phone,
              name: parsed.name || mapped.name,
            };
          } catch {
            // Keep mapped
          }
        }
        setUser(fullProfile);
        localStorage.setItem('cuegen_user', JSON.stringify(fullProfile));
      }
    });
    return () => unsubscribe();
  }, []);

  // Compute user-scoped saved prompts
  const userPrompts = user
    ? savedPrompts.filter((p) => p.userEmail === user.email)
    : savedPrompts;

  // New Chat Handler
  const handleNewChat = () => {
    setUserQuery('');
    setAttachedFiles([]);
    setCurrentResult(null);
    setActiveTab('studio');
    showToast('New prompt session started.', 'success');
  };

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

      const contentType = response.headers.get('content-type');
      let data: any = {};
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Server returned non-JSON response (${response.status}). ${text.substring(0, 100)}`);
      }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate prompt');
      }

      const newResult: PromptGenerationResult = {
        ...data,
        userEmail: user ? user.email : undefined,
      };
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

      const contentType = response.headers.get('content-type');
      let updated: any = {};
      if (contentType && contentType.includes('application/json')) {
        updated = await response.json();
      } else {
        const text = await response.text();
        throw new Error(`Server returned non-JSON response (${response.status}). ${text.substring(0, 100)}`);
      }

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

  // Handle Logout
  const handleLogout = async () => {
    try {
      await logOutFirebase();
    } catch (e) {
      console.warn('Firebase logout warning:', e);
    }
    localStorage.removeItem('cuegen_user');
    setUser(null);
    showToast('Logged out successfully.', 'success');
  };

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-hidden font-body transition-colors duration-200 ${
        isDark ? 'bg-[#141820] text-slate-100' : 'bg-[#e2e8f2] text-slate-800'
      }`}
    >
      {/* Clean Header Bar (Without Redundant New Chat or History buttons) */}
      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onToggleSidebar={() => setIsSidebarOpen(true)}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
      />

      {/* Interactive Collapsible Navigation Sidebar */}
      <AppSidebar
        isOpen={isSidebarOpen}
        isDark={isDark}
        onClose={() => setIsSidebarOpen(false)}
        onNewChat={handleNewChat}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenTemplates={() => setIsTemplatesOpen(true)}
        onOpenPlatforms={() => setIsPlatformsOpen(true)}
        onOpenFeedback={() => setIsFeedbackOpen(true)}
        recentPrompts={userPrompts}
        onSelectPrompt={(p) => {
          setCurrentResult(p);
          setUserQuery(p.userQuery);
          setActiveTab('studio');
        }}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="pb-20">
        {activeTab === 'landing' ? (
          <>
            <LandingHero
              isDark={isDark}
              onStartGenerator={() => setActiveTab('studio')}
              onOpenTemplates={() => setIsTemplatesOpen(true)}
            />
            <FeatureShowcase isDark={isDark} />
            <PlatformShowcase
              isDark={isDark}
              onSelectPlatform={() => setIsPlatformsOpen(true)}
            />
          </>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
            {/* Studio Input Area with Full Paste & Drag/Drop Image Attachment */}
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

        {/* Global Feedback & Community Experience Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <FeedbackSection
            isDark={isDark}
            user={user}
            onShowToast={showToast}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        </div>
      </main>

      {/* Footer */}
      <footer
        className={`py-8 border-t text-center text-xs ${
          isDark
            ? 'bg-[#10131a] border-slate-800/80 text-slate-500'
            : 'bg-[#d8e0ed] border-slate-300 text-slate-600'
        }`}
      >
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

      <SidebarHistory
        isOpen={isHistoryOpen}
        isDark={isDark}
        onClose={() => setIsHistoryOpen(false)}
        savedPrompts={userPrompts}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onSelectPrompt={(p) => {
          setCurrentResult(p);
          setUserQuery(p.userQuery);
          setActiveTab('studio');
        }}
        onToggleFavorite={handleToggleFavorite}
        onDeletePrompt={handleDeletePrompt}
        onClearAll={handleClearHistory}
      />

      {/* Prompt Templates Library Modal */}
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

      {/* 18+ AI Platform Ecosystems Dedicated Modal */}
      <PlatformsModal
        isOpen={isPlatformsOpen}
        isDark={isDark}
        onClose={() => setIsPlatformsOpen(false)}
        onShowToast={showToast}
        onSelectPlatform={() => {
          setIsPlatformsOpen(false);
          setActiveTab('studio');
        }}
      />

      {/* Community Experience & Feedback Dedicated Modal */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        isDark={isDark}
        onClose={() => setIsFeedbackOpen(false)}
        user={user}
        onShowToast={showToast}
        onOpenAuth={() => setIsAuthOpen(true)}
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
