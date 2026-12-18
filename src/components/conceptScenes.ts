import { illustrationFor } from '../listen-art';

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
  'cr-130': ['algo-compression-huffman'],
  'cr-143': ['des-form-follows-function'],
  'cr-147': ['des-visual-hierarchy', 'des-negative-space'],
  'cr-172': ['biz-disruptive-innovation'],
  'cr-184': ['sys-tipping-point'],
  'cr-192': ['survivorship-bias'],
  'cr-197': ['sys-negative-feedback', 'negative-feedback'],
  'cr-200': ['sys-delay-oscillation'],
  'cr-203': ['weak-ties'],
  'cr-221': ['des-montage-kuleshov'],
};

export function conceptScenes(key: string) {
  const ids = scenes[key] ?? scenes[key.toLowerCase()] ?? [key];
  return ids.filter(id => illustrationFor(id));
}
