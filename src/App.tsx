/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Maximize2,
  Mic,
  MicOff,
  Sun,
} from 'lucide-react';
import { AvatarSlotGrid } from './components/AvatarSlotGrid';
import { AvatarStage } from './components/AvatarStage';
import { BackgroundControls } from './components/BackgroundControls';
import { BlinkControls } from './components/BlinkControls';
import { BroadcastFloatingControls } from './components/BroadcastFloatingControls';
import { ChatControls } from './components/ChatControls';
import { ExpressionSwitcher } from './components/ExpressionSwitcher';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PositionControls } from './components/PositionControls';
import { SceneControls } from './components/SceneControls';
import { VolumeMeter } from './components/VolumeMeter';
import { useAutoBlink } from './hooks/useAutoBlink';
import { useMicEngine } from './hooks/useMicEngine';
import { useWakeLock } from './hooks/useWakeLock';
import {
  AvatarSlotKey,
  BackgroundMedia,
  BackgroundMode,
  BackgroundTransform,
  BlinkSettings,
  BreakAvatarMode,
  ChatOverlaySettings,
  CustomAvatarImages,
  DEFAULT_BACKGROUND_TRANSFORM,
  DEFAULT_CHAT_OVERLAY,
  DEFAULT_TRANSFORM,
  ExpressionId,
  ExpressionImagesMap,
  SCENES,
  SceneId,
  StageSettings,
  StageTransform,
  createEmptyExpressionImages,
  createEmptySlotImages,
} from './types/avatar';
import {
  deleteAvatarSlotBlob,
  deleteBackgroundMediaBlob,
  deleteExpressionBlobs,
  isValidEmbedUrl,
  loadAllAvatarSlots,
  loadBackgroundMedia,
  loadBlinkSettings,
  loadMicSettings,
  loadStageSettings,
  saveAvatarSlotBlob,
  saveBackgroundMediaBlob,
  saveBlinkSettings,
  saveMicSettings,
  saveStageSettings,
} from './utils/avatarStorage';

type ControlTab = 'slots' | 'position' | 'background' | 'blink' | 'chat';

function revokeSetUrls(set: CustomAvatarImages) {
  (Object.values(set) as (string | null)[]).forEach((url) => {
    if (url) URL.revokeObjectURL(url);
  });
}

function revokeAllExpressionUrls(map: ExpressionImagesMap) {
  Object.values(map).forEach(revokeSetUrls);
}

export default function App() {
  const [initialMicSettings] = useState(() => loadMicSettings());
  const [threshold, setThreshold] = useState<number>(initialMicSettings.threshold);
  const [releaseDelayMs, setReleaseDelayMs] = useState<number>(
    initialMicSettings.releaseDelayMs
  );

  const [stageSettings, setStageSettings] = useState<StageSettings>(() =>
    loadStageSettings()
  );
  const [blinkSettings, setBlinkSettings] = useState<BlinkSettings>(() =>
    loadBlinkSettings()
  );

  const [activeExpression, setActiveExpression] = useState<ExpressionId>('neutral');
  const [activeScene, setActiveScene] = useState<SceneId>('live');
  const [activeTab, setActiveTab] = useState<ControlTab>('slots');

  const [isBroadcastMode, setIsBroadcastMode] = useState<boolean>(false);
  const [wakeLockEnabled, setWakeLockEnabled] = useState<boolean>(false);
  const [interactWithEmbed, setInteractWithEmbed] = useState<boolean>(false);

  const [expressionImages, setExpressionImages] = useState<ExpressionImagesMap>(() =>
    createEmptyExpressionImages()
  );
  const [backgroundMedia, setBackgroundMedia] = useState<BackgroundMedia | null>(
    null
  );

  const [countdownRemainingSec, setCountdownRemainingSec] = useState<number>(
    () => loadStageSettings().countdownDurationSec
  );
  const [isCountdownRunning, setIsCountdownRunning] = useState<boolean>(false);

  const [isTestTalking, setIsTestTalking] = useState<boolean>(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const meterFillRef = useRef<HTMLDivElement | null>(null);
  const volumeTextRef = useRef<HTMLSpanElement | null>(null);
  const imagesRef = useRef<ExpressionImagesMap>(expressionImages);
  const bgMediaRef = useRef<BackgroundMedia | null>(backgroundMedia);
  imagesRef.current = expressionImages;
  bgMediaRef.current = backgroundMedia;

  const { isBlinking, triggerManualBlink } = useAutoBlink(blinkSettings);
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

  const wakeLock = useWakeLock(wakeLockEnabled);

  const isMutedByScene = activeScene !== 'live' && stageSettings.muteInBreak;
  const effectiveTalking = !isMutedByScene && (isTalking || isTestTalking);

  // Persist mic tuning settings in localStorage
  useEffect(() => {
    saveMicSettings({ threshold, releaseDelayMs });
  }, [threshold, releaseDelayMs]);

  // Persist stage settings (position, scale, backgrounds, scenes, safe-zone) in localStorage
  useEffect(() => {
    saveStageSettings(stageSettings);
  }, [stageSettings]);

  // Persist blink settings in localStorage
  useEffect(() => {
    saveBlinkSettings(blinkSettings);
  }, [blinkSettings]);

  // Allow Escape key to exit Broadcast Mode
  useEffect(() => {
    if (!isBroadcastMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsBroadcastMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBroadcastMode]);

  // Starting Soon countdown timer ticker
  useEffect(() => {
    if (!isCountdownRunning) return;
    const timer = window.setInterval(() => {
      setCountdownRemainingSec((prev) => {
        if (prev <= 1) {
          setIsCountdownRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isCountdownRunning]);

  // Hydrate saved avatar PNGs & custom background media from IndexedDB on mount
  useEffect(() => {
    let isCancelled = false;

    Promise.all([loadAllAvatarSlots(), loadBackgroundMedia()])
      .then(([loadedMap, loadedBg]) => {
        if (isCancelled) {
          revokeAllExpressionUrls(loadedMap);
          if (loadedBg) URL.revokeObjectURL(loadedBg.url);
          return;
        }
        setExpressionImages((prev) => {
          revokeAllExpressionUrls(prev);
          return loadedMap;
        });
        setBackgroundMedia((prev) => {
          if (prev) URL.revokeObjectURL(prev.url);
          return loadedBg;
        });
      })
      .catch(() => {
        if (!isCancelled) {
          setStorageWarning('Could not load saved media from local browser storage.');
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
      if (bgMediaRef.current) {
        URL.revokeObjectURL(bgMediaRef.current.url);
      }
    };
  }, []);

  const handleEnterBroadcast = useCallback(() => {
    setIsBroadcastMode(true);
    setWakeLockEnabled(true);
  }, []);

  const handleExitBroadcast = useCallback(() => {
    setIsBroadcastMode(false);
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

  const handleChangeTransform = useCallback((nextTransform: StageTransform) => {
    setStageSettings((prev) => ({
      ...prev,
      transform: nextTransform,
    }));
  }, []);

  const handleResetTransform = useCallback(() => {
    setStageSettings((prev) => ({
      ...prev,
      transform: DEFAULT_TRANSFORM,
    }));
  }, []);

  const handleSelectSolidColor = useCallback((color: string) => {
    setStageSettings((prev) => ({
      ...prev,
      bgMode: 'solid',
      solidColor: color,
    }));
  }, []);

  const handleSelectBgMode = useCallback((mode: BackgroundMode) => {
    setStageSettings((prev) => ({
      ...prev,
      bgMode: mode,
    }));
  }, []);

  const handleChangeBgTransform = useCallback((nextBgTransform: BackgroundTransform) => {
    setStageSettings((prev) => ({
      ...prev,
      bgTransform: nextBgTransform,
    }));
  }, []);

  const handleResetBgTransform = useCallback(() => {
    setStageSettings((prev) => ({
      ...prev,
      bgTransform: DEFAULT_BACKGROUND_TRANSFORM,
    }));
  }, []);

  const handleUploadBackground = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    setBackgroundMedia((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return {
        url,
        mimeType: file.type || 'image/png',
        name: file.name || 'Custom Background',
      };
    });
    setStageSettings((prev) => ({
      ...prev,
      bgMode: 'media',
    }));

    setStorageWarning(null);
    saveBackgroundMediaBlob(file).catch(() => {
      setStorageWarning(
        'Background loaded for this session, but saving to local IndexedDB failed.'
      );
    });
  }, []);

  const handleClearBackgroundMedia = useCallback(() => {
    setBackgroundMedia((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
    setStageSettings((prev) => ({
      ...prev,
      bgMode: 'solid',
    }));

    deleteBackgroundMediaBlob().catch(() => {
      setStorageWarning('Removed background, but could not update local IndexedDB.');
    });
  }, []);

  const handleChangeEmbedUrl = useCallback((url: string) => {
    setStageSettings((prev) => ({
      ...prev,
      bgMode: 'embed',
      embedUrl: url,
    }));
  }, []);

  const handleClearEmbedUrl = useCallback(() => {
    setInteractWithEmbed(false);
    setStageSettings((prev) => ({
      ...prev,
      embedUrl: '',
    }));
  }, []);

  const handleChangeChatOverlay = useCallback((nextChat: ChatOverlaySettings) => {
    setStageSettings((prev) => ({
      ...prev,
      chatOverlay: nextChat,
    }));
  }, []);

  const handleClearChatUrl = useCallback(() => {
    setStageSettings((prev) => ({
      ...prev,
      chatOverlay: {
        ...prev.chatOverlay,
        url: '',
      },
    }));
  }, []);

  const handleResetChatLayout = useCallback(() => {
    setStageSettings((prev) => ({
      ...prev,
      chatOverlay: {
        ...DEFAULT_CHAT_OVERLAY,
        url: prev.chatOverlay.url,
        visible: prev.chatOverlay.visible,
      },
    }));
  }, []);

  const handleToggleChatVisible = useCallback(() => {
    setStageSettings((prev) => ({
      ...prev,
      chatOverlay: {
        ...prev.chatOverlay,
        visible: !prev.chatOverlay.visible,
      },
    }));
  }, []);

  const handleChangeCountdownDuration = useCallback((seconds: number) => {
    setIsCountdownRunning(false);
    setCountdownRemainingSec(seconds);
    setStageSettings((prev) => ({
      ...prev,
      countdownDurationSec: seconds,
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[#0E1015] text-slate-100 flex flex-col">
      {/* Compact Header (hidden in Broadcast Mode) */}
      {!isBroadcastMode && (
        <header className="border-b border-[#1E222E] bg-[#0E1015]/95">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
              PNG-Tuber Studio
            </h1>

            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton />

              <button
                type="button"
                disabled={!wakeLock.isSupported}
                onClick={() => setWakeLockEnabled((prev) => !prev)}
                aria-pressed={wakeLockEnabled}
                title={
                  !wakeLock.isSupported
                    ? 'Screen Wake Lock is not supported in this browser'
                    : wakeLock.isLocked
                      ? 'Screen Wake Lock active'
                      : 'Keep screen awake while streaming'
                }
                className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed ${
                  wakeLock.isLocked
                    ? 'bg-amber-500/15 border-amber-400/60 text-amber-200'
                    : wakeLockEnabled
                      ? 'bg-[#1C212E] border-slate-500 text-slate-200'
                      : 'bg-[#161922] border-[#252A36] text-slate-300 hover:text-white hover:border-slate-500'
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {!wakeLock.isSupported
                    ? 'Wake N/A'
                    : wakeLock.isLocked
                      ? 'Screen Awake'
                      : 'Keep Awake'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleEnterBroadcast}
                className="min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Broadcast / Hide Controls</span>
                <span className="sm:hidden">Broadcast</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Single-Page 9:16 Streaming Studio Workspace */}
      <main
        className={
          isBroadcastMode
            ? 'flex-1'
            : 'flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6'
        }
      >
        <div
          className={
            isBroadcastMode
              ? ''
              : 'grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start'
          }
        >
          {/* Left Column: Scene Switcher + 9:16 Stage Canvas + Stage Utilities + Expression Switcher */}
          <div className={isBroadcastMode ? '' : 'lg:col-span-6 space-y-3.5'}>
            {!isBroadcastMode && (
              <div
                role="group"
                aria-label="Stream scene switcher"
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#161922] border border-[#252A36]"
              >
                {SCENES.map((scene) => {
                  const isActive = activeScene === scene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveScene(scene.id)}
                      className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                        isActive
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-300 hover:text-white hover:bg-[#1E222E]'
                      }`}
                    >
                      {scene.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Centered 9:16 Vertical Stage Canvas (fills screen cleanly in Broadcast Mode) */}
            <AvatarStage
              expressionImages={expressionImages}
              activeExpression={activeExpression}
              isTalking={effectiveTalking}
              isBlinking={isBlinking}
              transform={stageSettings.transform}
              onChangeTransform={handleChangeTransform}
              bgMode={stageSettings.bgMode}
              solidColor={stageSettings.solidColor}
              backgroundMedia={backgroundMedia}
              embedUrl={stageSettings.embedUrl}
              interactWithEmbed={interactWithEmbed}
              bgTransform={stageSettings.bgTransform}
              onChangeBgTransform={handleChangeBgTransform}
              chatOverlay={stageSettings.chatOverlay}
              onChangeChatOverlay={handleChangeChatOverlay}
              activeScene={activeScene}
              startingSoonText={stageSettings.startingSoonText}
              brbText={stageSettings.brbText}
              countdownEnabled={stageSettings.countdownEnabled}
              countdownRemainingSec={countdownRemainingSec}
              breakAvatarMode={stageSettings.breakAvatarMode}
              showSafeZone={stageSettings.showSafeZone}
              isBroadcastMode={isBroadcastMode}
            />

            {!isBroadcastMode && (
              <>
                {/* Prominent Broadcast CTA + Safe-Zone + Hold to Test */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={stageSettings.showSafeZone}
                    onClick={() =>
                      setStageSettings((prev) => ({
                        ...prev,
                        showSafeZone: !prev.showSafeZone,
                      }))
                    }
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                      stageSettings.showSafeZone
                        ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                        : 'bg-[#161922] border-[#252A36] text-slate-300 hover:text-white hover:border-slate-500'
                    }`}
                  >
                    {stageSettings.showSafeZone ? (
                      <Eye className="w-4 h-4 shrink-0" />
                    ) : (
                      <EyeOff className="w-4 h-4 shrink-0" />
                    )}
                    <span className="truncate">TikTok Safe Zone</span>
                  </button>

                  <button
                    type="button"
                    onPointerDown={() => setIsTestTalking(true)}
                    onPointerUp={() => setIsTestTalking(false)}
                    onPointerLeave={() => setIsTestTalking(false)}
                    onPointerCancel={() => setIsTestTalking(false)}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        setIsTestTalking(true);
                      }
                    }}
                    onKeyUp={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        setIsTestTalking(false);
                      }
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                      isTestTalking
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-[#161922] border-[#252A36] text-slate-300 hover:text-white hover:border-slate-500'
                    }`}
                  >
                    Hold to Test Bounce
                  </button>
                </div>

                {/* Live Expression Switcher */}
                <ExpressionSwitcher
                  activeExpression={activeExpression}
                  expressionImages={expressionImages}
                  onSelectExpression={setActiveExpression}
                />
              </>
            )}
          </div>

          {/* Right Column: Contextual Scene Settings + Mic Engine + Studio Controls (hidden in Broadcast Mode) */}
          {!isBroadcastMode && (
            <div className="lg:col-span-6 space-y-4">
              {/* Contextual Scene Settings (shown when Starting Soon or BRB is active) */}
              <SceneControls
                activeScene={activeScene}
                startingSoonText={stageSettings.startingSoonText}
                brbText={stageSettings.brbText}
                countdownEnabled={stageSettings.countdownEnabled}
                countdownDurationSec={stageSettings.countdownDurationSec}
                countdownRemainingSec={countdownRemainingSec}
                isCountdownRunning={isCountdownRunning}
                breakAvatarMode={stageSettings.breakAvatarMode}
                muteInBreak={stageSettings.muteInBreak}
                onChangeStartingSoonText={(text) =>
                  setStageSettings((prev) => ({ ...prev, startingSoonText: text }))
                }
                onChangeBrbText={(text) =>
                  setStageSettings((prev) => ({ ...prev, brbText: text }))
                }
                onToggleCountdownEnabled={(enabled) =>
                  setStageSettings((prev) => ({ ...prev, countdownEnabled: enabled }))
                }
                onChangeCountdownDuration={handleChangeCountdownDuration}
                onToggleCountdownRun={() => setIsCountdownRunning((prev) => !prev)}
                onResetCountdown={() => {
                  setIsCountdownRunning(false);
                  setCountdownRemainingSec(stageSettings.countdownDurationSec);
                }}
                onChangeBreakAvatarMode={(mode: BreakAvatarMode) =>
                  setStageSettings((prev) => ({ ...prev, breakAvatarMode: mode }))
                }
                onToggleMuteInBreak={(mute) =>
                  setStageSettings((prev) => ({ ...prev, muteInBreak: mute }))
                }
              />

              {/* Microphone Engine & Voice Gate */}
              <section
                aria-label="Microphone engine and voice gate"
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

                <div className="border-t border-[#222734] pt-3.5 space-y-3.5">
                  {/* Sensitivity Threshold Slider */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label
                        htmlFor="threshold-slider"
                        className="font-medium text-slate-300"
                      >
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
                  </div>

                  {/* Hold / Release Delay Slider */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label
                        htmlFor="release-slider"
                        className="font-medium text-slate-300"
                      >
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
                  </div>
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

              {/* Segmented Dock for Avatar PNG Slots, Position & Scale, Background, Blink, and Chat */}
              <div className="space-y-3">
                <div
                  role="tablist"
                  aria-label="Stage customization panels"
                  className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#161922] border border-[#252A36]"
                >
                  {(
                    [
                      { id: 'slots', label: 'Slots' },
                      { id: 'position', label: 'Position' },
                      { id: 'background', label: 'Backdrop' },
                      { id: 'blink', label: 'Blink' },
                      { id: 'chat', label: 'Chat' },
                    ] as const
                  ).map((tab) => {
                    const selected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveTab(tab.id)}
                        className={`min-h-[42px] px-1 sm:px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                          selected
                            ? 'bg-[#252B3B] text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {activeTab === 'slots' && (
                  <AvatarSlotGrid
                    activeExpression={activeExpression}
                    customImages={expressionImages[activeExpression]}
                    onUploadSlot={handleUploadSlot}
                    onClearSlot={handleClearSlot}
                    onClearExpression={handleClearExpression}
                  />
                )}

                {activeTab === 'position' && (
                  <PositionControls
                    transform={stageSettings.transform}
                    onChangeTransform={handleChangeTransform}
                    onResetTransform={handleResetTransform}
                  />
                )}

                {activeTab === 'background' && (
                  <BackgroundControls
                    bgMode={stageSettings.bgMode}
                    solidColor={stageSettings.solidColor}
                    backgroundMedia={backgroundMedia}
                    embedUrl={stageSettings.embedUrl}
                    interactWithEmbed={interactWithEmbed}
                    bgTransform={stageSettings.bgTransform}
                    onSelectSolidColor={handleSelectSolidColor}
                    onUploadBackground={handleUploadBackground}
                    onClearBackgroundMedia={handleClearBackgroundMedia}
                    onChangeEmbedUrl={handleChangeEmbedUrl}
                    onClearEmbedUrl={handleClearEmbedUrl}
                    onToggleInteractWithEmbed={setInteractWithEmbed}
                    onSelectMode={handleSelectBgMode}
                    onChangeBgTransform={handleChangeBgTransform}
                    onResetBgTransform={handleResetBgTransform}
                  />
                )}

                {activeTab === 'blink' && (
                  <BlinkControls
                    settings={blinkSettings}
                    onChangeSettings={setBlinkSettings}
                    onTriggerManualBlink={triggerManualBlink}
                  />
                )}

                {activeTab === 'chat' && (
                  <ChatControls
                    settings={stageSettings.chatOverlay}
                    onChangeSettings={handleChangeChatOverlay}
                    onClearUrl={handleClearChatUrl}
                    onResetLayout={handleResetChatLayout}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Translucent Floating Controls Pill in Broadcast Mode */}
      {isBroadcastMode && (
        <BroadcastFloatingControls
          activeScene={activeScene}
          activeExpression={activeExpression}
          wakeLockEnabled={wakeLockEnabled}
          wakeLockActive={wakeLock.isLocked}
          wakeLockSupported={wakeLock.isSupported}
          chatVisible={stageSettings.chatOverlay.visible}
          hasChatUrl={Boolean(isValidEmbedUrl(stageSettings.chatOverlay.url))}
          onSelectScene={setActiveScene}
          onSelectExpression={setActiveExpression}
          onToggleWakeLock={() => setWakeLockEnabled((prev) => !prev)}
          onToggleChat={handleToggleChatVisible}
          onExitBroadcast={handleExitBroadcast}
        />
      )}
    </div>
  );
}
