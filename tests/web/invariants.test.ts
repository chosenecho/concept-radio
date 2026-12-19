import './fixtures/install';
import './fixtures/single';
import { recorded } from './fixtures/library';
import { describe, expect, it } from 'vitest';
import { AUDIO_STAGE_STARTS } from '../../src/data/audioTimings';
import {
  allTerms,
  disciplineByIdMap,
  disciplines,
  getTermsByDiscipline,
  termByIdMap,
} from '../../src/data/index';
import type { DisciplineId, HighlightPart } from '../../src/types';

const LEGACY_LEVEL_BIJECTION: Record<1 | 2 | 3, string> = {
  1: '基石',
  2: '核心机制',
  3: '系统展开',
};

const VIBECODING_LEVEL_BIJECTION: Record<1 | 2 | 3, string> = {
  1: '基石',
  2: '机制',
  3: '高阶',
};

const EXPECTED_HIGHLIGHT_PARTS: readonly HighlightPart[] = ['core', 'flow', 'system'];

describe('1. Term data integrity', () => {
  it('preserves the text and sequence of independent stages through serialization', () => {
    const term = termByIdMap.get('psy-loss-aversion')!;
    const copy = JSON.parse(JSON.stringify(term));
    expect(copy).toEqual(term);
    expect(copy.stages.map((s: {spoken: string}) => s.spoken)).toEqual([
      '样本第1段。测试第二句。第三句结束。',
      '样本第2段。测试第二句。第三句结束。',
      '样本第3段。测试第二句。第三句结束。',
    ]);
  });
});

describe('2. Exhaustive Data Integrity Invariants (297 terms & 24 disciplines)', () => {
  it('has exactly 24 unique disciplines with valid 6-digit hex accents', () => {
    expect(disciplines).toHaveLength(24);
    expect(disciplineByIdMap.size).toBe(24);
    const ids = new Set(disciplines.map((d) => d.id));
    expect(ids.size).toBe(24);
    for (const d of disciplines) {
      expect(d.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(d.name.trim().length).toBeGreaterThan(0);
      expect(d.subtitle.trim().length).toBeGreaterThan(0);
      expect(d.description.trim().length).toBeGreaterThan(0);
    }
  });

  it('has 297 terms with globally unique id, diagram, and audioUrl', () => {
    expect(allTerms).toHaveLength(297);
    expect(termByIdMap.size).toBe(297);

    const ids = new Set<string>();
    const diagrams = new Set<string>();
    const audioUrls = new Set<string>();

    for (const term of allTerms) {
      expect(disciplineByIdMap.has(term.discipline)).toBe(true);
      ids.add(term.id);
      diagrams.add(term.diagram);
      audioUrls.add(term.audioUrl);
    }

    expect(ids.size).toBe(297);
    expect(diagrams.size).toBe(297);
    expect(audioUrls.size).toBe(297);
  });

  it('enforces stage structure, level bijection (legacy 18 vs vibecoding), non-empty text, unique keys, and audioUrl format', () => {
    let legacyChecked = 0;
    let vibeChecked = 0;

    for (const term of allTerms) {
      // Exact 3 stages with highlightPart === ['core', 'flow', 'system'] and distinct stage ids
      expect(term.stages).toHaveLength(3);
      expect(term.stages.map((s) => s.highlightPart)).toEqual(EXPECTED_HIGHLIGHT_PARTS);
      const stageIds = new Set(term.stages.map((s) => s.id));
      expect(stageIds.size).toBe(3);
      for (const stage of term.stages) {
        expect(stage.id.trim().length).toBeGreaterThan(0);
        expect(stage.label.trim().length).toBeGreaterThan(0);
        expect(stage.spoken.trim().length).toBeGreaterThan(0);
      }

      // Exact bijection (level, levelLabel) for both legacy 18 disciplines and vibecoding
      if (term.discipline === 'vibecoding') {
        expect(VIBECODING_LEVEL_BIJECTION[term.level]).toBe(term.levelLabel);
        vibeChecked += 1;
      } else {
        expect(LEGACY_LEVEL_BIJECTION[term.level]).toBe(term.levelLabel);
        legacyChecked += 1;
      }

      // Non-empty text fields & unique React keys
      expect(term.term.trim().length).toBeGreaterThan(0);
      expect(term.enTerm.trim().length).toBeGreaterThan(0);
      expect(term.tagline.trim().length).toBeGreaterThan(0);
      expect(term.deconstruct.length).toBeGreaterThan(0);
      for (const line of term.deconstruct) {
        expect(line.trim().length).toBeGreaterThan(0);
      }
      expect(new Set(term.deconstruct).size).toBe(term.deconstruct.length);
      expect(new Set(term.relatedIds).size).toBe(term.relatedIds.length);

      // Canonical audioUrl
      expect(term.audioUrl).toBe(`/audio/${term.discipline}/${term.id}.mp3`);
    }

    expect(legacyChecked).toBe(285);
    expect(vibeChecked).toBe(12);
  });

  it('enforces relatedIds and crossLinks referential integrity', () => {
    for (const term of allTerms) {
      for (const relId of term.relatedIds) {
        expect(relId).not.toBe(term.id);
        const target = termByIdMap.get(relId);
        expect(target, `missing relatedId ${relId} on ${term.id}`).toBeDefined();
        expect(target!.discipline).toBe(term.discipline);
      }

      if (term.crossLinks) {
        const seenCross = new Set<string>();
        for (const link of term.crossLinks) {
          expect(link.id).not.toBe(term.id);
          expect(seenCross.has(link.id)).toBe(false);
          seenCross.add(link.id);
          const target = termByIdMap.get(link.id);
          expect(target, `missing crossLink ${link.id} on ${term.id}`).toBeDefined();
          expect(target!.discipline).not.toBe(term.discipline);
          expect(link.why.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('witnesses that relatedIds is a directed (asymmetric) graph with one directed edge per sample', () => {
    const asymmetricEdges: Array<[string, string]> = [];
    for (const term of allTerms) {
      for (const relId of term.relatedIds) {
        const target = termByIdMap.get(relId)!;
        if (!target.relatedIds.includes(term.id)) {
          asymmetricEdges.push([term.id, relId]);
        }
      }
    }
    expect(asymmetricEdges.length).toBe(allTerms.length);
  });

  it('validates the start times for every timed sample', () => {
    const expectedAudioTermIds = recorded.map(t => t.id).sort();
    expect(expectedAudioTermIds.length).toBeGreaterThan(0);
    const actualTimingKeys = Object.keys(AUDIO_STAGE_STARTS).sort();
    expect(actualTimingKeys).toEqual(expectedAudioTermIds);

    for (const termId of expectedAudioTermIds) {
      const starts = AUDIO_STAGE_STARTS[termId];
      expect(starts).toHaveLength(3);
      expect(starts[0]).toBe(0);
      expect(Number.isFinite(starts[1])).toBe(true);
      expect(Number.isFinite(starts[2])).toBe(true);
      expect(starts[0]).toBeLessThan(starts[1]);
      expect(starts[1]).toBeLessThan(starts[2]);

      const term = termByIdMap.get(termId);
      expect(term, `missing term in termByIdMap for recorded audio: ${termId}`).toBeDefined();
    }
  });
});
