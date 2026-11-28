import { useEffect, useState } from 'react';

const MIN_BLINK_INTERVAL_MS = 3000;
const MAX_BLINK_INTERVAL_MS = 5000;
const BLINK_DURATION_MS = 150;

export function useAutoBlink(): boolean {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let waitTimer: number | null = null;
    let blinkTimer: number | null = null;
    let isCancelled = false;

    const scheduleNextBlink = () => {
      if (isCancelled) return;
      const delay =
        MIN_BLINK_INTERVAL_MS +
        Math.random() * (MAX_BLINK_INTERVAL_MS - MIN_BLINK_INTERVAL_MS);

      waitTimer = window.setTimeout(() => {
        if (isCancelled) return;
        setIsBlinking(true);

        blinkTimer = window.setTimeout(() => {
          if (isCancelled) return;
          setIsBlinking(false);
          scheduleNextBlink();
        }, BLINK_DURATION_MS);
      }, delay);
    };

    scheduleNextBlink();

    return () => {
      isCancelled = true;
      if (waitTimer !== null) window.clearTimeout(waitTimer);
      if (blinkTimer !== null) window.clearTimeout(blinkTimer);
    };
  }, []);

  return isBlinking;
}
