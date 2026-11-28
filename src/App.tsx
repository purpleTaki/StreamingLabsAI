/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { AvatarSlotGrid } from './components/AvatarSlotGrid';
import { AvatarStage } from './components/AvatarStage';
import { VolumeMeter } from './components/VolumeMeter';
import { useAutoBlink } from './hooks/useAutoBlink';
import { useMicEngine } from './hooks/useMicEngine';
import { AvatarSlotKey, CustomAvatarImages } from './types/avatar';

const EMPTY_IMAGES: CustomAvatarImages = {
  idle: null,
  talking: null,
  blinkIdle: null,
  blinkTalking: null,
};

export default function App() {
  const [threshold, setThreshold] = useState<number>(22);
  const [releaseDelayMs, setReleaseDelayMs] = useState<number>(120);
  const [customImages, setCustomImages] = useState<CustomAvatarImages>(EMPTY_IMAGES);
  const [isTestTalking, setIsTestTalking] = useState<boolean>(false);

  const meterFillRef = useRef<HTMLDivElement | null>(null);
  const volumeTextRef = useRef<HTMLSpanElement | null>(null);
  const imagesRef = useRef<CustomAvatarImages>(customImages);
  imagesRef.current = customImages;

  const isBlinking = useAutoBlink();
  const {
    isMicActive,
    isConnecting,
    isTalking,
    error: micError,
    startMic,
    stopMic,
  } = useMicEngine({
    threshold,
    releaseDelayMs,
    meterFillRef,
    volumeTextRef,
  });

  const effectiveTalking = isTalking || isTestTalking;

  const handleUploadSlot = useCallback((slot: AvatarSlotKey, file: File) => {
    const objectUrl = URL.createObjectURL(file);
    setCustomImages((prev) => {
      const previousUrl = prev[slot];
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }
      return {
        ...prev,
        [slot]: objectUrl,
      };
    });
  }, []);

  const handleClearSlot = useCallback((slot: AvatarSlotKey) => {
    setCustomImages((prev) => {
      const previousUrl = prev[slot];
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }
      return {
        ...prev,
        [slot]: null,
      };
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setCustomImages((prev) => {
      (Object.values(prev) as (string | null)[]).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
      return EMPTY_IMAGES;
    });
  }, []);

  // Revoke any remaining object URLs on unmount
  useEffect(() => {
    return () => {
      (Object.values(imagesRef.current) as (string | null)[]).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0E1015] text-slate-100 flex flex-col">
      {/* Compact Header */}
      <header className="border-b border-[#1E222E] bg-[#0E1015]/95">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
            PNG-Tuber Engine
          </h1>
          <div className="text-xs text-slate-400 whitespace-nowrap shrink-0">
            {isMicActive ? 'Microphone Active' : 'Microphone Idle'}
          </div>
        </div>
      </header>

      {/* Main Single-Page Studio Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left Column: Avatar Stage + Live Volume Meter + Start Mic */}
          <div className="lg:col-span-7 space-y-4">
            <AvatarStage
              customImages={customImages}
              isTalking={effectiveTalking}
              isBlinking={isBlinking}
              onTestTalkStart={() => setIsTestTalking(true)}
              onTestTalkEnd={() => setIsTestTalking(false)}
              isTestTalking={isTestTalking}
            />

            {/* Mic Engine Panel */}
            <section
              aria-label="Microphone controls and live meter"
              className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
            >
              <VolumeMeter
                threshold={threshold}
                isMicActive={isMicActive}
                isTalking={effectiveTalking}
                meterFillRef={meterFillRef}
                volumeTextRef={volumeTextRef}
              />

              {micError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{micError}</span>
                </div>
              )}

              <button
                type="button"
                disabled={isConnecting}
                onClick={isMicActive ? stopMic : startMic}
                className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:scale-[0.99] ${
                  isMicActive
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                {isMicActive ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span>Stop Mic</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>{isConnecting ? 'Requesting Mic...' : 'Start Mic'}</span>
                  </>
                )}
              </button>
            </section>
          </div>

          {/* Right Column: Reactivity Controls + 4 Custom PNG Slots */}
          <div className="lg:col-span-5 space-y-4">
            {/* Sensitivity & Hold/Release Gate Controls */}
            <section
              aria-label="Voice reactivity controls"
              className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
            >
              <h2 className="text-sm font-semibold text-slate-100">Voice Gate</h2>

              {/* Sensitivity Threshold Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="threshold-slider" className="font-medium text-slate-300">
                    Sensitivity Threshold
                  </label>
                  <span className="font-mono-tabular text-amber-400 font-medium">
                    {threshold}%
                  </span>
                </div>
                <input
                  id="threshold-slider"
                  type="range"
                  min={2}
                  max={95}
                  step={1}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="studio-slider"
                />
                <p className="text-[11px] text-slate-400">
                  Avatar switches to talking when mic level crosses the amber marker.
                </p>
              </div>

              <div className="border-t border-[#222734]" />

              {/* Hold / Release Delay Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="release-slider" className="font-medium text-slate-300">
                    Hold / Release Delay
                  </label>
                  <span className="font-mono-tabular text-slate-200 font-medium">
                    {releaseDelayMs}ms
                  </span>
                </div>
                <input
                  id="release-slider"
                  type="range"
                  min={0}
                  max={400}
                  step={10}
                  value={releaseDelayMs}
                  onChange={(e) => setReleaseDelayMs(Number(e.target.value))}
                  className="studio-slider"
                />
                <p className="text-[11px] text-slate-400">
                  Keeps the mouth steady across brief pauses between syllables.
                </p>
              </div>
            </section>

            {/* 4 Custom PNG State Slots */}
            <AvatarSlotGrid
              customImages={customImages}
              onUploadSlot={handleUploadSlot}
              onClearSlot={handleClearSlot}
              onClearAll={handleClearAll}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
