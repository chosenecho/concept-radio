export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

// === V3 Storage Keys (isolated from legacy keys for safe rollback) ===
export const SESSION_V3_KEY = 'concept-radio-session-v3';
export const LISTENING_HISTORY_KEY = 'concept-radio-history-v2';
export const HISTORY_KEY = 'concept-radio-history-v1';
export const THINKING_KEY = 'concept-radio-thinking-v1';
export const APPEARANCE_KEY = 'concept-radio-appearance-v1';
export const MIGRATION_V3_KEY = 'concept-radio-migration-v3';
export const PREFS_V3_KEY = 'concept-radio-prefs-v3';
export const STARS_V3_KEY = 'concept-radio-stars-v3';
export const MASTERED_V3_KEY = 'concept-radio-mastered-v3';
export const PLAYLISTS_V3_KEY = 'concept-radio-custom-playlists-v3';

export const V3_STORAGE_KEYS = {
  SESSION_V3: SESSION_V3_KEY,
  HISTORY: HISTORY_KEY,
  THINKING: THINKING_KEY,
  APPEARANCE: APPEARANCE_KEY,
  MIGRATION_V3: MIGRATION_V3_KEY,
  PREFS_V3: PREFS_V3_KEY,
  STARS_V3: STARS_V3_KEY,
  MASTERED_V3: MASTERED_V3_KEY,
  PLAYLISTS_V3: PLAYLISTS_V3_KEY,
} as const;

// === Legacy Storage Keys (read-only during migration; NEVER deleted or overwritten) ===
export const LEGACY_KEYS = {
  SESSION_V2: 'concept-radio-session-v2',
  STARS: 'concept-radio-stars-v1',
  MASTERED: 'concept-radio-mastered-v1',
  SKIP_MASTERED: 'concept-radio-skip-mastered-v1',
  ANNOUNCE_TITLE: 'concept-radio-announce-title-v1',
  RATE: 'concept-radio-rate-v1',
  LOOP_MODE: 'concept-radio-loop-v1',
  CHIME: 'concept-radio-chime-v1',
  CUSTOM_PLAYLISTS: 'concept-radio-custom-playlists-v1',
  HORIZON_THEME: 'concept-radio-horizon-theme-v1',
} as const;

export interface StorageReadResult {
  ok: boolean;
  value: string | null;
}

/**
 * Safely reads a string value from the storage adapter without throwing.
 */
export function safeReadItem(adapter: StorageAdapter, key: string): StorageReadResult {
  try {
    const value = adapter.getItem(key);
    return { ok: true, value: typeof value === 'string' ? value : null };
  } catch {
    return { ok: false, value: null };
  }
}

/**
 * Writes a string value and immediately reads it back to verify persistence.
 * Returns true ONLY when the read-back string strictly equals the written value.
 * Catches QuotaExceededError / SecurityError / any storage exception without throwing.
 */
export function writeAndVerify(adapter: StorageAdapter, key: string, value: string): boolean {
  try {
    adapter.setItem(key, value);
    const readBack = adapter.getItem(key);
    return readBack === value;
  } catch {
    return false;
  }
}

function resolveBrowserLocalStorage(): Storage | null {
  try {
    if (
      typeof globalThis !== 'undefined' &&
      'localStorage' in globalThis &&
      globalThis.localStorage != null
    ) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Creates a StorageAdapter backed by window.localStorage when available.
 * Throws if localStorage is unavailable or blocked so writeAndVerify / safeReadItem
 * accurately detect storage unavailability.
 */
export function createBrowserStorageAdapter(): StorageAdapter {
  return {
    getItem(key: string): string | null {
      const store = resolveBrowserLocalStorage();
      if (!store) throw new Error('Storage unavailable');
      return store.getItem(key);
    },
    setItem(key: string, value: string): void {
      const store = resolveBrowserLocalStorage();
      if (!store) throw new Error('Storage unavailable');
      store.setItem(key, value);
    },
    removeItem(key: string): void {
      const store = resolveBrowserLocalStorage();
      if (!store) throw new Error('Storage unavailable');
      store.removeItem(key);
    },
  };
}

/**
 * In-memory StorageAdapter useful for tests and isolated sandboxes.
 */
export function createMemoryStorageAdapter(
  initial?: Readonly<Record<string, string>>,
): StorageAdapter & { snapshot: () => Record<string, string> } {
  const map = new Map<string, string>(initial ? Object.entries(initial) : []);
  return {
    getItem(key: string): string | null {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    setItem(key: string, value: string): void {
      map.set(key, String(value));
    },
    removeItem(key: string): void {
      map.delete(key);
    },
    snapshot(): Record<string, string> {
      return Object.fromEntries(map.entries());
    },
  };
}

let cachedDefaultAdapter: StorageAdapter | null = null;

export function getDefaultStorageAdapter(): StorageAdapter {
  if (!cachedDefaultAdapter) {
    cachedDefaultAdapter = createBrowserStorageAdapter();
  }
  return cachedDefaultAdapter;
}
