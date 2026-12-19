import { defineTerms } from '../../../src/data/builder';
import type { DisciplineId, DisciplineMeta } from '../../../src/types';
import type { EditorialSeries } from '../../../src/queue/types';
import type { LessonExtension, LabKind } from '../../../src/lessons/types';

const sampleKeys: Record<DisciplineId, string[]> = {
  'electrical': [
      'voltage-current-resistance', 'ac-dc-wave', 'electromagnetic-induction', 'three-phase', 'relay-self-lock', 'pwm-modulation',
      'ohms-law', 'series-parallel', 'capacitor-inductor', 'phase-impedance', 'transformer', 'power-factor', 'grounding-rcd', 'breaker-overload', 'rectifier-inverter', 'plc-control-loop',
    ],
  'philosophy': [
      'phenomenon-essence', 'intellectual-intuition', 'dialectics', 'hermeneutic-circle', 'alienation', 'paradigm-shift',
      'ontology-epistemology', 'a-priori-empirical', 'subject-object', 'metaphysics', 'signifier-signified', 'existence-essence', 'being-in-the-world', 'categorical-imperative', 'falsifiability', 'deconstruction',
    ],
  'systems': [
      'sys-stock-flow', 'sys-positive-feedback', 'sys-negative-feedback', 'sys-delay-oscillation', 'sys-emergence', 'sys-tipping-point',
      'sys-boundary-blackbox', 'sys-dissipative-entropy', 'sys-robustness-resilience', 'sys-antifragility', 'sys-leverage-points', 'sys-power-law-network',
    ],
  'economics': [
      'supply-demand', 'money-multiplier', 'inflation-purchasing-power', 'leverage-liquidation', 'short-hedge', 'minsky-cycle',
      'opportunity-cost', 'marginal-analysis', 'comparative-advantage', 'discount-rate', 'liquidity-trap', 'externality-failure',
    ],
  'psychology': [
      'survivorship-bias',
      'dual-system', 'anchoring', 'loss-aversion', 'prisoners-dilemma', 'nash-equilibrium', 'path-dependence',
      'confirmation-bias', 'cognitive-dissonance', 'learned-helplessness', 'tragedy-of-commons', 'adverse-selection', 'moral-hazard',
    ],
  'computing': [
      'stack-heap', 'tcp-handshake', 'async-event-loop', 'gradient-descent', 'backprop', 'attention-transformer',
      'binary-gates', 'hash-index', 'cache-locality', 'process-thread', 'cap-consensus', 'quant-distill',
    ],
  'physics': [
      'phys-wave-particle', 'phys-entropy', 'phys-time-dilation', 'phys-spacetime-curvature', 'phys-superposition-collapse', 'phys-tunneling',
      'phys-field-lines', 'phys-symmetry-conservation', 'phys-potential-well', 'phys-phase-transition', 'phys-uncertainty', 'phys-entanglement',
    ],
  'math': [
      'math-derivative-gradient', 'math-integral-accumulation', 'math-bayesian-update', 'math-markov-chain', 'math-topological-homeomorphism', 'math-manifold-curvature',
      'math-function-mapping', 'math-vector-space', 'math-eigenvalue-eigenvector', 'math-normal-fat-tail', 'math-group-symmetry', 'math-godel-incompleteness',
    ],
  'law': [
      'limited-liability', 'bona-fide', 'apparent-agency', 'burden-of-proof', 'presumption-innocence', 'due-process',
      'legal-person', 'offer-acceptance', 'property-claim', 'breach-force-majeure', 'liability-principles', 'proportionality-retroactivity',
    ],
  'medicine': [
      'med-homeostasis', 'med-action-potential', 'med-dopamine', 'med-cytokine-storm', 'med-half-life', 'med-insulin-resistance',
      'med-synapse', 'med-autonomic', 'med-immunity', 'med-compensation', 'med-placebo', 'med-ebm-rct',
    ],
  'business': [
      'biz-network-effect', 'biz-two-sided-market', 'biz-flywheel', 'biz-moat-switching', 'biz-disruptive-innovation', 'biz-unit-economics',
      'biz-value-chain', 'biz-scale-scope', 'biz-positioning', 'biz-pmf', 'biz-mvp-iteration', 'biz-ecosystem-lockin',
    ],
  'mechanics': [
      'mech-gear-torque', 'mech-hydraulic-pascal', 'mech-resonance-damping', 'mech-bernoulli', 'mech-reynolds-flow', 'mech-carnot-efficiency',
      'mech-stress-strain', 'mech-yield-elastic', 'mech-bending-shear', 'mech-truss-stability', 'mech-fatigue-fracture', 'mech-tolerance-fit',
    ],
  'security': [
      'sec-crypto-keys', 'sec-hash-avalanche', 'sec-mitm', 'sec-ddos-flood', 'sec-zero-trust', 'sec-zkp',
      'sec-digital-signature', 'sec-least-privilege', 'sec-social-engineering', 'sec-injection', 'sec-zero-day', 'sec-e2ee',
    ],
  'chemistry': [
      'chem-bond', 'chem-catalyst', 'chem-equilibrium', 'chem-surface-tension', 'chem-polymer', 'chem-semiconductor',
      'chem-orbital', 'chem-hydrogen-bond', 'chem-redox', 'chem-gibbs', 'chem-allotrope', 'chem-crystal-amorphous',
    ],
  'biology': [
      'bio-natural-selection', 'bio-central-dogma', 'bio-red-queen', 'bio-food-web', 'bio-herd-immunity', 'bio-genetic-drift',
      'bio-mutation-redundancy', 'bio-epigenetics', 'bio-ecological-niche', 'bio-endosymbiosis', 'bio-phenotypic-plasticity', 'bio-ess',
    ],
  'sociology': [
      'soc-strong-weak-ties', 'soc-dramaturgy', 'soc-matthew-stratification', 'soc-collective-action', 'soc-conways-law', 'soc-goodharts-law',
      'soc-bureaucracy-iron-cage', 'soc-symbolic-interaction', 'soc-manifest-latent-functions', 'soc-cultural-hegemony', 'soc-institutional-isomorphism', 'soc-institutional-rent-seeking',
    ],
  'design': [
      'des-gestalt', 'des-visual-hierarchy', 'des-affordance', 'des-depth-focal', 'des-chiaroscuro', 'des-montage-kuleshov',
      'des-negative-space', 'des-thirds-golden-ratio', 'des-color-value', 'des-grid-rhythm', 'des-mental-model', 'des-form-follows-function',
    ],
  'geopolitics': [
      'geo-chokepoint', 'geo-balance-of-power', 'geo-security-dilemma', 'geo-thucydides-trap', 'geo-deterrence-mad', 'geo-triffin-currency',
      'geo-sea-land-power', 'geo-buffer-sphere', 'geo-weaponized-supply', 'geo-soft-power', 'geo-imperial-overstretch', 'geo-malthusian-trap',
    ],
  'vibecoding': ['vc-vibe-coding', 'vc-context-engineering', 'vc-rules-memory', 'vc-spec-driven', 'vc-agentic-loop', 'vc-mcp-protocol', 'vc-skills-progressive', 'vc-harness-eval', 'vc-multi-agent-swarm', 'vc-context-rot', 'vc-ai-slop-debt', 'vc-english-compiler'],
  'frontend': [
      'fe-dom-render-pipeline',
      'fe-css-layout-bfc',
      'fe-event-delegation',
      'fe-closure-prototype',
      'fe-virtual-dom-reconcile',
      'fe-reactive-state',
      'fe-microtask-frame',
      'fe-bundler-treeshaking',
      'fe-ssr-hydration',
      'fe-cors-same-origin',
      'fe-web-vitals',
      'fe-micro-frontend-island',
    ],
  'backend': [
      'be-http-rest-rpc',
      'be-acid-transaction',
      'be-btree-lsm',
      'be-connection-pool',
      'be-mvcc-isolation',
      'be-message-queue',
      'be-load-balancer',
      'be-rate-limit-breaker',
      'be-idempotency-outbox',
      'be-sharding-replication',
      'be-cqrs-event-sourcing',
      'be-observability-trace',
    ],
  'swe': [
      'swe-cohesion-coupling',
      'swe-abstraction-interface',
      'swe-type-system',
      'swe-git-dag',
      'swe-test-pyramid',
      'swe-cicd-pipeline',
      'swe-ddd-bounded-context',
      'swe-api-versioning',
      'swe-canary-bluegreen',
      'swe-feature-flags',
      'swe-tech-debt-refactor',
      'swe-sre-slo-budget',
    ],
  'cs-systems': [
      'os-virtual-memory',
      'os-syscall-kernel',
      'os-filesystem-inode',
      'os-io-multiplexing',
      'os-scheduler-preempt',
      'os-lock-deadlock',
      'os-compiler-ir',
      'os-gc-algorithms',
      'os-dns-tls-http3',
      'os-tcp-congestion',
      'os-container-cgroup',
      'os-simd-pipeline',
    ],
  'algorithms': [
      'algo-big-o',
      'algo-binary-search',
      'algo-tree-bst-heap',
      'algo-two-pointers-window',
      'algo-bfs-dfs',
      'algo-dijkstra-astar',
      'algo-dp-memo',
      'algo-trie-bloom',
      'algo-topo-dag',
      'algo-union-find',
      'algo-raft-log',
      'algo-compression-huffman',
    ],
};

const ids = Object.keys(sampleKeys) as DisciplineId[];
const categories = ['工程与硬件', '数理与自然', '商业与法政', '人文与认知'] as const;
const names: Partial<Record<DisciplineId, string>> = { computing: '计算机与 AI', frontend: '前端工程' };
export const disciplines: DisciplineMeta[] = ids.map((id, i) => ({
  id, name: names[id] ?? id, subtitle: '样本 ' + i, description: '测试学科 ' + i,
  category: categories[i % categories.length], accent: '#4477aa',
}));

const aliases: Record<string, string> = {
  'voltage-current-resistance': 'elec-vcr', 'ohms-law': 'elec-ohm',
  'ac-dc-wave': 'elec-ac-dc', 'series-parallel': 'elec-series-parallel',
  'marginal-analysis': 'econ-marginal',
};
const prefixes: Partial<Record<DisciplineId, string>> = {
  electrical: 'elec-', computing: 'cs-', economics: 'econ-', psychology: 'psy-',
};
export const allTerms = ids.flatMap((discipline, group) => {
  const diagrams = sampleKeys[discipline];
  const keys = diagrams.map(d => aliases[d] ?? (prefixes[discipline] ?? '') + d);
  const other = ids[(group + 1) % ids.length];
  const first = sampleKeys[other][0];
  return defineTerms(discipline, diagrams.map((diagram, i) => {
    const spoken = (n: number) => `样本第${n}段。测试第二句。第三句结束。`;
    return [keys[i], [1, 2, 3][i % 3] as 1 | 2 | 3, diagram === 'loss-aversion' ? '损失厌恶' : '样本' + keys[i], diagram,
      '测试标签' + group, [spoken(1), spoken(2), spoken(3)], ['阅读样本', diagram],
      [keys[(i + 1) % keys.length]], 'a + b', '测试场景', '测试边界',
      [[aliases[first] ?? (prefixes[other] ?? '') + first, '跨组样本']], diagram];
  }), discipline === 'vibecoding' ? { levelLabels: { 1: '基石', 2: '机制', 3: '高阶' } } : {});
});
export const readingFiles = {};

function group(id: string, terms: string[], speech = false): EditorialSeries {
  return { id, title: id === 'starter-principles' ? '三条入门原理' : id, subtitle: '测试', summary: '队列样本', estimatedMinutes: terms.length,
    audioProfile: speech ? 'mixed-or-speech' : 'all-recorded',
    steps: terms.map(termId => ({ termId, bridgeReason: '按样本顺序' })) };
}
export const series = [
  group('starter-principles', ['elec-ohm', 'econ-opportunity-cost', 'econ-comparative-advantage']),
  group('electricity-core', ['elec-vcr', 'elec-ohm', 'elec-series-parallel', 'elec-ac-dc']),
  group('systems-dynamics', ['sys-stock-flow', 'sys-negative-feedback', 'sys-positive-feedback', 'sys-tipping-point']),
  group('evolution-thinking', ['bio-natural-selection', 'bio-mutation-redundancy', 'bio-genetic-drift'], true),
  group('ai-engineering', ['cs-gradient-descent', 'cs-async-event-loop', 'cs-backprop']),
  group('choices', ['econ-opportunity-cost', 'econ-comparative-advantage', 'econ-marginal']),
];

function extension(termId: string, kind: LabKind): LessonExtension {
  return { termId, version: '1.0.0', expectedStageSentenceCounts: [3, 3, 3],
    lab: { kind, title: '实验', subtitle: '样本', assumptionNote: '假设', launchLabel: '打开' } };
}
export const extensions = [
  extension('elec-ohm', 'ohm-circuit'), extension('econ-opportunity-cost', 'opportunity-cost-choice'),
  extension('bio-natural-selection', 'fitness-landscape'),
];

export const recorded = allTerms.filter(t => ['electrical', 'economics', 'systems', 'computing'].includes(t.discipline));
export const AUDIO_STAGE_STARTS = Object.fromEntries(recorded.map(t => [t.id, [0, 12, 24]]));
export const AUDIO_SENTENCE_TIMINGS = Object.fromEntries(recorded.map(t => [t.id,
  [0, 12, 24].map(start => [0, 4, 8].map(offset => [start + offset, start + offset + 4]))]));

// Non-uniform boundaries for paused seek and sentence selection.
AUDIO_STAGE_STARTS['cs-async-event-loop'] = [0, 16.76, 31];
AUDIO_SENTENCE_TIMINGS['cs-async-event-loop'] = [
  [[0, 5], [5, 11], [11, 16.76]],
  [[16.76, 21.24], [21.24, 27.16], [27.16, 31]],
  [[31, 36.44], [36.44, 43], [43, 48.12]],
];
