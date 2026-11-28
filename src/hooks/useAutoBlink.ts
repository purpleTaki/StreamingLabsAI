import { useCallback, useEffect, useRef, useState } from 'react';
import { BlinkSettings } from '../types/avatar';

export interface AutoBlinkResult {
  isBlinking: boolean;
  triggerManualBlink: () => void;
}

export function useAutoBlink(settings: BlinkSettings): AutoBlinkResult {
  const [isBlinking, setIsBlinking] = useState(false);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const manualTimerRef = useRef<number | null>(null);

  const triggerManualBlink = useCallback(() => {
    if (manualTimerRef.current !== null) {
      window.clearTimeout(manualTimerRef.current);
      manualTimerRef.current = null;
    }
    setIsBlinking(true);
    manualTimerRef.current = window.setTimeout(() => {
      setIsBlinking(false);
      manualTimerRef.current = null;
    }, settingsRef.current.durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (manualTimerRef.current !== null) {
        window.clearTimeout(manualTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (settings.mode === 'off') {
      setIsBlinking(false);
      return;
    }

    let waitTimer: number | null = null;
    let blinkTimer: number | null = null;
    let doubleGapTimer: number | null = null;
    let doubleBlinkTimer: number | null = null;
    let isCancelled = false;

    const clearAllTimers = () => {
      if (waitTimer !== null) window.clearTimeout(waitTimer);
      if (blinkTimer !== null) window.clearTimeout(blinkTimer);
      if (doubleGapTimer !== null) window.clearTimeout(doubleGapTimer);
      if (doubleBlinkTimer !== null) window.clearTimeout(doubleBlinkTimer);
    };

    const scheduleNextBlink = () => {
      if (isCancelled) return;

      let waitMs: number;
      if (settings.mode === 'fixed') {
        waitMs = Math.max(250, settings.fixedIntervalSec * 1000);
      } else {
        const minMs = Math.min(settings.minDelaySec, settings.maxDelaySec) * 1000;
        const maxMs = Math.max(settings.minDelaySec, settings.maxDelaySec) * 1000;
        const baseRandomMs = minMs + Math.random() * (maxMs - minMs);

        if (settings.rapidMode) {
          // Rapid Mode tightens intervals and stays brisk
          waitMs = Math.max(400, Math.min(2200, baseRandomMs * 0.42));
        } else {
          waitMs = Math.max(300, baseRandomMs);
        }
      }

      waitTimer = window.setTimeout(() => {
        if (isCancelled) return;
        setIsBlinking(true);

        blinkTimer = window.setTimeout(() => {
          if (isCancelled) return;
          setIsBlinking(false);

          const shouldDoubleBlink =
            settings.mode === 'random' &&
            settings.rapidMode &&
            Math.random() < 0.38;

          if (shouldDoubleBlink) {
            doubleGapTimer = window.setTimeout(() => {
              if (isCancelled) return;
              setIsBlinking(true);
              doubleBlinkTimer = window.setTimeout(() => {
                if (isCancelled) return;
                setIsBlinking(false);
                scheduleNextBlink();
              }, settings.durationMs);
            }, 110);
          } else {
            scheduleNextBlink();
          }
        }, settings.durationMs);
      }, waitMs);
    };

    scheduleNextBlink();

    return () => {
      isCancelled = true;
      clearAllTimers();
    };
  }, [
    settings.mode,
    settings.minDelaySec,
    settings.maxDelaySec,
    settings.rapidMode,
    settings.fixedIntervalSec,
    settings.durationMs,
  ]);

  return {
    isBlinking,
    triggerManualBlink,
  };
}
