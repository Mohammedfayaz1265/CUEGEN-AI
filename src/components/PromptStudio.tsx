import React, { useState, useRef, useEffect } from 'react';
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
  Layers,
  Cpu,
  Brain,
  ShieldCheck,
  Zap,
  Volume2,
} from 'lucide-react';
import { AttachedFile, AIMemory } from '../types';
import { getNeumorphicCardStyle, getNeumorphicInsetStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface PromptStudioProps {
  isDark: boolean;
  userQuery: string;
  setUserQuery: (val: string) => void;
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
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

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
        onShowToast('Listening... Speak your prompt request.', 'success');
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Handle File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    (Array.from(files) as File[]).forEach((file: File) => {
      const reader = new FileReader();

      const isImage = file.type.startsWith('image/');
      const isText =
        file.type.startsWith('text/') ||
        file.name.endsWith('.js') ||
        file.name.endsWith('.ts') ||
        file.name.endsWith('.py') ||
        file.name.endsWith('.json') ||
        file.name.endsWith('.md');

      reader.onload = (event) => {
        const result = event.target?.result as string;

        const newFile: AttachedFile = {
          id: 'file-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          name: file.name,
          size: file.size,
          type: isImage ? 'image' : isText ? 'code' : 'pdf',
          mimeType: file.type,
          dataUrl: isImage ? result : undefined,
          contentSnippet: isText ? result.substring(0, 1000) : `File: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
        };

        setAttachedFiles((prev) => [...prev, newFile]);
      };

      if (isImage) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (id: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  // Keyboard shortcut Ctrl/Cmd + Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (userQuery.trim() && !isGenerating) {
        onGenerate();
      }
    }
  };

  // Example Prompt Chips
  const examplePrompts = [
    {
      category: 'Marketing',
      icon: Rocket,
      text: 'Create a viral SaaS product launch strategy for LinkedIn and Twitter with copy hooks and CTAs.',
    },
    {
      category: 'Image',
      icon: ImageIcon,
      text: 'Generate a photorealistic 8K cyberpunk isometric UI vector illustration with neon cyan accents.',
    },
    {
      category: 'Code',
      icon: Code2,
      text: 'Build a modular React + TypeScript state manager with persistent local storage and optimistic updates.',
    },
    {
      category: 'Video',
      icon: Layers,
      text: 'Write a 15-second cinematic drone video camera shot list for a futuristic eco-metropolis at sunrise.',
    },
  ];

  const stageLabels = [
    '1. Upload & Parse Context',
    '2. Analyze Intent & Tone',
    '3. Discover Gap Constraints',
    '4. Synthesize Master Prompt',
    '5. Compile 18 Platform Prompts',
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Studio Card */}
      <div className={`p-6 sm:p-8 ${getNeumorphicCardStyle(isDark, false)} relative`}>
        {/* Memory Pill Indicator */}
        {userMemory && (
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-700/20 text-xs">
            <div className="flex items-center gap-2 text-emerald-500 font-semibold">
              <Brain className="w-4 h-4" />
              <span>AI Memory Active:</span>
              <span className={`px-2 py-0.5 rounded font-mono ${isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-100 text-emerald-800'}`}>
                {userMemory.writingStyle} • {userMemory.industryFocus}
              </span>
            </div>
            <button
              onClick={onOpenTemplates}
              className="text-blue-500 hover:underline font-medium text-[11px]"
            >
              Browse Templates
            </button>
          </div>
        )}

        {/* Input Text Area */}
        <div className="relative">
          <textarea
            rows={5}
            maxLength={4000}
            placeholder="Describe your idea or prompt request in plain English... (e.g. 'Build an email drip sequence for an AI startup launch' or upload images/documents)"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGenerating}
            className={`w-full p-4 text-sm font-body leading-relaxed transition-all resize-none ${getNeumorphicInsetStyle(
              isDark
            )}`}
          />

          {/* Character Counter */}
          <div className="absolute bottom-3 right-3 text-[11px] font-mono font-medium text-slate-400">
            {userQuery.length} / 4000
          </div>
        </div>

        {/* File Attachments Preview */}
        {attachedFiles.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {attachedFiles.map((file) => (
              <div
                key={file.id}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${
                  isDark ? 'bg-[#151921] border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                {file.type === 'image' ? (
                  <ImageIcon className="w-4 h-4 text-pink-400" />
                ) : file.type === 'code' ? (
                  <Code2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <FileText className="w-4 h-4 text-blue-400" />
                )}
                <span className="max-w-[140px] truncate font-medium">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeFile(file.id)}
                  className="text-slate-400 hover:text-rose-500 ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Control Toolbar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-700/20">
          <div className="flex items-center gap-2">
            {/* File Upload Trigger */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              multiple
              accept="image/*,.pdf,.doc,.docx,.txt,.js,.ts,.py,.json,.md,.mp3,.wav"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={getNeumorphicButtonStyle(isDark, 'primary')}
              title="Attach File (Images, PDF, Code, Audio)"
            >
              <Paperclip className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Attach Files</span>
            </button>

            {/* Voice Mic Trigger */}
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`${getNeumorphicButtonStyle(isDark, 'primary')} ${
                isListening ? 'ring-2 ring-rose-500 animate-pulse text-rose-500' : ''
              }`}
              title="Voice Dictation (Web Speech API)"
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4 text-rose-500" />
                  <span className="text-rose-500 font-bold">Listening...</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-purple-400" />
                  <span className="hidden sm:inline">Voice Dictation</span>
                </>
              )}
            </button>
          </div>

          {/* Generate Button */}
          <div className="flex items-center gap-2">
            <span className="hidden lg:inline text-[11px] text-slate-400 font-mono">
              Press Cmd/Ctrl + Enter
            </span>
            <button
              type="button"
              onClick={onGenerate}
              disabled={!userQuery.trim() || isGenerating}
              className={getNeumorphicButtonStyle(isDark, 'accent')}
            >
              {isGenerating ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-white" />
                  <span>Analyzing Intent...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span className="font-extrabold">Generate Master Prompt</span>
                </div>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Stage Generation Progress Indicator Overlay */}
      {isGenerating && (
        <div className={`p-6 ${getNeumorphicCardStyle(isDark, false)} animate-fadeIn`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-500 animate-pulse" />
              <h4 className="font-heading font-bold text-base text-slate-900 dark:text-slate-100">
                CUEGEN Intent Compiler Pipeline
              </h4>
            </div>
            <span className="text-xs font-mono text-blue-400 font-bold">
              Stage {generationStage} of 5
            </span>
          </div>

          {/* Stage Progress Tracker */}
          <div className="space-y-3">
            {stageLabels.map((label, idx) => {
              const stageNum = idx + 1;
              const isDone = generationStage > stageNum;
              const isCurrent = generationStage === stageNum;

              return (
                <div
                  key={idx}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                    isCurrent
                      ? isDark
                        ? 'bg-blue-500/10 border border-blue-500/40 text-blue-300 font-bold'
                        : 'bg-blue-50 border border-blue-300 text-blue-900 font-bold'
                      : isDone
                      ? isDark
                        ? 'bg-[#151921] text-emerald-400 border border-slate-800'
                        : 'bg-slate-100 text-emerald-700'
                      : isDark
                      ? 'text-slate-500'
                      : 'text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-center">
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : isCurrent ? (
                      <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-slate-600 flex items-center justify-center text-[10px] font-mono">
                        {stageNum}
                      </div>
                    )}
                  </div>

                  <span className="text-xs font-mono tracking-tight">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Example Prompt Chips */}
      {!isGenerating && (
        <div className="space-y-3">
          <p className={`text-xs uppercase tracking-wider font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            💡 Or Try An Example Intent Request
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {examplePrompts.map((example, idx) => {
              const Icon = example.icon;
              return (
                <div
                  key={idx}
                  onClick={() => setUserQuery(example.text)}
                  className={`p-3.5 ${getNeumorphicCardStyle(isDark, true)} cursor-pointer group flex items-start gap-3`}
                >
                  <div className={`p-2 rounded-xl ${
                    isDark ? 'bg-[#151921] text-blue-400' : 'bg-white text-blue-600'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-blue-500 tracking-wider">
                      {example.category}
                    </span>
                    <p className={`text-xs line-clamp-2 mt-0.5 group-hover:text-blue-500 transition-colors ${
                      isDark ? 'text-slate-300' : 'text-slate-700'
                    }`}>
                      {example.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
