import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AUDIO_STAGE_STARTS } from '../data/audioTimings';
import {
  allTerms,
  disciplineByIdMap,
  disciplines,
  getTermsByDiscipline,
  termByIdMap,
} from '../data/index';
import type { DisciplineDiagramProps } from '../components/diagrams/svgDsl';
import { DYNAMIC_INTUITION_DIAGRAMS } from '../components/DynamicIntuitionCanvas';
import {
  createDrawHelpers,
  resetDrawCache,
  type DisciplineDynamicMap,
  type DrawContext,
} from '../components/dynamic/canvasUtils';
import type { DisciplineId, HighlightPart } from '../types';

const BASELINE_DATA_SHA256 =
  'b9758eb4df882e658172b0828986cb48a8cec48f58f13e7200131614b1d8ac31';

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

const DIAGRAM_LOADERS: Partial<Record<
  DisciplineId,
  () => Promise<ComponentType<DisciplineDiagramProps>>
>> = {
  electrical: () => import('../components/diagrams/ElectricalDiagrams').then((m) => m.ElectricalDiagram),
  philosophy: () => import('../components/diagrams/PhilosophyDiagrams').then((m) => m.PhilosophyDiagram),
  systems: () => import('../components/diagrams/SystemsDiagrams').then((m) => m.SystemsDiagram),
  economics: () => import('../components/diagrams/EconomicsDiagrams').then((m) => m.EconomicsDiagram),
  computing: () => import('../components/diagrams/ComputingDiagrams').then((m) => m.ComputingDiagram),
  law: () => import('../components/diagrams/LawDiagrams').then((m) => m.LawDiagram),
  psychology: () => import('../components/diagrams/PsychologyDiagrams').then((m) => m.PsychologyDiagram),
  medicine: () => import('../components/diagrams/MedicineDiagrams').then((m) => m.MedicineDiagram),
  physics: () => import('../components/diagrams/PhysicsDiagrams').then((m) => m.PhysicsDiagram),
  math: () => import('../components/diagrams/MathDiagrams').then((m) => m.MathDiagram),
  biology: () => import('../components/diagrams/BiologyDiagrams').then((m) => m.BiologyDiagram),
  chemistry: () => import('../components/diagrams/ChemistryDiagrams').then((m) => m.ChemistryDiagram),
  mechanics: () => import('../components/diagrams/MechanicsDiagrams').then((m) => m.MechanicsDiagram),
  security: () => import('../components/diagrams/SecurityDiagrams').then((m) => m.SecurityDiagram),
  sociology: () => import('../components/diagrams/SociologyDiagrams').then((m) => m.SociologyDiagram),
  business: () => import('../components/diagrams/BusinessDiagrams').then((m) => m.BusinessDiagram),
  design: () => import('../components/diagrams/DesignDiagrams').then((m) => m.DesignDiagram),
  geopolitics: () => import('../components/diagrams/GeopoliticsDiagrams').then((m) => m.GeopoliticsDiagram),
  vibecoding: () => import('../components/diagrams/VibeCodingDiagrams').then((m) => m.VibeCodingDiagram),
};

const DYNAMIC_LOADERS: Record<
  DisciplineId,
  () => Promise<DisciplineDynamicMap>
> = {
  electrical: () => import('../components/dynamic/electrical').then((m) => m.electricalDynamic),
  philosophy: () => import('../components/dynamic/philosophy').then((m) => m.philosophyDynamic),
  systems: () => import('../components/dynamic/systems').then((m) => m.systemsDynamic),
  economics: () => import('../components/dynamic/economics').then((m) => m.economicsDynamic),
  computing: () => import('../components/dynamic/computing').then((m) => m.computingDynamic),
  law: () => import('../components/dynamic/law').then((m) => m.lawDynamic),
  psychology: () => import('../components/dynamic/psychology').then((m) => m.psychologyDynamic),
  medicine: () => import('../components/dynamic/medicine').then((m) => m.medicineDynamic),
  physics: () => import('../components/dynamic/physics').then((m) => m.physicsDynamic),
  math: () => import('../components/dynamic/math').then((m) => m.mathDynamic),
  biology: () => import('../components/dynamic/biology').then((m) => m.biologyDynamic),
  chemistry: () => import('../components/dynamic/chemistry').then((m) => m.chemistryDynamic),
  mechanics: () => import('../components/dynamic/mechanics').then((m) => m.mechanicsDynamic),
  security: () => import('../components/dynamic/security').then((m) => m.securityDynamic),
  sociology: () => import('../components/dynamic/sociology').then((m) => m.sociologyDynamic),
  business: () => import('../components/dynamic/business').then((m) => m.businessDynamic),
  design: () => import('../components/dynamic/design').then((m) => m.designDynamic),
  geopolitics: () => import('../components/dynamic/geopolitics').then((m) => m.geopoliticsDynamic),
  vibecoding: () => import('../components/dynamic/vibecoding').then((m) => m.vibecodingDynamic),
  frontend: () => import('../components/dynamic/frontend').then((m) => m.frontendDynamic),
};

const POST_BASELINE_DISCIPLINES: ReadonlySet<DisciplineId> = new Set<DisciplineId>([
  'vibecoding',
  'frontend',
]);

const FULL_DYNAMIC_DISCIPLINES: ReadonlySet<DisciplineId> = new Set<DisciplineId>([
  'vibecoding',
  'frontend',
]);

interface CanvasAuditState {
  nonFiniteViolations: string[];
  negativeGeometryViolations: string[];
  shadowBlurViolations: string[];
  saveDepth: number;
  minSaveDepth: number;
  currentScene: string;
}

function createInstrumentedCanvasContext(audit: CanvasAuditState): CanvasRenderingContext2D {
  let fillStyle: string | CanvasGradient | CanvasPattern = '#000000';
  let strokeStyle: string | CanvasGradient | CanvasPattern = '#000000';
  let lineWidth = 1;
  let lineCap: CanvasLineCap = 'butt';
  let lineJoin: CanvasLineJoin = 'miter';
  let miterLimit = 10;
  let globalAlpha = 1;
  let globalCompositeOperation: GlobalCompositeOperation = 'source-over';
  let font = '10px sans-serif';
  let textAlign: CanvasTextAlign = 'start';
  let textBaseline: CanvasTextBaseline = 'alphabetic';
  let shadowBlur = 0;
  let shadowColor = 'rgba(0, 0, 0, 0)';
  let shadowOffsetX = 0;
  let shadowOffsetY = 0;
  let lineDashOffset = 0;
  let lineDash: number[] = [];

  const checkFinite = (method: string, args: unknown[]) => {
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (typeof a === 'number') {
        if (!Number.isFinite(a)) {
          audit.nonFiniteViolations.push(`${audit.currentScene}: ${method}(arg[${i}]=${String(a)})`);
        }
      } else if (Array.isArray(a)) {
        for (let j = 0; j < a.length; j++) {
          if (typeof a[j] === 'number' && !Number.isFinite(a[j])) {
            audit.nonFiniteViolations.push(
              `${audit.currentScene}: ${method}(arg[${i}][${j}]=${String(a[j])})`,
            );
          }
        }
      }
    }
  };

  const makeGradient = () => ({
    addColorStop(offset: number, _color: string) {
      if (!Number.isFinite(offset)) {
        audit.nonFiniteViolations.push(`${audit.currentScene}: addColorStop(offset=${String(offset)})`);
      }
    },
  });

  const ctx = {
    get fillStyle() { return fillStyle; },
    set fillStyle(v) { fillStyle = v; },
    get strokeStyle() { return strokeStyle; },
    set strokeStyle(v) { strokeStyle = v; },
    get lineWidth() { return lineWidth; },
    set lineWidth(v: number) {
      if (!Number.isFinite(v)) audit.nonFiniteViolations.push(`${audit.currentScene}: lineWidth=${String(v)}`);
      lineWidth = v;
    },
    get lineCap() { return lineCap; },
    set lineCap(v) { lineCap = v; },
    get lineJoin() { return lineJoin; },
    set lineJoin(v) { lineJoin = v; },
    get miterLimit() { return miterLimit; },
    set miterLimit(v: number) {
      if (!Number.isFinite(v)) audit.nonFiniteViolations.push(`${audit.currentScene}: miterLimit=${String(v)}`);
      miterLimit = v;
    },
    get globalAlpha() { return globalAlpha; },
    set globalAlpha(v: number) {
      if (!Number.isFinite(v)) audit.nonFiniteViolations.push(`${audit.currentScene}: globalAlpha=${String(v)}`);
      globalAlpha = v;
    },
    get globalCompositeOperation() { return globalCompositeOperation; },
    set globalCompositeOperation(v) { globalCompositeOperation = v; },
    get font() { return font; },
    set font(v: string) { font = v; },
    get textAlign() { return textAlign; },
    set textAlign(v) { textAlign = v; },
    get textBaseline() { return textBaseline; },
    set textBaseline(v) { textBaseline = v; },
    get shadowBlur() { return shadowBlur; },
    set shadowBlur(v: number) {
      if (!Number.isFinite(v)) {
        audit.nonFiniteViolations.push(`${audit.currentScene}: shadowBlur=${String(v)}`);
      }
      if (v > 0) {
        audit.shadowBlurViolations.push(`${audit.currentScene}: shadowBlur=${v}`);
      }
      shadowBlur = v;
    },
    get shadowColor() { return shadowColor; },
    set shadowColor(v: string) { shadowColor = v; },
    get shadowOffsetX() { return shadowOffsetX; },
    set shadowOffsetX(v: number) {
      if (!Number.isFinite(v)) audit.nonFiniteViolations.push(`${audit.currentScene}: shadowOffsetX=${String(v)}`);
      shadowOffsetX = v;
    },
    get shadowOffsetY() { return shadowOffsetY; },
    set shadowOffsetY(v: number) {
      if (!Number.isFinite(v)) audit.nonFiniteViolations.push(`${audit.currentScene}: shadowOffsetY=${String(v)}`);
      shadowOffsetY = v;
    },
    get lineDashOffset() { return lineDashOffset; },
    set lineDashOffset(v: number) {
      if (!Number.isFinite(v)) audit.nonFiniteViolations.push(`${audit.currentScene}: lineDashOffset=${String(v)}`);
      lineDashOffset = v;
    },

    save() {
      audit.saveDepth += 1;
    },
    restore() {
      audit.saveDepth -= 1;
      if (audit.saveDepth < audit.minSaveDepth) audit.minSaveDepth = audit.saveDepth;
    },
    beginPath() {},
    closePath() {},
    moveTo(x: number, y: number) { checkFinite('moveTo', [x, y]); },
    lineTo(x: number, y: number) { checkFinite('lineTo', [x, y]); },
    bezierCurveTo(cp1x: number, cp1y: number, cp2x: number, cp2y: number, x: number, y: number) {
      checkFinite('bezierCurveTo', [cp1x, cp1y, cp2x, cp2y, x, y]);
    },
    quadraticCurveTo(cpx: number, cpy: number, x: number, y: number) {
      checkFinite('quadraticCurveTo', [cpx, cpy, x, y]);
    },
    arc(x: number, y: number, r: number, startAngle: number, endAngle: number) {
      checkFinite('arc', [x, y, r, startAngle, endAngle]);
      if (r < 0) audit.negativeGeometryViolations.push(`${audit.currentScene}: arc(r=${r})`);
    },
    arcTo(x1: number, y1: number, x2: number, y2: number, r: number) {
      checkFinite('arcTo', [x1, y1, x2, y2, r]);
      if (r < 0) audit.negativeGeometryViolations.push(`${audit.currentScene}: arcTo(r=${r})`);
    },
    ellipse(
      x: number,
      y: number,
      rx: number,
      ry: number,
      rotation: number,
      startAngle: number,
      endAngle: number,
    ) {
      checkFinite('ellipse', [x, y, rx, ry, rotation, startAngle, endAngle]);
      if (rx < 0 || ry < 0) {
        audit.negativeGeometryViolations.push(`${audit.currentScene}: ellipse(rx=${rx}, ry=${ry})`);
      }
    },
    rect(x: number, y: number, w: number, h: number) {
      checkFinite('rect', [x, y, w, h]);
      if (w < 0 || h < 0) {
        audit.negativeGeometryViolations.push(`${audit.currentScene}: rect(w=${w}, h=${h})`);
      }
    },
    roundRect(x: number, y: number, w: number, h: number, radii?: number | number[]) {
      checkFinite('roundRect', [x, y, w, h, radii]);
      if (w < 0 || h < 0) {
        audit.negativeGeometryViolations.push(`${audit.currentScene}: roundRect(w=${w}, h=${h})`);
      }
      if (typeof radii === 'number' && radii < 0) {
        audit.negativeGeometryViolations.push(`${audit.currentScene}: roundRect(r=${radii})`);
      } else if (Array.isArray(radii)) {
        for (const r of radii) {
          if (r < 0) {
            audit.negativeGeometryViolations.push(`${audit.currentScene}: roundRect(r=${r})`);
          }
        }
      }
    },
    fill() {},
    stroke() {},
    clip() {},
    fillRect(x: number, y: number, w: number, h: number) {
      checkFinite('fillRect', [x, y, w, h]);
      if (w < 0 || h < 0) {
        audit.negativeGeometryViolations.push(`${audit.currentScene}: fillRect(w=${w}, h=${h})`);
      }
    },
    strokeRect(x: number, y: number, w: number, h: number) {
      checkFinite('strokeRect', [x, y, w, h]);
      if (w < 0 || h < 0) {
        audit.negativeGeometryViolations.push(`${audit.currentScene}: strokeRect(w=${w}, h=${h})`);
      }
    },
    clearRect(x: number, y: number, w: number, h: number) {
      checkFinite('clearRect', [x, y, w, h]);
    },
    fillText(text: string, x: number, y: number, maxWidth?: number) {
      checkFinite('fillText', maxWidth !== undefined ? [x, y, maxWidth] : [x, y]);
      void text;
    },
    strokeText(text: string, x: number, y: number, maxWidth?: number) {
      checkFinite('strokeText', maxWidth !== undefined ? [x, y, maxWidth] : [x, y]);
      void text;
    },
    measureText(text: string) {
      return { width: text.length * 7 };
    },
    setLineDash(segments: number[]) {
      checkFinite('setLineDash', [segments]);
      lineDash = segments;
    },
    getLineDash() {
      return lineDash;
    },
    translate(x: number, y: number) { checkFinite('translate', [x, y]); },
    rotate(angle: number) { checkFinite('rotate', [angle]); },
    scale(x: number, y: number) { checkFinite('scale', [x, y]); },
    transform(a: number, b: number, c: number, d: number, e: number, f: number) {
      checkFinite('transform', [a, b, c, d, e, f]);
    },
    setTransform(a: number, b: number, c: number, d: number, e: number, f: number) {
      checkFinite('setTransform', [a, b, c, d, e, f]);
    },
    resetTransform() {},
    createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
      checkFinite('createLinearGradient', [x0, y0, x1, y1]);
      return makeGradient();
    },
    createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
      checkFinite('createRadialGradient', [x0, y0, r0, x1, y1, r1]);
      if (r0 < 0 || r1 < 0) {
        audit.negativeGeometryViolations.push(
          `${audit.currentScene}: createRadialGradient(r0=${r0}, r1=${r1})`,
        );
      }
      return makeGradient();
    },
    drawImage(...args: unknown[]) {
      checkFinite('drawImage', args.slice(1));
    },
  };

  return ctx as unknown as CanvasRenderingContext2D;
}

describe('1. Bit-for-Bit Lossless Data Compression Proof', () => {
  it('matches the exact pre-refactor SHA-256 hash for the original 18 disciplines / 224 terms (excluding post-baseline disciplines)', () => {
    const baselineDisciplines = disciplines.filter((d) => !POST_BASELINE_DISCIPLINES.has(d.id));
    const baselineTerms = allTerms.filter((t) => !POST_BASELINE_DISCIPLINES.has(t.discipline));
    expect(baselineDisciplines).toHaveLength(18);
    expect(baselineTerms).toHaveLength(224);

    const digest = createHash('sha256')
      .update(JSON.stringify({ disciplines: baselineDisciplines, allTerms: baselineTerms }))
      .digest('hex');
    expect(digest).toBe(BASELINE_DATA_SHA256);
  });
});

describe('2. Exhaustive Data Integrity Invariants (248 terms & 20 disciplines)', () => {
  it('has exactly 20 unique disciplines with valid 6-digit hex accents', () => {
    expect(disciplines).toHaveLength(20);
    expect(disciplineByIdMap.size).toBe(20);
    const ids = new Set(disciplines.map((d) => d.id));
    expect(ids.size).toBe(20);
    for (const d of disciplines) {
      expect(d.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(d.name.trim().length).toBeGreaterThan(0);
      expect(d.subtitle.trim().length).toBeGreaterThan(0);
      expect(d.description.trim().length).toBeGreaterThan(0);
    }
  });

  it('has 248 terms with globally unique id, diagram, and audioUrl', () => {
    expect(allTerms).toHaveLength(248);
    expect(termByIdMap.size).toBe(248);

    const ids = new Set<string>();
    const diagrams = new Set<string>();
    const audioUrls = new Set<string>();

    for (const term of allTerms) {
      expect(disciplineByIdMap.has(term.discipline)).toBe(true);
      ids.add(term.id);
      diagrams.add(term.diagram);
      audioUrls.add(term.audioUrl);
    }

    expect(ids.size).toBe(248);
    expect(diagrams.size).toBe(248);
    expect(audioUrls.size).toBe(248);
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

    expect(legacyChecked).toBe(236);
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

  it('witnesses that relatedIds is a directed (asymmetric) graph with exactly 146 asymmetric edges', () => {
    const asymmetricEdges: Array<[string, string]> = [];
    for (const term of allTerms) {
      for (const relId of term.relatedIds) {
        const target = termByIdMap.get(relId)!;
        if (!target.relatedIds.includes(term.id)) {
          asymmetricEdges.push([term.id, relId]);
        }
      }
    }
    expect(asymmetricEdges.length).toBe(146);
  });

  it('verifies AUDIO_STAGE_STARTS completeness, monotonicity, and MP3 files on disk', () => {
    const expectedAudioTermIds = allTerms
      .filter((t) => t.discipline === 'electrical' || t.discipline === 'philosophy')
      .map((t) => t.id)
      .sort();

    expect(expectedAudioTermIds).toHaveLength(32);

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

      const term = termByIdMap.get(termId)!;
      const mp3Path = resolve(process.cwd(), 'public', term.audioUrl.replace(/^\//, ''));
      expect(existsSync(mp3Path), `missing MP3 file on disk: ${mp3Path}`).toBe(true);
    }
  });
});

describe('3. Renderer Coverage Bijection Proofs', () => {
  it('dynamically imports all static *Diagrams.tsx modules and verifies 100% coverage for static-SVG disciplines (708 renders) and 100% Canvas coverage for Canvas-only disciplines', async () => {
    let totalRendered = 0;

    for (const d of disciplines) {
      const loader = DIAGRAM_LOADERS[d.id];
      const terms = getTermsByDiscipline(d.id);
      expect(terms.length).toBeGreaterThan(0);

      if (!loader) {
        // Canvas-only disciplines must have 100% dynamic Canvas coverage
        expect(FULL_DYNAMIC_DISCIPLINES.has(d.id)).toBe(true);
        for (const term of terms) {
          expect(DYNAMIC_INTUITION_DIAGRAMS.has(term.diagram)).toBe(true);
        }
        continue;
      }

      const DiagramComp = await loader();
      expect(DiagramComp).toBeDefined();

      for (const term of terms) {
        for (const activePart of EXPECTED_HIGHLIGHT_PARTS) {
          const markup = renderToStaticMarkup(
            createElement(DiagramComp, {
              diagram: term.diagram,
              activePart,
              accent: d.accent,
            }),
          );
          expect(
            markup.length,
            `diagram "${term.diagram}" in discipline "${d.id}" returned empty markup for part "${activePart}"`,
          ).toBeGreaterThan(0);
          expect(markup.startsWith('<g>')).toBe(true);
          totalRendered += 1;
        }
      }
    }

    expect(totalRendered).toBe(236 * 3);
    expect(totalRendered).toBe(708);
  });

  it('dynamically imports all 20 dynamic/*.ts modules and proves disjoint union of 132 scenes bijects to allTerms (100% coverage for vibecoding & frontend)', async () => {
    const unionKeys = new Set<string>();
    const termByDiagram = new Map(allTerms.map((t) => [t.diagram, t]));

    for (const d of disciplines) {
      const id = d.id;
      const dynMap = await DYNAMIC_LOADERS[id]();
      const keys = Object.keys(dynMap);
      const expectedSceneCount = FULL_DYNAMIC_DISCIPLINES.has(id) ? getTermsByDiscipline(id).length : 6;
      expect(
        keys,
        `discipline "${id}" must have exactly ${expectedSceneCount} dynamic scenes`,
      ).toHaveLength(expectedSceneCount);

      if (FULL_DYNAMIC_DISCIPLINES.has(id)) {
        expect(keys).toHaveLength(getTermsByDiscipline(id).length);
      }

      for (const key of keys) {
        expect(typeof dynMap[key]).toBe('function');
        // Disjoint union check
        expect(unionKeys.has(key), `duplicate dynamic scene "${key}"`).toBe(false);
        unionKeys.add(key);

        // Included in DYNAMIC_INTUITION_DIAGRAMS
        expect(DYNAMIC_INTUITION_DIAGRAMS.has(key)).toBe(true);

        // Exact bijection to allTerms of the same discipline
        const matchedTerm = termByDiagram.get(key);
        expect(matchedTerm, `dynamic scene "${key}" has no matching term in allTerms`).toBeDefined();
        expect(matchedTerm!.discipline).toBe(id);
      }
    }

    expect(unionKeys.size).toBe(132);

    // Reverse direction: every term in allTerms marked dynamic in DYNAMIC_INTUITION_DIAGRAMS is in unionKeys
    const dynamicTermsInAllTerms = allTerms.filter((t) => DYNAMIC_INTUITION_DIAGRAMS.has(t.diagram));
    expect(dynamicTermsInAllTerms).toHaveLength(132);
    for (const term of dynamicTermsInAllTerms) {
      expect(unionKeys.has(term.diagram)).toBe(true);
    }
  });
});

describe('4. Canvas Geometry, Style Hygiene & Zero-ShadowBlur Formal Proof (4,356 frames)', () => {
  it('executes all 132 dynamic scenes × 3 phases × 11 timestamps with 0 errors, 0 NaN/Infinity, 0 negative geometry, 0 shadowBlur > 0, and balanced save/restore', async () => {
    const timestamps = [0, 1, 2, 5, 10, 20, 30, 50, 75, 90, 100] as const;
    const phases = [0, 1, 2] as const;

    const audit: CanvasAuditState = {
      nonFiniteViolations: [],
      negativeGeometryViolations: [],
      shadowBlurViolations: [],
      saveDepth: 0,
      minSaveDepth: 0,
      currentScene: '',
    };

    const ctx = createInstrumentedCanvasContext(audit);
    let framesExecuted = 0;
    const unbalancedFrames: string[] = [];

    for (const meta of disciplines) {
      const id = meta.id;
      const dynMap = await DYNAMIC_LOADERS[id]();

      const drawCtx: DrawContext = {
        ctx,
        t: 0,
        phase: 0,
        accent: meta.accent,
        ...createDrawHelpers(ctx, meta.accent, () => drawCtx.phase),
      };

      for (const [sceneKey, drawer] of Object.entries(dynMap)) {
        for (const phase of phases) {
          for (const t of timestamps) {
            audit.currentScene = `${id}/${sceneKey}[phase=${phase},t=${t}]`;
            audit.saveDepth = 0;
            audit.minSaveDepth = 0;
            drawCtx.phase = phase;
            drawCtx.t = t;

            drawer(drawCtx);
            resetDrawCache(ctx);

            if (audit.saveDepth !== 0 || audit.minSaveDepth < 0) {
              unbalancedFrames.push(
                `${audit.currentScene}: endDepth=${audit.saveDepth}, minDepth=${audit.minSaveDepth}`,
              );
            }
            framesExecuted += 1;
          }
        }
      }
    }

    expect(framesExecuted).toBe(132 * 3 * 11);
    expect(framesExecuted).toBe(4356);
    expect(audit.nonFiniteViolations).toEqual([]);
    expect(audit.negativeGeometryViolations).toEqual([]);
    expect(audit.shadowBlurViolations).toEqual([]);
    expect(unbalancedFrames).toEqual([]);
  });
});
