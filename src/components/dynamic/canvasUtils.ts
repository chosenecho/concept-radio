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
    weight?: number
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
}

export type SceneDrawer = (dc: DrawContext) => void;
export type DisciplineDynamicMap = Record<string, SceneDrawer>;

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [56, 189, 248];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function createDrawHelpers(
  ctx: CanvasRenderingContext2D,
  accent: string
): Omit<DrawContext, 'ctx' | 't' | 'phase' | 'accent'> {
  const [ar, ag, ab] = hexToRgb(accent);
  const rgba = (a: number) => `rgba(${ar}, ${ag}, ${ab}, ${a})`;
  const gold = (a: number) => `rgba(251, 191, 36, ${a})`;
  const rose = (a: number) => `rgba(244, 63, 94, ${a})`;
  const emerald = (a: number) => `rgba(52, 211, 153, ${a})`;
  const muted = (a: number) => `rgba(148, 163, 184, ${a})`;

  const drawText = (
    text: string,
    x: number,
    y: number,
    color = '#f1f5f9',
    size = 11,
    weight = 600
  ) => {
    ctx.font = `${weight} ${size}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };

  const drawBox = (
    x: number,
    y: number,
    w: number,
    h: number,
    stroke: string,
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

  const drawPill = (text: string, x: number, y: number, color: string) => {
    ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 10, w, 20, 10);
    ctx.fill();
    ctx.stroke();
    drawText(text, x, y + 0.5, '#f8fafc', 10, 600);
  };

  const drawArrow = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    width = 1.6
  ) => {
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

  const drawGlowDot = (x: number, y: number, r: number, color: string, glow = 12) => {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  };

  return { rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawArrow, drawGlowDot };
}
