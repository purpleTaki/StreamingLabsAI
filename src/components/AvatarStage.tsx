import React, { useEffect, useRef } from 'react';
import {
  CustomAvatarImages,
  EXPRESSIONS,
  ExpressionId,
  ExpressionImagesMap,
} from '../types/avatar';
import { DefaultAvatarSvg } from './DefaultAvatarSvg';

interface AvatarStageProps {
  expressionImages: ExpressionImagesMap;
  activeExpression: ExpressionId;
  isTalking: boolean;
  isBlinking: boolean;
  onTestTalkStart: () => void;
  onTestTalkEnd: () => void;
  isTestTalking: boolean;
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
  onTestTalkStart,
  onTestTalkEnd,
  isTestTalking,
}) => {
  const bounceWrapperRef = useRef<HTMLDivElement | null>(null);
  const prevTalkingRef = useRef<boolean>(isTalking);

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

  const activeSet = expressionImages[activeExpression];
  const neutralSet = expressionImages.neutral;

  const activeHasCustom = hasAnyImages(activeSet);
  const neutralHasCustom = hasAnyImages(neutralSet);

  let activeImageSrc: string | null = null;
  let sourceDescription = 'Built-in Vector';

  if (activeHasCustom) {
    activeImageSrc = resolveSlotFromSet(activeSet, isTalking, isBlinking);
    sourceDescription = 'Custom PNG';
  } else if (activeExpression !== 'neutral' && neutralHasCustom) {
    activeImageSrc = resolveSlotFromSet(neutralSet, isTalking, isBlinking);
    sourceDescription = 'Using Neutral PNG';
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

  return (
    <section
      aria-label="Avatar preview stage"
      className="relative flex flex-col items-center justify-center w-full min-h-[270px] sm:min-h-[330px] lg:min-h-[400px] rounded-2xl border border-[#252A36] transparency-checker overflow-hidden p-6"
    >
      {/* Top stage metadata row (unboxed plain text) */}
      <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
          <span className="font-medium text-slate-200">{expressionLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{activeStateLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{sourceDescription}</span>
        </div>

        <button
          type="button"
          onPointerDown={onTestTalkStart}
          onPointerUp={onTestTalkEnd}
          onPointerLeave={onTestTalkEnd}
          onPointerCancel={onTestTalkEnd}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              onTestTalkStart();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              onTestTalkEnd();
            }
          }}
          className={`pointer-events-auto min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
            isTestTalking
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
              : 'bg-[#161922]/90 border-[#2D3342] text-slate-300 hover:text-white hover:border-slate-500'
          }`}
          title="Press and hold to test bounce and mouth animation"
        >
          Hold to Test
        </button>
      </div>

      {/* Animated Avatar Container */}
      <div
        ref={bounceWrapperRef}
        className="flex items-center justify-center w-full h-full pt-8 pb-2 will-change-transform"
      >
        <div
          className="flex items-center justify-center w-56 h-56 sm:w-64 sm:h-64 lg:w-72 lg:h-72 transition-[filter] duration-150 ease-out"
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
    </section>
  );
};
