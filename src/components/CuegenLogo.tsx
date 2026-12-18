import React from 'react';

interface CuegenLogoProps {
  size?: number; // width & height in px
  className?: string;
  showText?: boolean;
  isDark?: boolean;
  useImageIcon?: boolean;
  imageUrl?: string;
}

export const CuegenLogo: React.FC<CuegenLogoProps> = ({
  size = 40,
  className = '',
  showText = false,
  isDark = true,
  useImageIcon = false,
  imageUrl,
}) => {
  if (useImageIcon && imageUrl) {
    return (
      <div className={`relative flex items-center gap-3 ${className}`}>
        <div 
          style={{ width: size, height: size }} 
          className="relative rounded-xl overflow-hidden shadow-md flex-shrink-0 border border-purple-500/30"
        >
          <img 
            src={imageUrl} 
            alt="CUEGEN AI Icon" 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
          />
        </div>
        {showText && (
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500">
                CUEGEN
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/40">
                AI
              </span>
            </div>
            <span className={`text-[9px] tracking-widest font-medium uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Intent Understanding Engine
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center gap-3 ${className}`}>
      {/* High-Precision Scalable Vector Logo Mark */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0 drop-shadow-lg transition-transform duration-300 hover:scale-105"
      >
        <defs>
          {/* Radial Gradient Background for Icon Container */}
          <radialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2e1065" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="1" />
          </radialGradient>

          {/* Cyan Arc Gradient */}
          <linearGradient id="cyanArc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>

          {/* Magenta / Pink Arc Gradient */}
          <linearGradient id="pinkArc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>

          {/* Yellow / Green Accent Gradient */}
          <linearGradient id="limeArc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a3e635" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>

          {/* Glow Filters */}
          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer Squircle Container */}
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          rx="24"
          fill="url(#bgGlow)"
          stroke="#4c1d95"
          strokeWidth="1.5"
        />

        {/* Outer Cyan Orbital Arc 1 */}
        <path
          d="M 50 12 A 38 38 0 1 1 16 58"
          fill="none"
          stroke="url(#cyanArc)"
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#neonGlow)"
        />
        <circle cx="16" cy="58" r="4" fill="#06b6d4" filter="url(#neonGlow)" />

        {/* Magenta Orbital Arc 2 */}
        <path
          d="M 82 42 A 34 34 0 0 1 28 82"
          fill="none"
          stroke="url(#pinkArc)"
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#neonGlow)"
        />
        <circle cx="82" cy="42" r="3.5" fill="#ec4899" filter="url(#neonGlow)" />

        {/* Lime Accent Arc 3 */}
        <path
          d="M 30 22 A 28 28 0 0 1 76 30"
          fill="none"
          stroke="url(#limeArc)"
          strokeWidth="3"
          strokeLinecap="round"
          filter="url(#neonGlow)"
        />
        <circle cx="30" cy="22" r="3" fill="#a3e635" filter="url(#neonGlow)" />

        {/* Central Monogram Circle Badge */}
        <circle
          cx="50"
          cy="50"
          r="19"
          fill="#1e1b4b"
          stroke="#818cf8"
          strokeWidth="2"
        />

        {/* 'FS' Monogram Text */}
        <text
          x="50"
          y="56"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="17"
          fontWeight="900"
          fontFamily="Serif, Times New Roman, system-ui"
          letterSpacing="0.5"
        >
          FS
        </text>

        {/* Satellite Node Accents */}
        <circle cx="50" cy="12" r="2.5" fill="#38bdf8" />
        <circle cx="76" cy="30" r="2.5" fill="#f43f5e" />
        <circle cx="28" cy="82" r="2.5" fill="#a855f7" />
      </svg>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-heading font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">
              CUEGEN
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
              isDark ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-purple-100 text-purple-700 border border-purple-300'
            }`}>
              AI
            </span>
          </div>
          <span className={`text-[10px] tracking-widest font-medium uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Intent Understanding Engine
          </span>
        </div>
      )}
    </div>
  );
};
