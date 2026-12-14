export interface DrawContext {
  ctx: CanvasRenderingContext2D;
  t: number;
  phase: 0 | 1 | 2;
  accent: string;
  rgba: (alpha: number) => string;
  gold: (alpha: number) => string;
  rose: (alpha: number) => string;
  emerald: (alpha: number) => string;
  muted: (alpha: number) => string;
  drawText: (
    text: string,
    x: number,
    y: number,
    color?: string,
    size?: number,
    weight?: number,
    align?: CanvasTextAlign
  ) => void;
  drawBox: (
    x: number,
    y: number,
    w: number,
    h: number,
    stroke: string,
    fill?: string,
    r?: number
  ) => void;
  drawPill: (text: string, x: number, y: number, color: string) => void;
  drawArrow: (x1: number, y1: number, x2: number, y2: number, color: string, width?: number) => void;
  drawGlowDot: (x: number, y: number, r: number, color: string, glow?: number) => void;
  line: (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    stroke: string,
    width?: number,
    dash?: number[]
  ) => void;
  poly: (
    pts: readonly (readonly [number, number])[],
    stroke?: string,
    width?: number,
    fill?: string,
    close?: boolean,
    dash?: number[]
  ) => void;
  circle: (
    x: number,
    y: number,
    r: number,
    fill?: string,
    stroke?: string,
    width?: number
  ) => void;
  bar: (
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    r?: number,
    stroke?: string
  ) => void;
  caption: (text: string, color?: string, y?: number) => void;
  pick: <T>(a: T, b: T, c: T) => T;
}

export type SceneDrawer = (dc: DrawContext) => void;
export type DisciplineDynamicMap = Record<string, SceneDrawer>;

export interface CanvasLayout {
  cssW: number;
  cssH: number;
  dpr: number;
  pixelW: number;
  pixelH: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export const LOGIC_W = 360;
export const LOGIC_H = 190;

const HEX6 = /^[0-9a-fA-F]{6}$/;
const HEX3 = /^[0-9a-fA-F]{3}$/;
const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
const TAU = Math.PI * 2;
const cacheResetters = new WeakMap<CanvasRenderingContext2D, () => void>();

export function resetDrawCache(ctx: CanvasRenderingContext2D): void {
  cacheResetters.get(ctx)?.();
}

export function hexToRgb(hex: string): [number, number, number] {
  if (typeof hex !== 'string') return [56, 189, 248];
  const clean = hex.trim().replace(/^#/, '');
  if (HEX6.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  if (HEX3.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  return [56, 189, 248];
}

export function computeCanvasLayout(rawW: number, rawH: number, rawDpr: number): CanvasLayout {
  const safeW = Number.isFinite(rawW) && rawW > 0 ? rawW : LOGIC_W;
  const safeH = Number.isFinite(rawH) && rawH > 0 ? rawH : 210;
  const cssW = Math.min(Math.max(1, safeW), 1200);
  const cssH = Math.min(Math.max(1, safeH), 600);
  const dpr = Number.isFinite(rawDpr) && rawDpr > 0 ? Math.min(Math.max(1, rawDpr), 2) : 1;
  const pixelW = Math.max(1, Math.round(cssW * dpr));
  const pixelH = Math.max(1, Math.round(cssH * dpr));
  const scale = Math.min(cssW / LOGIC_W, cssH / LOGIC_H);
  const offsetX = Math.max(0, (cssW - LOGIC_W * scale) / 2);
  const offsetY = Math.max(0, (cssH - LOGIC_H * scale) / 2);
  return { cssW, cssH, dpr, pixelW, pixelH, scale, offsetX, offsetY };
}

function makeColorCache(rgb: string): (alpha: number) => string {
  const cache = new Map<number, string>();
  return (a: number): string => {
    const clamped = Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 1;
    const q = Math.round(clamped * 100);
    let s = cache.get(q);
    if (s === undefined) {
      s = `rgba(${rgb}, ${q / 100})`;
      cache.set(q, s);
    }
    return s;
  };
}

export function createDrawHelpers(
  ctx: CanvasRenderingContext2D,
  accent: string,
  getPhase: () => 0 | 1 | 2 = () => 0
): Omit<DrawContext, 'ctx' | 't' | 'phase' | 'accent'> {
  const [ar, ag, ab] = hexToRgb(accent);
  const rgba = makeColorCache(`${ar}, ${ag}, ${ab}`);
  const gold = makeColorCache('251, 191, 36');
  const rose = makeColorCache('244, 63, 94');
  const emerald = makeColorCache('52, 211, 153');
  const muted = makeColorCache('148, 163, 184');

  let curFont = '';
  let curAlign: CanvasTextAlign | '' = '';
  let curBase: CanvasTextBaseline | '' = '';
  const textWidthCache = new Map<string, number>();

  cacheResetters.set(ctx, () => {
    curFont = '';
    curAlign = '';
    curBase = '';
  });

  const setFont = (size: number, weight: number) => {
    const f = `${weight} ${size}px ${FONT_FAMILY}`;
    if (curFont !== f) {
      ctx.font = f;
      curFont = f;
    }
  };

  const setTextLayout = (align: CanvasTextAlign, base: CanvasTextBaseline) => {
    if (curAlign !== align) {
      ctx.textAlign = align;
      curAlign = align;
    }
    if (curBase !== base) {
      ctx.textBaseline = base;
      curBase = base;
    }
  };

  const drawText: DrawContext['drawText'] = (
    text,
    x,
    y,
    color = '#f1f5f9',
    size = 11,
    weight = 600,
    align = 'center'
  ) => {
    setFont(size, weight);
    setTextLayout(align, 'middle');
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };

  const drawBox: DrawContext['drawBox'] = (
    x,
    y,
    w,
    h,
    stroke,
    fill = 'rgba(15, 23, 42, 0.85)',
    r = 7
  ) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };

  const drawPill: DrawContext['drawPill'] = (text, x, y, color) => {
    let tw = textWidthCache.get(text);
    if (tw === undefined) {
      setFont(10, 600);
      tw = ctx.measureText(text).width;
      if (textWidthCache.size >= 256) textWidthCache.clear();
      textWidthCache.set(text, tw);
    }
    const w = tw + 16;
    ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 10, w, 20, 10);
    ctx.fill();
    ctx.stroke();
    drawText(text, x, y + 0.5, '#f8fafc', 10, 600);
  };

  const drawArrow: DrawContext['drawArrow'] = (x1, y1, x2, y2, color, width = 1.6) => {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const head = 6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  const drawGlowDot: DrawContext['drawGlowDot'] = (x, y, r, color) => {
    const prevAlpha = ctx.globalAlpha;
    ctx.fillStyle = color;
    ctx.globalAlpha = prevAlpha * 0.22;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.2, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = prevAlpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };

  const line: DrawContext['line'] = (x1, y1, x2, y2, stroke, width = 1.4, dash) => {
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
    if (dash) ctx.setLineDash([]);
  };

  const poly: DrawContext['poly'] = (pts, stroke, width = 1.5, fill, close = false, dash) => {
    if (!pts.length) return;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    if (dash) ctx.setLineDash([]);
  };

  const circle: DrawContext['circle'] = (x, y, r, fill, stroke, width = 1.4) => {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0, r), 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  };

  const bar: DrawContext['bar'] = (x, y, w, h, fill, r = 0, stroke) => {
    ctx.beginPath();
    if (r > 0) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  };

  const caption: DrawContext['caption'] = (text, color = muted(0.88), y = 176) => {
    drawText(text, 180, y, color, 10, 600);
  };

  const pick: DrawContext['pick'] = (a, b, c) => {
    const p = getPhase();
    return p === 0 ? a : p === 1 ? b : c;
  };

  return {
    rgba,
    gold,
    rose,
    emerald,
    muted,
    drawText,
    drawBox,
    drawPill,
    drawArrow,
    drawGlowDot,
    line,
    poly,
    circle,
    bar,
    caption,
    pick,
  };
}
