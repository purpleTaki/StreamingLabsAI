import React, { useRef } from 'react';
import { Trash2, Upload } from 'lucide-react';
import {
  AVATAR_SLOTS,
  AvatarSlotKey,
  CustomAvatarImages,
  EXPRESSIONS,
  ExpressionId,
} from '../types/avatar';

interface AvatarSlotGridProps {
  activeExpression: ExpressionId;
  customImages: CustomAvatarImages;
  onUploadSlot: (expression: ExpressionId, slot: AvatarSlotKey, file: File) => void;
  onClearSlot: (expression: ExpressionId, slot: AvatarSlotKey) => void;
  onClearExpression: (expression: ExpressionId) => void;
}

export const AvatarSlotGrid: React.FC<AvatarSlotGridProps> = ({
  activeExpression,
  customImages,
  onUploadSlot,
  onClearSlot,
  onClearExpression,
}) => {
  const inputRefs = useRef<Record<AvatarSlotKey, HTMLInputElement | null>>({
    idle: null,
    talking: null,
    blinkIdle: null,
    blinkTalking: null,
  });

  const expressionLabel =
    EXPRESSIONS.find((e) => e.id === activeExpression)?.label ?? 'Neutral';
  const uploadedCount = Object.values(customImages).filter(Boolean).length;

  return (
    <section
      aria-label={`${expressionLabel} custom PNG avatar slots`}
      className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-100 truncate">
            {expressionLabel} PNG Slots
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Saved locally ·{' '}
            {activeExpression === 'neutral'
              ? 'Blink slots fall back if empty'
              : 'Empty expression falls back to Neutral'}
          </p>
        </div>

        {uploadedCount > 0 && (
          <button
            type="button"
            onClick={() => onClearExpression(activeExpression)}
            className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-[#1E222E] hover:bg-[#272D3C] border border-[#2D3342] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            Reset {expressionLabel}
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
                aria-label={`Upload ${expressionLabel} ${slot.label} PNG (${slot.description})`}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onUploadSlot(activeExpression, slot.key, file);
                  }
                  e.target.value = '';
                }}
              />

              {/* Header row */}
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-100 truncate">
                  {slot.label}
                </div>
                <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                  {slot.description}
                </div>
              </div>

              {/* Upload / Preview Button (>= 48px touch target) */}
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
                        alt={`${expressionLabel} ${slot.label}`}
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

              {/* Explicit Reset / Clear Slot button */}
              <button
                type="button"
                disabled={!imageUrl}
                onClick={() => onClearSlot(activeExpression, slot.key)}
                aria-label={`Reset / Clear ${expressionLabel} ${slot.label} slot`}
                className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[#252A36] bg-[#161A24] hover:bg-[#1F2432] hover:border-slate-600 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Slot</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
