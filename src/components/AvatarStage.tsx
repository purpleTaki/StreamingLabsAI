import React, { useEffect, useRef, useState } from 'react';
import {
  BackgroundMedia,
  BackgroundMode,
  BreakAvatarMode,
  CustomAvatarImages,
  EXPRESSIONS,
  ExpressionId,
  ExpressionImagesMap,
  SceneId,
  StageTransform,
} from '../types/avatar';
import { DefaultAvatarSvg } from './DefaultAvatarSvg';
import { formatCountdown } from './SceneControls';
import { TikTokSafeZoneOverlay } from './TikTokSafeZoneOverlay';

interface AvatarStageProps {
  expressionImages: ExpressionImagesMap;
  activeExpression: ExpressionId;
  isTalking: boolean;
  isBlinking: boolean;
  transform: StageTransform;
  onChangeTransform: (next: StageTransform) => void;
  bgMode: BackgroundMode;
  solidColor: string;
  backgroundMedia: BackgroundMedia | null;
  activeScene: SceneId;
  startingSoonText: string;
  brbText: string;
  countdownEnabled: boolean;
  countdownRemainingSec: number;
  breakAvatarMode: BreakAvatarMode;
  showSafeZone: boolean;
}

function hasAnyImages(images: CustomAvatarImages): boolean {
  return Boolean(
    images.idle || images.talking || images.blinkIdle || images.blinkTalking
  );
}

function resolveSlotFromSet(
  images: CustomAvatarImages,
  isTalking: boolean,
  isBlinking: boolean
): string | null {
  if (isTalking && isBlinking) {
    return images.blinkTalking ?? images.talking ?? images.blinkIdle ?? images.idle;
  }
  if (isTalking && !isBlinking) {
    return images.talking ?? images.idle ?? images.blinkTalking ?? images.blinkIdle;
  }
  if (!isTalking && isBlinking) {
    return images.blinkIdle ?? images.idle ?? images.talking ?? images.blinkTalking;
  }
  return images.idle ?? images.talking ?? images.blinkIdle ?? images.blinkTalking;
}

export const AvatarStage: React.FC<AvatarStageProps> = ({
  expressionImages,
  activeExpression,
  isTalking,
  isBlinking,
  transform,
  onChangeTransform,
  bgMode,
  solidColor,
  backgroundMedia,
  activeScene,
  startingSoonText,
  brbText,
  countdownEnabled,
  countdownRemainingSec,
  breakAvatarMode,
  showSafeZone,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bounceWrapperRef = useRef<HTMLDivElement | null>(null);
  const prevTalkingRef = useRef<boolean>(isTalking);

  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
  } | null>(null);

  useEffect(() => {
    const wasTalking = prevTalkingRef.current;
    prevTalkingRef.current = isTalking;

    if (!wasTalking && isTalking && bounceWrapperRef.current) {
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (!prefersReducedMotion) {
        bounceWrapperRef.current.animate(
          [
            { transform: 'translateY(0px) scale(1, 1)' },
            { transform: 'translateY(-16px) scale(0.975, 1.035)', offset: 0.3 },
            { transform: 'translateY(2px) scale(1.015, 0.985)', offset: 0.72 },
            { transform: 'translateY(0px) scale(1, 1)' },
          ],
          {
            duration: 220,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'none',
          }
        );
      }
    }
  }, [isTalking]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originOffsetX: transform.offsetX,
      originOffsetY: transform.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const stageEl = stageRef.current;
    if (!drag || !stageEl || drag.pointerId !== e.pointerId) return;

    const rect = stageEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const deltaXPercent = ((e.clientX - drag.startX) / rect.width) * 100;
    const deltaYPercent = ((e.clientY - drag.startY) / rect.height) * 100;

    const nextX = Math.max(-60, Math.min(60, drag.originOffsetX + deltaXPercent));
    const nextY = Math.max(-60, Math.min(60, drag.originOffsetY + deltaYPercent));

    onChangeTransform({
      ...transform,
      offsetX: Math.round(nextX * 10) / 10,
      offsetY: Math.round(nextY * 10) / 10,
    });
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
      setIsDragging(false);
    }
  };

  const activeSet = expressionImages[activeExpression];
  const neutralSet = expressionImages.neutral;

  const activeHasCustom = hasAnyImages(activeSet);
  const neutralHasCustom = hasAnyImages(neutralSet);

  let activeImageSrc: string | null = null;
  if (activeHasCustom) {
    activeImageSrc = resolveSlotFromSet(activeSet, isTalking, isBlinking);
  } else if (activeExpression !== 'neutral' && neutralHasCustom) {
    activeImageSrc = resolveSlotFromSet(neutralSet, isTalking, isBlinking);
  }

  const expressionLabel =
    EXPRESSIONS.find((e) => e.id === activeExpression)?.label ?? 'Neutral';

  const activeStateLabel = isTalking
    ? isBlinking
      ? 'Blink Talking'
      : 'Talking'
    : isBlinking
      ? 'Blink Idle'
      : 'Idle';

  const isBreakScene = activeScene !== 'live';
  const avatarSceneOpacityClass = isBreakScene
    ? breakAvatarMode === 'hide'
      ? 'opacity-0 pointer-events-none'
      : 'opacity-35'
    : 'opacity-100';

  const isVideoBg =
    bgMode === 'media' && backgroundMedia?.mimeType.startsWith('video/');

  return (
    <div className="w-full rounded-2xl bg-[#07080B] border border-[#1E222E] p-2 sm:p-4 flex items-center justify-center">
      {/* Crisp 9:16 Vertical Streaming Stage */}
      <div
        ref={stageRef}
        aria-label="9:16 Vertical Streaming Stage"
        className="relative w-full max-w-[390px] lg:max-w-[360px] xl:max-w-[385px] aspect-[9/16] rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.65)] ring-1 ring-white/10 select-none"
        style={{ backgroundColor: solidColor }}
      >
        {/* Layer 1: Custom Image or Looping Video Background */}
        {bgMode === 'media' && backgroundMedia && (
          isVideoBg ? (
            <video
              key={backgroundMedia.url}
              src={backgroundMedia.url}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          ) : (
            <img
              src={backgroundMedia.url}
              alt="Custom stage background"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              draggable={false}
            />
          )
        )}

        {/* Layer 2: Draggable & Scalable PNG-Tuber Avatar */}
        <div
          className={`absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-300 ease-out ${avatarSceneOpacityClass}`}
        >
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            style={{
              transform: `translate(${transform.offsetX}%, ${transform.offsetY}%) scale(${
                transform.scale / 100
              })`,
            }}
            className={`touch-none cursor-grab active:cursor-grabbing rounded-2xl transition-shadow ${
              isDragging
                ? 'ring-2 ring-emerald-400/80 bg-emerald-400/5'
                : 'hover:ring-1 hover:ring-white/25'
            }`}
            title="Drag to position avatar"
          >
            <div ref={bounceWrapperRef} className="will-change-transform">
              <div
                className="flex items-center justify-center w-52 h-52 sm:w-56 sm:h-56 transition-[filter] duration-150 ease-out"
                style={{
                  filter: isTalking ? 'brightness(1)' : 'brightness(0.82)',
                }}
              >
                {activeImageSrc ? (
                  <img
                    src={activeImageSrc}
                    alt={`${expressionLabel} Avatar ${activeStateLabel}`}
                    className="w-full h-full object-contain select-none pointer-events-none"
                    draggable={false}
                  />
                ) : (
                  <DefaultAvatarSvg
                    expression={activeExpression}
                    isTalking={isTalking}
                    isBlinking={isBlinking}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Layer 3: Scene Overlay (Starting Soon / BRB) with Smooth Fade Transition */}
        <div
          aria-hidden={!isBreakScene}
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6 pointer-events-none transition-opacity duration-300 ease-out ${
            isBreakScene ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="w-full max-w-[88%] rounded-2xl bg-slate-950/70 backdrop-blur-sm border border-white/10 px-5 py-6 shadow-2xl space-y-3">
            <div className="text-xs font-semibold text-emerald-300 tracking-wide">
              {activeScene === 'starting' ? 'Starting Soon' : 'Be Right Back'}
            </div>

            <div className="text-xl sm:text-2xl font-bold text-white leading-snug text-balance break-words">
              {activeScene === 'starting'
                ? startingSoonText.trim() || 'Stream Starting Soon'
                : brbText.trim() || 'Be Right Back'}
            </div>

            {activeScene === 'starting' && countdownEnabled && (
              <div className="pt-1 font-mono-tabular text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {formatCountdown(countdownRemainingSec)}
              </div>
            )}
          </div>
        </div>

        {/* Layer 4: Toggleable TikTok Safe-Zone Guide Overlay */}
        <TikTokSafeZoneOverlay visible={showSafeZone} />
      </div>
    </div>
  );
};
