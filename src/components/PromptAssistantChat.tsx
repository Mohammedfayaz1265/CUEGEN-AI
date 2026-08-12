import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { ChatAssistantMessage, PromptGenerationResult } from '../types';
import { getNeumorphicCardStyle, getNeumorphicInsetStyle, getNeumorphicButtonStyle } from '../utils/neumorphicStyles';

interface PromptAssistantChatProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
  currentResult: PromptGenerationResult | null;
  onApplyUpdate: (instruction: string) => void;
}

export const PromptAssistantChat: React.FC<PromptAssistantChatProps> = ({
  isOpen,
  isDark,
  onClose,
  currentResult,
  onApplyUpdate,
}) => {
  const [messages, setMessages] = useState<ChatAssistantMessage[]>([
    {
      id: 'msg-1',
      sender: 'assistant',
      text: 'Hello! I am your CUEGEN Prompt Engineering Advisor. How would you like to refine or modify your prompt?',
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMsgText = inputText.trim();
    setInputText('');

    const newMsg: ChatAssistantMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setLoading(true);

    try {
      const response = await fetch('/api/chat-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageHistory: [...messages, newMsg],
          currentPromptResult: currentResult,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Assistant error');

      const assistantMsg: ChatAssistantMessage = {
        id: 'msg-' + (Date.now() + 1),
        sender: 'assistant',
        text: data.text || 'I have analyzed your request.',
        timestamp: new Date().toLocaleTimeString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-xl h-[600px] p-6 ${getNeumorphicCardStyle(isDark, false)} flex flex-col justify-between relative`}>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/20">
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-blue-500" />
            <div>
              <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-slate-100">
                Interactive Prompt Advisor
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Ask questions or request real-time modifications.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto my-4 space-y-3 pr-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none'
                    : isDark
                    ? 'bg-[#141820] text-slate-200 border border-slate-800 rounded-bl-none'
                    : 'bg-[#d8e0ed] text-slate-900 border border-slate-300 rounded-bl-none'
                }`}
              >
                <p>{msg.text}</p>
                {msg.sender === 'assistant' && (
                  <button
                    onClick={() => onApplyUpdate(msg.text)}
                    className="mt-2 text-[10px] text-blue-400 hover:underline flex items-center gap-1 font-bold"
                  >
                    <Sparkles className="w-3 h-3" /> Apply To Master Prompt
                  </button>
                )}
              </div>
              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-blue-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Advisor is thinking...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t border-slate-700/20">
          <input
            type="text"
            placeholder="e.g. 'Make it more persuasive for executive CTOs'..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            className={`flex-1 px-4 py-2.5 text-xs ${getNeumorphicInsetStyle(isDark)}`}
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className={getNeumorphicButtonStyle(isDark, 'accent')}
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </form>
      </div>
    </div>
  );
};
