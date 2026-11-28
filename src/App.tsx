/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Mic, MicOff } from 'lucide-react';
import { AvatarSlotGrid } from './components/AvatarSlotGrid';
import { AvatarStage } from './components/AvatarStage';
import { ExpressionSwitcher } from './components/ExpressionSwitcher';
import { VolumeMeter } from './components/VolumeMeter';
import { useAutoBlink } from './hooks/useAutoBlink';
import { useMicEngine } from './hooks/useMicEngine';
import {
  AvatarSlotKey,
  CustomAvatarImages,
  ExpressionId,
  ExpressionImagesMap,
  createEmptyExpressionImages,
  createEmptySlotImages,
} from './types/avatar';
import {
  deleteAvatarSlotBlob,
  deleteExpressionBlobs,
  loadAllAvatarSlots,
  loadMicSettings,
  saveAvatarSlotBlob,
  saveMicSettings,
} from './utils/avatarStorage';

function revokeSetUrls(set: CustomAvatarImages) {
  (Object.values(set) as (string | null)[]).forEach((url) => {
    if (url) URL.revokeObjectURL(url);
  });
}

function revokeAllExpressionUrls(map: ExpressionImagesMap) {
  Object.values(map).forEach(revokeSetUrls);
}

export default function App() {
  const [initialSettings] = useState(() => loadMicSettings());
  const [threshold, setThreshold] = useState<number>(initialSettings.threshold);
  const [releaseDelayMs, setReleaseDelayMs] = useState<number>(
    initialSettings.releaseDelayMs
  );
  const [activeExpression, setActiveExpression] = useState<ExpressionId>('neutral');
  const [expressionImages, setExpressionImages] = useState<ExpressionImagesMap>(() =>
    createEmptyExpressionImages()
  );
  const [isTestTalking, setIsTestTalking] = useState<boolean>(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const meterFillRef = useRef<HTMLDivElement | null>(null);
  const volumeTextRef = useRef<HTMLSpanElement | null>(null);
  const imagesRef = useRef<ExpressionImagesMap>(expressionImages);
  imagesRef.current = expressionImages;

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

  // Persist mic tuning settings in localStorage
  useEffect(() => {
    saveMicSettings({ threshold, releaseDelayMs });
  }, [threshold, releaseDelayMs]);

  // Hydrate saved PNG Blobs from IndexedDB on mount
  useEffect(() => {
    let isCancelled = false;

    loadAllAvatarSlots()
      .then((loadedMap) => {
        if (isCancelled) {
          revokeAllExpressionUrls(loadedMap);
          return;
        }
        setExpressionImages((prev) => {
          revokeAllExpressionUrls(prev);
          return loadedMap;
        });
      })
      .catch(() => {
        if (!isCancelled) {
          setStorageWarning('Could not load saved images from local browser storage.');
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  // Revoke any active object URLs on unmount
  useEffect(() => {
    return () => {
      revokeAllExpressionUrls(imagesRef.current);
    };
  }, []);

  const handleUploadSlot = useCallback(
    (expression: ExpressionId, slot: AvatarSlotKey, file: File) => {
      const objectUrl = URL.createObjectURL(file);
      setExpressionImages((prev) => {
        const previousUrl = prev[expression][slot];
        if (previousUrl) {
          URL.revokeObjectURL(previousUrl);
        }
        return {
          ...prev,
          [expression]: {
            ...prev[expression],
            [slot]: objectUrl,
          },
        };
      });

      setStorageWarning(null);
      saveAvatarSlotBlob(expression, slot, file).catch(() => {
        setStorageWarning(
          'Image loaded for this session, but saving to local IndexedDB failed.'
        );
      });
    },
    []
  );

  const handleClearSlot = useCallback(
    (expression: ExpressionId, slot: AvatarSlotKey) => {
      setExpressionImages((prev) => {
        const previousUrl = prev[expression][slot];
        if (previousUrl) {
          URL.revokeObjectURL(previousUrl);
        }
        return {
          ...prev,
          [expression]: {
            ...prev[expression],
            [slot]: null,
          },
        };
      });

      deleteAvatarSlotBlob(expression, slot).catch(() => {
        setStorageWarning('Cleared image, but could not update local IndexedDB.');
      });
    },
    []
  );

  const handleClearExpression = useCallback((expression: ExpressionId) => {
    setExpressionImages((prev) => {
      revokeSetUrls(prev[expression]);
      return {
        ...prev,
        [expression]: createEmptySlotImages(),
      };
    });

    deleteExpressionBlobs(expression).catch(() => {
      setStorageWarning('Cleared expression, but could not update local IndexedDB.');
    });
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
          {/* Left Column: Avatar Stage + Live Expression Switcher + Volume Meter + Start Mic */}
          <div className="lg:col-span-7 space-y-4">
            <AvatarStage
              expressionImages={expressionImages}
              activeExpression={activeExpression}
              isTalking={effectiveTalking}
              isBlinking={isBlinking}
              onTestTalkStart={() => setIsTestTalking(true)}
              onTestTalkEnd={() => setIsTestTalking(false)}
              isTestTalking={isTestTalking}
            />

            <ExpressionSwitcher
              activeExpression={activeExpression}
              expressionImages={expressionImages}
              onSelectExpression={setActiveExpression}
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

          {/* Right Column: Reactivity Controls + Per-Expression 4 Custom PNG Slots */}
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

            {storageWarning && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl bg-amber-950/40 border border-amber-500/40 px-3.5 py-2.5 text-xs text-amber-200"
              >
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{storageWarning}</span>
              </div>
            )}

            {/* 4 Custom PNG State Slots for the Active Expression */}
            <AvatarSlotGrid
              activeExpression={activeExpression}
              customImages={expressionImages[activeExpression]}
              onUploadSlot={handleUploadSlot}
              onClearSlot={handleClearSlot}
              onClearExpression={handleClearExpression}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
