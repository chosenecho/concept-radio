import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  isValidSourceId,
  parseSession,
  parseTermIdList,
  resolveNextAfterSlash,
  wouldTriggerGlobalShortcut,
} from '../App';
import {
  computeCanvasLayout,
  hexToRgb,
  LOGIC_H,
  LOGIC_W,
} from '../components/dynamic/canvasUtils';
import {
  allTerms,
  countMasteredByCategory,
  countMasteredByDiscipline,
  DISCIPLINE_CATEGORIES,
  disciplineByIdMap,
  disciplines,
  searchTerms,
  termByIdMap,
} from '../data';
import { AUDIO_STAGE_STARTS } from '../data/audioTimings';
import {
  classifyStage,
  computeJumpTargetSec,
  computeReadingTimerMs,
  computeSpeechRate,
  computeStageThresholds,
  LEGACY_MERGED_TITLE_DISCIPLINES,
  resolveSpokenTitle,
  resolveTitleAudioUrl,
  shouldAnnounceSplitTitle,
  shouldBlacklistAudioError,
} from '../hooks/useConceptPlayer';
import type { DisciplineId, TermEntry } from '../types';

const NUM_RUNS = 200;
const FC_OPTS = { numRuns: NUM_RUNS } as const;

const mp3Entries: Array<{ term: TermEntry; exactStarts: number[] }> = Object.entries(
  AUDIO_STAGE_STARTS
).map(([id, exactStarts]) => {
  const term = termByIdMap.get(id);
  if (!term) {
    throw new Error(`AUDIO_STAGE_STARTS references unknown term id: ${id}`);
  }
  return { term, exactStarts };
});

const allTermIds = allTerms.map((t) => t.id);

function makeSyntheticTerm(title: string, spokenStages: string[]): TermEntry {
  return {
    id: 'synthetic-term',
    discipline: 'electrical',
    level: 1,
    levelLabel: 'L1',
    term: title,
    enTerm: 'Synthetic',
    tagline: 'Synthetic term for property testing',
    diagram: 'ohm',
    audioUrl: '/audio/synthetic.mp3',
    stages: spokenStages.map((spoken, idx) => ({
      id: `s${idx}`,
      label: `Stage ${idx}`,
      spoken,
      highlightPart: idx === 0 ? 'core' : idx === 1 ? 'flow' : 'system',
    })),
    deconstruct: [],
    relatedIds: [],
  };
}

// ============================================================================
// 1. useConceptPlayer pure state-machine & timing properties
// ============================================================================
describe('useConceptPlayer pure state-machine & timing properties', () => {
  it('Bug 1.1: jumpToStage vs classifyStage round-trip holds for every MP3 term in AUDIO_STAGE_STARTS', () => {
    const mp3Arb = fc.constantFrom(...mp3Entries);
    const extraDurArb = fc.double({ min: 0.5, max: 120, noNaN: true });
    const stageIdxArb = fc.constantFrom(0, 1, 2);

    fc.assert(
      fc.property(mp3Arb, extraDurArb, stageIdxArb, ({ term, exactStarts }, extraDur, stageIdx) => {
        const maxStart = exactStarts[exactStarts.length - 1];
        const duration = maxStart + extraDur;
        const thresholds = computeStageThresholds(term);

        const target = computeJumpTargetSec(term, stageIdx, duration, exactStarts);

        expect(Number.isFinite(target)).toBe(true);
        expect(target).toBeGreaterThanOrEqual(0);
        expect(target).toBeLessThanOrEqual(duration);
        expect(classifyStage(target, duration, exactStarts, thresholds)).toBe(stageIdx);
      }),
      FC_OPTS
    );
  });

  it('Bug 1.1b: out-of-bounds stageIdx & non-finite/non-positive duration never produce NaN/Infinity or out-of-range stage', () => {
    const termArb = fc.constantFrom(...allTerms);
    const stageIdxArb = fc.integer({ min: -10, max: 20 });
    const edgeDurationArb = fc.oneof(
      fc.constantFrom(0, -5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY),
      fc.double({ min: -100, max: 300, noNaN: false })
    );
    const edgeTimeArb = fc.oneof(
      fc.constantFrom(0, -10, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY),
      fc.double({ min: -50, max: 500, noNaN: false })
    );

    fc.assert(
      fc.property(
        termArb,
        stageIdxArb,
        edgeDurationArb,
        edgeTimeArb,
        (term, stageIdx, duration, currentTime) => {
          const exactStarts = AUDIO_STAGE_STARTS[term.id];
          const thresholds = computeStageThresholds(term);
          const maxStage = term.stages.length - 1;

          const jumpSec = computeJumpTargetSec(term, stageIdx, duration, exactStarts);
          expect(Number.isFinite(jumpSec)).toBe(true);
          expect(jumpSec).toBeGreaterThanOrEqual(0);
          if (Number.isFinite(duration) && duration > 0) {
            expect(jumpSec).toBeLessThanOrEqual(duration);
          } else {
            expect(jumpSec).toBe(0);
          }

          const stageWithExact = classifyStage(currentTime, duration, exactStarts, thresholds);
          expect(Number.isInteger(stageWithExact)).toBe(true);
          expect(stageWithExact).toBeGreaterThanOrEqual(0);
          expect(stageWithExact).toBeLessThanOrEqual(maxStage);

          const stageWithThresholds = classifyStage(currentTime, duration, undefined, thresholds);
          expect(Number.isInteger(stageWithThresholds)).toBe(true);
          expect(stageWithThresholds).toBeGreaterThanOrEqual(0);
          expect(stageWithThresholds).toBeLessThanOrEqual(maxStage);
        }
      ),
      FC_OPTS
    );
  });

  it('Bug 1.6: computeStageThresholds produces strictly increasing finite thresholds in [0, 1) starting at 0', () => {
    const titleArb = fc.string({ maxLength: 60 });
    const stagesArb = fc.array(fc.string({ maxLength: 200 }), { minLength: 1, maxLength: 8 });

    fc.assert(
      fc.property(titleArb, stagesArb, (title, spokenStages) => {
        const term = makeSyntheticTerm(title, spokenStages);
        const thresholds = computeStageThresholds(term);

        expect(thresholds.length).toBe(spokenStages.length);
        expect(thresholds[0]).toBe(0);

        for (let i = 0; i < thresholds.length; i++) {
          expect(Number.isFinite(thresholds[i])).toBe(true);
          expect(thresholds[i]).toBeGreaterThanOrEqual(0);
          expect(thresholds[i]).toBeLessThan(1);
          if (i > 0) {
            expect(thresholds[i]).toBeGreaterThan(thresholds[i - 1]);
          }
        }
      }),
      FC_OPTS
    );
  });

  it('Bug 1.5: computeReadingTimerMs is always finite, >= 2400, monotonic in charCount and inverse-monotonic in positive rate', () => {
    const charArb = fc.integer({ min: 0, max: 5000 });
    const rateArb = fc.constantFrom(
      -5,
      0,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      0.5,
      1,
      1.2,
      1.5,
      2,
      4
    );
    const positiveRateArb = fc.double({ min: 0.1, max: 10, noNaN: true });

    fc.assert(
      fc.property(
        charArb,
        charArb,
        rateArb,
        positiveRateArb,
        positiveRateArb,
        (cA, cB, anyRate, rA, rB) => {
          const c1 = Math.min(cA, cB);
          const c2 = Math.max(cA, cB);
          const r1 = Math.min(rA, rB);
          const r2 = Math.max(rA, rB);

          const ms1 = computeReadingTimerMs(c1, anyRate);
          const ms2 = computeReadingTimerMs(c2, anyRate);
          expect(Number.isFinite(ms1)).toBe(true);
          expect(Number.isFinite(ms2)).toBe(true);
          expect(ms1).toBeGreaterThanOrEqual(2400);
          expect(ms2).toBeGreaterThanOrEqual(2400);
          expect(ms1).toBeLessThanOrEqual(ms2);

          const msSlow = computeReadingTimerMs(c2, r1);
          const msFast = computeReadingTimerMs(c2, r2);
          expect(Number.isFinite(msSlow)).toBe(true);
          expect(Number.isFinite(msFast)).toBe(true);
          expect(msSlow).toBeGreaterThanOrEqual(2400);
          expect(msFast).toBeGreaterThanOrEqual(2400);
          expect(msSlow).toBeGreaterThanOrEqual(msFast);
        }
      ),
      FC_OPTS
    );
  });

  it('computeSpeechRate boosts Web Speech rate safely, monotonically, and clamps remote voices <= 2.0', () => {
    expect(computeSpeechRate(1, { localService: false })).toBe(1.3);
    expect(computeSpeechRate(1.2, { localService: false })).toBe(1.56);
    expect(computeSpeechRate(1.5, { localService: false })).toBe(1.95);
    expect(computeSpeechRate(2, { localService: false })).toBe(2.0);
    expect(computeSpeechRate(2, { localService: true })).toBe(2.6);
    expect(computeSpeechRate(Number.NaN, null)).toBe(1.3);

    const positiveRateArb = fc.double({ min: 0.1, max: 5, noNaN: true });
    fc.assert(
      fc.property(positiveRateArb, positiveRateArb, fc.boolean(), (rA, rB, localService) => {
        const r1 = Math.min(rA, rB);
        const r2 = Math.max(rA, rB);
        const voice = { localService };
        const s1 = computeSpeechRate(r1, voice);
        const s2 = computeSpeechRate(r2, voice);
        const maxAllowed = localService ? 2.6 : 2.0;
        expect(Number.isFinite(s1)).toBe(true);
        expect(Number.isFinite(s2)).toBe(true);
        expect(s1).toBeGreaterThanOrEqual(0.5);
        expect(s2).toBeLessThanOrEqual(maxAllowed);
        expect(s1).toBeLessThanOrEqual(s2);
      }),
      FC_OPTS
    );
  });

  it('Bug 1.3: shouldBlacklistAudioError returns true ONLY for mediaErrorCode === 4', () => {
    expect(shouldBlacklistAudioError(4)).toBe(true);
    expect(shouldBlacklistAudioError(0)).toBe(false);
    expect(shouldBlacklistAudioError(1)).toBe(false);
    expect(shouldBlacklistAudioError(2)).toBe(false);
    expect(shouldBlacklistAudioError(3)).toBe(false);
    expect(shouldBlacklistAudioError(null)).toBe(false);
    expect(shouldBlacklistAudioError(undefined)).toBe(false);

    const codeArb = fc.oneof(
      fc.integer(),
      fc.constantFrom(null, undefined, 0, 1, 2, 3, 4, 5, -4, Number.NaN)
    );

    fc.assert(
      fc.property(codeArb, (code) => {
        expect(shouldBlacklistAudioError(code)).toBe(code === 4);
      }),
      FC_OPTS
    );
  });

  it('Monotonicity of classifyStage: t1 <= t2 implies classifyStage(t1) <= classifyStage(t2)', () => {
    const termArb = fc.constantFrom(...allTerms);
    const durArb = fc.double({ min: 1, max: 300, noNaN: true });
    const fracArb = fc.double({ min: 0, max: 1, noNaN: true });

    fc.assert(
      fc.property(termArb, durArb, fracArb, fracArb, (term, rawDur, fA, fB) => {
        const exactStarts = AUDIO_STAGE_STARTS[term.id];
        const thresholds = computeStageThresholds(term);
        const duration = exactStarts
          ? exactStarts[exactStarts.length - 1] + rawDur
          : rawDur;
        const t1 = Math.min(fA, fB) * duration;
        const t2 = Math.max(fA, fB) * duration;

        if (exactStarts) {
          expect(classifyStage(t1, duration, exactStarts, thresholds)).toBeLessThanOrEqual(
            classifyStage(t2, duration, exactStarts, thresholds)
          );
        }
        expect(classifyStage(t1, duration, undefined, thresholds)).toBeLessThanOrEqual(
          classifyStage(t2, duration, undefined, thresholds)
        );
      }),
      FC_OPTS
    );
  });

  it('PR #1: resolveSpokenTitle prefers trimmed spokenTitle; otherwise strips parens, normalizes · and ：, and trims', () => {
    const baseTermArb = fc.constantFrom(...allTerms);
    const titlePartArb = fc.oneof(
      fc.string({ maxLength: 24 }),
      fc.constantFrom(
        'Vibe Coding',
        '上下文工程（Context Engineering）',
        '规则文件 (CLAUDE.md)',
        'MCP·模型上下文协议：统一总线',
        '  A · B ： C (注释) （备注）  ',
        '(纯括号)',
        '（全角括号）'
      )
    );
    const nonEmptySpokenArb = fc
      .string({ minLength: 1, maxLength: 30 })
      .filter((s) => s.trim().length > 0)
      .chain((core) =>
        fc
          .tuple(fc.constantFrom('', ' ', '  \t'), fc.constantFrom('', ' ', '\n  '))
          .map(([pre, suf]) => `${pre}${core}${suf}`)
      );
    const blankSpokenArb = fc.constantFrom<string | undefined>(undefined, '', ' ', '   \t\n ');

    fc.assert(
      fc.property(baseTermArb, titlePartArb, nonEmptySpokenArb, (base, rawTitle, spokenTitle) => {
        const result = resolveSpokenTitle({ ...base, term: rawTitle, spokenTitle });
        expect(result).toBe(spokenTitle.trim());
      }),
      FC_OPTS
    );

    fc.assert(
      fc.property(baseTermArb, titlePartArb, blankSpokenArb, (base, rawTitle, spokenTitle) => {
        const result = resolveSpokenTitle({ ...base, term: rawTitle, spokenTitle });
        const expected = rawTitle
          .replace(/[（(][^）)]*[）)]/g, '')
          .replace(/·/g, '、')
          .replace(/：/g, '，')
          .trim();
        expect(result).toBe(expected);
        expect(result).toBe(result.trim());
        expect(result).not.toContain('·');
        expect(result).not.toContain('：');
      }),
      FC_OPTS
    );

    for (const term of allTerms) {
      const spoken = resolveSpokenTitle(term);
      expect(spoken.length).toBeGreaterThan(0);
      expect(spoken).not.toContain('·');
      expect(spoken).not.toContain('：');
    }
  });

  it('PR #1: resolveTitleAudioUrl prefers explicit titleAudioUrl; otherwise rewrites trailing .mp3 (case-insensitive) to .title.mp3', () => {
    const baseTermArb = fc.constantFrom(...allTerms);
    const explicitUrlArb = fc.string({ minLength: 1, maxLength: 60 });
    const stemArb = fc.string({ maxLength: 40 });
    const mp3ExtArb = fc.constantFrom('.mp3', '.MP3', '.Mp3', '.mP3');
    const nonMp3ExtArb = fc.constantFrom('', '.wav', '.ogg', '.mp3.bak', '.mp3/extra');

    fc.assert(
      fc.property(baseTermArb, explicitUrlArb, (base, titleAudioUrl) => {
        expect(resolveTitleAudioUrl({ ...base, titleAudioUrl })).toBe(titleAudioUrl);
      }),
      FC_OPTS
    );

    fc.assert(
      fc.property(baseTermArb, stemArb, mp3ExtArb, (base, stem, ext) => {
        const audioUrl = `${stem}${ext}`;
        const result = resolveTitleAudioUrl({ ...base, audioUrl, titleAudioUrl: undefined });
        expect(result).toBe(`${stem}.title.mp3`);
      }),
      FC_OPTS
    );

    fc.assert(
      fc.property(baseTermArb, stemArb, nonMp3ExtArb, (base, stem, ext) => {
        const audioUrl = `${stem}${ext}`;
        const result = resolveTitleAudioUrl({ ...base, audioUrl, titleAudioUrl: '' });
        expect(result).toBe(audioUrl);
      }),
      FC_OPTS
    );

    for (const term of allTerms) {
      expect(resolveTitleAudioUrl(term)).toBe(`/audio/${term.discipline}/${term.id}.title.mp3`);
    }
  });

  it('PR #1: shouldAnnounceSplitTitle holds iff announceTitle && startStage === 0 && !skipTitle && !LEGACY_MERGED_TITLE_DISCIPLINES.has(term.discipline)', () => {
    expect(LEGACY_MERGED_TITLE_DISCIPLINES.has('electrical')).toBe(true);
    expect(LEGACY_MERGED_TITLE_DISCIPLINES.has('philosophy')).toBe(true);
    expect(LEGACY_MERGED_TITLE_DISCIPLINES.has('vibecoding')).toBe(false);

    const termArb = fc.constantFrom(...allTerms);
    const startStageArb = fc.oneof(fc.constantFrom(-1, 0, 1, 2, 3), fc.integer({ min: -5, max: 10 }));

    fc.assert(
      fc.property(
        termArb,
        startStageArb,
        fc.boolean(),
        fc.boolean(),
        (term, startStage, skipTitle, announceTitle) => {
          const actual = shouldAnnounceSplitTitle(term, startStage, skipTitle, announceTitle);
          const expected =
            announceTitle &&
            startStage === 0 &&
            !skipTitle &&
            !LEGACY_MERGED_TITLE_DISCIPLINES.has(term.discipline);
          expect(actual).toBe(expected);
        }
      ),
      FC_OPTS
    );
  });
});

// ============================================================================
// 2. App.tsx persistence, navigation, search, and shortcut properties
// ============================================================================
describe('App.tsx persistence, navigation, search, and shortcut properties', () => {
  it('Bug 2.3: parseSession always yields a valid sourceId and existing termId under arbitrary fuzzing', () => {
    const adversarialSessionArb = fc.oneof(
      fc.anything(),
      fc.string(),
      fc.constantFrom(
        '{bad json',
        'null',
        '[]',
        '123',
        JSON.stringify({ sourceId: 'cat:foo', termId: 'stale-id' }),
        JSON.stringify({ sourceId: 'disc:nope', termId: 'elec-vcr' }),
        JSON.stringify({ sourceId: 'preset:stars', termId: 'missing' }),
        JSON.stringify({ sourceId: 'disc:electrical', termId: 'elec-ohm' })
      ),
      fc
        .record({
          sourceId: fc.oneof(
            fc.string(),
            fc.constantFrom(
              'cat:foo',
              'disc:nope',
              'preset:l1-core',
              'preset:random',
              'preset:stars',
              `cat:${DISCIPLINE_CATEGORIES[0]}`,
              `disc:${disciplines[0].id}`
            ),
            fc.anything()
          ),
          termId: fc.oneof(fc.string(), fc.constantFrom(...allTermIds), fc.anything()),
        })
        .chain((obj) =>
          fc.boolean().map((asJson) => {
            if (!asJson) return obj;
            try {
              return JSON.stringify(obj);
            } catch {
              return '{unserializable';
            }
          })
        )
    );

    fc.assert(
      fc.property(adversarialSessionArb, (raw) => {
        const session = parseSession(raw);
        expect(isValidSourceId(session.sourceId)).toBe(true);
        expect(termByIdMap.has(session.termId)).toBe(true);
      }),
      FC_OPTS
    );
  });

  it('Bug 2.3: parseTermIdList returns deduplicated valid term IDs bounded by allTerms.length', () => {
    const itemArb = fc.oneof(
      fc.constantFrom(...allTermIds),
      fc.string(),
      fc.integer(),
      fc.constantFrom(null, undefined, {}, [])
    );
    const rawListArb = fc.oneof(
      fc.anything(),
      fc.string(),
      fc.array(itemArb, { maxLength: 60 }),
      fc.array(itemArb, { maxLength: 60 }).map((arr) => JSON.stringify(arr))
    );

    fc.assert(
      fc.property(rawListArb, (raw) => {
        const list = parseTermIdList(raw);
        const unique = new Set(list);
        expect(unique.size).toBe(list.length);
        expect(list.length).toBeLessThanOrEqual(allTerms.length);
        for (const id of list) {
          expect(termByIdMap.has(id)).toBe(true);
        }
      }),
      FC_OPTS
    );
  });

  it('Bug 2.3: isValidSourceId matches exact whitelist of presets, categories, and disciplines', () => {
    const validSet = new Set<string>([
      'preset:l1-core',
      'preset:random',
      'preset:stars',
      ...DISCIPLINE_CATEGORIES.map((c) => `cat:${c}`),
      ...disciplines.map((d) => `disc:${d.id}`),
    ]);

    const candidateArb = fc.oneof(
      fc.anything(),
      fc.constantFrom(...validSet),
      fc.string().map((s) => `cat:${s}`),
      fc.string().map((s) => `disc:${s}`),
      fc.string().map((s) => `preset:${s}`)
    );

    fc.assert(
      fc.property(candidateArb, (candidate) => {
        expect(isValidSourceId(candidate)).toBe(
          typeof candidate === 'string' && validSet.has(candidate)
        );
      }),
      FC_OPTS
    );
  });

  it('Bug 2.5: wouldTriggerGlobalShortcut holds iff radio view, not cleared, no modifiers, non-editable, non-form tag, bound key', () => {
    const codeArb = fc.oneof(
      fc.constantFrom('Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'Enter', 'Escape', 'KeyA'),
      fc.string({ maxLength: 16 })
    );
    const tagArb = fc.oneof(
      fc.constantFrom(
        'INPUT',
        'TEXTAREA',
        'BUTTON',
        'SELECT',
        'input',
        'textarea',
        'button',
        'select',
        'DIV',
        'BODY',
        'SPAN',
        'MAIN'
      ),
      fc.string({ maxLength: 12 })
    );
    const viewArb = fc.constantFrom<'radio' | 'glossary'>('radio', 'glossary');
    const editableArb = fc.constantFrom<boolean | undefined>(true, false, undefined);

    fc.assert(
      fc.property(
        codeArb,
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        viewArb,
        tagArb,
        editableArb,
        fc.boolean(),
        (code, ctrlKey, metaKey, altKey, view, tagName, isContentEditable, isSourceCleared) => {
          const actual = wouldTriggerGlobalShortcut({
            code,
            ctrlKey,
            metaKey,
            altKey,
            view,
            tagName,
            isContentEditable,
            isSourceCleared,
          });

          const expected =
            view === 'radio' &&
            !isSourceCleared &&
            !ctrlKey &&
            !metaKey &&
            !altKey &&
            !isContentEditable &&
            !['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT'].includes(tagName.toUpperCase()) &&
            (code === 'Space' || code === 'ArrowLeft' || code === 'ArrowRight');

          expect(actual).toBe(expected);
        }
      ),
      FC_OPTS
    );
  });

  it('Bug 2.1: resolveNextAfterSlash always finds an unmastered non-slashing term if one exists, else null', () => {
    const playlistArb = fc.uniqueArray(fc.constantFrom(...allTerms), {
      minLength: 1,
      maxLength: 25,
      selector: (t) => t.id,
    });
    const idxArb = fc.integer({ min: -30, max: 50 });

    fc.assert(
      fc.property(
        playlistArb,
        idxArb,
        fc.array(fc.boolean(), { minLength: 25, maxLength: 25 }),
        fc.integer({ min: 0, max: 30 }),
        (playlist, currentIndex, mask, slashSeed) => {
          const masteredSet = new Set<string>();
          for (let i = 0; i < playlist.length; i++) {
            if (mask[i]) masteredSet.add(playlist[i].id);
          }
          const slashingId =
            slashSeed < playlist.length ? playlist[slashSeed].id : 'non-existent-id';

          const result = resolveNextAfterSlash(playlist, currentIndex, masteredSet, slashingId);
          const hasEligible = playlist.some(
            (t) => t.id !== slashingId && !masteredSet.has(t.id)
          );

          if (hasEligible) {
            expect(result).not.toBeNull();
            expect(playlist.some((t) => t.id === result!.id)).toBe(true);
            expect(result!.id).not.toBe(slashingId);
            expect(masteredSet.has(result!.id)).toBe(false);
          } else {
            expect(result).toBeNull();
          }
        }
      ),
      FC_OPTS
    );

    expect(resolveNextAfterSlash([], 0, new Set(), 'elec-vcr')).toBeNull();
  });

  it('Bug 2.7: searchTerms returns the exact same ordered IDs as naive full-scan filtering', () => {
    const realSubstringArb = fc
      .constantFrom(...allTerms)
      .chain((t) =>
        fc.constantFrom(t.term, t.enTerm, t.tagline).chain((text) => {
          if (text.length === 0) return fc.constant('');
          return fc
            .tuple(
              fc.integer({ min: 0, max: text.length - 1 }),
              fc.integer({ min: 1, max: Math.min(12, text.length) }),
              fc.constantFrom('', ' ', '  \t'),
              fc.constantFrom('', ' ', '\n')
            )
            .map(([start, len, pre, suf]) => `${pre}${text.slice(start, start + len)}${suf}`);
        })
      );

    const queryArb = fc.oneof(
      realSubstringArb,
      fc.string({ maxLength: 20 }),
      fc.constantFrom(
        '',
        '   ',
        '\0',
        '电\0压',
        'Ohm',
        'OHM',
        '电压',
        'a',
        'ab',
        'abc',
        '不存在的词条XYZ'
      )
    );

    fc.assert(
      fc.property(queryArb, (query) => {
        const norm = query.trim().toLowerCase();
        const expectedIds = (
          norm
            ? allTerms.filter(
                (t) =>
                  t.term.toLowerCase().includes(norm) ||
                  t.enTerm.toLowerCase().includes(norm) ||
                  t.tagline.toLowerCase().includes(norm)
              )
            : allTerms
        ).map((t) => t.id);

        const actualIds = searchTerms(query).map((t) => t.id);
        expect(actualIds).toEqual(expectedIds);
      }),
      FC_OPTS
    );
  });

  it('O(M) mastery aggregators match naive counts, sum to unique valid IDs, and are idempotent under duplication', () => {
    const idArb = fc.oneof(
      fc.constantFrom(...allTermIds),
      fc.constantFrom('bogus-1', 'bogus-2', '', 'elec-missing')
    );
    const idsArb = fc.array(idArb, { maxLength: 80 });

    fc.assert(
      fc.property(idsArb, (ids) => {
        const byDisc = countMasteredByDiscipline(ids);
        const byCat = countMasteredByCategory(ids);

        const uniqueValid = new Set(ids.filter((id) => termByIdMap.has(id)));
        const expectedDisc = new Map<DisciplineId, number>();
        const expectedCat = new Map<string, number>();

        for (const id of uniqueValid) {
          const term = termByIdMap.get(id)!;
          expectedDisc.set(term.discipline, (expectedDisc.get(term.discipline) ?? 0) + 1);
          const meta = disciplineByIdMap.get(term.discipline);
          if (meta) {
            expectedCat.set(meta.category, (expectedCat.get(meta.category) ?? 0) + 1);
          }
        }

        let discSum = 0;
        for (const v of byDisc.values()) discSum += v;
        expect(discSum).toBe(uniqueValid.size);

        let catSum = 0;
        for (const v of byCat.values()) catSum += v;
        expect(catSum).toBe(uniqueValid.size);

        for (const d of disciplines) {
          expect(byDisc.get(d.id) ?? 0).toBe(expectedDisc.get(d.id) ?? 0);
        }
        for (const cat of DISCIPLINE_CATEGORIES) {
          expect(byCat.get(cat) ?? 0).toBe(expectedCat.get(cat) ?? 0);
        }

        // Idempotent under duplicating the input array
        const doubled = [...ids, ...ids];
        expect(countMasteredByDiscipline(doubled)).toEqual(byDisc);
        expect(countMasteredByCategory(doubled)).toEqual(byCat);
      }),
      FC_OPTS
    );
  });
});

// ============================================================================
// 3. Canvas & Geometry properties
// ============================================================================
describe('Canvas & Geometry properties', () => {
  it('Bug 3.3: hexToRgb always returns 3 integers in [0, 255] and never NaN on arbitrary/adversarial strings', () => {
    const adversarialArb = fc.oneof(
      fc.string({ maxLength: 24 }),
      fc.constantFrom(
        '#gggggg',
        'zzzzzz',
        '#fff',
        '#0f8',
        '##123456',
        '',
        '   ',
        '#12345',
        '#1234567',
        'rgb(1,2,3)'
      )
    );

    fc.assert(
      fc.property(adversarialArb, (input) => {
        const rgb = hexToRgb(input);
        expect(rgb).toHaveLength(3);
        for (const channel of rgb) {
          expect(Number.isInteger(channel)).toBe(true);
          expect(Number.isNaN(channel)).toBe(false);
          expect(channel).toBeGreaterThanOrEqual(0);
          expect(channel).toBeLessThanOrEqual(255);
        }
      }),
      FC_OPTS
    );
  });

  it('Bug 3.3: hexToRgb accurately round-trips valid 6-char hex and expands valid 3-char #rgb', () => {
    const byteArb = fc.integer({ min: 0, max: 255 });
    const nibbleArb = fc.integer({ min: 0, max: 15 });

    fc.assert(
      fc.property(
        byteArb,
        byteArb,
        byteArb,
        fc.boolean(),
        fc.boolean(),
        (r, g, b, withHash, upper) => {
          const hex6 = [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
          const formatted = `${withHash ? '#' : ''}${upper ? hex6.toUpperCase() : hex6}`;
          expect(hexToRgb(formatted)).toEqual([r, g, b]);
        }
      ),
      FC_OPTS
    );

    fc.assert(
      fc.property(
        nibbleArb,
        nibbleArb,
        nibbleArb,
        fc.boolean(),
        fc.boolean(),
        (r4, g4, b4, withHash, upper) => {
          const hex3 = [r4, g4, b4].map((v) => v.toString(16)).join('');
          const formatted = `${withHash ? '#' : ''}${upper ? hex3.toUpperCase() : hex3}`;
          expect(hexToRgb(formatted)).toEqual([r4 * 17, g4 * 17, b4 * 17]);
        }
      ),
      FC_OPTS
    );
  });

  it('Bug 3.2: computeCanvasLayout always returns bounded finite geometry fitting LOGIC_W x LOGIC_H inside cssW x cssH', () => {
    const dimArb = fc.oneof(
      fc.double({ min: -1e6, max: 1e6, noNaN: false }),
      fc.constantFrom(
        0,
        -1,
        -100,
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
        1e6,
        0.0001
      )
    );

    fc.assert(
      fc.property(dimArb, dimArb, dimArb, (rawW, rawH, rawDpr) => {
        const layout = computeCanvasLayout(rawW, rawH, rawDpr);

        expect(Number.isFinite(layout.dpr)).toBe(true);
        expect(layout.dpr).toBeGreaterThan(0);
        expect(layout.dpr).toBeLessThanOrEqual(2);

        expect(Number.isFinite(layout.pixelW)).toBe(true);
        expect(Number.isFinite(layout.pixelH)).toBe(true);
        expect(layout.pixelW).toBeGreaterThan(0);
        expect(layout.pixelH).toBeGreaterThan(0);
        expect(layout.pixelW).toBeLessThanOrEqual(2400);
        expect(layout.pixelH).toBeLessThanOrEqual(1200);

        expect(Number.isFinite(layout.scale)).toBe(true);
        expect(layout.scale).toBeGreaterThan(0);

        expect(Number.isFinite(layout.offsetX)).toBe(true);
        expect(Number.isFinite(layout.offsetY)).toBe(true);
        expect(layout.offsetX).toBeGreaterThanOrEqual(0);
        expect(layout.offsetY).toBeGreaterThanOrEqual(0);

        expect(layout.offsetX + LOGIC_W * layout.scale).toBeLessThanOrEqual(layout.cssW + 1e-6);
        expect(layout.offsetY + LOGIC_H * layout.scale).toBeLessThanOrEqual(layout.cssH + 1e-6);
      }),
      FC_OPTS
    );
  });
});
