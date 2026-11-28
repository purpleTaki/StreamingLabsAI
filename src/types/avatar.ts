export type AvatarSlotKey = 'idle' | 'talking' | 'blinkIdle' | 'blinkTalking';

export type ExpressionId = 'neutral' | 'happy' | 'angry' | 'shocked';

export interface CustomAvatarImages {
  idle: string | null;
  talking: string | null;
  blinkIdle: string | null;
  blinkTalking: string | null;
}

export type ExpressionImagesMap = Record<ExpressionId, CustomAvatarImages>;

export interface ExpressionMeta {
  id: ExpressionId;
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
