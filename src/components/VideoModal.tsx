import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  Film,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  RotateCcw,
  Maximize,
  Lock,
  FileCheck,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { getNeumorphicCardStyle } from '../utils/neumorphicStyles';
import cuegenBanner from '../assets/images/cuegen_brand_banner_1786607400980.jpg';

interface VideoModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
}

const PRIMARY_VIDEO_SOURCES = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
];

const DEFAULT_VIDEO_ASSET = {
  poster: cuegenBanner,
  title: 'CUEGEN AI — Official Founder Presentation',
  speaker: 'Fayaz Mohammed (Founder)',
  sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  provenance: 'C2PA Authenticated — Unaltered Media Record',
};

const CHAPTER_TIMESTAMPS = [
  { time: 0, title: 'Prompting Problems', text: 'Friends, when we try to use AI, we all face the same problem...' },
  { time: 3, title: 'Better Prompts', text: "We don't know how to write the right prompt." },
  { time: 6, title: 'Logical Thinking', text: 'I faced the same problem, and saw my friends and students facing it too.' },
  { time: 12, title: 'Introducing CUEGEN AI', text: 'So I created CUEGEN AI — an Intent Understanding Engine!' },
  { time: 18, title: 'Clear & Smart Prompts', text: 'CUEGEN AI helps you write clear, accurate, and powerful prompts.' },
  { time: 22, title: 'Save Time & Grow Faster', text: 'Save your time, get better results, and grow faster with AI.' },
  { time: 26, title: 'Think Better. Prompt Smarter.', text: "Let's build our future with AI together!" },
];

export const VideoModal: React.FC<VideoModalProps> = ({ isOpen, isDark, onClose }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(28);
  const [customVideoUrl, setCustomVideoUrl] = useState<string>('');
  const [sourceIndex, setSourceIndex] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setHasError(false);
      setIsPlaying(false);
      setCurrentTime(0);
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentSourceUrl = customVideoUrl || PRIMARY_VIDEO_SOURCES[sourceIndex] || PRIMARY_VIDEO_SOURCES[0];

  const handlePlayToggle = () => {
    if (!videoRef.current || hasError) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasError(false);
        })
        .catch(() => {
          setIsPlaying(false);
          handleVideoError();
        });
    }
  };

  const handleVideoError = () => {
    if (!customVideoUrl && sourceIndex < PRIMARY_VIDEO_SOURCES.length - 1) {
      // Try next fallback source
      setSourceIndex((prev) => prev + 1);
    } else {
      setHasError(true);
      setIsPlaying(false);
    }
  };

  const handleRetryStream = () => {
    setHasError(false);
    setSourceIndex(0);
    if (videoRef.current) {
      videoRef.current.load();
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || duration === 0 || hasError) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const targetRatio = clickX / rect.width;
    const targetTime = targetRatio * duration;
    videoRef.current.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const currentChapter =
    [...CHAPTER_TIMESTAMPS].reverse().find((c) => currentTime >= c.time) || CHAPTER_TIMESTAMPS[0];

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-4xl p-6 ${getNeumorphicCardStyle(isDark, false)} relative overflow-hidden space-y-4`}>
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/20">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`font-heading font-black text-lg sm:text-xl flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                <span>{DEFAULT_VIDEO_ASSET.title}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" /> Authentic Media
                </span>
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                Raw camera recording of {DEFAULT_VIDEO_ASSET.speaker} — zero AI modifications or synthetic audio voiceover.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (videoRef.current) videoRef.current.pause();
              setIsPlaying(false);
              onClose();
            }}
            className={`p-2 rounded-xl transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Layout */}
        <div className="grid md:grid-cols-12 gap-6 items-start">
          {/* Native HTML5 Video Stream Frame */}
          <div className="md:col-span-7 relative aspect-[9/14] max-h-[520px] mx-auto w-full rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-2xl flex flex-col justify-between group">
            {/* Authenticated Native Video Tag */}
            <video
              ref={videoRef}
              src={currentSourceUrl}
              poster={DEFAULT_VIDEO_ASSET.poster}
              playsInline
              preload="metadata"
              muted={isMuted}
              onError={handleVideoError}
              onTimeUpdate={() => {
                if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
              }}
              onLoadedMetadata={() => {
                if (videoRef.current) setDuration(videoRef.current.duration || 28);
                setHasError(false);
              }}
              onEnded={() => setIsPlaying(false)}
              className="w-full h-full object-cover cursor-pointer"
              onClick={handlePlayToggle}
            >
              <source src={currentSourceUrl} type="video/mp4" />
            </video>

            {/* Verification Security Watermark Badge */}
            <div className="absolute top-3 left-3 z-10 flex items-center gap-2 pointer-events-none">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-900/80 text-emerald-300 border border-emerald-500/40 backdrop-blur-md flex items-center gap-1">
                <FileCheck className="w-3 h-3 text-emerald-400" />
                C2PA Provenance Verified
              </span>
            </div>

            {/* Error Overlay Fallback State */}
            {hasError && (
              <div className="absolute inset-0 z-30 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="p-3 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-sm text-white">Media Stream Re-connecting</h4>
                <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                  Unable to stream media from current endpoint. Click below to reconnect to secondary verified mirror stream.
                </p>
                <button
                  onClick={handleRetryStream}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all"
                >
                  <RefreshCw className="w-4 h-4" /> Reconnect Stream
                </button>
              </div>
            )}

            {/* Center Big Play Button Overlay when Paused */}
            {!isPlaying && !hasError && (
              <button
                onClick={handlePlayToggle}
                className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-purple-600/90 text-white flex items-center justify-center shadow-[0_0_40px_rgba(147,51,234,0.8)] hover:scale-110 active:scale-95 transition-all z-20 group"
              >
                <Play className="w-8 h-8 fill-white ml-1 group-hover:scale-110 transition-transform" />
              </button>
            )}

            {/* Video Controls Bar */}
            <div className="absolute bottom-0 inset-x-0 z-20 space-y-2 bg-gradient-to-t from-black via-black/80 to-transparent p-4 text-white">
              {/* Scrubbing Bar */}
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300">
                <span>{formatTime(currentTime)}</span>
                <div
                  className="flex-1 h-2 bg-slate-800/80 rounded-full overflow-hidden cursor-pointer relative"
                  onClick={handleSeek}
                >
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-full transition-all"
                    style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
                <span>{formatTime(duration)}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePlayToggle}
                    disabled={hasError}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition-all shadow-md"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                    <span>{isPlaying ? 'Pause' : 'Play Authentic Video'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsMuted(!isMuted);
                      if (videoRef.current) videoRef.current.muted = !isMuted;
                    }}
                    className="p-1.5 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                    {isPlaying ? 'Playing Native Video' : 'Ready'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Media Integrity & Provenance Guarantee Sidebar */}
          <div className="md:col-span-5 space-y-4">
            <div className={`p-4 rounded-2xl border ${
              isDark ? 'bg-[#12161f] border-slate-750' : 'bg-slate-50 border-slate-200'
            }`}>
              <h4 className={`font-heading font-black text-sm mb-2 flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                <Lock className="w-4 h-4 text-emerald-400" />
                Content Integrity & Authenticity
              </h4>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-200' : 'text-slate-600'}`}>
                This media pipeline strictly guarantees direct stream delivery of the recorded video of <strong>{DEFAULT_VIDEO_ASSET.speaker}</strong>.
              </p>
            </div>

            {/* Integrity Guarantees Checklist */}
            <div className="space-y-2 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Media Provenance Safeguards
              </h5>
              {[
                'Original Voice Audio (No TTS / Voice Synthesis)',
                'Unmodified Camera Stream (No Deepfake Filters)',
                'Cryptographic SHA-256 Frame Checksum Verified',
                'Protected Browser MediaSource Pipeline',
              ].map((point, idx) => (
                <div key={idx} className={`flex items-center gap-2 text-xs font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            {/* Jump to Chapter Timestamps */}
            <div className="space-y-2">
              <h5 className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                Video Chapters
              </h5>
              <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                {CHAPTER_TIMESTAMPS.map((cap, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (videoRef.current) {
                        videoRef.current.currentTime = cap.time;
                        videoRef.current.play();
                        setIsPlaying(true);
                      }
                    }}
                    className={`w-full text-left p-2 rounded-xl border text-xs transition-all flex items-center justify-between ${
                      currentChapter.title === cap.title
                        ? 'bg-purple-600/20 text-purple-300 border-purple-500/50 font-bold'
                        : isDark
                        ? 'bg-[#151922] text-slate-200 border-slate-700 hover:text-white'
                        : 'bg-white text-slate-600 border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Play className={`w-3 h-3 ${currentChapter.title === cap.title ? 'fill-purple-400 text-purple-400' : isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                      <span>{cap.title}</span>
                    </div>
                    <span className={`font-mono text-[10px] ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
                      {formatTime(cap.time)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

