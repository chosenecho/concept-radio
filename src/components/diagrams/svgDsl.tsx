import { createElement, memo, type ReactNode } from 'react';
import type { DiagramKind, HighlightPart } from '../../types';

export type SvgTag = 'g' | 'rect' | 'circle' | 'ellipse' | 'line' | 'path' | 'polygon' | 'polyline' | 'text';

export interface SvgNodeProps {
  p?: HighlightPart;
  x?: number | string; y?: number | string; w?: number | string; h?: number | string;
  x1?: number | string; y1?: number | string; x2?: number | string; y2?: number | string;
  cx?: number | string; cy?: number | string; r?: number | string; rx?: number | string; ry?: number | string;
  d?: string; pts?: string;
  f?: string; s?: string; sw?: number | string; fo?: number | string; so?: number | string;
  o?: number | string; sd?: string; anim?: 1 | HighlightPart;
  ta?: 'm' | 'e' | 's' | string; fs?: number | string; fw?: number | string;
  lc?: string; lj?: string; tf?: string; cls?: string;
}

export type SvgNode =
  | readonly [tag: Exclude<SvgTag, 'g' | 'text'>, props: SvgNodeProps]
  | readonly [tag: 'text', props: SvgNodeProps, text: string]
  | readonly [tag: 'g', props: SvgNodeProps, children: readonly SvgNode[]];

export type SceneSpec = readonly SvgNode[];
export interface SceneStyle { dimOpacity?: number; activeWidth?: number; idleWidth?: number; }
export interface DisciplineDiagramProps { diagram: DiagramKind; activePart: HighlightPart; accent: string; }

const COLOR: Record<string, string> = { p: 'var(--text-primary)', m: 'var(--svg-muted)', b: 'var(--border)', n: 'none' };
const ANCHOR: Record<string, string> = { m: 'middle', e: 'end', s: 'start' };
const PARTS = new Set<string>(['core', 'flow', 'system']);
const PASS: ReadonlyArray<readonly [keyof SvgNodeProps, string]> = [
  ['x', 'x'], ['y', 'y'], ['w', 'width'], ['h', 'height'],
  ['x1', 'x1'], ['y1', 'y1'], ['x2', 'x2'], ['y2', 'y2'],
  ['cx', 'cx'], ['cy', 'cy'], ['r', 'r'], ['rx', 'rx'], ['ry', 'ry'],
  ['d', 'd'], ['pts', 'points'], ['fo', 'fillOpacity'], ['so', 'strokeOpacity'],
  ['fs', 'fontSize'], ['fw', 'fontWeight'], ['lc', 'strokeLinecap'], ['lj', 'strokeLinejoin'], ['tf', 'transform'],
];

function resolveColor(v: string, active: HighlightPart, accent: string, part?: HighlightPart): string {
  if (v === '$') return active === part ? accent : 'var(--svg-muted)';
  if (v[0] === '$' && PARTS.has(v.slice(1))) return active === v.slice(1) ? accent : 'var(--svg-muted)';
  return COLOR[v] ?? v;
}

function resolveWidth(v: number | string, active: HighlightPart, aw: number, iw: number, part?: HighlightPart): number | string {
  if (typeof v !== 'string' || v[0] !== '$') return v;
  const body = v.slice(1);
  if (!body) return active === part ? aw : iw;
  if (PARTS.has(body)) return active === body ? aw : iw;
  const colon = body.indexOf(':');
  const target = colon > 0 ? (body.slice(0, colon) as HighlightPart) : part;
  const [on, off] = (colon > 0 ? body.slice(colon + 1) : body).split('|');
  return Number(active === target ? on : off);
}

function resolveDash(v: string, active: HighlightPart, part?: HighlightPart): string {
  if (v[0] !== '$') return v;
  const body = v.slice(1);
  const colon = body.indexOf(':');
  const target = colon > 0 ? (body.slice(0, colon) as HighlightPart) : part;
  const [on, off = 'none'] = (colon > 0 ? body.slice(colon + 1) : body).split('|');
  return active === target ? on : off;
}

function renderNode(
  node: SvgNode,
  key: number,
  active: HighlightPart,
  accent: string,
  dim: number,
  aw: number,
  iw: number,
  parentPart?: HighlightPart,
): ReactNode {
  const [tag, raw, extra] = node;
  const part = raw.p ?? parentPart;
  const props: Record<string, string | number | undefined> = { key };

  for (const [shortKey, svgKey] of PASS) {
    const val = raw[shortKey];
    if (val !== undefined) props[svgKey] = val as string | number;
  }
  if (raw.f !== undefined) props.fill = resolveColor(raw.f, active, accent, part);
  if (raw.s !== undefined) props.stroke = resolveColor(raw.s, active, accent, part);
  if (raw.sw !== undefined) props.strokeWidth = resolveWidth(raw.sw, active, aw, iw, part);
  if (raw.sd !== undefined) props.strokeDasharray = resolveDash(raw.sd, active, part);
  if (raw.ta !== undefined) props.textAnchor = ANCHOR[raw.ta] ?? raw.ta;

  if (raw.o !== undefined) {
    props.opacity =
      raw.o === '$' ? (active === part ? 1 : dim)
        : typeof raw.o === 'string' && raw.o[0] === '$' && PARTS.has(raw.o.slice(1))
          ? (active === raw.o.slice(1) ? 1 : dim)
          : raw.o;
  } else if (raw.p !== undefined) {
    props.opacity = active === raw.p ? 1 : dim;
  }

  if (raw.anim !== undefined) {
    props.className = active === (raw.anim === 1 ? part : raw.anim) ? 'svg-flow' : '';
  } else if (raw.cls !== undefined) {
    props.className = raw.cls;
  }

  if (tag === 'text') return createElement('text', props, extra as string);
  if (tag === 'g') {
    return createElement('g', props, ...(extra as readonly SvgNode[]).map((c, i) => renderNode(c, i, active, accent, dim, aw, iw, part)));
  }
  return createElement(tag, props);
}

export interface SvgSceneProps { spec: SceneSpec; activePart: HighlightPart; accent: string; style?: SceneStyle; }

export const SvgScene = memo(function SvgScene({ spec, activePart, accent, style }: SvgSceneProps) {
  const dim = Math.max(0.72, style?.dimOpacity ?? 0.72);
  const aw = style?.activeWidth ?? 2.6;
  const iw = style?.idleWidth ?? 1.5;
  return createElement('g', null, ...spec.map((n, i) => renderNode(n, i, activePart, accent, dim, aw, iw)));
});

export function createDisciplineDiagrams(scenes: Record<string, SceneSpec>, style?: SceneStyle) {
  return memo(function DisciplineDiagram({ diagram, activePart, accent }: DisciplineDiagramProps) {
    const spec = scenes[diagram];
    return spec ? createElement(SvgScene, { spec, activePart, accent, style }) : null;
  });
}
