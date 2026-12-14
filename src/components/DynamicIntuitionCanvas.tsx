import { useEffect, useRef, useState } from 'react';
import type { DisciplineId, DiagramKind, HighlightPart } from '../types';
import {
  computeCanvasLayout,
  createDrawHelpers,
  LOGIC_H,
  LOGIC_W,
  resetDrawCache,
  type CanvasLayout,
  type DisciplineDynamicMap,
  type DrawContext,
  type SceneDrawer,
} from './dynamic/canvasUtils';

interface DisciplineEntry {
  diagrams: readonly string[];
  load: () => Promise<DisciplineDynamicMap>;
}

const DISCIPLINES: Record<DisciplineId, DisciplineEntry> = {
  electrical: {
    diagrams: ['voltage-current-resistance', 'ac-dc-wave', 'electromagnetic-induction', 'three-phase', 'relay-self-lock', 'pwm-modulation'],
    load: () => import('./dynamic/electrical').then((m) => m.electricalDynamic),
  },
  philosophy: {
    diagrams: ['phenomenon-essence', 'intellectual-intuition', 'dialectics', 'hermeneutic-circle', 'alienation', 'paradigm-shift'],
    load: () => import('./dynamic/philosophy').then((m) => m.philosophyDynamic),
  },
  systems: {
    diagrams: ['sys-stock-flow', 'sys-positive-feedback', 'sys-negative-feedback', 'sys-delay-oscillation', 'sys-emergence', 'sys-tipping-point'],
    load: () => import('./dynamic/systems').then((m) => m.systemsDynamic),
  },
  economics: {
    diagrams: ['supply-demand', 'money-multiplier', 'inflation-purchasing-power', 'leverage-liquidation', 'short-hedge', 'minsky-cycle'],
    load: () => import('./dynamic/economics').then((m) => m.economicsDynamic),
  },
  psychology: {
    diagrams: ['dual-system', 'anchoring', 'loss-aversion', 'prisoners-dilemma', 'nash-equilibrium', 'path-dependence'],
    load: () => import('./dynamic/psychology').then((m) => m.psychologyDynamic),
  },
  computing: {
    diagrams: ['stack-heap', 'tcp-handshake', 'async-event-loop', 'gradient-descent', 'backprop', 'attention-transformer'],
    load: () => import('./dynamic/computing').then((m) => m.computingDynamic),
  },
  physics: {
    diagrams: ['phys-wave-particle', 'phys-entropy', 'phys-time-dilation', 'phys-spacetime-curvature', 'phys-superposition-collapse', 'phys-tunneling'],
    load: () => import('./dynamic/physics').then((m) => m.physicsDynamic),
  },
  math: {
    diagrams: ['math-derivative-gradient', 'math-integral-accumulation', 'math-bayesian-update', 'math-markov-chain', 'math-topological-homeomorphism', 'math-manifold-curvature'],
    load: () => import('./dynamic/math').then((m) => m.mathDynamic),
  },
  law: {
    diagrams: ['limited-liability', 'bona-fide', 'apparent-agency', 'burden-of-proof', 'presumption-innocence', 'due-process'],
    load: () => import('./dynamic/law').then((m) => m.lawDynamic),
  },
  medicine: {
    diagrams: ['med-homeostasis', 'med-action-potential', 'med-dopamine', 'med-cytokine-storm', 'med-half-life', 'med-insulin-resistance'],
    load: () => import('./dynamic/medicine').then((m) => m.medicineDynamic),
  },
  business: {
    diagrams: ['biz-network-effect', 'biz-two-sided-market', 'biz-flywheel', 'biz-moat-switching', 'biz-disruptive-innovation', 'biz-unit-economics'],
    load: () => import('./dynamic/business').then((m) => m.businessDynamic),
  },
  mechanics: {
    diagrams: ['mech-gear-torque', 'mech-hydraulic-pascal', 'mech-resonance-damping', 'mech-bernoulli', 'mech-reynolds-flow', 'mech-carnot-efficiency'],
    load: () => import('./dynamic/mechanics').then((m) => m.mechanicsDynamic),
  },
  security: {
    diagrams: ['sec-crypto-keys', 'sec-hash-avalanche', 'sec-mitm', 'sec-ddos-flood', 'sec-zero-trust', 'sec-zkp'],
    load: () => import('./dynamic/security').then((m) => m.securityDynamic),
  },
  chemistry: {
    diagrams: ['chem-bond', 'chem-catalyst', 'chem-equilibrium', 'chem-surface-tension', 'chem-polymer', 'chem-semiconductor'],
    load: () => import('./dynamic/chemistry').then((m) => m.chemistryDynamic),
  },
  biology: {
    diagrams: ['bio-natural-selection', 'bio-central-dogma', 'bio-red-queen', 'bio-food-web', 'bio-herd-immunity', 'bio-genetic-drift'],
    load: () => import('./dynamic/biology').then((m) => m.biologyDynamic),
  },
  sociology: {
    diagrams: ['soc-strong-weak-ties', 'soc-dramaturgy', 'soc-matthew-stratification', 'soc-collective-action', 'soc-conways-law', 'soc-goodharts-law'],
    load: () => import('./dynamic/sociology').then((m) => m.sociologyDynamic),
  },
  design: {
    diagrams: ['des-gestalt', 'des-visual-hierarchy', 'des-affordance', 'des-depth-focal', 'des-chiaroscuro', 'des-montage-kuleshov'],
    load: () => import('./dynamic/design').then((m) => m.designDynamic),
  },
  geopolitics: {
    diagrams: ['geo-chokepoint', 'geo-balance-of-power', 'geo-security-dilemma', 'geo-thucydides-trap', 'geo-deterrence-mad', 'geo-triffin-currency'],
    load: () => import('./dynamic/geopolitics').then((m) => m.geopoliticsDynamic),
  },
  vibecoding: {
    diagrams: ['vc-vibe-coding', 'vc-context-engineering', 'vc-rules-memory', 'vc-spec-driven', 'vc-agentic-loop', 'vc-mcp-protocol', 'vc-skills-progressive', 'vc-harness-eval', 'vc-multi-agent-swarm', 'vc-context-rot', 'vc-ai-slop-debt', 'vc-english-compiler'],
    load: () => import('./dynamic/vibecoding').then((m) => m.vibecodingDynamic),
  },
  frontend: {
    diagrams: [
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
    load: () => import('./dynamic/frontend').then((m) => m.frontendDynamic),
  },
};

export const DYNAMIC_INTUITION_DIAGRAMS: ReadonlySet<string> = new Set(
  Object.values(DISCIPLINES).flatMap((d) => d.diagrams)
);

const moduleCache = new Map<DisciplineId, Promise<DisciplineDynamicMap>>();
const resolvedCache = new Map<DisciplineId, DisciplineDynamicMap>();

function loadDisciplineDynamic(id: DisciplineId): Promise<DisciplineDynamicMap> {
  const inflight = moduleCache.get(id);
  if (inflight) return inflight;
  const promise = DISCIPLINES[id]
    .load()
    .then((map) => {
      resolvedCache.set(id, map);
      return map;
    })
    .catch((err) => {
      moduleCache.delete(id);
      throw err;
    });
  moduleCache.set(id, promise);
  return promise;
}

interface DynamicIntuitionCanvasProps {
  discipline: DisciplineId;
  diagram: DiagramKind;
  activePart: HighlightPart;
  accent: string;
}

function buildBackgroundCanvas(layout: CanvasLayout, reuse: HTMLCanvasElement | null): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const bg = reuse ?? document.createElement('canvas');
  bg.width = layout.pixelW;
  bg.height = layout.pixelH;
  const bctx = bg.getContext('2d');
  if (!bctx) return null;
  bctx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);
  bctx.fillStyle = '#070b14';
  bctx.fillRect(0, 0, layout.cssW, layout.cssH);
  bctx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
  bctx.lineWidth = 1;
  bctx.beginPath();
  for (let gx = 28; gx < layout.cssW; gx += 28) {
    bctx.moveTo(gx + 0.5, 0);
    bctx.lineTo(gx + 0.5, layout.cssH);
  }
  for (let gy = 28; gy < layout.cssH; gy += 28) {
    bctx.moveTo(0, gy + 0.5);
    bctx.lineTo(layout.cssW, gy + 0.5);
  }
  bctx.stroke();
  return bg;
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
  const renderOnceRef = useRef<(() => void) | null>(null);

  const key = `${discipline}:${diagram}`;
  const syncDrawer = resolvedCache.get(discipline)?.[diagram] ?? null;
  const [loaded, setLoaded] = useState<{ key: string; drawer: SceneDrawer | null }>({
    key,
    drawer: syncDrawer,
  });
  const drawer = syncDrawer ?? (loaded.key === key ? loaded.drawer : null);

  useEffect(() => {
    activePartRef.current = activePart;
    renderOnceRef.current?.();
  }, [activePart]);

  useEffect(() => {
    if (syncDrawer) return;
    let cancelled = false;
    loadDisciplineDynamic(discipline)
      .then((map) => {
        if (!cancelled) setLoaded({ key, drawer: map[diagram] ?? null });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ key, drawer: null });
      });
    return () => {
      cancelled = true;
    };
  }, [discipline, diagram, key, syncDrawer]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || !drawer) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let layout = computeCanvasLayout(360, 210, window.devicePixelRatio || 1);
    let bgCanvas: HTMLCanvasElement | null = null;
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
    let reducedMotion = Boolean(motionQuery?.matches);

    let rafId = 0;
    let lastNow = 0;
    let isVisible = typeof document !== 'undefined' ? !document.hidden : true;
    let isIntersecting = true;

    const drawCtx: DrawContext = {
      ctx,
      t: 0,
      phase: 0,
      accent,
      ...createDrawHelpers(ctx, accent, () => drawCtx.phase),
    };

    const drawFrame = () => {
      const part = activePartRef.current;
      drawCtx.phase = part === 'core' ? 0 : part === 'flow' ? 1 : 2;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (bgCanvas) {
        ctx.drawImage(bgCanvas, 0, 0);
      } else {
        ctx.fillStyle = '#070b14';
        ctx.fillRect(0, 0, layout.pixelW, layout.pixelH);
      }

      const s = layout.dpr * layout.scale;
      ctx.setTransform(s, 0, 0, s, layout.offsetX * layout.dpr, layout.offsetY * layout.dpr);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, LOGIC_W, LOGIC_H);
      ctx.clip();
      try {
        drawer(drawCtx);
      } finally {
        ctx.restore();
        resetDrawCache(ctx);
      }
    };

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const next = computeCanvasLayout(rect.width, rect.height, window.devicePixelRatio || 1);
      if (
        next.pixelW !== layout.pixelW ||
        next.pixelH !== layout.pixelH ||
        next.dpr !== layout.dpr ||
        !bgCanvas
      ) {
        layout = next;
        if (canvas.width !== layout.pixelW) canvas.width = layout.pixelW;
        if (canvas.height !== layout.pixelH) canvas.height = layout.pixelH;
        bgCanvas = buildBackgroundCanvas(layout, bgCanvas);
      } else {
        layout = next;
      }
      if (reducedMotion) drawFrame();
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastNow = 0;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (reducedMotion || !isVisible || !isIntersecting) return;
      if (lastNow > 0) {
        const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
        drawCtx.t += dt;
      }
      lastNow = now;
      drawFrame();
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || rafId || !isVisible || !isIntersecting) return;
      lastNow = 0;
      rafId = requestAnimationFrame(tick);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);
    window.addEventListener('resize', syncSize);

    const onMotionChange = (ev: MediaQueryListEvent) => {
      reducedMotion = ev.matches;
      renderOnceRef.current = reducedMotion ? drawFrame : null;
      if (reducedMotion) {
        stopLoop();
        drawFrame();
      } else {
        startLoop();
      }
    };
    motionQuery?.addEventListener?.('change', onMotionChange);

    const onVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        isIntersecting = entries[0]?.isIntersecting ?? true;
        if (isIntersecting) startLoop();
        else stopLoop();
      });
      io.observe(wrap);
    }

    renderOnceRef.current = reducedMotion ? drawFrame : null;
    drawFrame();
    if (!reducedMotion) startLoop();

    return () => {
      renderOnceRef.current = null;
      stopLoop();
      ro.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', syncSize);
      motionQuery?.removeEventListener?.('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [accent, drawer]);

  return (
    <div
      ref={wrapRef}
      className="dynamic-canvas-wrap"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="dynamic-canvas"
      />
    </div>
  );
}

export default DynamicIntuitionCanvas;
