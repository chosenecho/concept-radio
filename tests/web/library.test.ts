import './fixtures/install';
import './fixtures/single';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseSession, parseTermIdList } from '../../src/app/App';
import {
  APPEARANCE_KEY,
  createLibraryController,
  createMemoryStorageAdapter,
  DEFAULT_NEW_USER_SOURCE_ID,
  DEFAULT_NEW_USER_TERM_ID,
  exportPersonalBackup,
  HISTORY_KEY,
  LEGACY_KEYS,
  loadOrMigrateLibrary,
  MASTERED_V3_KEY,
  MIGRATION_V3_KEY,
  PLAYLISTS_V3_KEY,
  PREFS_V3_KEY,
  sanitizeAppearance,
  sanitizeHistoryList,
  sanitizeSessionV3,
  SESSION_V3_KEY,
  STARS_V3_KEY,
  THINKING_KEY,
  useLibrary,
  writeAndVerify,
  type StorageAdapter,
} from '../../src/library';
import type { CustomPlaylist } from '../../src/library/playlists';

const SAMPLE_PLAYLIST: CustomPlaylist = {
  id: 'pl-legacy-1',
  name: '物理与电工精选',
  disciplines: ['electrical', 'physics'],
  levels: [1, 2],
  order: 'discipline',
  createdAt: 1_700_000_000_000,
  updatedAt: 1_700_000_000_000,
};

function createLegacySeed(): Record<string, string> {
  return {
    [LEGACY_KEYS.SESSION_V2]: JSON.stringify({
      sourceId: 'disc:electrical',
      termId: 'elec-ohm',
    }),
    [LEGACY_KEYS.STARS]: JSON.stringify([
      'elec-ohm',
      'econ-opportunity-cost',
      'elec-ohm', // duplicate
      'stale-star-id-999', // invalid
    ]),
    [LEGACY_KEYS.MASTERED]: JSON.stringify([
      'elec-vcr',
      'elec-vcr', // duplicate
      'deleted-term-legacy', // invalid
    ]),
    [LEGACY_KEYS.CUSTOM_PLAYLISTS]: JSON.stringify([SAMPLE_PLAYLIST]),
    [LEGACY_KEYS.RATE]: '1.5',
    [LEGACY_KEYS.LOOP_MODE]: 'focus',
    [LEGACY_KEYS.CHIME]: 'false',
    [LEGACY_KEYS.ANNOUNCE_TITLE]: 'true',
    [LEGACY_KEYS.SKIP_MASTERED]: 'false',
    [LEGACY_KEYS.HORIZON_THEME]: 'kyoto-dusk',
  };
}

describe('src/library storage, migration, sanitizers & controller', () => {
  it('migrates a populated legacy v2 snapshot, deduplicates, records invalid IDs, and leaves legacy keys untouched', () => {
    const legacySeed = createLegacySeed();
    const adapter = createMemoryStorageAdapter(legacySeed);

    const { state, storageUnavailable } = loadOrMigrateLibrary(adapter);

    expect(storageUnavailable).toBe(false);
    expect(state.storageUnavailable).toBe(false);

    // Session migrated with stage 0, sentence 0, currentTimeSec null
    expect(state.session.version).toBe(3);
    expect(state.session.sourceId).toBe('disc:electrical');
    expect(state.session.currentTermId).toBe('elec-ohm');
    expect(state.session.stageIndex).toBe(0);
    expect(state.session.sentenceIndex).toBe(0);
    expect(state.session.currentTimeSec).toBeNull();
    expect(state.session.queueTermIds).toContain('elec-ohm');
    expect(state.session.queueTermIds[state.session.cursorIndex]).toBe('elec-ohm');

    // Deduplicated valid IDs
    expect(state.starredIds).toEqual(['elec-ohm', 'econ-opportunity-cost']);
    expect(state.masteredIds).toEqual(['elec-vcr']);
    expect(state.customPlaylists).toHaveLength(1);
    expect(state.customPlaylists[0].id).toBe('pl-legacy-1');

    // Legacy prefs & appearance migrated
    expect(state.prefs).toEqual({
      rate: 1.5,
      loopMode: 'focus',
      chimeEnabled: false,
      announceTitle: true,
      skipMastered: false,
    });
    expect(state.appearance).toEqual({
      colorScheme: 'system',
      horizonTheme: 'kyoto-dusk',
      navMode: 'persistent',
      keepScreenAwake: false,
    });

    // Invalid legacy IDs recorded separately
    expect(state.migrationMeta.version).toBe(3);
    expect(state.migrationMeta.fromLegacy).toBe(true);
    expect(state.migrationMeta.invalidLegacyIds).toEqual([
      'stale-star-id-999',
      'deleted-term-legacy',
    ]);

    // V3 keys written & verified
    expect(adapter.getItem(SESSION_V3_KEY)).not.toBeNull();
    expect(adapter.getItem(MIGRATION_V3_KEY)).not.toBeNull();

    // Every single legacy key MUST remain byte-for-byte untouched
    for (const [legacyKey, originalVal] of Object.entries(legacySeed)) {
      expect(adapter.getItem(legacyKey)).toBe(originalVal);
    }
  });

  it('records invalid legacy session termId in invalidLegacyIds and recovers cleanly', () => {
    const adapter = createMemoryStorageAdapter({
      [LEGACY_KEYS.SESSION_V2]: JSON.stringify({
        sourceId: 'disc:electrical',
        termId: 'removed-legacy-term',
      }),
    });

    const { state } = loadOrMigrateLibrary(adapter);
    expect(state.migrationMeta.invalidLegacyIds).toContain('removed-legacy-term');
    expect(state.session.sourceId).toBe('disc:electrical');
    expect(state.session.currentTermId).toBe('elec-vcr'); // first term in electrical
    expect(state.session.stageIndex).toBe(0);
    expect(state.session.sentenceIndex).toBe(0);
    expect(state.session.currentTimeSec).toBeNull();
  });

  it('starts with the approved opportunity cost episode', () => {
    const adapter = createMemoryStorageAdapter();
    const { state, storageUnavailable } = loadOrMigrateLibrary(adapter);

    expect(storageUnavailable).toBe(false);
    expect(state.migrationMeta.fromLegacy).toBe(false);
    expect(state.migrationMeta.invalidLegacyIds).toEqual([]);
    expect(state.session.sourceId).toBe(DEFAULT_NEW_USER_SOURCE_ID);
    expect(state.session.sourceId).toBe('series:daily-choices');
    expect(state.session.currentTermId).toBe(DEFAULT_NEW_USER_TERM_ID);
    expect(state.session.currentTermId).toBe('econ-opportunity-cost');
    expect(state.prefs.chimeEnabled).toBe(false);
    expect(state.session.stageIndex).toBe(0);
    expect(state.session.sentenceIndex).toBe(0);
    expect(state.session.currentTimeSec).toBeNull();
    expect(state.appearance.keepScreenAwake).toBe(false);
  });

  it('is strictly idempotent across repeated migrations and reloads (zero duplicate entries)', () => {
    const adapter = createMemoryStorageAdapter(createLegacySeed());

    const first = loadOrMigrateLibrary(adapter);
    const second = loadOrMigrateLibrary(adapter);
    const third = loadOrMigrateLibrary(adapter);

    expect(second.state).toEqual(first.state);
    expect(third.state).toEqual(first.state);
    expect(third.state.starredIds).toEqual(['elec-ohm', 'econ-opportunity-cost']);
    expect(third.state.masteredIds).toEqual(['elec-vcr']);
    expect(third.state.customPlaylists).toHaveLength(1);
    expect(new Set(third.state.session.queueTermIds).size).toBe(
      third.state.session.queueTermIds.length,
    );
  });

  it('never throws when every storage key contains corrupted JSON and falls back cleanly', () => {
    const corrupted: Record<string, string> = {
      [SESSION_V3_KEY]: '{not-valid-json',
      [HISTORY_KEY]: '[[[broken',
      [THINKING_KEY]: '{"elec-ohm":',
      [APPEARANCE_KEY]: '%%%garbage',
      [MIGRATION_V3_KEY]: 'corrupted-meta',
      [PREFS_V3_KEY]: '{rate: NaN}',
      [STARS_V3_KEY]: 'not-an-array',
      [MASTERED_V3_KEY]: '{"bad": true}',
      [PLAYLISTS_V3_KEY]: '<<<invalid>>>',
      [LEGACY_KEYS.SESSION_V2]: '{broken-v2',
      [LEGACY_KEYS.STARS]: '{not-array',
      [LEGACY_KEYS.MASTERED]: 'invalid-json',
      [LEGACY_KEYS.CUSTOM_PLAYLISTS]: '{{{{',
      [LEGACY_KEYS.RATE]: 'super-fast',
      [LEGACY_KEYS.LOOP_MODE]: 'infinite-chaos',
      [LEGACY_KEYS.CHIME]: 'maybe',
      [LEGACY_KEYS.ANNOUNCE_TITLE]: '123',
      [LEGACY_KEYS.SKIP_MASTERED]: 'nope',
      [LEGACY_KEYS.HORIZON_THEME]: 'nonexistent-theme',
    };
    const adapter = createMemoryStorageAdapter(corrupted);

    expect(() => loadOrMigrateLibrary(adapter)).not.toThrow();
    const { state } = loadOrMigrateLibrary(adapter);

    expect(state.session.version).toBe(3);
    expect(state.session.sourceId).toBe('series:daily-choices');
    expect(state.session.currentTermId).toBe('econ-opportunity-cost');
    expect(state.history).toEqual([]);
    expect(state.starredIds).toEqual([]);
    expect(state.masteredIds).toEqual([]);
    expect(state.customPlaylists).toEqual([]);
    expect(state.prefs.rate).toBe(1);
    expect(state.prefs.loopMode).toBe('all');
    expect(state.appearance.colorScheme).toBe('system');
    expect(state.appearance.horizonTheme).toBe('auto');
  });

  it('handles QuotaExceededError and disabled storage gracefully with in-memory fallback', () => {
    const quotaError = Object.assign(new Error('QuotaExceededError'), {
      name: 'QuotaExceededError',
    });

    const quotaAdapter: StorageAdapter = {
      getItem: () => null,
      setItem: () => {
        throw quotaError;
      },
      removeItem: () => {
        throw quotaError;
      },
    };

    expect(writeAndVerify(quotaAdapter, SESSION_V3_KEY, '{}')).toBe(false);

    const { state, storageUnavailable } = loadOrMigrateLibrary(quotaAdapter);
    expect(storageUnavailable).toBe(true);
    expect(state.storageUnavailable).toBe(true);
    expect(state.session.currentTermId).toBe(DEFAULT_NEW_USER_TERM_ID);

    // Controller still functions completely in memory when writes throw
    const controller = createLibraryController(quotaAdapter);
    expect(controller.getState().storageUnavailable).toBe(true);

    controller.toggleStar('elec-ohm');
    expect(controller.getState().starredIds).toEqual(['elec-ohm']);
    expect(controller.getState().storageUnavailable).toBe(true);

    controller.recordNaturalCompletion('elec-ohm', 0.9);
    expect(controller.getState().history[0]?.naturalCompletions).toBe(1);
    expect(controller.getState().storageUnavailable).toBe(true);
  });

  it('detects silent write drops via read-back verification and refuses to mark migration complete', () => {
    const writtenKeys: string[] = [];
    const silentDropAdapter: StorageAdapter = {
      getItem: () => null, // Always reads back null -> verification fails!
      setItem: (key) => {
        writtenKeys.push(key);
      },
      removeItem: () => {},
    };

    expect(writeAndVerify(silentDropAdapter, SESSION_V3_KEY, '{"version":3}')).toBe(false);

    const { storageUnavailable } = loadOrMigrateLibrary(silentDropAdapter);
    expect(storageUnavailable).toBe(true);
    expect(writtenKeys).not.toContain(MIGRATION_V3_KEY);
  });

  it('recordNaturalCompletion tracks coverage & completions but NEVER automatically marks mastered', () => {
    const adapter = createMemoryStorageAdapter();
    const controller = createLibraryController(adapter);

    // Low coverage (e.g., scrubbed near end) does not increment naturalCompletions
    controller.recordNaturalCompletion('elec-ohm', 0.15);
    expect(controller.getState().history).toHaveLength(1);
    expect(controller.getState().history[0].naturalCompletions).toBe(0);
    expect(controller.getState().history[0].maxCoverageRatio).toBeCloseTo(0.15);
    expect(controller.getState().masteredIds).toEqual([]);

    // Real coverage increments naturalCompletions and updates maxCoverageRatio
    controller.recordNaturalCompletion('elec-ohm', 0.92);
    expect(controller.getState().history[0].naturalCompletions).toBe(1);
    expect(controller.getState().history[0].maxCoverageRatio).toBeCloseTo(0.92);
    expect(controller.getState().masteredIds).toEqual([]);

    // Even multiple completions never auto-master
    controller.recordNaturalCompletion('elec-ohm', 1.0);
    expect(controller.getState().history[0].naturalCompletions).toBe(2);
    expect(controller.getState().masteredIds).toEqual([]);
  });

  it('keeps clearHistory and resetMastered strictly isolated and supports undo restore', () => {
    const adapter = createMemoryStorageAdapter();
    const controller = createLibraryController(adapter);

    controller.toggleStar('elec-ohm');
    controller.toggleStar('econ-opportunity-cost');
    controller.toggleMastered('elec-vcr');
    controller.setCustomPlaylists([SAMPLE_PLAYLIST]);
    controller.recordListeningProgress('elec-ohm', {
      stageIndex: 1,
      sentenceIndex: 2,
      currentTimeSec: 18.4,
      coverageRatio: 0.45,
    });
    controller.recordManualSkip('econ-opportunity-cost');

    // 1. clearHistory clears ONLY history
    const historyUndo = controller.clearHistory();
    expect(historyUndo).toHaveLength(2);
    expect(controller.getState().history).toEqual([]);
    expect(controller.getState().starredIds).toEqual(['elec-ohm', 'econ-opportunity-cost']);
    expect(controller.getState().masteredIds).toEqual(['elec-vcr']);
    expect(controller.getState().customPlaylists).toHaveLength(1);

    // Undo history
    controller.restoreHistory(historyUndo);
    expect(controller.getState().history).toHaveLength(2);
    expect(controller.getState().history[0].termId).toBe('econ-opportunity-cost');
    expect(controller.getState().history[0].manualSkips).toBe(1);

    // 2. resetMastered clears ONLY masteredIds
    const masteredUndo = controller.resetMastered();
    expect(masteredUndo).toEqual(['elec-vcr']);
    expect(controller.getState().masteredIds).toEqual([]);
    expect(controller.getState().history).toHaveLength(2);
    expect(controller.getState().starredIds).toEqual(['elec-ohm', 'econ-opportunity-cost']);

    // Undo mastered
    controller.restoreMastered(masteredUndo);
    expect(controller.getState().masteredIds).toEqual(['elec-vcr']);

    expect(controller).not.toHaveProperty('recordThinkingAnswer');
  });

  it('leaves retired answer records byte-for-byte intact on migration and playback', () => {
    const original = '{ "old": { "unrecognized": true } }';
    const adapter = createMemoryStorageAdapter({ [THINKING_KEY]: original });
    const controller = createLibraryController(adapter);
    controller.recordNaturalCompletion('elec-ohm', 1);
    expect(adapter.getItem(THINKING_KEY)).toBe(original);
  });

  it('preserves rollback safety: legacy concept-radio-session-v2 and all legacy keys remain intact after v3 writes', () => {
    const legacySeed = createLegacySeed();
    const adapter = createMemoryStorageAdapter(legacySeed);
    const controller = createLibraryController(adapter);

    // Perform a full suite of v3 writes
    controller.saveSession({
      sourceId: 'series:starter-principles',
      currentTermId: 'econ-opportunity-cost',
      stageIndex: 2,
      sentenceIndex: 1,
      currentTimeSec: 42.5,
      upNextIds: ['bio-natural-selection'],
    });
    controller.updatePrefs({ rate: 2, loopMode: 'single', chimeEnabled: true });
    controller.updateAppearance({ colorScheme: 'dark', navMode: 'compact', keepScreenAwake: true });
    controller.toggleStar('bio-natural-selection');
    controller.toggleMastered('elec-ohm');
    controller.recordNaturalCompletion('econ-opportunity-cost', 0.88);

    // Legacy v2 session & legacy keys MUST still match original pre-migration values byte-for-byte
    for (const [legacyKey, originalVal] of Object.entries(legacySeed)) {
      expect(adapter.getItem(legacyKey)).toBe(originalVal);
    }

    // Legacy parsers from App.tsx can still read legacy v2 keys cleanly on rollback
    const rolledBackSession = parseSession(adapter.getItem(LEGACY_KEYS.SESSION_V2));
    expect(rolledBackSession).toEqual({
      sourceId: 'disc:electrical',
      termId: 'elec-ohm',
    });
    const rolledBackStars = parseTermIdList(adapter.getItem(LEGACY_KEYS.STARS));
    expect(rolledBackStars).toEqual(['elec-ohm', 'econ-opportunity-cost']);

    // Backup export contains all v3 personal records for pre-rollback export
    const backupJson = exportPersonalBackup(controller.getState());
    const parsedBackup = JSON.parse(backupJson) as ReturnType<typeof JSON.parse>;
    expect(parsedBackup.app).toBe('concept-radio');
    expect(parsedBackup.schemaVersion).toBe(3);
    expect(parsedBackup.session.currentTermId).toBe('econ-opportunity-cost');
    expect(parsedBackup.session.currentTimeSec).toBe(42.5);
    expect(parsedBackup.starredIds).toContain('bio-natural-selection');
    expect(parsedBackup.masteredIds).toContain('elec-ohm');
    expect(parsedBackup.history).toHaveLength(1);
    expect(parsedBackup.customPlaylists).toHaveLength(1);
  });

  it('pure sanitizers deduplicate, clamp, and filter invalid values cleanly', () => {
    const history = sanitizeHistoryList([
      {
        termId: 'elec-ohm',
        lastPlayedAt: 100,
        lastStageIndex: 99,
        lastSentenceIndex: -4,
        lastTimeSec: -10,
        naturalCompletions: 1,
        manualSkips: 0,
        maxCoverageRatio: 0.4,
      },
      {
        termId: 'elec-ohm', // duplicate with newer timestamp
        lastPlayedAt: 500,
        lastStageIndex: 1,
        lastSentenceIndex: 2,
        lastTimeSec: 12.5,
        naturalCompletions: 0,
        manualSkips: 2,
        maxCoverageRatio: 1.8,
      },
      {
        termId: 'econ-opportunity-cost',
        lastPlayedAt: 900,
        lastStageIndex: 0,
        lastSentenceIndex: 0,
        lastTimeSec: null,
        naturalCompletions: 3,
        manualSkips: 0,
        maxCoverageRatio: 0.9,
      },
      { termId: 'nonexistent-id', lastPlayedAt: 1000 },
    ]);
    expect(history).toHaveLength(2);
    expect(history[0].termId).toBe('econ-opportunity-cost');
    expect(history[1].termId).toBe('elec-ohm');
    expect(history[1].lastStageIndex).toBe(1);
    expect(history[1].lastTimeSec).toBe(12.5);
    expect(history[1].naturalCompletions).toBe(1);
    expect(history[1].manualSkips).toBe(2);
    expect(history[1].maxCoverageRatio).toBe(1);

    const session = sanitizeSessionV3({
      version: 3,
      sourceId: 'invalid:source',
      queueTermIds: ['elec-ohm', 'elec-ohm', 'bad-id'],
      cursorIndex: 10,
      currentTermId: 'elec-ohm',
      stageIndex: 50,
      sentenceIndex: -2,
      currentTimeSec: -5,
      upNextIds: ['econ-opportunity-cost', 'bad-id'],
    });
    expect(session.sourceId).toBe('series:daily-choices');
    expect(session.queueTermIds).toEqual(['elec-ohm']);
    expect(session.cursorIndex).toBe(0);
    expect(session.stageIndex).toBe(2); // clamped to max stage index (3 stages -> max 2)
    expect(session.sentenceIndex).toBe(0);
    expect(session.currentTimeSec).toBeNull();
    expect(session.upNextIds).toEqual(['econ-opportunity-cost']);

    const appearance = sanitizeAppearance({
      colorScheme: 'neon',
      horizonTheme: 'aurora-slate',
      navMode: 'floating',
      keepScreenAwake: 'yes',
    });
    expect(appearance).toEqual({
      colorScheme: 'system',
      horizonTheme: 'aurora-slate',
      navMode: 'persistent',
      keepScreenAwake: false,
    });
  });

  it('useLibrary React hook renders cleanly with an injected StorageAdapter', () => {
    const adapter = createMemoryStorageAdapter(createLegacySeed());
    function Probe() {
      const lib = useLibrary(adapter);
      return createElement(
        'div',
        null,
        `${lib.session.currentTermId}|${lib.starredIds.length}|${lib.appearance.horizonTheme}`,
      );
    }

    const html = renderToStaticMarkup(createElement(Probe));
    expect(html).toContain('elec-ohm|2|kyoto-dusk');
  });
});
