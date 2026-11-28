import React from 'react';

interface VolumeMeterProps {
  threshold: number;
  isMicActive: boolean;
  isTalking: boolean;
  meterFillRef: React.RefObject<HTMLDivElement | null>;
  volumeTextRef: React.RefObject<HTMLSpanElement | null>;
}

export const VolumeMeter: React.FC<VolumeMeterProps> = ({
  threshold,
  isMicActive,
  isTalking,
  meterFillRef,
  volumeTextRef,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-300">Input Level</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className={isTalking ? 'text-emerald-400 font-medium' : 'text-slate-400'}>
            {isMicActive ? (isTalking ? 'Voice Gate Open' : 'Listening') : 'Mic Off'}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono-tabular text-slate-300">
          <span ref={volumeTextRef}>0%</span>
          <span aria-hidden="true" className="text-slate-600">
            /
          </span>
          <span className="text-amber-400">Gate {threshold}%</span>
        </div>
      </div>

      {/* Horizontal Volume Bar + Active Threshold Vertical Marker */}
      <div
        className="relative h-5 w-full rounded-lg bg-[#10131A] border border-[#252A36] overflow-hidden"
        role="meter"
        aria-label="Microphone input level"
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {/* 60fps transformed fill bar */}
        <div
          ref={meterFillRef}
          data-above="false"
          className="h-full w-full origin-left will-change-transform bg-slate-500 data-[above=true]:bg-emerald-500 transition-colors duration-75"
          style={{ transform: 'scaleX(0)' }}
        />

        {/* Subtle 25 / 50 / 75 scale ticks */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-1/4 w-px bg-white/5 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-1/2 w-px bg-white/5 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-3/4 w-px bg-white/5 pointer-events-none"
        />

        {/* Active Threshold Vertical Marker */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 w-0.5 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)] pointer-events-none transition-[left] duration-75"
          style={{ left: `calc(${threshold}% - 1px)` }}
        />
      </div>
    </div>
  );
};
