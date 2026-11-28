import React from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { BreakAvatarMode, SceneId } from '../types/avatar';

interface SceneControlsProps {
  activeScene: SceneId;
  startingSoonText: string;
  brbText: string;
  countdownEnabled: boolean;
  countdownDurationSec: number;
  countdownRemainingSec: number;
  isCountdownRunning: boolean;
  breakAvatarMode: BreakAvatarMode;
  muteInBreak: boolean;
  onChangeStartingSoonText: (text: string) => void;
  onChangeBrbText: (text: string) => void;
  onToggleCountdownEnabled: (enabled: boolean) => void;
  onChangeCountdownDuration: (seconds: number) => void;
  onToggleCountdownRun: () => void;
  onResetCountdown: () => void;
  onChangeBreakAvatarMode: (mode: BreakAvatarMode) => void;
  onToggleMuteInBreak: (mute: boolean) => void;
}

const COUNTDOWN_PRESETS = [
  { label: '1m', seconds: 60 },
  { label: '3m', seconds: 180 },
  { label: '5m', seconds: 300 },
  { label: '10m', seconds: 600 },
];

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const SceneControls: React.FC<SceneControlsProps> = ({
  activeScene,
  startingSoonText,
  brbText,
  countdownEnabled,
  countdownDurationSec,
  countdownRemainingSec,
  isCountdownRunning,
  breakAvatarMode,
  muteInBreak,
  onChangeStartingSoonText,
  onChangeBrbText,
  onToggleCountdownEnabled,
  onChangeCountdownDuration,
  onToggleCountdownRun,
  onResetCountdown,
  onChangeBreakAvatarMode,
  onToggleMuteInBreak,
}) => {
  if (activeScene === 'live') {
    return null;
  }

  const isStarting = activeScene === 'starting';

  return (
    <section
      aria-label={`${isStarting ? 'Starting Soon' : 'BRB'} scene settings`}
      className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 space-y-3.5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-100">
          {isStarting ? 'Starting Soon Overlay' : 'BRB Overlay'}
        </h2>

        {/* Avatar visibility in break scene: Hide vs Dim */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#11141C] border border-[#252A36]">
          <button
            type="button"
            onClick={() => onChangeBreakAvatarMode('dim')}
            className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              breakAvatarMode === 'dim'
                ? 'bg-[#252B3B] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Dim Avatar
          </button>
          <button
            type="button"
            onClick={() => onChangeBreakAvatarMode('hide')}
            className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              breakAvatarMode === 'hide'
                ? 'bg-[#252B3B] text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Hide Avatar
          </button>
        </div>
      </div>

      {/* Editable Status Text */}
      <div className="space-y-1.5">
        <label
          htmlFor="scene-status-input"
          className="block text-xs font-medium text-slate-300"
        >
          Status Message
        </label>
        <input
          id="scene-status-input"
          type="text"
          maxLength={64}
          value={isStarting ? startingSoonText : brbText}
          onChange={(e) =>
            isStarting
              ? onChangeStartingSoonText(e.target.value)
              : onChangeBrbText(e.target.value)
          }
          placeholder={isStarting ? 'Stream Starting Soon' : 'Be Right Back'}
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#10131A] border border-[#282E3D] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
        />
      </div>

      {/* Mute avatar reactivity toggle during break scenes */}
      <label className="flex items-center justify-between gap-3 min-h-[40px] cursor-pointer">
        <span className="text-xs font-medium text-slate-300">
          Mute avatar mouth movement in this scene
        </span>
        <input
          type="checkbox"
          checked={muteInBreak}
          onChange={(e) => onToggleMuteInBreak(e.target.checked)}
          className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
        />
      </label>

      {/* Optional Countdown Timer for Starting Soon */}
      {isStarting && (
        <div className="pt-3 border-t border-[#222734] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2.5 min-h-[36px] cursor-pointer">
              <input
                type="checkbox"
                checked={countdownEnabled}
                onChange={(e) => onToggleCountdownEnabled(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
              <span className="text-xs font-medium text-slate-200">
                Show Countdown Timer
              </span>
            </label>

            {countdownEnabled && (
              <span className="font-mono-tabular text-sm font-semibold text-emerald-400">
                {formatCountdown(countdownRemainingSec)}
              </span>
            )}
          </div>

          {countdownEnabled && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {COUNTDOWN_PRESETS.map((preset) => (
                  <button
                    key={preset.seconds}
                    type="button"
                    onClick={() => onChangeCountdownDuration(preset.seconds)}
                    className={`min-h-[38px] px-2.5 rounded-lg text-xs font-mono-tabular font-medium border transition-colors ${
                      countdownDurationSec === preset.seconds
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                        : 'border-[#262B38] bg-[#11141C] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleCountdownRun}
                  className="min-h-[38px] px-3 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center gap-1.5 transition-colors"
                >
                  {isCountdownRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Start</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onResetCountdown}
                  aria-label="Reset countdown timer"
                  className="min-h-[38px] min-w-[38px] px-2.5 rounded-lg border border-[#262B38] bg-[#11141C] hover:bg-[#1D2230] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
