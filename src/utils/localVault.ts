import type {
  ChannelPreset,
  StoredBgmItem,
  StoredCustomFont,
  StoredPiperModel,
  StoredVoiceItem,
} from '../types/studio';

const DB_NAME = 'DaoLyViralStudioDB';
const DB_VERSION = 3;
const VOICE_STORE = 'voices';
const BGM_STORE = 'bgm';
const PIPER_STORE = 'piperModels';
const FONT_STORE = 'customFonts';
const PRESETS_STORAGE_KEY = 'daoly_channel_presets_v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(VOICE_STORE)) {
        db.createObjectStore(VOICE_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(BGM_STORE)) {
        db.createObjectStore(BGM_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(PIPER_STORE)) {
        db.createObjectStore(PIPER_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(FONT_STORE)) {
        db.createObjectStore(FONT_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllVoices(): Promise<StoredVoiceItem[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE, 'readonly');
      const store = tx.objectStore(VOICE_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as StoredVoiceItem[]) ?? [];
        items.sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveVoiceItems(items: StoredVoiceItem[]): Promise<void> {
  if (items.length === 0) return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(VOICE_STORE, 'readwrite');
    const store = tx.objectStore(VOICE_STORE);
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteVoiceItem(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(VOICE_STORE, 'readwrite');
    tx.objectStore(VOICE_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteVoiceFolder(folderName: string): Promise<void> {
  const all = await getAllVoices();
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(VOICE_STORE, 'readwrite');
    const store = tx.objectStore(VOICE_STORE);
    for (const item of all) {
      if (item.folderName === folderName) {
        store.delete(item.id);
      }
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllBgms(): Promise<StoredBgmItem[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(BGM_STORE, 'readonly');
      const req = tx.objectStore(BGM_STORE).getAll();
      req.onsuccess = () => {
        const items = (req.result as StoredBgmItem[]) ?? [];
        items.sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveBgmItem(item: StoredBgmItem): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(BGM_STORE, 'readwrite');
    tx.objectStore(BGM_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteBgmItem(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(BGM_STORE, 'readwrite');
    tx.objectStore(BGM_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function getChannelPresets(): ChannelPreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChannelPreset[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveChannelPresetToVault(preset: ChannelPreset): ChannelPreset[] {
  const existing = getChannelPresets().filter((p) => p.name !== preset.name);
  const next = [preset, ...existing].sort((a, b) => b.updatedAt - a.updatedAt);
  try {
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function deleteChannelPresetFromVault(name: string): ChannelPreset[] {
  const next = getChannelPresets().filter((p) => p.name !== name);
  try {
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export async function getAllPiperModels(): Promise<StoredPiperModel[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PIPER_STORE, 'readonly');
      const req = tx.objectStore(PIPER_STORE).getAll();
      req.onsuccess = () => {
        const items = (req.result as StoredPiperModel[]) ?? [];
        items.sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function savePiperModel(item: StoredPiperModel): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(PIPER_STORE, 'readwrite');
    tx.objectStore(PIPER_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deletePiperModel(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(PIPER_STORE, 'readwrite');
    tx.objectStore(PIPER_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllCustomFonts(): Promise<StoredCustomFont[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(FONT_STORE, 'readonly');
      const req = tx.objectStore(FONT_STORE).getAll();
      req.onsuccess = () => {
        const items = (req.result as StoredCustomFont[]) ?? [];
        items.sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveCustomFont(item: StoredCustomFont): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(FONT_STORE, 'readwrite');
    tx.objectStore(FONT_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCustomFont(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(FONT_STORE, 'readwrite');
    tx.objectStore(FONT_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
