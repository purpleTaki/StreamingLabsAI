import React, { useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { AVATAR_SLOTS, AvatarSlotKey, CustomAvatarImages } from '../types/avatar';

interface AvatarSlotGridProps {
  customImages: CustomAvatarImages;
  onUploadSlot: (slot: AvatarSlotKey, file: File) => void;
  onClearSlot: (slot: AvatarSlotKey) => void;
  onClearAll: () => void;
}

export const AvatarSlotGrid: React.FC<AvatarSlotGridProps> = ({
  customImages,
  onUploadSlot,
  onClearSlot,
  onClearAll,
}) => {
  const inputRefs = useRef<Record<AvatarSlotKey, HTMLInputElement | null>>({
    idle: null,
    talking: null,
    blinkIdle: null,
    blinkTalking: null,
  });

  const uploadedCount = Object.values(customImages).filter(Boolean).length;

  return (
    <section
      aria-label="Custom PNG avatar slots"
      className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Custom PNG Slots</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Transparent PNGs · Blink slots fall back if empty
          </p>
        </div>

        {uploadedCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-[#1E222E] hover:bg-[#272D3C] border border-[#2D3342] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            Reset All
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {AVATAR_SLOTS.map((slot) => {
          const imageUrl = customImages[slot.key];

          return (
            <div
              key={slot.key}
              className="relative flex flex-col justify-between rounded-xl border border-[#262B38] bg-[#11141C] p-3 gap-2.5"
            >
              <input
                ref={(el) => {
                  inputRefs.current[slot.key] = el;
                }}
                type="file"
                accept="image/png,image/webp,image/gif,image/svg+xml"
                className="sr-only"
                aria-label={`Upload ${slot.label} PNG (${slot.description})`}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onUploadSlot(slot.key, file);
                  }
                  e.target.value = '';
                }}
              />

              {/* Header row with label and optional clear button */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    {slot.label}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                    {slot.description}
                  </div>
                </div>

                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => onClearSlot(slot.key)}
                    aria-label={`Remove ${slot.label} image`}
                    className="min-h-[44px] min-w-[44px] -mr-2.5 -mt-2.5 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-[#232836] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Compact Upload / Preview Button (>= 44px touch target) */}
              <button
                type="button"
                onClick={() => inputRefs.current[slot.key]?.click()}
                className={`group flex items-center gap-2.5 w-full min-h-[48px] px-2.5 py-2 rounded-lg border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                  imageUrl
                    ? 'border-emerald-500/40 bg-[#151A24] hover:border-emerald-400/70'
                    : 'border-dashed border-[#2E3445] bg-[#141822] hover:border-slate-500 hover:bg-[#191E2A]'
                }`}
              >
                {imageUrl ? (
                  <>
                    <div className="w-9 h-9 rounded-md transparency-checker-sm border border-[#2A303F] flex items-center justify-center overflow-hidden shrink-0">
                      <img
                        src={imageUrl}
                        alt={slot.label}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-xs font-medium text-emerald-300 group-hover:text-emerald-200 truncate">
                      Replace PNG
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-9 h-9 rounded-md bg-[#1D2230] border border-[#2C3243] flex items-center justify-center text-slate-400 group-hover:text-slate-200 shrink-0">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-200 truncate">
                        Upload PNG
                      </div>
                      {slot.fallbackLabel && (
                        <div className="text-[10px] text-slate-500 truncate">
                          {slot.fallbackLabel}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
