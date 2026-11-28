import React from 'react';

interface TikTokSafeZoneOverlayProps {
  visible: boolean;
}

export const TikTokSafeZoneOverlay: React.FC<TikTokSafeZoneOverlayProps> = ({
  visible,
}) => {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 z-30 pointer-events-none transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Top Header Bar Danger Zone (~13%) */}
      <div className="absolute top-0 inset-x-0 h-[13%] bg-rose-500/20 border-b border-rose-400/60 flex items-end justify-between px-3 pb-1.5">
        <span className="text-[10px] font-semibold text-rose-100 tracking-tight">
          TikTok Top Header
        </span>
        <span className="text-[10px] text-rose-200/90">Viewers / Close</span>
      </div>

      {/* Right-Side Interaction Column Danger Zone */}
      <div className="absolute right-0 bottom-[26%] h-[36%] w-[18%] bg-rose-500/20 border-l border-t border-rose-400/60 flex flex-col items-center justify-center gap-2 p-1 text-center">
        <div className="w-6 h-6 rounded-full border border-rose-300/60 bg-rose-500/20" />
        <div className="w-6 h-6 rounded-full border border-rose-300/60 bg-rose-500/20" />
        <div className="w-6 h-6 rounded-full border border-rose-300/60 bg-rose-500/20" />
        <span className="text-[9px] font-semibold text-rose-100 leading-tight">
          UI Icons
        </span>
      </div>

      {/* Bottom Chat & Comment Input Danger Zone (~26%) */}
      <div className="absolute bottom-0 inset-x-0 h-[26%] bg-rose-500/20 border-t border-rose-400/60 flex flex-col justify-between p-3">
        <span className="text-[10px] font-semibold text-rose-100">
          Live Chat & Comments
        </span>
        <div className="h-7 w-[72%] rounded-lg border border-rose-300/45 bg-rose-950/35 flex items-center px-2.5">
          <span className="text-[10px] text-rose-200/80">Comment bar</span>
        </div>
      </div>

      {/* Clear Center Safe Zone Outline */}
      <div className="absolute top-[13%] bottom-[26%] left-[3%] right-[18%] border border-dashed border-emerald-400/85 rounded-lg flex items-start justify-start p-2">
        <span className="text-[10px] font-semibold text-emerald-200 bg-slate-950/65 px-1.5 py-0.5 rounded">
          Safe Framing Zone
        </span>
      </div>
    </div>
  );
};
