import {
  AvatarSlotKey,
  BackgroundMedia,
  BlinkSettings,
  DEFAULT_BACKGROUND_TRANSFORM,
  DEFAULT_BLINK_SETTINGS,
  DEFAULT_CHAT_OVERLAY,
  DEFAULT_STAGE_SETTINGS,
  DEFAULT_TRANSFORM,
  ExpressionId,
  ExpressionImagesMap,
  StageSettings,
  createEmptyExpressionImages,
} from '../types/avatar';

const DB_NAME = 'pngtuber_avatar_engine_db';
const DB_VERSION = 2;
const AVATAR_STORE = 'avatar_slots';
const BACKGROUND_STORE = 'stage_background';
const BACKGROUND_KEY = 'custom_bg';

const MIC_SETTINGS_KEY = 'pngtuber:mic-settings:v1';
const STAGE_SETTINGS_KEY = 'pngtuber:stage-settings:v1';
const BLINK_SETTINGS_KEY = 'pngtuber:blink-settings:v1';

export interface MicSettings {
  threshold: number;
  releaseDelayMs: number;
}

export const DEFAULT_MIC_SETTINGS: MicSettings = {
  threshold: 22,
  releaseDelayMs: 120,
};

interface StoredAvatarRecord {
  id: string;
  expression: ExpressionId;
  slot: AvatarSlotKey;
  blob: Blob;
  updatedAt: number;
}

interface StoredBackgroundRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  name: string;
  updatedAt: number;
}

function makeRecordId(expression: ExpressionId, slot: AvatarSlotKey): string {
  return `${expression}:${slot}`;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(AVATAR_STORE)) {
        db.createObjectStore(AVATAR_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(BACKGROUND_STORE)) {
        db.createObjectStore(BACKGROUND_STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export async function saveAvatarSlotBlob(
  expression: ExpressionId,
  slot: AvatarSlotKey,
  blob: Blob
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AVATAR_STORE, 'readwrite');
    const store = tx.objectStore(AVATAR_STORE);
    const record: StoredAvatarRecord = {
      id: makeRecordId(expression, slot),
      expression,
      slot,
      blob,
      updatedAt: Date.now(),
    };
    store.put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save image to IndexedDB.'));
    };
  });
}

export async function deleteAvatarSlotBlob(
  expression: ExpressionId,
  slot: AvatarSlotKey
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AVATAR_STORE, 'readwrite');
    const store = tx.objectStore(AVATAR_STORE);
    store.delete(makeRecordId(expression, slot));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete image from IndexedDB.'));
    };
  });
}

export async function deleteExpressionBlobs(
  expression: ExpressionId
): Promise<void> {
  const slots: AvatarSlotKey[] = ['idle', 'talking', 'blinkIdle', 'blinkTalking'];
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AVATAR_STORE, 'readwrite');
    const store = tx.objectStore(AVATAR_STORE);
    slots.forEach((slot) => store.delete(makeRecordId(expression, slot)));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to clear expression from IndexedDB.'));
    };
  });
}

export async function loadAllAvatarSlots(): Promise<ExpressionImagesMap> {
  const map = createEmptyExpressionImages();
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(AVATAR_STORE, 'readonly');
    const store = tx.objectStore(AVATAR_STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      const records = (request.result ?? []) as StoredAvatarRecord[];
      for (const rec of records) {
        if (
          rec.expression in map &&
          rec.slot in map[rec.expression] &&
          rec.blob instanceof Blob
        ) {
          map[rec.expression][rec.slot] = URL.createObjectURL(rec.blob);
        }
      }
      db.close();
      resolve(map);
    };

    request.onerror = () => {
      db.close();
      reject(request.error ?? new Error('Failed to load saved images from IndexedDB.'));
    };
  });
}

export async function saveBackgroundMediaBlob(file: File): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BACKGROUND_STORE, 'readwrite');
    const store = tx.objectStore(BACKGROUND_STORE);
    const record: StoredBackgroundRecord = {
      id: BACKGROUND_KEY,
      blob: file,
      mimeType: file.type || 'image/png',
      name: file.name || 'Custom Background',
      updatedAt: Date.now(),
    };
    store.put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save background media to IndexedDB.'));
    };
  });
}

export async function loadBackgroundMedia(): Promise<BackgroundMedia | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BACKGROUND_STORE, 'readonly');
    const store = tx.objectStore(BACKGROUND_STORE);
    const request = store.get(BACKGROUND_KEY);

    request.onsuccess = () => {
      const rec = request.result as StoredBackgroundRecord | undefined;
      db.close();
      if (rec && rec.blob instanceof Blob) {
        resolve({
          url: URL.createObjectURL(rec.blob),
          mimeType: rec.mimeType || rec.blob.type || 'image/png',
          name: rec.name || 'Custom Background',
        });
      } else {
        resolve(null);
      }
    };

    request.onerror = () => {
      db.close();
      reject(request.error ?? new Error('Failed to load background media from IndexedDB.'));
    };
  });
}

export async function deleteBackgroundMediaBlob(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BACKGROUND_STORE, 'readwrite');
    const store = tx.objectStore(BACKGROUND_STORE);
    store.delete(BACKGROUND_KEY);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to remove background media from IndexedDB.'));
    };
  });
}

export function loadMicSettings(): MicSettings {
  try {
    const raw = localStorage.getItem(MIC_SETTINGS_KEY);
    if (!raw) return DEFAULT_MIC_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<MicSettings>;

    const threshold =
      typeof parsed.threshold === 'number' && Number.isFinite(parsed.threshold)
        ? Math.min(95, Math.max(2, Math.round(parsed.threshold)))
        : DEFAULT_MIC_SETTINGS.threshold;

    const releaseDelayMs =
      typeof parsed.releaseDelayMs === 'number' && Number.isFinite(parsed.releaseDelayMs)
        ? Math.min(400, Math.max(0, Math.round(parsed.releaseDelayMs / 10) * 10))
        : DEFAULT_MIC_SETTINGS.releaseDelayMs;

    return { threshold, releaseDelayMs };
  } catch {
    return DEFAULT_MIC_SETTINGS;
  }
}

export function saveMicSettings(settings: MicSettings): void {
  try {
    localStorage.setItem(MIC_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

export function loadStageSettings(): StageSettings {
  try {
    const raw = localStorage.getItem(STAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_STAGE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<StageSettings>;

    const transform = {
      offsetX: clampNumber(
        parsed.transform?.offsetX,
        -60,
        60,
        DEFAULT_TRANSFORM.offsetX
      ),
      offsetY: clampNumber(
        parsed.transform?.offsetY,
        -60,
        60,
        DEFAULT_TRANSFORM.offsetY
      ),
      scale: clampNumber(parsed.transform?.scale, 50, 200, DEFAULT_TRANSFORM.scale),
    };

    const rawFit = parsed.bgTransform?.fitMode;
    const fitMode =
      rawFit === 'contain' || rawFit === 'fill' || rawFit === 'cover'
        ? rawFit
        : DEFAULT_BACKGROUND_TRANSFORM.fitMode;

    const bgTransform = {
      scale: clampNumber(
        parsed.bgTransform?.scale,
        100,
        250,
        DEFAULT_BACKGROUND_TRANSFORM.scale
      ),
      offsetX: clampNumber(
        parsed.bgTransform?.offsetX,
        -50,
        50,
        DEFAULT_BACKGROUND_TRANSFORM.offsetX
      ),
      offsetY: clampNumber(
        parsed.bgTransform?.offsetY,
        -50,
        50,
        DEFAULT_BACKGROUND_TRANSFORM.offsetY
      ),
      fitMode,
    };

    const bgMode =
      parsed.bgMode === 'media' || parsed.bgMode === 'embed' || parsed.bgMode === 'solid'
        ? parsed.bgMode
        : 'solid';

    const chatOverlay = {
      url:
        typeof parsed.chatOverlay?.url === 'string'
          ? parsed.chatOverlay.url
          : DEFAULT_CHAT_OVERLAY.url,
      visible:
        typeof parsed.chatOverlay?.visible === 'boolean'
          ? parsed.chatOverlay.visible
          : DEFAULT_CHAT_OVERLAY.visible,
      posX: clampNumber(
        parsed.chatOverlay?.posX,
        -20,
        85,
        DEFAULT_CHAT_OVERLAY.posX
      ),
      posY: clampNumber(
        parsed.chatOverlay?.posY,
        -20,
        85,
        DEFAULT_CHAT_OVERLAY.posY
      ),
      widthPercent: clampNumber(
        parsed.chatOverlay?.widthPercent,
        25,
        100,
        DEFAULT_CHAT_OVERLAY.widthPercent
      ),
      heightPercent: clampNumber(
        parsed.chatOverlay?.heightPercent,
        15,
        90,
        DEFAULT_CHAT_OVERLAY.heightPercent
      ),
      opacity: clampNumber(
        parsed.chatOverlay?.opacity,
        20,
        100,
        DEFAULT_CHAT_OVERLAY.opacity
      ),
    };

    return {
      transform,
      bgMode,
      solidColor:
        typeof parsed.solidColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.solidColor)
          ? parsed.solidColor
          : DEFAULT_STAGE_SETTINGS.solidColor,
      embedUrl: typeof parsed.embedUrl === 'string' ? parsed.embedUrl : '',
      bgTransform,
      chatOverlay,
      showSafeZone: Boolean(parsed.showSafeZone),
      startingSoonText:
        typeof parsed.startingSoonText === 'string'
          ? parsed.startingSoonText
          : DEFAULT_STAGE_SETTINGS.startingSoonText,
      brbText:
        typeof parsed.brbText === 'string'
          ? parsed.brbText
          : DEFAULT_STAGE_SETTINGS.brbText,
      countdownEnabled:
        typeof parsed.countdownEnabled === 'boolean'
          ? parsed.countdownEnabled
          : DEFAULT_STAGE_SETTINGS.countdownEnabled,
      countdownDurationSec: clampNumber(
        parsed.countdownDurationSec,
        30,
        3600,
        DEFAULT_STAGE_SETTINGS.countdownDurationSec
      ),
      breakAvatarMode: parsed.breakAvatarMode === 'hide' ? 'hide' : 'dim',
      muteInBreak:
        typeof parsed.muteInBreak === 'boolean'
          ? parsed.muteInBreak
          : DEFAULT_STAGE_SETTINGS.muteInBreak,
    };
  } catch {
    return DEFAULT_STAGE_SETTINGS;
  }
}

export function isValidEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStageSettings(settings: StageSettings): void {
  try {
    localStorage.setItem(STAGE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadBlinkSettings(): BlinkSettings {
  try {
    const raw = localStorage.getItem(BLINK_SETTINGS_KEY);
    if (!raw) return DEFAULT_BLINK_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<BlinkSettings>;

    const mode =
      parsed.mode === 'random' || parsed.mode === 'fixed' || parsed.mode === 'off'
        ? parsed.mode
        : DEFAULT_BLINK_SETTINGS.mode;

    const minDelaySec = clampNumber(
      parsed.minDelaySec,
      1,
      10,
      DEFAULT_BLINK_SETTINGS.minDelaySec
    );
    const maxDelaySec = Math.max(
      minDelaySec,
      clampNumber(parsed.maxDelaySec, 1, 10, DEFAULT_BLINK_SETTINGS.maxDelaySec)
    );

    return {
      mode,
      minDelaySec,
      maxDelaySec,
      rapidMode: Boolean(parsed.rapidMode),
      fixedIntervalSec: clampNumber(
        parsed.fixedIntervalSec,
        0.5,
        10,
        DEFAULT_BLINK_SETTINGS.fixedIntervalSec
      ),
      durationMs: clampNumber(
        parsed.durationMs,
        80,
        300,
        DEFAULT_BLINK_SETTINGS.durationMs
      ),
    };
  } catch {
    return DEFAULT_BLINK_SETTINGS;
  }
}

export function saveBlinkSettings(settings: BlinkSettings): void {
  try {
    localStorage.setItem(BLINK_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
