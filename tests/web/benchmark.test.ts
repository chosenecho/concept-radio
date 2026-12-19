import './fixtures/install';
import './fixtures/single';
import { performance } from 'node:perf_hooks';
import { describe, expect, it } from 'vitest';
import {
  allTerms,
  countMasteredByDiscipline,
  disciplines,
  getTermById,
  getTermsByDiscipline,
  searchTerms,
} from '../../src/data/index';
function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

describe('Local performance regression', () => {
  it('compares indexed and linear lookups on identical samples', () => {
    const termIds = allTerms.map((t) => t.id);
    const masteredIds = allTerms.slice(0, 45).map((t) => t.id);
    const queries = ['样本', 'entropy', '标签', 'tcp', '选择', '法', 'sys', 'design'];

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
    // Use the same data and workload for the reference implementation on every machine.
    expect(warmupAcc).toBeGreaterThan(0);
    let reference = 0;
    const start = performance.now();
    for (let i = 0; i < 50_000; i++) {
      const id = termIds[i % termIds.length];
      reference += allTerms.find(term => term.id === id)!.level;
    }
    const linearLookup = performance.now() - start;
    const groupStart = performance.now();
    for (let r = 0; r < 2_000; r++) {
      for (const d of disciplines) {
        const members = allTerms.filter(term => term.discipline === d.id);
        reference += members.length + members.filter(term => masteredIds.includes(term.id)).length;
      }
    }
    const linearPicker = performance.now() - groupStart;
    const searchStart = performance.now();
    for (let i = 0; i < 3_000; i++) {
      const query = queries[i % queries.length];
      reference += allTerms.filter(t => [t.term, t.enTerm, t.tagline]
        .some(value => value.toLowerCase().includes(query))).length;
    }
    const linearSearch = performance.now() - searchStart;

    // Workload 1: 50,000 getTermById calls
    let acc = 0;
    const t0 = performance.now();
    for (let i = 0; i < 50_000; i++) {
      const found = getTermById(termIds[i % termIds.length]);
      if (found) acc += found.level;
    }
    const lookupMs = performance.now() - t0;

    // Workload 2: 2,000 renders × all disciplines mastered count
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

    expect(acc).toBe(reference);
    expect(round3(linearLookup / lookupMs)).toBeGreaterThan(2);
    expect(round3(linearPicker / pickerMs)).toBeGreaterThan(2);
    expect(round3(linearSearch / searchMs)).toBeGreaterThan(20);
  });
});
