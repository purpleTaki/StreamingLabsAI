export type AvatarSlotKey = 'idle' | 'talking' | 'blinkIdle' | 'blinkTalking';

export interface CustomAvatarImages {
  idle: string | null;
  talking: string | null;
  blinkIdle: string | null;
  blinkTalking: string | null;
}

export interface AvatarSlotMeta {
  key: AvatarSlotKey;
  label: string;
  description: string;
  fallbackLabel?: string;
}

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
