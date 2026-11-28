import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Minimize2, Sun, X } from 'lucide-react';
import { EXPRESSIONS, ExpressionId, SCENES, SceneId } from '../types/avatar';

interface BroadcastFloatingControlsProps {
  activeScene: SceneId;
  activeExpression: ExpressionId;
  wakeLockEnabled: boolean;
  wakeLockActive: boolean;
  wakeLockSupported: boolean;
  chatVisible: boolean;
  hasChatUrl: boolean;
  onSelectScene: (scene: SceneId) => void;
  onSelectExpression: (expression: ExpressionId) => void;
  onToggleWakeLock: () => void;
  onToggleChat: () => void;
  onExitBroadcast: () => void;
}

const AUTO_FADE_DELAY_MS = 3500;

export const BroadcastFloatingControls: React.FC<
  BroadcastFloatingControlsProps
> = ({
  activeScene,
  activeExpression,
  wakeLockEnabled,
  wakeLockActive,
  wakeLockSupported,
  chatVisible,
  hasChatUrl,
  onSelectScene,
  onSelectExpression,
  onToggleWakeLock,
  onToggleChat,
  onExitBroadcast,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isFaded, setIsFaded] = useState(false);
  const fadeTimerRef = useRef<number | null>(null);

  const scheduleAutoFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
    }
    setIsFaded(false);
    fadeTimerRef.current = window.setTimeout(() => {
      setIsFaded(true);
    }, AUTO_FADE_DELAY_MS);
  }, []);

  useEffect(() => {
    scheduleAutoFade();
    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, [scheduleAutoFade, isCollapsed]);

  if (isCollapsed) {
    return (
      <button
        type="button"
        onClick={() => {
          setIsCollapsed(false);
          scheduleAutoFade();
        }}
        aria-label="Expand broadcast controls"
        title="Show Broadcast Controls"
        className="fixed bottom-4 right-4 z-[60] w-9 h-9 rounded-full bg-slate-950/55 hover:bg-slate-900/90 border border-white/25 backdrop-blur-md flex items-center justify-center opacity-45 hover:opacity-100 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-emerald-400"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
      </button>
    );
  }

  return (
    <div
      onPointerDown={scheduleAutoFade}
      onMouseEnter={() => setIsFaded(false)}
      onMouseLeave={scheduleAutoFade}
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-24px)] max-w-md rounded-2xl bg-slate-950/75 backdrop-blur-md border border-white/15 p-2.5 shadow-2xl space-y-2 transition-opacity duration-300 ${
        isFaded ? 'opacity-25 hover:opacity-100' : 'opacity-100'
      }`}
    >
      {/* Top row: Quick Scenes + Collapse + Exit Broadcast */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 flex-1 min-w-0">
          {SCENES.map((scene) => {
            const active = activeScene === scene.id;
            const shortLabel =
              scene.id === 'starting'
                ? 'Starting'
                : scene.id === 'live'
                  ? 'Live'
                  : 'BRB';
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  onSelectScene(scene.id);
                  scheduleAutoFade();
                }}
                className={`flex-1 min-h-[38px] px-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setIsCollapsed(true)}
          aria-label="Collapse controls to corner dot"
          title="Collapse to Corner Dot"
          className="min-h-[38px] min-w-[38px] rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center shrink-0 transition-colors"
        >
          <Minimize2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onExitBroadcast}
          className="min-h-[38px] px-2.5 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap"
        >
          <X className="w-3.5 h-3.5" />
          <span>Exit Broadcast</span>
        </button>
      </div>

      {/* Bottom row: Quick Expressions + Chat Eye Toggle + Wake Lock Toggle */}
      <div className="flex items-center gap-1.5">
        <div className="grid grid-cols-4 gap-1 flex-1 min-w-0">
          {EXPRESSIONS.map((expr) => {
            const active = activeExpression === expr.id;
            return (
              <button
                key={expr.id}
                type="button"
                onClick={() => {
                  onSelectExpression(expr.id);
                  scheduleAutoFade();
                }}
                className={`min-h-[36px] px-1.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-100'
                    : 'bg-white/8 border border-transparent text-slate-300 hover:bg-white/15'
                }`}
              >
                {expr.label}
              </button>
            );
          })}
        </div>

        {/* Chat Visibility Quick Eye Toggle */}
        <button
          type="button"
          aria-pressed={chatVisible}
          onClick={() => {
            onToggleChat();
            scheduleAutoFade();
          }}
          title={
            !hasChatUrl
              ? 'No Chat URL set'
              : chatVisible
                ? 'Hide Live Chat Overlay'
                : 'Show Live Chat Overlay'
          }
          className={`min-h-[36px] px-2 rounded-lg text-[11px] font-medium flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap ${
            chatVisible && hasChatUrl
              ? 'bg-sky-500/20 border border-sky-400/60 text-sky-200'
              : 'bg-white/8 border border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          {chatVisible ? (
            <Eye className="w-3 h-3" />
          ) : (
            <EyeOff className="w-3 h-3" />
          )}
          <span>Chat</span>
        </button>

        {wakeLockSupported && (
          <button
            type="button"
            onClick={() => {
              onToggleWakeLock();
              scheduleAutoFade();
            }}
            title={
              wakeLockActive
                ? 'Screen Wake Lock Active'
                : wakeLockEnabled
                  ? 'Wake Lock Pending'
                  : 'Screen Wake Lock Off'
            }
            className={`min-h-[36px] px-2 rounded-lg text-[11px] font-medium flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap ${
              wakeLockActive
                ? 'bg-amber-500/20 border border-amber-400/60 text-amber-200'
                : 'bg-white/8 border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sun className="w-3 h-3" />
            <span>{wakeLockActive ? 'Awake' : 'Wake Off'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
