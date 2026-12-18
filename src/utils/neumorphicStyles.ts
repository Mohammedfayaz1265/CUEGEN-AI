export function getNeumorphicCardStyle(isDark: boolean, hoverable = true): string {
  if (isDark) {
    return `bg-[#171b22] text-slate-100 border border-slate-750 rounded-[20px] shadow-[8px_8px_16px_#0e1116,-8px_-8px_16px_#20252e] ${
      hoverable ? 'hover:shadow-[10px_10px_20px_#0a0c0f,-10px_-10px_20px_#242a35] transition-all duration-200' : ''
    }`;
  }
  return `bg-[#e0e5ec] text-[#44475a] border border-white/80 rounded-[20px] shadow-[9px_9px_16px_#a3b1c6,-9px_-9px_16px_#ffffff] ${
    hoverable ? 'hover:shadow-[11px_11px_20px_#96a4b9,-11px_-11px_20px_#ffffff] transition-all duration-200' : ''
  }`;
}

export function getNeumorphicInsetStyle(isDark: boolean): string {
  if (isDark) {
    return 'bg-[#13161c] text-white placeholder:text-slate-400 border border-slate-700/70 rounded-[12px] shadow-[inset_6px_6px_12px_#0a0c0f,inset_-6px_-6px_12px_#1c2029] focus:outline-none focus:ring-2 focus:ring-[#4a90e2]/70';
  }
  return 'bg-[#e0e5ec] text-[#44475a] border border-[#a3b1c6]/30 rounded-[12px] shadow-[inset_6px_6px_12px_#a3b1c6,inset_-6px_-6px_12px_#ffffff] focus:outline-none focus:ring-2 focus:ring-[#4a90e2]/50';
}

export function getNeumorphicButtonStyle(isDark: boolean, variant: 'primary' | 'secondary' | 'accent' = 'primary', isActive = false): string {
  if (variant === 'accent') {
    return `relative font-bold rounded-[50px] px-6 py-2.5 transition-all duration-200 flex items-center justify-center gap-2 text-white bg-gradient-to-r from-[#4a90e2] to-[#3b7ed0] hover:from-[#3b7ed0] hover:to-[#2c6cb8] active:scale-95 shadow-[5px_5px_15px_rgba(74,144,226,0.4)] ${
      isActive ? 'ring-2 ring-blue-300' : ''
    }`;
  }

  if (isDark) {
    if (isActive) {
      return 'bg-[#13161c] text-blue-400 border border-blue-400/40 rounded-[50px] px-5 py-2 font-bold shadow-[inset_4px_4px_8px_#0a0c0f,inset_-4px_-4px_8px_#1c2029] transition-all duration-150';
    }
    return 'bg-[#171b22] text-slate-100 hover:text-blue-400 border border-slate-700/80 rounded-[50px] px-5 py-2 font-semibold shadow-[5px_5px_10px_#0e1116,-5px_-5px_10px_#20252e] hover:shadow-[6px_6px_12px_#0a0c0f,-6px_-6px_12px_#242a35] active:shadow-[inset_3px_3px_6px_#0a0c0f,inset_-3px_-3px_6px_#1c2029] transition-all duration-150';
  }

  if (isActive) {
    return 'bg-[#e0e5ec] text-[#4a90e2] border border-[#4a90e2]/40 rounded-[50px] px-5 py-2 font-bold shadow-[inset_4px_4px_8px_#a3b1c6,inset_-4px_-4px_8px_#ffffff] transition-all duration-150';
  }
  return 'bg-[#e0e5ec] text-[#44475a] hover:text-[#4a90e2] border border-white/80 rounded-[50px] px-5 py-2 font-semibold shadow-[5px_5px_10px_#a3b1c6,-5px_-5px_10px_#ffffff] hover:shadow-[7px_7px_14px_#96a4b9,-7px_-7px_14px_#ffffff] active:shadow-[inset_3px_3px_6px_#a3b1c6,inset_-3px_-3px_6px_#ffffff] transition-all duration-150';
}
