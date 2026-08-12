import React from 'react';
import { X, Play, Film } from 'lucide-react';
import { getNeumorphicCardStyle } from '../utils/neumorphicStyles';

interface VideoModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({ isOpen, isDark, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-3xl p-6 ${getNeumorphicCardStyle(isDark, false)} relative`}>
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="mb-4">
          <h3 className="font-heading font-black text-xl text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Film className="w-5 h-5 text-purple-500" /> CUEGEN AI Product Demo
          </h3>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Watch how CUEGEN AI transforms raw ideas into 18 platform master prompts in under 60 seconds.
          </p>
        </div>

        {/* Video Player Container (16:9 Aspect Ratio) */}
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black flex items-center justify-center border border-slate-800">
          <iframe
            src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1"
            title="CUEGEN AI Demo Video"
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};
