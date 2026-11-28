import React, { useEffect, useRef, useState } from 'react';
import {
  BackgroundMedia,
  BackgroundMode,
  BackgroundTransform,
  BreakAvatarMode,
  ChatOverlaySettings,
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
import { isValidEmbedUrl } from '../utils/avatarStorage';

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
  embedUrl: string;
  interactWithEmbed: boolean;
  bgTransform: BackgroundTransform;
  onChangeBgTransform: (next: BackgroundTransform) => void;
  chatOverlay: ChatOverlaySettings;
  onChangeChatOverlay: (next: ChatOverlaySettings) => void;
  activeScene: SceneId;
  startingSoonText: string;
  brbText: string;
  countdownEnabled: boolean;
  countdownRemainingSec: number;
  breakAvatarMode: BreakAvatarMode;
  showSafeZone: boolean;
  isBroadcastMode?: boolean;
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
  embedUrl,
  interactWithEmbed,
  bgTransform,
  onChangeBgTransform,
  chatOverlay,
  onChangeChatOverlay,
  activeScene,
  startingSoonText,
  brbText,
  countdownEnabled,
  countdownRemainingSec,
  breakAvatarMode,
  showSafeZone,
  isBroadcastMode = false,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bounceWrapperRef = useRef<HTMLDivElement | null>(null);
  const prevTalkingRef = useRef<boolean>(isTalking);

  const [isDraggingAvatar, setIsDraggingAvatar] = useState(false);
  const [isPanningBg, setIsPanningBg] = useState(false);
  const [isDraggingChat, setIsDraggingChat] = useState(false);

  const avatarDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
  } | null>(null);

  const bgPanRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
  } | null>(null);

  const chatDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originPosX: number;
    originPosY: number;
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

  const validEmbedUrl = isValidEmbedUrl(embedUrl);
  const validChatUrl = isValidEmbedUrl(chatOverlay.url);
  const isEmbedInteractive = bgMode === 'embed' && Boolean(validEmbedUrl) && interactWithEmbed;

  const handleAvatarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isEmbedInteractive) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingAvatar(true);
    avatarDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originOffsetX: transform.offsetX,
      originOffsetY: transform.offsetY,
    };
  };

  const handleAvatarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = avatarDragRef.current;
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

  const handleAvatarPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (avatarDragRef.current?.pointerId === e.pointerId) {
      avatarDragRef.current = null;
      setIsDraggingAvatar(false);
    }
  };

  const canPanBackground =
    (bgMode === 'media' && Boolean(backgroundMedia)) ||
    (bgMode === 'embed' && Boolean(validEmbedUrl) && !interactWithEmbed);

  const handleBgPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canPanBackground) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsPanningBg(true);
    bgPanRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originOffsetX: bgTransform.offsetX,
      originOffsetY: bgTransform.offsetY,
    };
  };

  const handleBgPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pan = bgPanRef.current;
    const stageEl = stageRef.current;
    if (!pan || !stageEl || pan.pointerId !== e.pointerId) return;

    const rect = stageEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const deltaXPercent = ((e.clientX - pan.startX) / rect.width) * 100;
    const deltaYPercent = ((e.clientY - pan.startY) / rect.height) * 100;

    const nextX = Math.max(-50, Math.min(50, pan.originOffsetX + deltaXPercent));
    const nextY = Math.max(-50, Math.min(50, pan.originOffsetY + deltaYPercent));

    onChangeBgTransform({
      ...bgTransform,
      offsetX: Math.round(nextX * 10) / 10,
      offsetY: Math.round(nextY * 10) / 10,
    });
  };

  const handleBgPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (bgPanRef.current?.pointerId === e.pointerId) {
      bgPanRef.current = null;
      setIsPanningBg(false);
    }
  };

  const handleChatPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isBroadcastMode || isEmbedInteractive) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingChat(true);
    chatDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originPosX: chatOverlay.posX,
      originPosY: chatOverlay.posY,
    };
  };

  const handleChatPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = chatDragRef.current;
    const stageEl = stageRef.current;
    if (!drag || !stageEl || drag.pointerId !== e.pointerId) return;

    const rect = stageEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const deltaXPercent = ((e.clientX - drag.startX) / rect.width) * 100;
    const deltaYPercent = ((e.clientY - drag.startY) / rect.height) * 100;

    const nextX = Math.max(-20, Math.min(85, drag.originPosX + deltaXPercent));
    const nextY = Math.max(-20, Math.min(85, drag.originPosY + deltaYPercent));

    onChangeChatOverlay({
      ...chatOverlay,
      posX: Math.round(nextX * 10) / 10,
      posY: Math.round(nextY * 10) / 10,
    });
  };

  const handleChatPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (chatDragRef.current?.pointerId === e.pointerId) {
      chatDragRef.current = null;
      setIsDraggingChat(false);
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

  const bgFitClass =
    bgTransform.fitMode === 'contain'
      ? 'object-contain'
      : bgTransform.fitMode === 'fill'
        ? 'object-fill'
        : 'object-cover';

  const bgTransformStyle: React.CSSProperties = {
    transform: `translate(${bgTransform.offsetX}%, ${bgTransform.offsetY}%) scale(${
      bgTransform.scale / 100
    })`,
  };

  return (
    <div
      className={
        isBroadcastMode
          ? 'fixed inset-0 z-50 bg-black flex items-center justify-center'
          : 'w-full rounded-2xl bg-[#07080B] border border-[#1E222E] p-2 sm:p-4 flex items-center justify-center'
      }
      style={
        isBroadcastMode
          ? {
              paddingTop: 'env(safe-area-inset-top)',
              paddingRight: 'env(safe-area-inset-right)',
              paddingBottom: 'env(safe-area-inset-bottom)',
              paddingLeft: 'env(safe-area-inset-left)',
            }
          : undefined
      }
    >
      {/* Crisp 9:16 Vertical Streaming Stage */}
      <div
        ref={stageRef}
        aria-label="9:16 Vertical Streaming Stage"
        className={
          isBroadcastMode
            ? 'relative w-[min(100vw,calc(100dvh*9/16))] aspect-[9/16] overflow-hidden select-none'
            : 'relative w-full max-w-[390px] lg:max-w-[360px] xl:max-w-[385px] aspect-[9/16] rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.65)] ring-1 ring-white/10 select-none'
        }
        style={{ backgroundColor: solidColor }}
      >
        {/* Layer 1: Adjustable Custom Image, Video, or Live Embed URL Background */}
        {bgMode === 'media' && backgroundMedia && (
          <div
            onPointerDown={handleBgPointerDown}
            onPointerMove={handleBgPointerMove}
            onPointerUp={handleBgPointerEnd}
            onPointerCancel={handleBgPointerEnd}
            className={`absolute inset-0 overflow-hidden touch-none ${
              isPanningBg ? 'cursor-grabbing' : isBroadcastMode ? 'cursor-default' : 'cursor-move'
            }`}
            title={isBroadcastMode ? undefined : 'Drag background to pan'}
          >
            {isVideoBg ? (
              <video
                key={backgroundMedia.url}
                src={backgroundMedia.url}
                autoPlay
                loop
                muted
                playsInline
                style={bgTransformStyle}
                className={`w-full h-full ${bgFitClass} pointer-events-none will-change-transform`}
              />
            ) : (
              <img
                src={backgroundMedia.url}
                alt="Custom stage background"
                style={bgTransformStyle}
                className={`w-full h-full ${bgFitClass} pointer-events-none will-change-transform`}
                draggable={false}
              />
            )}
          </div>
        )}

        {bgMode === 'embed' && validEmbedUrl && (
          <div
            onPointerDown={canPanBackground ? handleBgPointerDown : undefined}
            onPointerMove={canPanBackground ? handleBgPointerMove : undefined}
            onPointerUp={canPanBackground ? handleBgPointerEnd : undefined}
            onPointerCancel={canPanBackground ? handleBgPointerEnd : undefined}
            className={`absolute inset-0 overflow-hidden ${
              isEmbedInteractive
                ? 'pointer-events-auto'
                : `touch-none ${
                    isPanningBg
                      ? 'cursor-grabbing'
                      : isBroadcastMode
                        ? 'cursor-default'
                        : 'cursor-move'
                  }`
            }`}
            title={
              isEmbedInteractive || isBroadcastMode
                ? undefined
                : 'Drag empty area to pan stream'
            }
          >
            <iframe
              src={validEmbedUrl}
              title="Live stream background"
              allow="autoplay; fullscreen; camera; microphone"
              allowFullScreen
              style={{
                border: 0,
                ...bgTransformStyle,
              }}
              className={`w-full h-full will-change-transform ${
                isEmbedInteractive ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            />
          </div>
        )}

        {/* Layer 1.5: Draggable & Resizable Transparent Live Chat Overlay */}
        {chatOverlay.visible && validChatUrl && (
          <div
            onPointerDown={handleChatPointerDown}
            onPointerMove={handleChatPointerMove}
            onPointerUp={handleChatPointerEnd}
            onPointerCancel={handleChatPointerEnd}
            style={{
              left: `${chatOverlay.posX}%`,
              top: `${chatOverlay.posY}%`,
              width: `${chatOverlay.widthPercent}%`,
              height: `${chatOverlay.heightPercent}%`,
              opacity: chatOverlay.opacity / 100,
            }}
            className={`absolute z-[8] rounded-xl overflow-hidden transition-shadow ${
              isBroadcastMode || isEmbedInteractive
                ? 'pointer-events-none'
                : isDraggingChat
                  ? 'pointer-events-auto touch-none cursor-grabbing ring-2 ring-sky-400/80 bg-sky-400/5'
                  : 'pointer-events-auto touch-none cursor-move hover:ring-1 hover:ring-sky-400/60'
            }`}
            title={
              isBroadcastMode || isEmbedInteractive
                ? undefined
                : 'Drag to reposition live chat'
            }
          >
            <iframe
              src={validChatUrl}
              title="Live chat overlay"
              allow="autoplay"
              style={{ border: 0, backgroundColor: 'transparent' }}
              className="w-full h-full pointer-events-none"
            />
          </div>
        )}

        {/* Layer 2: Draggable & Scalable PNG-Tuber Avatar */}
        <div
          className={`absolute inset-0 z-10 flex items-center justify-center pointer-events-none transition-opacity duration-300 ease-out ${avatarSceneOpacityClass}`}
        >
          <div
            onPointerDown={handleAvatarPointerDown}
            onPointerMove={handleAvatarPointerMove}
            onPointerUp={handleAvatarPointerEnd}
            onPointerCancel={handleAvatarPointerEnd}
            style={{
              transform: `translate(${transform.offsetX}%, ${transform.offsetY}%) scale(${
                transform.scale / 100
              })`,
            }}
            className={`${
              isEmbedInteractive ? 'pointer-events-none' : 'pointer-events-auto'
            } touch-none rounded-2xl transition-shadow ${
              isBroadcastMode || isEmbedInteractive
                ? ''
                : isDraggingAvatar
                  ? 'cursor-grabbing ring-2 ring-emerald-400/80 bg-emerald-400/5'
                  : 'cursor-grab hover:ring-1 hover:ring-white/25'
            }`}
            title={
              isBroadcastMode || isEmbedInteractive
                ? undefined
                : 'Drag to position avatar'
            }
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

        {/* Layer 4: Toggleable TikTok Safe-Zone Guide Overlay (hidden in clean Broadcast Mode) */}
        <TikTokSafeZoneOverlay visible={showSafeZone && !isBroadcastMode} />
      </div>
    </div>
  );
};
