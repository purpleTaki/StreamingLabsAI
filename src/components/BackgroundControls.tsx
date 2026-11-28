import React, { useRef } from 'react';
import { Film, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import {
  BACKGROUND_PRESETS,
  BackgroundMedia,
  BackgroundMode,
} from '../types/avatar';

interface BackgroundControlsProps {
  bgMode: BackgroundMode;
  solidColor: string;
  backgroundMedia: BackgroundMedia | null;
  onSelectSolidColor: (color: string) => void;
  onUploadBackground: (file: File) => void;
  onClearBackgroundMedia: () => void;
  onSelectMode: (mode: BackgroundMode) => void;
}

export const BackgroundControls: React.FC<BackgroundControlsProps> = ({
  bgMode,
  solidColor,
  backgroundMedia,
  onSelectSolidColor,
  onUploadBackground,
  onClearBackgroundMedia,
  onSelectMode,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isVideo = backgroundMedia?.mimeType.startsWith('video/');

  return (
    <section
      aria-label="Stage background settings"
      className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Stage Background
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Solid color or custom image / looping video
          </p>
        </div>

        {/* Mode toggle when custom media exists */}
        {backgroundMedia && (
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#11141C] border border-[#252A36]">
            <button
              type="button"
              onClick={() => onSelectMode('solid')}
              className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                bgMode === 'solid'
                  ? 'bg-[#252B3B] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Color
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('media')}
              className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                bgMode === 'media'
                  ? 'bg-[#252B3B] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Media
            </button>
          </div>
        )}
      </div>

      {/* Solid Color Presets & Color Picker */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-300">Solid Color</span>
          <span className="font-mono-tabular text-slate-400 uppercase">
            {solidColor}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {BACKGROUND_PRESETS.map((preset) => {
            const isSelected =
              bgMode === 'solid' &&
              solidColor.toLowerCase() === preset.color.toLowerCase();

            return (
              <button
                key={preset.color}
                type="button"
                onClick={() => onSelectSolidColor(preset.color)}
                className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                  isSelected
                    ? 'border-emerald-400 bg-emerald-500/12 text-white'
                    : 'border-[#262B38] bg-[#11141C] text-slate-300 hover:border-slate-500'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-md border border-white/20 shrink-0"
                  style={{ backgroundColor: preset.color }}
                />
                <span className="text-xs font-medium truncate">
                  {preset.label}
                </span>
              </button>
            );
          })}

          {/* Custom Color Picker */}
          <label
            htmlFor="bg-color-picker"
            className="min-h-[44px] px-2.5 py-2 rounded-xl border border-[#262B38] bg-[#11141C] hover:border-slate-500 text-slate-300 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <input
              id="bg-color-picker"
              type="color"
              value={solidColor}
              onChange={(e) => onSelectSolidColor(e.target.value)}
              className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 p-0 shrink-0"
              aria-label="Custom background color"
            />
            <span className="text-xs font-medium truncate">Custom</span>
          </label>
        </div>
      </div>

      <div className="border-t border-[#222734]" />

      {/* Custom Uploaded Image or Looping Video */}
      <div className="space-y-2.5">
        <div className="text-xs font-medium text-slate-300">
          Custom Image or Looping Video
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
          className="sr-only"
          aria-label="Upload custom stage background image or video"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              onUploadBackground(file);
            }
            e.target.value = '';
          }}
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`flex-1 min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
              backgroundMedia && bgMode === 'media'
                ? 'border-emerald-500/45 bg-[#151B25] hover:border-emerald-400'
                : 'border-dashed border-[#2E3445] bg-[#11141C] hover:border-slate-500'
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-[#1D2230] border border-[#2C3243] flex items-center justify-center text-slate-300 shrink-0">
              {backgroundMedia ? (
                isVideo ? (
                  <Film className="w-4 h-4 text-emerald-400" />
                ) : (
                  <ImageIcon className="w-4 h-4 text-emerald-400" />
                )
              ) : (
                <Upload className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-100 truncate">
                {backgroundMedia ? backgroundMedia.name : 'Upload Background Media'}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                .png, .jpg, .webp, .mp4, .webm · Saved in IndexedDB
              </div>
            </div>
          </button>

          {backgroundMedia && (
            <button
              type="button"
              onClick={onClearBackgroundMedia}
              aria-label="Clear custom background media"
              className="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-[#262B38] bg-[#11141C] hover:bg-[#1E2330] hover:border-slate-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
