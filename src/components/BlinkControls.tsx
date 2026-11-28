import React from 'react';
import { Eye, RotateCcw } from 'lucide-react';
import {
  BlinkMode,
  BlinkSettings,
  DEFAULT_BLINK_SETTINGS,
} from '../types/avatar';

interface BlinkControlsProps {
  settings: BlinkSettings;
  onChangeSettings: (next: BlinkSettings) => void;
  onTriggerManualBlink: () => void;
}

const BLINK_MODES: { id: BlinkMode; label: string }[] = [
  { id: 'random', label: 'Random' },
  { id: 'fixed', label: 'Fixed Timer' },
  { id: 'off', label: 'Off / Manual' },
];

export const BlinkControls: React.FC<BlinkControlsProps> = ({
  settings,
  onChangeSettings,
  onTriggerManualBlink,
}) => {
  const isDefault =
    settings.mode === DEFAULT_BLINK_SETTINGS.mode &&
    settings.minDelaySec === DEFAULT_BLINK_SETTINGS.minDelaySec &&
    settings.maxDelaySec === DEFAULT_BLINK_SETTINGS.maxDelaySec &&
    settings.rapidMode === DEFAULT_BLINK_SETTINGS.rapidMode &&
    settings.fixedIntervalSec === DEFAULT_BLINK_SETTINGS.fixedIntervalSec &&
    settings.durationMs === DEFAULT_BLINK_SETTINGS.durationMs;

  return (
    <section
      aria-label="Blink timing and mode controls"
      className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Blink Timing & Modes
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Controls automatic or manual eye blinks
          </p>
        </div>

        <button
          type="button"
          disabled={isDefault}
          onClick={() => onChangeSettings(DEFAULT_BLINK_SETTINGS)}
          className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white bg-[#1E222E] hover:bg-[#272D3C] border border-[#2D3342] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div
        role="group"
        aria-label="Blink mode"
        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#11141C] border border-[#252A36]"
      >
        {BLINK_MODES.map((m) => {
          const active = settings.mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChangeSettings({ ...settings, mode: m.id })}
              className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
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

      {/* Mode-Specific Controls */}
      {settings.mode === 'random' && (
        <div className="space-y-3.5">
          {/* Min Delay */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="blink-min-slider" className="font-medium text-slate-300">
                Min Delay
              </label>
              <span className="font-mono-tabular text-slate-200 font-medium">
                {settings.minDelaySec.toFixed(1)}s
              </span>
            </div>
            <input
              id="blink-min-slider"
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={settings.minDelaySec}
              onChange={(e) => {
                const nextMin = Number(e.target.value);
                onChangeSettings({
                  ...settings,
                  minDelaySec: nextMin,
                  maxDelaySec: Math.max(nextMin, settings.maxDelaySec),
                });
              }}
              className="studio-slider"
            />
          </div>

          {/* Max Delay */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="blink-max-slider" className="font-medium text-slate-300">
                Max Delay
              </label>
              <span className="font-mono-tabular text-slate-200 font-medium">
                {settings.maxDelaySec.toFixed(1)}s
              </span>
            </div>
            <input
              id="blink-max-slider"
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={settings.maxDelaySec}
              onChange={(e) => {
                const nextMax = Number(e.target.value);
                onChangeSettings({
                  ...settings,
                  maxDelaySec: nextMax,
                  minDelaySec: Math.min(settings.minDelaySec, nextMax),
                });
              }}
              className="studio-slider"
            />
          </div>

          {/* Blink A Lot / Rapid Mode Toggle */}
          <label className="flex items-center justify-between gap-3 rounded-xl border border-[#262B38] bg-[#11141C] px-3.5 py-2.5 min-h-[48px] cursor-pointer hover:border-slate-600 transition-colors">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-100">
                Blink A Lot / Rapid Mode
              </div>
              <div className="text-[11px] text-slate-400">
                Tightens intervals and adds occasional double-blinks
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.rapidMode}
              onChange={(e) =>
                onChangeSettings({ ...settings, rapidMode: e.target.checked })
              }
              className="w-4 h-4 accent-emerald-500 rounded cursor-pointer shrink-0"
            />
          </label>
        </div>
      )}

      {settings.mode === 'fixed' && (
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="blink-fixed-slider" className="font-medium text-slate-300">
              Fixed Interval
            </label>
            <span className="font-mono-tabular text-emerald-400 font-medium">
              {settings.fixedIntervalSec.toFixed(1)}s
            </span>
          </div>
          <input
            id="blink-fixed-slider"
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={settings.fixedIntervalSec}
            onChange={(e) =>
              onChangeSettings({
                ...settings,
                fixedIntervalSec: Number(e.target.value),
              })
            }
            className="studio-slider"
          />
        </div>
      )}

      {settings.mode === 'off' && (
        <div className="rounded-xl border border-[#262B38] bg-[#11141C] px-3.5 py-3 text-xs text-slate-400">
          Automatic blinking is disabled. Use the manual blink button below whenever you want to trigger a blink.
        </div>
      )}

      <div className="border-t border-[#222734]" />

      {/* Blink Duration Slider (80ms to 300ms) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2 text-xs">
          <label htmlFor="blink-duration-slider" className="font-medium text-slate-300">
            Blink Duration
          </label>
          <span className="font-mono-tabular text-slate-200 font-medium">
            {settings.durationMs}ms
          </span>
        </div>
        <input
          id="blink-duration-slider"
          type="range"
          min={80}
          max={300}
          step={10}
          value={settings.durationMs}
          onChange={(e) =>
            onChangeSettings({
              ...settings,
              durationMs: Number(e.target.value),
            })
          }
          className="studio-slider"
        />
      </div>

      {/* Manual Blink Trigger */}
      <button
        type="button"
        onClick={onTriggerManualBlink}
        className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#2D3342] bg-[#1E222E] hover:bg-[#272D3C] hover:border-slate-500 text-xs font-semibold text-slate-100 flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:scale-[0.99]"
      >
        <Eye className="w-4 h-4 text-emerald-400" />
        <span>Trigger Blink</span>
      </button>
    </section>
  );
};
