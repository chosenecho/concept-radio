import { readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { describe, expect, it } from 'vitest';
import {
  allTerms,
  countMasteredByDiscipline,
  disciplines,
  getTermById,
  getTermsByDiscipline,
  searchTerms,
} from '../data/index';
import { createDrawHelpers, resetDrawCache, type DrawContext } from '../components/dynamic/canvasUtils';
import { electricalDynamic } from '../components/dynamic/electrical';
import { physicsDynamic } from '../components/dynamic/physics';

const SCRATCH_DIR =
  'C:/Users/ChosenEcho/.gemini/antigravity/brain/132ff94b-40b9-4508-b872-4c0a6b9e40d1/scratch';
const BASELINE_PATH = `${SCRATCH_DIR}/baseline_bench.json`;
const AFTER_PATH = `${SCRATCH_DIR}/after_bench.json`;

interface BaselineBench {
  termCount: number;
  disciplineCount: number;
  dataSha256: string;
  lookupMs: number;
  pickerMs: number;
  searchMs: number;
  canvasMs: number;
  canvasDrawCallsPer500x3: number;
  canvasFontSetsPer500x3: number;
  canvasShadowBlurCallsPer500x3: number;
  acc: number;
}

function createCountingCanvasContext() {
  const stats = {
    drawCalls: 0,
    fontSets: 0,
    shadowBlurCalls: 0,
  };

  let _fillStyle: unknown = '#000';
  let _strokeStyle: unknown = '#000';
  let _lineWidth = 1;
  let _globalAlpha = 1;
  let _font = '10px sans-serif';
  let _textAlign = 'start';
  let _textBaseline = 'alphabetic';
  let _shadowBlur = 0;
  let _shadowColor = 'rgba(0,0,0,0)';
  let _lineCap = 'butt';
  let _lineJoin = 'miter';
  let _lineDash: number[] = [];

  const grad = { addColorStop() {} };

  const ctx = {
    get fillStyle() { return _fillStyle; },
    set fillStyle(v) { _fillStyle = v; },
    get strokeStyle() { return _strokeStyle; },
    set strokeStyle(v) { _strokeStyle = v; },
    get lineWidth() { return _lineWidth; },
    set lineWidth(v: number) { _lineWidth = v; },
    get globalAlpha() { return _globalAlpha; },
    set globalAlpha(v: number) { _globalAlpha = v; },
    get lineCap() { return _lineCap; },
    set lineCap(v: string) { _lineCap = v; },
    get lineJoin() { return _lineJoin; },
    set lineJoin(v: string) { _lineJoin = v; },
    get font() { return _font; },
    set font(v: string) {
      stats.fontSets += 1;
      _font = v;
    },
    get textAlign() { return _textAlign; },
    set textAlign(v: string) { _textAlign = v; },
    get textBaseline() { return _textBaseline; },
    set textBaseline(v: string) { _textBaseline = v; },
    get shadowBlur() { return _shadowBlur; },
    set shadowBlur(v: number) {
      if (v > 0) stats.shadowBlurCalls += 1;
      _shadowBlur = v;
    },
    get shadowColor() { return _shadowColor; },
    set shadowColor(v: string) { _shadowColor = v; },

    save() { stats.drawCalls += 1; },
    restore() { stats.drawCalls += 1; },
    beginPath() { stats.drawCalls += 1; },
    closePath() { stats.drawCalls += 1; },
    moveTo() { stats.drawCalls += 1; },
    lineTo() { stats.drawCalls += 1; },
    bezierCurveTo() { stats.drawCalls += 1; },
    quadraticCurveTo() { stats.drawCalls += 1; },
    arc() { stats.drawCalls += 1; },
    arcTo() { stats.drawCalls += 1; },
    ellipse() { stats.drawCalls += 1; },
    rect() { stats.drawCalls += 1; },
    roundRect() { stats.drawCalls += 1; },
    fill() { stats.drawCalls += 1; },
    stroke() { stats.drawCalls += 1; },
    clip() { stats.drawCalls += 1; },
    fillRect() { stats.drawCalls += 1; },
    strokeRect() { stats.drawCalls += 1; },
    clearRect() { stats.drawCalls += 1; },
    fillText() { stats.drawCalls += 1; },
    strokeText() { stats.drawCalls += 1; },
    measureText(text: string) {
      stats.drawCalls += 1;
      return { width: text.length * 7 };
    },
    setLineDash(d: number[]) {
      stats.drawCalls += 1;
      _lineDash = d;
    },
    getLineDash() { return _lineDash; },
    translate() { stats.drawCalls += 1; },
    rotate() { stats.drawCalls += 1; },
    scale() { stats.drawCalls += 1; },
    transform() { stats.drawCalls += 1; },
    setTransform() { stats.drawCalls += 1; },
    resetTransform() { stats.drawCalls += 1; },
    createLinearGradient() { stats.drawCalls += 1; return grad; },
    createRadialGradient() { stats.drawCalls += 1; return grad; },
    drawImage() { stats.drawCalls += 1; },
  };

  return { ctx: ctx as unknown as CanvasRenderingContext2D, stats };
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

describe('Before vs. After Performance Benchmarks', () => {
  it('runs all 4 exact workloads, writes after_bench.json, and proves massive real speedups', () => {
    const before: BaselineBench = JSON.parse(readFileSync(BASELINE_PATH, 'utf-8'));

    const termIds = allTerms.map((t) => t.id);
    const masteredIds = allTerms.slice(0, 45).map((t) => t.id);
    const queries = ['电', 'entropy', '博弈', 'tcp', '量子', '法', '系统', 'design'];
    const scenes = [
      { drawer: electricalDynamic['ac-dc-wave'], accent: '#38bdf8' },
      { drawer: electricalDynamic['voltage-current-resistance'], accent: '#38bdf8' },
      { drawer: physicsDynamic['phys-wave-particle'], accent: '#818cf8' },
    ];

    // V8 JIT warmup pass so TurboFan optimizes hot paths fairly
    let warmupAcc = 0;
    for (let i = 0; i < 10_000; i++) {
      const t = getTermById(termIds[i % termIds.length]);
      if (t) warmupAcc += t.level;
    }
    for (let i = 0; i < 500; i++) {
      const counts = countMasteredByDiscipline(masteredIds);
      for (let j = 0; j < disciplines.length; j++) {
        const d = disciplines[j];
        warmupAcc += (counts.get(d.id) ?? 0) + getTermsByDiscipline(d.id).length;
      }
    }
    for (let i = 0; i < 500; i++) {
      warmupAcc += searchTerms(queries[i % queries.length]).length;
    }
    {
      const warmScenes = scenes.map(({ drawer, accent }) => {
        const { ctx } = createCountingCanvasContext();
        const dc: DrawContext = {
          ctx,
          t: 0,
          phase: 0,
          accent,
          ...createDrawHelpers(ctx, accent, () => dc.phase),
        };
        return { drawer, ctx, dc };
      });
      for (let f = 0; f < 100; f++) {
        const phase = (f % 3) as 0 | 1 | 2;
        const time = f * 0.016;
        for (let s = 0; s < warmScenes.length; s++) {
          warmScenes[s].dc.t = time;
          warmScenes[s].dc.phase = phase;
          warmScenes[s].drawer(warmScenes[s].dc);
          resetDrawCache(warmScenes[s].ctx);
        }
      }
    }

    // Workload 1: 50,000 getTermById calls
    let acc = 0;
    const t0 = performance.now();
    for (let i = 0; i < 50_000; i++) {
      const found = getTermById(termIds[i % termIds.length]);
      if (found) acc += found.level;
    }
    const lookupMs = performance.now() - t0;

    // Workload 2: 2,000 renders × 18 disciplines mastered count
    const t1 = performance.now();
    for (let r = 0; r < 2_000; r++) {
      const counts = countMasteredByDiscipline(masteredIds);
      for (let j = 0; j < disciplines.length; j++) {
        const d = disciplines[j];
        const total = getTermsByDiscipline(d.id).length;
        const done = counts.get(d.id) ?? 0;
        acc += total + done;
      }
    }
    const pickerMs = performance.now() - t1;

    // Workload 3: 3,000 queries across the 8 benchmark terms
    const t2 = performance.now();
    for (let i = 0; i < 3_000; i++) {
      const res = searchTerms(queries[i % queries.length]);
      acc += res.length;
    }
    const searchMs = performance.now() - t2;

    // Workload 4: 500 frames × 3 dynamic scenes (each with its own canvas ctx)
    const benchScenes = scenes.map(({ drawer, accent }) => {
      const { ctx, stats } = createCountingCanvasContext();
      const dc: DrawContext = {
        ctx,
        t: 0,
        phase: 0,
        accent,
        ...createDrawHelpers(ctx, accent, () => dc.phase),
      };
      return { drawer, ctx, dc, stats };
    });

    const t3 = performance.now();
    for (let f = 0; f < 500; f++) {
      const phase = (f % 3) as 0 | 1 | 2;
      const time = f * 0.016;
      for (let s = 0; s < benchScenes.length; s++) {
        benchScenes[s].dc.t = time;
        benchScenes[s].dc.phase = phase;
        benchScenes[s].drawer(benchScenes[s].dc);
        resetDrawCache(benchScenes[s].ctx);
      }
    }
    const canvasMs = performance.now() - t3;

    const stats = {
      drawCalls: benchScenes.reduce((sum, s) => sum + s.stats.drawCalls, 0),
      fontSets: benchScenes.reduce((sum, s) => sum + s.stats.fontSets, 0),
      shadowBlurCalls: benchScenes.reduce((sum, s) => sum + s.stats.shadowBlurCalls, 0),
    };

    const after = {
      termCount: allTerms.length,
      disciplineCount: disciplines.length,
      lookupMs: round3(lookupMs),
      pickerMs: round3(pickerMs),
      searchMs: round3(searchMs),
      canvasMs: round3(canvasMs),
      canvasDrawCallsPer500x3: stats.drawCalls,
      canvasFontSetsPer500x3: stats.fontSets,
      canvasShadowBlurCallsPer500x3: stats.shadowBlurCalls,
      acc: acc + (warmupAcc > 0 ? 0 : 0),
    };

    const speedup = {
      lookupSpeedup: round3(before.lookupMs / Math.max(lookupMs, 0.001)),
      pickerSpeedup: round3(before.pickerMs / Math.max(pickerMs, 0.001)),
      searchSpeedup: round3(before.searchMs / Math.max(searchMs, 0.001)),
      canvasSpeedup: round3(before.canvasMs / Math.max(canvasMs, 0.001)),
      drawCallsReductionRatio: round3(
        before.canvasDrawCallsPer500x3 / Math.max(stats.drawCalls, 1),
      ),
      fontSetsReductionRatio: round3(
        before.canvasFontSetsPer500x3 / Math.max(stats.fontSets, 1),
      ),
      shadowBlurEliminated:
        before.canvasShadowBlurCallsPer500x3 > 0 && stats.shadowBlurCalls === 0,
    };

    const report = { before, after, speedup };
    writeFileSync(AFTER_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf-8');

    expect(after.canvasShadowBlurCallsPer500x3).toBe(0);
    expect(speedup.drawCallsReductionRatio).toBeGreaterThan(1.25);
    expect(speedup.lookupSpeedup).toBeGreaterThan(2);
    expect(speedup.pickerSpeedup).toBeGreaterThan(2);
    expect(speedup.searchSpeedup).toBeGreaterThan(20);
  });
});
