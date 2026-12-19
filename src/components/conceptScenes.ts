import { illustrationFor } from '../listen-art';
import batchA from '../listen-art/atlasA/mapping.json';
import batchB from '../listen-art/atlasB/mapping.json';
import batchC from '../listen-art/atlasC/mapping.json';
import atlas from '../listen-art/atlas/mapping.json';
import early from '../listen-art/early/mapping.json';
import batchAmap from '../listen-art/batchA/mapping.json';
import batchBmap from '../listen-art/batchB/mapping.json';
import batchCmap from '../listen-art/batchC/mapping.json';

const scenes: Readonly<Record<string, readonly string[]>> = {
  'cr-029': ['math-bayesian-update'],
  'cr-032': ['math-normal-fat-tail'],
  'cr-054': ['phys-entropy', 'sys-dissipative-entropy'],
  'cr-078': ['moral-hazard'],
  'cr-080': ['leverage-liquidation'],
  'cr-081': ['discount-rate'],
  'cr-082': ['money-multiplier'],
  'cr-101': ['prisoners-dilemma'],
  'cr-102': ['nash-equilibrium'],
  'cr-111': ['learned-helplessness'],
  'cr-119': ['phys-wave-particle'],
  'cr-121': ['phys-uncertainty'],
  'cr-122': ['phys-time-dilation'],
  'cr-124': ['phys-spacetime-curvature'],
  'cr-127': ['math-derivative-gradient'],
  'cr-128': ['math-integral-accumulation'],
  'cr-129': ['algo-big-o'],
  'cr-143': ['des-form-follows-function'],
  'cr-144': ['cr-144'],
  'cr-147': ['des-visual-hierarchy', 'des-negative-space'],
  'cr-172': ['biz-disruptive-innovation'],
  'cr-184': ['sys-tipping-point'],
  'cr-192': ['survivorship-bias'],
  'cr-197': ['sys-negative-feedback', 'negative-feedback'],
  'cr-198': ['cr-198'],
  'cr-200': ['sys-delay-oscillation'],
  'cr-203': ['weak-ties'],
  'cr-130': ['algo-compression-huffman'],
  'cr-221': ['des-montage-kuleshov'],
};

export function conceptScenes(key: string) {
  const batches: Record<string, string | string[]> = { ...batchA, ...batchB, ...batchC, ...atlas, ...early, ...batchAmap, ...batchBmap, ...batchCmap };
  const batch = batches[key] ?? batches[key.toUpperCase()];
  const ids = scenes[key] ?? (batch ? (Array.isArray(batch) ? batch : [batch]) : [key]);
  return ids.filter(id => illustrationFor(id));
}
