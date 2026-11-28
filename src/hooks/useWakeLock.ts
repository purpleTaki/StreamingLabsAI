import { useCallback, useEffect, useRef, useState } from 'react';

export interface WakeLockState {
  isSupported: boolean;
  isLocked: boolean;
  error: string | null;
}

export function useWakeLock(shouldKeepAwake: boolean): WakeLockState {
  const isSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  const [isLocked, setIsLocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const shouldKeepAwakeRef = useRef(shouldKeepAwake);
  shouldKeepAwakeRef.current = shouldKeepAwake;

  const releaseLock = useCallback(async () => {
    const current = sentinelRef.current;
    sentinelRef.current = null;
    if (current) {
      try {
        await current.release();
      } catch {
        // Ignore release errors if already released
      }
    }
    setIsLocked(false);
  }, []);

  const acquireLock = useCallback(async () => {
    if (!isSupported || !shouldKeepAwakeRef.current) return;
    if (document.visibilityState !== 'visible') return;
    if (sentinelRef.current && !sentinelRef.current.released) {
      setIsLocked(true);
      return;
    }

    try {
      const sentinel = await navigator.wakeLock.request('screen');
      if (!shouldKeepAwakeRef.current) {
        await sentinel.release();
        return;
      }

      sentinelRef.current = sentinel;
      setIsLocked(true);
      setError(null);

      sentinel.addEventListener('release', () => {
        if (sentinelRef.current === sentinel) {
          sentinelRef.current = null;
          setIsLocked(false);
        }
      });
    } catch (err) {
      setIsLocked(false);
      if (err instanceof Error && err.name !== 'AbortError') {
        setError('Screen wake lock unavailable in this browser state.');
      }
    }
  }, [isSupported]);

  useEffect(() => {
    if (!isSupported) return;

    if (shouldKeepAwake) {
      void acquireLock();
    } else {
      void releaseLock();
      setError(null);
    }
  }, [acquireLock, isSupported, releaseLock, shouldKeepAwake]);

  // Automatically re-acquire wake lock when returning to the app
  useEffect(() => {
    if (!isSupported) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && shouldKeepAwakeRef.current) {
        void acquireLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [acquireLock, isSupported]);

  // Clean up sentinel on unmount
  useEffect(() => {
    return () => {
      void releaseLock();
    };
  }, [releaseLock]);

  return {
    isSupported,
    isLocked,
    error,
  };
}
