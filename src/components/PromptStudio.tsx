import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Paperclip,
  Mic,
  MicOff,
  Send,
  X,
  FileText,
  Image as ImageIcon,
  Code2,
  Rocket,
  Loader2,
  CheckCircle2,
  Brain,
} from 'lucide-react';
import { AttachedFile, AIMemory } from '../types';
import { getNeumorphicCardStyle, getNeumorphicInsetStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface PromptStudioProps {
  isDark: boolean;
  userQuery: string;
  setUserQuery: React.Dispatch<React.SetStateAction<string>>;
  attachedFiles: AttachedFile[];
  setAttachedFiles: React.Dispatch<React.SetStateAction<AttachedFile[]>>;
  isGenerating: boolean;
  generationStage: number; // 0 to 5
  onGenerate: () => void;
  userMemory: AIMemory | null;
  onOpenTemplates: () => void;
  onShowToast: (msg: string, type?: 'success' | 'error') => void;
}

export const PromptStudio: React.FC<PromptStudioProps> = ({
  isDark,
  userQuery,
  setUserQuery,
  attachedFiles,
  setAttachedFiles,
  isGenerating,
  generationStage,
  onGenerate,
  userMemory,
  onOpenTemplates,
  onShowToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeUsers, setActiveUsers] = useState<number>(1);
  const [totalPrompts, setTotalPrompts] = useState<number>(1);
  const recognitionRef = useRef<any>(null);

  // Heartbeat for live telemetry in header
  useEffect(() => {
    let sessionId = sessionStorage.getItem('cuegen_session_id');
    if (!sessionId) {
      sessionId = 'sess-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      sessionStorage.setItem('cuegen_session_id', sessionId);
    }

    const sendHeartbeat = async () => {
      try {
        const res = await fetch('/api/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.activeUsers === 'number') setActiveUsers(data.activeUsers);
          if (typeof data.totalPrompts === 'number') setTotalPrompts(data.totalPrompts);
        }
      } catch {
        // Fallback
      }
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 6000);
    return () => clearInterval(interval);
  }, []);

  // Initialize Web Speech API
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setUserQuery((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        onShowToast('Microphone error or permission denied.', 'error');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [setUserQuery, onShowToast]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      onShowToast('Web Speech API is not supported in this browser.', 'error');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        onShowToast('Listening... Speak your prompt idea.', 'success');
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Process files
  const processFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);

    fileArray.forEach((file) => {
      const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(file.name);
      const isCode =
        file.type.startsWith('text/') ||
        /\.(js|jsx|ts|tsx|py|json|md|html|css|sql|sh|yaml|yml|rs|go|cpp|c|java)$/i.test(file.name);

      const reader = new FileReader();

      reader.onload = (event) => {
        const result = event.target?.result as string;

        const newAttached: AttachedFile = {
          id: 'file-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
          name: file.name || `Pasted_Image_${new Date().toISOString().slice(11, 19).replace(/:/g, '-')}.png`,
          size: file.size,
          type: isImage ? 'image' : isCode ? 'code' : 'pdf',
          mimeType: file.type || (isImage ? 'image/png' : 'application/octet-stream'),
          dataUrl: isImage ? result : undefined,
          contentSnippet: isCode
            ? result.substring(0, 1200)
            : `File: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
        };

        setAttachedFiles((prev) => [...prev, newAttached]);
        onShowToast(`Attached ${newAttached.name}`, 'success');
      };

      if (isImage) {
        reader.readAsDataURL(file);
      } else if (isCode || file.type.includes('text') || file.type.includes('json')) {
        reader.readAsText(file);
      } else {
        reader.readAsDataURL(file);
      }
    });
  }, [setAttachedFiles, onShowToast]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Clipboard Paste Handler
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const items = clipboardData.items;
    const filesToProcess: File[] = [];

    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) {
            filesToProcess.push(file);
          }
        }
      }
    }

    if (filesToProcess.length > 0) {
      e.preventDefault();
      processFiles(filesToProcess);
    } else if (clipboardData.files && clipboardData.files.length > 0) {
      e.preventDefault();
      processFiles(clipboardData.files);
    }
  };

  // Drag & Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (id: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  // Keyboard shortcut Ctrl/Cmd + Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if ((userQuery.trim() || attachedFiles.length > 0) && !isGenerating) {
        onGenerate();
      }
    }
  };

  const stageLabels = [
    '1. Parsing Intent & Multimodal Attachments',
    '2. Discovering Latent Constraints & Role',
    '3. Synthesizing Cross-Model Logic',
    '4. Compiling Master Prompt Specification',
    '5. Translating 18 Target AI Platform Syntax',
  ];

  const memoryStyle = userMemory?.writingStyle || 'Professional & Direct';
  const memoryFocus = userMemory?.industryFocus || 'Artificial Intelligence & SaaS';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Top Title Section (Matching Image 2) */}
      <div className="flex flex-col items-center text-center space-y-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md">
          <Sparkles className="w-5 h-5 text-amber-300" />
        </div>

        <h1 className={`text-3xl sm:text-5xl font-heading font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
          What are you creating today?
        </h1>

        <div className={`flex items-center justify-center gap-2 text-xs sm:text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
          <span>by <strong className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>CUEGEN AI</strong></span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <strong className="text-emerald-400 font-bold">{activeUsers}</strong> online
          </span>
          <span>•</span>
          <span><strong className="text-blue-400 font-bold">{totalPrompts}</strong> compiled prompts</span>
        </div>
      </div>

      {/* Main Interactive Prompt Card (Matching Image 2) */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`p-6 sm:p-8 rounded-3xl ${getNeumorphicCardStyle(isDark, false)} relative transition-all duration-200 ${
          isDragging ? 'ring-2 ring-blue-500 bg-blue-500/5 scale-[1.01]' : ''
        }`}
      >
        {/* Top Bar inside Card: AI Memory Active + Browse Templates */}
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-700/20 text-xs">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <Brain className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-300 font-bold">AI Memory Active:</span>
            <span className="px-2.5 py-0.5 rounded-md font-mono text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {memoryStyle} • {memoryFocus}
            </span>
          </div>

          <button
            onClick={onOpenTemplates}
            className="text-blue-400 hover:text-blue-300 font-semibold text-xs transition-colors"
          >
            Browse Templates
          </button>
        </div>

        {/* Inset Textarea with Character Counter */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={5}
            maxLength={10000}
            placeholder="Describe your idea or prompt request in plain English... (e.g. 'Build an email drip sequence for an AI startup launch' or upload images/documents)"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            disabled={isGenerating}
            className={`w-full p-4 text-sm font-body leading-relaxed transition-all resize-none ${getNeumorphicInsetStyle(
              isDark
            )}`}
          />

          {/* Character Counter (Bottom Right) */}
          <div className={`absolute bottom-3 right-3 text-[11px] font-mono font-semibold ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
            {userQuery.length.toLocaleString()} / 10,000
          </div>
        </div>

        {/* Attached Files List Preview */}
        {attachedFiles.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2.5">
            {attachedFiles.map((file) => (
              <div
                key={file.id}
                className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl border text-xs shadow-sm transition-all ${
                  isDark
                    ? 'bg-[#151921] border-slate-700 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                {file.type === 'image' && file.dataUrl ? (
                  <img
                    src={file.dataUrl}
                    alt={file.name}
                    className="w-7 h-7 rounded-lg object-cover border border-blue-500/30 flex-shrink-0"
                  />
                ) : file.type === 'image' ? (
                  <ImageIcon className="w-4 h-4 text-pink-400 ml-1 flex-shrink-0" />
                ) : file.type === 'code' ? (
                  <Code2 className="w-4 h-4 text-emerald-400 ml-1 flex-shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-blue-400 ml-1 flex-shrink-0" />
                )}

                <div className="overflow-hidden">
                  <p className="max-w-[140px] truncate font-semibold text-[11px]">{file.name}</p>
                  <p className={`text-[10px] font-mono ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFile(file.id)}
                  className={`ml-1 p-0.5 rounded-full transition-colors ${isDark ? 'text-slate-300 hover:text-rose-400 hover:bg-slate-700/50' : 'text-slate-400 hover:text-rose-500 hover:bg-slate-100'}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Toolbar: Attach Files + Voice Dictation + Shortcut + Generate Button */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-700/20">
          {/* Left Buttons: Attach Files + Voice Dictation */}
          <div className="flex items-center gap-2.5">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              multiple
              accept="image/*,.pdf,.doc,.docx,.txt,.js,.jsx,.ts,.tsx,.py,.json,.md,.csv,.mp3,.wav"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={getNeumorphicButtonStyle(isDark, 'primary')}
              title="Attach Files or Images"
            >
              <Paperclip className="w-4 h-4 text-blue-400" />
              <span>Attach Files</span>
            </button>

            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`${getNeumorphicButtonStyle(isDark, 'primary')} ${
                isListening ? 'ring-2 ring-rose-500 animate-pulse text-rose-400' : ''
              }`}
              title="Voice Dictation"
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4 text-rose-400" />
                  <span className="text-rose-400 font-bold">Listening...</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-purple-400" />
                  <span className="hidden sm:inline">Voice Dictation</span>
                </>
              )}
            </button>
          </div>

          {/* Right Action: Shortcut Text + Generate Master Prompt Button */}
          <div className="flex items-center gap-3">
            <span className={`hidden sm:inline text-[11px] font-mono font-medium ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
              Press Cmd/Ctrl + Enter
            </span>
            <button
              onClick={onGenerate}
              disabled={(!userQuery.trim() && attachedFiles.length === 0) || isGenerating}
              className={`flex items-center gap-2 py-3 px-6 rounded-2xl font-bold text-sm transition-all duration-200 ${
                (!userQuery.trim() && attachedFiles.length === 0) || isGenerating
                  ? 'opacity-60 cursor-not-allowed bg-blue-600/50 text-white'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_25px_rgba(37,99,235,0.45)] active:scale-[0.98]'
              }`}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Compiling Master Prompt...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Generate Master Prompt</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Generation Stage Indicator (When Compiling) */}
        {isGenerating && (
          <div className="mt-6 pt-4 border-t border-slate-700/30 animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5 animate-bounce text-amber-400" />
                Prompt Compilation Pipeline
              </span>
              <span className={`text-xs font-mono font-medium ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>Stage {generationStage} of 5</span>
            </div>

            <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${(generationStage / 5) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-3">
              {stageLabels.map((label, idx) => {
                const isPassed = generationStage > idx + 1;
                const isCurrent = generationStage === idx + 1;
                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-1.5 text-[11px] font-mono ${
                      isPassed
                        ? 'text-emerald-400 font-semibold'
                        : isCurrent
                        ? 'text-blue-300 font-bold'
                        : isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-3 h-3 animate-spin text-blue-300 flex-shrink-0" />
                    ) : (
                      <span className={`w-3 h-3 rounded-full border ${isDark ? 'border-slate-500' : 'border-slate-400'} flex-shrink-0`} />
                    )}
                    <span className="truncate">{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
