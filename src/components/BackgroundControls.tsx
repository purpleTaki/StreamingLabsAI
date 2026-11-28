import React, { useRef } from 'react';
import {
  Film,
  Image as ImageIcon,
  Link2,
  MousePointerClick,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BACKGROUND_PRESETS,
  BackgroundFitMode,
  BackgroundMedia,
  BackgroundMode,
  BackgroundTransform,
  DEFAULT_BACKGROUND_TRANSFORM,
} from '../types/avatar';
import { isValidEmbedUrl } from '../utils/avatarStorage';

interface BackgroundControlsProps {
  bgMode: BackgroundMode;
  solidColor: string;
  backgroundMedia: BackgroundMedia | null;
  embedUrl: string;
  interactWithEmbed: boolean;
  bgTransform: BackgroundTransform;
  onSelectSolidColor: (color: string) => void;
  onUploadBackground: (file: File) => void;
  onClearBackgroundMedia: () => void;
  onChangeEmbedUrl: (url: string) => void;
  onClearEmbedUrl: () => void;
  onToggleInteractWithEmbed: (interact: boolean) => void;
  onSelectMode: (mode: BackgroundMode) => void;
  onChangeBgTransform: (next: BackgroundTransform) => void;
  onResetBgTransform: () => void;
}

const FIT_MODES: { id: BackgroundFitMode; label: string }[] = [
  { id: 'cover', label: 'Cover' },
  { id: 'contain', label: 'Contain' },
  { id: 'fill', label: 'Fill' },
];

const BG_MODES: { id: BackgroundMode; label: string }[] = [
  { id: 'solid', label: 'Solid Color' },
  { id: 'media', label: 'Media Upload' },
  { id: 'embed', label: 'Live URL' },
];

export const BackgroundControls: React.FC<BackgroundControlsProps> = ({
  bgMode,
  solidColor,
  backgroundMedia,
  embedUrl,
  interactWithEmbed,
  bgTransform,
  onSelectSolidColor,
  onUploadBackground,
  onClearBackgroundMedia,
  onChangeEmbedUrl,
  onClearEmbedUrl,
  onToggleInteractWithEmbed,
  onSelectMode,
  onChangeBgTransform,
  onResetBgTransform,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isVideo = backgroundMedia?.mimeType.startsWith('video/');
  const validEmbedUrl = isValidEmbedUrl(embedUrl);
  const hasInvalidEmbedUrl = embedUrl.trim().length > 0 && !validEmbedUrl;

  const isBgTransformDefault =
    bgTransform.scale === DEFAULT_BACKGROUND_TRANSFORM.scale &&
    bgTransform.offsetX === DEFAULT_BACKGROUND_TRANSFORM.offsetX &&
    bgTransform.offsetY === DEFAULT_BACKGROUND_TRANSFORM.offsetY &&
    bgTransform.fitMode === DEFAULT_BACKGROUND_TRANSFORM.fitMode;

  const showFramingControls =
    (bgMode === 'media' && Boolean(backgroundMedia)) ||
    (bgMode === 'embed' && Boolean(validEmbedUrl));

  return (
    <section
      aria-label="Stage background settings"
      className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
    >
      <div>
        <h2 className="text-sm font-semibold text-slate-100">
          Stage Background
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Solid color, uploaded media, or live stream URL
        </p>
      </div>

      {/* 3-Mode Selector: Solid Color | Media Upload | Live URL */}
      <div
        role="group"
        aria-label="Background mode"
        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#11141C] border border-[#252A36]"
      >
        {BG_MODES.map((m) => {
          const active = bgMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectMode(m.id)}
              className={`min-h-[40px] px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                active
                  ? 'bg-[#252B3B] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Mode 1: Solid Color Presets & Custom Picker */}
      {bgMode === 'solid' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Color Presets</span>
            <span className="font-mono-tabular text-slate-400 uppercase">
              {solidColor}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {BACKGROUND_PRESETS.map((preset) => {
              const isSelected =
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
      )}

      {/* Mode 2: Custom Uploaded Image or Looping Video */}
      {bgMode === 'media' && (
        <div className="space-y-3">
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
                backgroundMedia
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
      )}

      {/* Mode 3: Live URL (VDO.Ninja) */}
      {bgMode === 'embed' && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor="live-embed-url-input"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Link2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Live URL (VDO.Ninja)</span>
            </label>

            <div className="flex items-center gap-2">
              <input
                id="live-embed-url-input"
                type="url"
                value={embedUrl}
                onChange={(e) => onChangeEmbedUrl(e.target.value)}
                placeholder="https://vdo.ninja/?view=...&cleanoutput"
                className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-xl bg-[#10131A] border border-[#282E3D] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />

              <button
                type="button"
                disabled={!embedUrl}
                onClick={onClearEmbedUrl}
                aria-label="Clear live embed URL"
                className="min-h-[44px] px-3 rounded-xl border border-[#262B38] bg-[#11141C] hover:bg-[#1E2330] hover:border-slate-600 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>

            {hasInvalidEmbedUrl && (
              <p className="text-[11px] text-amber-400">
                Enter a valid https:// or http:// viewer URL.
              </p>
            )}
          </div>

          {/* Interact with Embed Toggle */}
          <label className="flex items-center justify-between gap-3 rounded-xl border border-[#262B38] bg-[#11141C] px-3.5 py-2.5 min-h-[48px] cursor-pointer hover:border-slate-600 transition-colors">
            <div className="flex items-start gap-2.5 min-w-0">
              <MousePointerClick className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-100">
                  Interact with Embed
                </div>
                <div className="text-[11px] text-slate-400">
                  {interactWithEmbed
                    ? 'On: taps pass through to Play / Unmute inside stream'
                    : 'Off: avatar dragging & background panning active'}
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={interactWithEmbed}
              onChange={(e) => onToggleInteractWithEmbed(e.target.checked)}
              className="w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0"
            />
          </label>
        </div>
      )}

      {/* Shared Adjustable Framing Controls for Media Upload and Live URL */}
      {showFramingControls && (
        <div className="pt-3 border-t border-[#222734] space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-200">
                {bgMode === 'embed' ? 'Stream Crop & Framing' : 'Background Framing'}
              </div>
              <div className="text-[11px] text-slate-400">
                {bgMode === 'embed' && interactWithEmbed
                  ? 'Use sliders below while Interact mode is active'
                  : 'Drag empty stage space or use sliders to pan'}
              </div>
            </div>

            <button
              type="button"
              disabled={isBgTransformDefault}
              onClick={onResetBgTransform}
              className="min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white bg-[#1E222E] hover:bg-[#272D3C] border border-[#2D3342] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Background</span>
            </button>
          </div>

          {/* Fit Mode Toggle (for uploaded image/video media) */}
          {bgMode === 'media' && (
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-300">Fit Mode</div>
              <div
                role="group"
                aria-label="Background fit mode"
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#11141C] border border-[#252A36]"
              >
                {FIT_MODES.map((fit) => {
                  const selected = bgTransform.fitMode === fit.id;
                  return (
                    <button
                      key={fit.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onChangeBgTransform({ ...bgTransform, fitMode: fit.id })
                      }
                      className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                        selected
                          ? 'bg-[#252B3B] text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {fit.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Background Scale / Zoom (100% to 250%) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="bg-scale-slider" className="font-medium text-slate-300">
                Zoom / Scale
              </label>
              <span className="font-mono-tabular text-emerald-400 font-medium">
                {bgTransform.scale}%
              </span>
            </div>
            <input
              id="bg-scale-slider"
              type="range"
              min={100}
              max={250}
              step={1}
              value={bgTransform.scale}
              onChange={(e) =>
                onChangeBgTransform({
                  ...bgTransform,
                  scale: Number(e.target.value),
                })
              }
              className="studio-slider"
            />
          </div>

          {/* X / Y Pan Offsets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="bg-pan-x-slider" className="font-medium text-slate-300">
                  Pan X
                </label>
                <span className="font-mono-tabular text-slate-200">
                  {bgTransform.offsetX > 0
                    ? `+${bgTransform.offsetX.toFixed(0)}%`
                    : `${bgTransform.offsetX.toFixed(0)}%`}
                </span>
              </div>
              <input
                id="bg-pan-x-slider"
                type="range"
                min={-50}
                max={50}
                step={1}
                value={bgTransform.offsetX}
                onChange={(e) =>
                  onChangeBgTransform({
                    ...bgTransform,
                    offsetX: Number(e.target.value),
                  })
                }
                className="studio-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="bg-pan-y-slider" className="font-medium text-slate-300">
                  Pan Y
                </label>
                <span className="font-mono-tabular text-slate-200">
                  {bgTransform.offsetY > 0
                    ? `+${bgTransform.offsetY.toFixed(0)}%`
                    : `${bgTransform.offsetY.toFixed(0)}%`}
                </span>
              </div>
              <input
                id="bg-pan-y-slider"
                type="range"
                min={-50}
                max={50}
                step={1}
                value={bgTransform.offsetY}
                onChange={(e) =>
                  onChangeBgTransform({
                    ...bgTransform,
                    offsetY: Number(e.target.value),
                  })
                }
                className="studio-slider"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
