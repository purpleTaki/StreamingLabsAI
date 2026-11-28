export type AvatarSlotKey = 'idle' | 'talking' | 'blinkIdle' | 'blinkTalking';

export type ExpressionId = 'neutral' | 'happy' | 'angry' | 'shocked';

export type SceneId = 'live' | 'starting' | 'brb';

export type BackgroundMode = 'solid' | 'media';

export type BreakAvatarMode = 'hide' | 'dim';

export interface CustomAvatarImages {
  idle: string | null;
  talking: string | null;
  blinkIdle: string | null;
  blinkTalking: string | null;
}

export type ExpressionImagesMap = Record<ExpressionId, CustomAvatarImages>;

export interface BackgroundMedia {
  url: string;
  mimeType: string;
  name: string;
}

export interface StageTransform {
  offsetX: number; // Percentage of stage width (-60 to 60)
  offsetY: number; // Percentage of stage height (-60 to 60)
  scale: number; // Percentage (50 to 200)
}

export interface StageSettings {
  transform: StageTransform;
  bgMode: BackgroundMode;
  solidColor: string;
  showSafeZone: boolean;
  startingSoonText: string;
  brbText: string;
  countdownEnabled: boolean;
  countdownDurationSec: number;
  breakAvatarMode: BreakAvatarMode;
  muteInBreak: boolean;
}

export interface ExpressionMeta {
  id: ExpressionId;
  label: string;
}

export interface SceneMeta {
  id: SceneId;
  label: string;
}

export interface AvatarSlotMeta {
  key: AvatarSlotKey;
  label: string;
  description: string;
  fallbackLabel?: string;
}

export const EXPRESSIONS: ExpressionMeta[] = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'happy', label: 'Happy' },
  { id: 'angry', label: 'Angry' },
  { id: 'shocked', label: 'Shocked' },
];

export const SCENES: SceneMeta[] = [
  { id: 'live', label: 'Live Stage' },
  { id: 'starting', label: 'Starting Soon' },
  { id: 'brb', label: 'BRB' },
];

export const BACKGROUND_PRESETS = [
  { label: 'Chroma Green', color: '#00FF00' },
  { label: 'Dark Studio', color: '#0F172A' },
  { label: 'Clean White', color: '#FFFFFF' },
] as const;

export const AVATAR_SLOTS: AvatarSlotMeta[] = [
  {
    key: 'idle',
    label: 'Idle',
    description: 'Eyes Open · Mouth Closed',
  },
  {
    key: 'talking',
    label: 'Talking',
    description: 'Eyes Open · Mouth Open',
  },
  {
    key: 'blinkIdle',
    label: 'Blink Idle',
    description: 'Eyes Closed · Mouth Closed',
    fallbackLabel: 'Falls back to Idle',
  },
  {
    key: 'blinkTalking',
    label: 'Blink Talking',
    description: 'Eyes Closed · Mouth Open',
    fallbackLabel: 'Falls back to Talking',
  },
];

export const DEFAULT_TRANSFORM: StageTransform = {
  offsetX: 0,
  offsetY: 0,
  scale: 100,
};

export const DEFAULT_STAGE_SETTINGS: StageSettings = {
  transform: DEFAULT_TRANSFORM,
  bgMode: 'solid',
  solidColor: '#0F172A',
  showSafeZone: false,
  startingSoonText: 'Stream Starting Soon',
  brbText: 'Be Right Back',
  countdownEnabled: true,
  countdownDurationSec: 300,
  breakAvatarMode: 'dim',
  muteInBreak: true,
};

export function createEmptySlotImages(): CustomAvatarImages {
  return {
    idle: null,
    talking: null,
    blinkIdle: null,
    blinkTalking: null,
  };
}

export function createEmptyExpressionImages(): ExpressionImagesMap {
  return {
    neutral: createEmptySlotImages(),
    happy: createEmptySlotImages(),
    angry: createEmptySlotImages(),
    shocked: createEmptySlotImages(),
  };
}
