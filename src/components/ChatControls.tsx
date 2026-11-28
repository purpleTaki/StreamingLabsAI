import React from 'react';
import { Eye, EyeOff, MessageSquare, RotateCcw, Trash2 } from 'lucide-react';
import { ChatOverlaySettings, DEFAULT_CHAT_OVERLAY } from '../types/avatar';
import { isValidEmbedUrl } from '../utils/avatarStorage';

interface ChatControlsProps {
  settings: ChatOverlaySettings;
  onChangeSettings: (next: ChatOverlaySettings) => void;
  onClearUrl: () => void;
  onResetLayout: () => void;
}

export const ChatControls: React.FC<ChatControlsProps> = ({
  settings,
  onChangeSettings,
  onClearUrl,
  onResetLayout,
}) => {
  const validUrl = isValidEmbedUrl(settings.url);
  const hasInvalidUrl = settings.url.trim().length > 0 && !validUrl;

  const isLayoutDefault =
    settings.posX === DEFAULT_CHAT_OVERLAY.posX &&
    settings.posY === DEFAULT_CHAT_OVERLAY.posY &&
    settings.widthPercent === DEFAULT_CHAT_OVERLAY.widthPercent &&
    settings.heightPercent === DEFAULT_CHAT_OVERLAY.heightPercent &&
    settings.opacity === DEFAULT_CHAT_OVERLAY.opacity;

  return (
    <section
      aria-label="Live chat overlay settings"
      className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Live Chat Overlay
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Transparent chat widget layered above the stage background
          </p>
        </div>

        <button
          type="button"
          aria-pressed={settings.visible}
          onClick={() =>
            onChangeSettings({ ...settings, visible: !settings.visible })
          }
          className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
            settings.visible
              ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
              : 'bg-[#11141C] border-[#262B38] text-slate-300 hover:text-white'
          }`}
        >
          {settings.visible ? (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Visible</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hidden</span>
            </>
          )}
        </button>
      </div>

      {/* Chat Widget URL Input + Clear */}
      <div className="space-y-1.5">
        <label
          htmlFor="chat-widget-url-input"
          className="flex items-center gap-1.5 text-xs font-medium text-slate-300"
        >
          <MessageSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Chat Widget URL</span>
        </label>

        <div className="flex items-center gap-2">
          <input
            id="chat-widget-url-input"
            type="url"
            value={settings.url}
            onChange={(e) =>
              onChangeSettings({ ...settings, url: e.target.value })
            }
            placeholder="https://tikfinity.zerody.one/widget/..."
            className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-xl bg-[#10131A] border border-[#282E3D] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
          />

          <button
            type="button"
            disabled={!settings.url}
            onClick={onClearUrl}
            aria-label="Clear chat widget URL"
            className="min-h-[44px] px-3 rounded-xl border border-[#262B38] bg-[#11141C] hover:bg-[#1E2330] hover:border-slate-600 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>

        {hasInvalidUrl && (
          <p className="text-[11px] text-amber-400">
            Enter a valid https:// or http:// chat overlay URL.
          </p>
        )}
      </div>

      <div className="border-t border-[#222734]" />

      {/* Layout & Opacity Sliders */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-200">
              Size & Opacity
            </div>
            <div className="text-[11px] text-slate-400">
              Drag the chat box directly on the 9:16 stage to reposition
            </div>
          </div>

          <button
            type="button"
            disabled={isLayoutDefault}
            onClick={onResetLayout}
            className="min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white bg-[#1E222E] hover:bg-[#272D3C] border border-[#2D3342] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Width & Height Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="chat-width-slider" className="font-medium text-slate-300">
                Width
              </label>
              <span className="font-mono-tabular text-emerald-400 font-medium">
                {settings.widthPercent}%
              </span>
            </div>
            <input
              id="chat-width-slider"
              type="range"
              min={25}
              max={100}
              step={1}
              value={settings.widthPercent}
              onChange={(e) =>
                onChangeSettings({
                  ...settings,
                  widthPercent: Number(e.target.value),
                })
              }
              className="studio-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="chat-height-slider" className="font-medium text-slate-300">
                Height
              </label>
              <span className="font-mono-tabular text-emerald-400 font-medium">
                {settings.heightPercent}%
              </span>
            </div>
            <input
              id="chat-height-slider"
              type="range"
              min={15}
              max={90}
              step={1}
              value={settings.heightPercent}
              onChange={(e) =>
                onChangeSettings({
                  ...settings,
                  heightPercent: Number(e.target.value),
                })
              }
              className="studio-slider"
            />
          </div>
        </div>

        {/* Opacity Slider */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="chat-opacity-slider" className="font-medium text-slate-300">
              Opacity
            </label>
            <span className="font-mono-tabular text-slate-200 font-medium">
              {settings.opacity}%
            </span>
          </div>
          <input
            id="chat-opacity-slider"
            type="range"
            min={20}
            max={100}
            step={5}
            value={settings.opacity}
            onChange={(e) =>
              onChangeSettings({
                ...settings,
                opacity: Number(e.target.value),
              })
            }
            className="studio-slider"
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Chat Position</span>
          <span className="font-mono-tabular text-slate-200">
            X {settings.posX.toFixed(0)}% · Y {settings.posY.toFixed(0)}%
          </span>
        </div>
      </div>
    </section>
  );
};
