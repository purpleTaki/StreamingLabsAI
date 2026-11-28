import { useCallback, useEffect, useRef, useState } from 'react';

export interface MicEngineOptions {
  threshold: number;
  releaseDelayMs: number;
  meterFillRef: React.RefObject<HTMLDivElement | null>;
  volumeTextRef: React.RefObject<HTMLSpanElement | null>;
}

export interface MicEngineState {
  isMicActive: boolean;
  isConnecting: boolean;
  isTalking: boolean;
  error: string | null;
  startMic: () => Promise<void>;
  stopMic: () => void;
}

export function useMicEngine({
  threshold,
  releaseDelayMs,
  meterFillRef,
  volumeTextRef,
}: MicEngineOptions): MicEngineState {
  const [isMicActive, setIsMicActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const thresholdRef = useRef(threshold);
  const releaseDelayRef = useRef(releaseDelayMs);
  thresholdRef.current = threshold;
  releaseDelayRef.current = releaseDelayMs;

  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lastAboveThresholdTimeRef = useRef<number>(0);
  const talkingStateRef = useRef<boolean>(false);

  const resetMeterVisuals = useCallback(() => {
    if (meterFillRef.current) {
      meterFillRef.current.style.transform = 'scaleX(0)';
      meterFillRef.current.dataset.above = 'false';
    }
    if (volumeTextRef.current) {
      volumeTextRef.current.textContent = '0%';
    }
  }, [meterFillRef, volumeTextRef]);

  const stopMic = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    if (sourceRef.current) {
      try {
        sourceRef.current.disconnect();
      } catch {
        // Ignore disconnect errors during cleanup
      }
      sourceRef.current = null;
    }

    analyserRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    talkingStateRef.current = false;
    setIsTalking(false);
    setIsMicActive(false);
    setIsConnecting(false);
    resetMeterVisuals();
  }, [resetMeterVisuals]);

  const startMic = useCallback(async () => {
    if (isMicActive || isConnecting) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Microphone access is not supported in this browser or context.');
      return;
    }

    setError(null);
    setIsConnecting(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
        },
      });

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;

      const audioContext = new AudioCtx();
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.25;

      // Connect ONLY mic source -> analyser. Never connect to audioContext.destination.
      source.connect(analyser);

      streamRef.current = stream;
      audioContextRef.current = audioContext;
      sourceRef.current = source;
      analyserRef.current = analyser;

      const timeDomainBuffer = new Float32Array(analyser.fftSize);
      const byteFallbackBuffer = new Uint8Array(analyser.fftSize);
      const supportsFloat = typeof analyser.getFloatTimeDomainData === 'function';

      let smoothedLevel = 0;

      const updateLoop = () => {
        const currentAnalyser = analyserRef.current;
        if (!currentAnalyser) return;

        let sumSquares = 0;
        if (supportsFloat) {
          currentAnalyser.getFloatTimeDomainData(timeDomainBuffer);
          for (let i = 0; i < timeDomainBuffer.length; i++) {
            const sample = timeDomainBuffer[i];
            sumSquares += sample * sample;
          }
        } else {
          currentAnalyser.getByteTimeDomainData(byteFallbackBuffer);
          for (let i = 0; i < byteFallbackBuffer.length; i++) {
            const normalized = (byteFallbackBuffer[i] - 128) / 128;
            sumSquares += normalized * normalized;
          }
        }

        const rms = Math.sqrt(sumSquares / timeDomainBuffer.length);
        // Perceptual curve: maps typical mic speech RMS (~0.01 - 0.35) cleanly across 0-100%
        const instantPercent = Math.min(100, Math.pow(rms * 3.2, 0.72) * 100);
        // Fast attack, gentle visual smoothing
        smoothedLevel =
          instantPercent > smoothedLevel
            ? instantPercent * 0.75 + smoothedLevel * 0.25
            : instantPercent * 0.35 + smoothedLevel * 0.65;

        const clampedLevel = Math.max(0, Math.min(100, smoothedLevel));
        const activeThreshold = thresholdRef.current;
        const now = performance.now();

        if (clampedLevel >= activeThreshold) {
          lastAboveThresholdTimeRef.current = now;
          if (!talkingStateRef.current) {
            talkingStateRef.current = true;
            setIsTalking(true);
          }
        } else if (
          talkingStateRef.current &&
          now - lastAboveThresholdTimeRef.current >= releaseDelayRef.current
        ) {
          talkingStateRef.current = false;
          setIsTalking(false);
        }

        if (meterFillRef.current) {
          meterFillRef.current.style.transform = `scaleX(${(clampedLevel / 100).toFixed(4)})`;
          meterFillRef.current.dataset.above =
            clampedLevel >= activeThreshold ? 'true' : 'false';
        }

        if (volumeTextRef.current) {
          volumeTextRef.current.textContent = `${Math.round(clampedLevel)}%`;
        }

        rafIdRef.current = requestAnimationFrame(updateLoop);
      };

      setIsMicActive(true);
      setIsConnecting(false);
      rafIdRef.current = requestAnimationFrame(updateLoop);
    } catch (err) {
      stopMic();
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError('Microphone permission was denied. Allow mic access and try again.');
        } else if (err.name === 'NotFoundError') {
          setError('No microphone device was found.');
        } else {
          setError(`Could not access microphone (${err.message}).`);
        }
      } else {
        setError('Could not initialize microphone audio engine.');
      }
    }
  }, [isConnecting, isMicActive, meterFillRef, stopMic, volumeTextRef]);

  useEffect(() => {
    return () => {
      stopMic();
    };
  }, [stopMic]);

  return {
    isMicActive,
    isConnecting,
    isTalking,
    error,
    startMic,
    stopMic,
  };
}
