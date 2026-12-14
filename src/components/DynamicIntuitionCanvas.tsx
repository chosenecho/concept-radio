import { useEffect, useRef, useState } from 'react';
import type { DisciplineId, DiagramKind, HighlightPart } from '../types';
import {
  createDrawHelpers,
  type DisciplineDynamicMap,
  type SceneDrawer,
} from './dynamic/canvasUtils';

export const DYNAMIC_INTUITION_DIAGRAMS = new Set<string>([
  // electrical (6)
  'voltage-current-resistance',
  'ac-dc-wave',
  'electromagnetic-induction',
  'three-phase',
  'relay-self-lock',
  'pwm-modulation',
  // philosophy (6)
  'phenomenon-essence',
  'intellectual-intuition',
  'dialectics',
  'hermeneutic-circle',
  'alienation',
  'paradigm-shift',
  // systems (6)
  'sys-stock-flow',
  'sys-positive-feedback',
  'sys-negative-feedback',
  'sys-delay-oscillation',
  'sys-emergence',
  'sys-tipping-point',
  // economics (6)
  'supply-demand',
  'money-multiplier',
  'inflation-purchasing-power',
  'leverage-liquidation',
  'short-hedge',
  'minsky-cycle',
  // psychology (6)
  'dual-system',
  'anchoring',
  'loss-aversion',
  'prisoners-dilemma',
  'nash-equilibrium',
  'path-dependence',
  // computing (6)
  'stack-heap',
  'tcp-handshake',
  'async-event-loop',
  'gradient-descent',
  'backprop',
  'attention-transformer',
  // physics (6)
  'phys-wave-particle',
  'phys-entropy',
  'phys-time-dilation',
  'phys-spacetime-curvature',
  'phys-superposition-collapse',
  'phys-tunneling',
  // math (6)
  'math-derivative-gradient',
  'math-integral-accumulation',
  'math-bayesian-update',
  'math-markov-chain',
  'math-topological-homeomorphism',
  'math-manifold-curvature',
  // law (6)
  'limited-liability',
  'bona-fide',
  'apparent-agency',
  'burden-of-proof',
  'presumption-innocence',
  'due-process',
  // medicine (6)
  'med-homeostasis',
  'med-action-potential',
  'med-dopamine',
  'med-cytokine-storm',
  'med-half-life',
  'med-insulin-resistance',
  // business (6)
  'biz-network-effect',
  'biz-two-sided-market',
  'biz-flywheel',
  'biz-moat-switching',
  'biz-disruptive-innovation',
  'biz-unit-economics',
  // mechanics (6)
  'mech-gear-torque',
  'mech-hydraulic-pascal',
  'mech-resonance-damping',
  'mech-bernoulli',
  'mech-reynolds-flow',
  'mech-carnot-efficiency',
  // security (6)
  'sec-crypto-keys',
  'sec-hash-avalanche',
  'sec-mitm',
  'sec-ddos-flood',
  'sec-zero-trust',
  'sec-zkp',
  // chemistry (6)
  'chem-bond',
  'chem-catalyst',
  'chem-equilibrium',
  'chem-surface-tension',
  'chem-polymer',
  'chem-semiconductor',
  // biology (6)
  'bio-natural-selection',
  'bio-central-dogma',
  'bio-red-queen',
  'bio-food-web',
  'bio-herd-immunity',
  'bio-genetic-drift',
  // sociology (6)
  'soc-strong-weak-ties',
  'soc-dramaturgy',
  'soc-matthew-stratification',
  'soc-collective-action',
  'soc-conways-law',
  'soc-goodharts-law',
  // design (6)
  'des-gestalt',
  'des-visual-hierarchy',
  'des-affordance',
  'des-depth-focal',
  'des-chiaroscuro',
  'des-montage-kuleshov',
  // geopolitics (6)
  'geo-chokepoint',
  'geo-balance-of-power',
  'geo-security-dilemma',
  'geo-thucydides-trap',
  'geo-deterrence-mad',
  'geo-triffin-currency',
  // vibecoding (12 — 100% full dynamic coverage)
  'vc-vibe-coding',
  'vc-context-engineering',
  'vc-rules-memory',
  'vc-spec-driven',
  'vc-agentic-loop',
  'vc-mcp-protocol',
  'vc-skills-progressive',
  'vc-harness-eval',
  'vc-multi-agent-swarm',
  'vc-context-rot',
  'vc-ai-slop-debt',
  'vc-english-compiler',
]);

const moduleCache = new Map<DisciplineId, DisciplineDynamicMap>();

async function loadDisciplineDynamic(id: DisciplineId): Promise<DisciplineDynamicMap> {
  const cached = moduleCache.get(id);
  if (cached) return cached;

  let mod: DisciplineDynamicMap;
  switch (id) {
    case 'electrical':
      mod = (await import('./dynamic/electrical')).electricalDynamic;
      break;
    case 'philosophy':
      mod = (await import('./dynamic/philosophy')).philosophyDynamic;
      break;
    case 'systems':
      mod = (await import('./dynamic/systems')).systemsDynamic;
      break;
    case 'economics':
      mod = (await import('./dynamic/economics')).economicsDynamic;
      break;
    case 'psychology':
      mod = (await import('./dynamic/psychology')).psychologyDynamic;
      break;
    case 'computing':
      mod = (await import('./dynamic/computing')).computingDynamic;
      break;
    case 'physics':
      mod = (await import('./dynamic/physics')).physicsDynamic;
      break;
    case 'math':
      mod = (await import('./dynamic/math')).mathDynamic;
      break;
    case 'law':
      mod = (await import('./dynamic/law')).lawDynamic;
      break;
    case 'medicine':
      mod = (await import('./dynamic/medicine')).medicineDynamic;
      break;
    case 'business':
      mod = (await import('./dynamic/business')).businessDynamic;
      break;
    case 'mechanics':
      mod = (await import('./dynamic/mechanics')).mechanicsDynamic;
      break;
    case 'security':
      mod = (await import('./dynamic/security')).securityDynamic;
      break;
    case 'chemistry':
      mod = (await import('./dynamic/chemistry')).chemistryDynamic;
      break;
    case 'biology':
      mod = (await import('./dynamic/biology')).biologyDynamic;
      break;
    case 'sociology':
      mod = (await import('./dynamic/sociology')).sociologyDynamic;
      break;
    case 'design':
      mod = (await import('./dynamic/design')).designDynamic;
      break;
    case 'geopolitics':
      mod = (await import('./dynamic/geopolitics')).geopoliticsDynamic;
      break;
    case 'vibecoding':
      mod = (await import('./dynamic/vibecoding')).vibecodingDynamic;
      break;
  }
  moduleCache.set(id, mod);
  return mod;
}

interface DynamicIntuitionCanvasProps {
  discipline: DisciplineId;
  diagram: DiagramKind;
  activePart: HighlightPart;
  accent: string;
}

export function DynamicIntuitionCanvas({
  discipline,
  diagram,
  activePart,
  accent,
}: DynamicIntuitionCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePartRef = useRef<HighlightPart>(activePart);
  activePartRef.current = activePart;

  const [drawer, setDrawer] = useState<SceneDrawer | null>(() => {
    const cached = moduleCache.get(discipline);
    return cached?.[diagram] ?? null;
  });

  useEffect(() => {
    let cancelled = false;
    loadDisciplineDynamic(discipline)
      .then((map) => {
        if (!cancelled) {
          setDrawer(() => map[diagram] ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) setDrawer(null);
      });
    return () => {
      cancelled = true;
    };
  }, [discipline, diagram]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || !drawer) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const LOGIC_W = 360;
    const LOGIC_H = 190;

    let cssW = 360;
    let cssH = 210;
    let dpr = Math.min(window.devicePixelRatio || 1, 3);

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      cssW = Math.min(rect.width, 1200);
      cssH = Math.min(rect.height, 600);
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      const nextW = Math.round(cssW * dpr);
      const nextH = Math.round(cssH * dpr);
      if (canvas.width !== nextW) canvas.width = nextW;
      if (canvas.height !== nextH) canvas.height = nextH;
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    const helpers = createDrawHelpers(ctx, accent);
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let t = 0;

    const drawFrame = () => {
      const part = activePartRef.current;
      const phase: 0 | 1 | 2 = part === 'core' ? 0 : part === 'flow' ? 1 : 2;

      // Native Retina clear + crisp non-stretched grid
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, cssW, cssH);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
      ctx.lineWidth = 1;
      for (let gx = 28; gx < cssW; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx + 0.5, 0);
        ctx.lineTo(gx + 0.5, cssH);
        ctx.stroke();
      }
      for (let gy = 28; gy < cssH; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy + 0.5);
        ctx.lineTo(cssW, gy + 0.5);
        ctx.stroke();
      }

      // Uniform isotropic scale + center inside container (ZERO stretch!)
      const scale = Math.min(cssW / LOGIC_W, cssH / LOGIC_H);
      const offsetX = (cssW - LOGIC_W * scale) / 2;
      const offsetY = (cssH - LOGIC_H * scale) / 2;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, offsetX * dpr, offsetY * dpr);

      drawer({
        ctx,
        t,
        phase,
        accent,
        ...helpers,
      });

      if (!reducedMotion) {
        t += 0.016;
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [accent, drawer]);

  return (
    <div
      ref={wrapRef}
      className="dynamic-canvas-wrap"
      style={{ width: '100%', height: 210, position: 'relative', overflow: 'hidden' }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="dynamic-canvas"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
