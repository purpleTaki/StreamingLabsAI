import {
  AvatarSlotKey,
  ExpressionId,
  ExpressionImagesMap,
  createEmptyExpressionImages,
} from '../types/avatar';

const DB_NAME = 'pngtuber_avatar_engine_db';
const DB_VERSION = 1;
const STORE_NAME = 'avatar_slots';

const MIC_SETTINGS_KEY = 'pngtuber:mic-settings:v1';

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
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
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
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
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
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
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
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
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
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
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
