import './fixtures/install';
import './fixtures/single';
import { existsSync, readFileSync, mkdirSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { recorded } from './fixtures/library';
import { audio } from './fixtures/episode';
import { resolve, dirname } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { BRAND } from '../../src/app/brand';
import { AUDIO_SENTENCE_TIMINGS, AUDIO_STAGE_STARTS } from '../../src/data/audioTimings';
import { termByIdMap } from '../../src/data/index';

interface LegacyAudioManifest {
  files: string[];
}

interface VersionedAudioManifestEntry {
  url: string;
  discipline: string;
  hasStageTimings: boolean;
  hasSentenceTimings: boolean;
}

interface VersionedAudioManifest {
  version: number;
  brand: string;
  files: string[];
  entries: Record<string, VersionedAudioManifestEntry>;
}

interface WebAppManifest {
  name: string;
  short_name: string;
  start_url: string;
  display: string;
  background_color: string;
  theme_color: string;
  description: string;
}

interface HeaderRule {
  path: string;
  headers: string[];
}

function parseHeadersFile(raw: string): HeaderRule[] {
  const rules: HeaderRule[] = [];
  let current: HeaderRule | null = null;

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = { path: trimmed, headers: [] };
      rules.push(current);
    } else if (current) {
      current.headers.push(trimmed);
    }
  }

  return rules;
}

const LEGACY_BRAND_NAMES = ['黑话电台', '黑话视听电台'] as const;

describe('1. Audio Manifest & Timing Resource Verification', () => {
  const root = mkdtempSync(resolve(tmpdir(), 'radio-fixture-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  const legacyManifest: LegacyAudioManifest = { files: recorded.map(t => t.audioUrl) };
  const v2Manifest: VersionedAudioManifest = {
    version: 2, brand: '概念电台', files: recorded.map(t => t.audioUrl).sort(),
    entries: Object.fromEntries(recorded.map(t => [t.id, {
      discipline: t.discipline, url: t.audioUrl, hasStageTimings: true, hasSentenceTimings: true,
    }])),
  };
  for (const url of legacyManifest.files) {
    const file = resolve(root, url.slice(1));
    mkdirSync(dirname(file), { recursive: true });
    copyFileSync(audio, file);
  }

  it.each(['primary', 'fallback'])('hydrates the %s manifest without a timing table', async mode => {
    vi.resetModules();
    const fetchMock = vi.fn();
    if (mode === 'fallback') fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));
    fetchMock.mockResolvedValueOnce(Response.json(mode === 'fallback' ? legacyManifest : v2Manifest));
    vi.stubGlobal('window', {});
    vi.stubGlobal('fetch', fetchMock);
    vi.doMock('../../src/data/recordings', () => ({ recordedIds: [] }));
    vi.doMock('../../src/data/audioTimings', () => ({ AUDIO_STAGE_STARTS: {}, AUDIO_SENTENCE_TIMINGS: {} }));
    try {
      const api = await import('../../src/playback/audioAvailability');
      await api.hydrateAudioManifestOnce();
      expect(api.RECORDED_TERM_IDS.size).toBe(0);
      expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(mode === 'fallback'
        ? [BRAND.audioManifestPath, BRAND.legacyAudioManifestPath] : [BRAND.audioManifestPath]);
      for (const term of recorded) expect(api.isTermRecorded(term.id)).toBe(true);
      expect(api.isTermRecorded('unknown-recording')).toBe(false);
    } finally {
      vi.doUnmock('../../src/data/recordings');
      vi.doUnmock('../../src/data/audioTimings');
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it('keeps both manifest formats aligned with the sample MP3 files', () => {
    expect(recorded.length).toBeGreaterThan(0);
    expect(v2Manifest.version).toBe(2);
    expect(v2Manifest.brand).toBe(BRAND.name);

    expect(legacyManifest.files).toHaveLength(recorded.length);
    expect(v2Manifest.files).toHaveLength(recorded.length);

    const sortedLegacyFiles = [...legacyManifest.files].sort();
    expect(v2Manifest.files).toEqual(sortedLegacyFiles);
    expect(new Set(v2Manifest.files).size).toBe(recorded.length);

    const entryKeys = Object.keys(v2Manifest.entries).sort();
    expect(entryKeys).toHaveLength(recorded.length);

    const expectedTermIds: string[] = [];

    for (const fileUrl of v2Manifest.files) {
      const match = /^\/audio\/([^/]+)\/([^/]+)\.mp3$/.exec(fileUrl);
      expect(match, `invalid audio URL format: ${fileUrl}`).not.toBeNull();
      const [, discipline, termId] = match!;
      expectedTermIds.push(termId);

      // Only read the temporary resource tree.
      const diskPath = resolve(root, fileUrl.replace(/^\//, ''));
      expect(existsSync(diskPath), `missing MP3 file on disk: ${diskPath}`).toBe(true);

      // Corresponds to a valid term in termByIdMap
      const term = termByIdMap.get(termId);
      expect(term, `missing term in termByIdMap: ${termId}`).toBeDefined();
      expect(term!.discipline).toBe(discipline);
      expect(term!.audioUrl).toBe(fileUrl);

      // Entry in manifest-v2.json matches metadata and timing tables
      const entry = v2Manifest.entries[termId];
      expect(entry, `missing manifest-v2 entry for ${termId}`).toBeDefined();
      expect(entry.url).toBe(fileUrl);
      expect(entry.discipline).toBe(discipline);
      expect(entry.hasStageTimings).toBe(true);
      expect(entry.hasSentenceTimings).toBe(Boolean(AUDIO_SENTENCE_TIMINGS[termId]));
    }

    const sortedExpectedIds = expectedTermIds.sort();
    expect(entryKeys).toEqual(sortedExpectedIds);
    expect(Object.keys(AUDIO_STAGE_STARTS).sort()).toEqual(sortedExpectedIds);
    expect(Object.keys(AUDIO_SENTENCE_TIMINGS).sort()).toEqual(sortedExpectedIds);
  });

  it('verifies every sentence timing array in AUDIO_SENTENCE_TIMINGS has monotonically non-decreasing spans within each stage', () => {
    const keys = Object.keys(AUDIO_SENTENCE_TIMINGS);
    expect(keys).toHaveLength(recorded.length);

    for (const termId of keys) {
      const stages = AUDIO_SENTENCE_TIMINGS[termId];
      expect(stages, `${termId} must have 3 timing stages`).toHaveLength(3);

      for (let stageIdx = 0; stageIdx < stages.length; stageIdx += 1) {
        const spans = stages[stageIdx];
        expect(spans.length, `${termId} stage ${stageIdx} must have at least 1 span`).toBeGreaterThan(0);

        let prevStart = 0;
        let prevEnd = 0;

        for (let spanIdx = 0; spanIdx < spans.length; spanIdx += 1) {
          const [start, end] = spans[spanIdx];
          expect(Number.isFinite(start), `${termId}[${stageIdx}][${spanIdx}] start finite`).toBe(true);
          expect(Number.isFinite(end), `${termId}[${stageIdx}][${spanIdx}] end finite`).toBe(true);
          expect(start, `${termId}[${stageIdx}][${spanIdx}] start >= 0`).toBeGreaterThanOrEqual(0);
          expect(end, `${termId}[${stageIdx}][${spanIdx}] end >= start`).toBeGreaterThanOrEqual(start);

          if (spanIdx > 0) {
            expect(start, `${termId}[${stageIdx}][${spanIdx}] start >= prevStart`).toBeGreaterThanOrEqual(prevStart);
            expect(start, `${termId}[${stageIdx}][${spanIdx}] start >= prevEnd`).toBeGreaterThanOrEqual(prevEnd);
            expect(end, `${termId}[${stageIdx}][${spanIdx}] end >= prevEnd`).toBeGreaterThanOrEqual(prevEnd);
          }

          prevStart = start;
          prevEnd = end;
        }
      }
    }
  });
});

describe('2. Brand Unification Verification', () => {
  it('verifies src/app/brand.ts defines consistent unified brand metadata', () => {
    expect(BRAND.name).toBe('概念电台');
    expect(BRAND.shortName).toBe(BRAND.name);
    expect(BRAND.album).toBe(BRAND.name);
    expect(BRAND.pageTitle).toContain(BRAND.name);
    expect(BRAND.themeColorLight).toBe('#F7F5F0');
    expect(BRAND.themeColorDark).toBe('#060D0C');
    expect(BRAND.audioManifestPath).toBe('/audio/manifest-v2.json');
    expect(BRAND.legacyAudioManifestPath).toBe('/audio/manifest.json');

    const serialized = JSON.stringify(BRAND);
    for (const legacy of LEGACY_BRAND_NAMES) {
      expect(serialized).not.toContain(legacy);
    }
  });

  it('verifies index.html title, theme-color, color-scheme, and absence of legacy brand names', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    const titleMatch = /<title>([^<]+)<\/title>/.exec(html);

    expect(titleMatch).not.toBeNull();
    expect(titleMatch![1]).toContain(BRAND.name);
    expect(titleMatch![1]).toBe(BRAND.pageTitle);

    for (const legacy of LEGACY_BRAND_NAMES) {
      expect(html).not.toContain(legacy);
    }

    expect(html).toContain('<meta name="color-scheme" content="light dark" />');
    expect(html).toContain(
      `<meta name="theme-color" content="${BRAND.themeColorLight}" media="(prefers-color-scheme: light)" />`,
    );
    expect(html).toContain(
      `<meta name="theme-color" content="${BRAND.themeColorDark}" media="(prefers-color-scheme: dark)" />`,
    );
  });

  it('verifies public/manifest.json matches BRAND and removes legacy brand names', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/manifest.json'), 'utf8');
    const manifest = JSON.parse(raw) as WebAppManifest;

    expect(manifest.name).toBe(BRAND.name);
    expect(manifest.short_name).toBe(BRAND.shortName);
    expect(manifest.description).toBe(BRAND.description);
    expect(manifest.background_color).toBe(BRAND.themeColorDark);
    expect(manifest.theme_color).toBe(BRAND.themeColorDark);
    expect(manifest.start_url).toBe('/');
    expect(manifest.display).toBe('standalone');

    for (const legacy of LEGACY_BRAND_NAMES) {
      expect(raw).not.toContain(legacy);
    }
  });
});

describe('3. Cache Headers Verification (public/_headers)', () => {
  it('enforces immutable audio caching with Accept-Ranges and revalidation overrides for manifests and entrypoints', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/_headers'), 'utf8');
    const rules = parseHeadersFile(raw);

    const findRuleIndex = (path: string) => rules.findIndex((r) => r.path === path);

    const audioWildcardIdx = findRuleIndex('/audio/*');
    const legacyManifestIdx = findRuleIndex(BRAND.legacyAudioManifestPath);
    const v2ManifestIdx = findRuleIndex(BRAND.audioManifestPath);
    const indexHtmlIdx = findRuleIndex('/index.html');
    const webManifestIdx = findRuleIndex('/manifest.json');

    expect(audioWildcardIdx).toBeGreaterThanOrEqual(0);
    expect(legacyManifestIdx).toBeGreaterThan(audioWildcardIdx);
    expect(v2ManifestIdx).toBeGreaterThan(audioWildcardIdx);
    expect(indexHtmlIdx).toBeGreaterThanOrEqual(0);
    expect(webManifestIdx).toBeGreaterThanOrEqual(0);

    const audioHeaders = rules[audioWildcardIdx].headers;
    expect(audioHeaders).toContain('Cache-Control: public, max-age=31536000, immutable');
    expect(audioHeaders).toContain('Accept-Ranges: bytes');

    for (const idx of [legacyManifestIdx, v2ManifestIdx, indexHtmlIdx, webManifestIdx]) {
      const headers = rules[idx].headers;
      expect(
        headers.some((h) => /^Cache-Control:\s*public,\s*max-age=0,\s*must-revalidate$/i.test(h)),
        `expected revalidation Cache-Control on ${rules[idx].path}`,
      ).toBe(true);
    }
  });
});

