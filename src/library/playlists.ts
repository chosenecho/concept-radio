import { allTerms, DISCIPLINE_CATEGORIES, disciplineByIdMap, disciplines } from '../data';
import type { DisciplineId, DisciplineMeta, TermEntry } from '../types';

export type TermLevel = 1 | 2 | 3;
export type PlaylistSortOrder = 'discipline' | 'level' | 'random';

export interface CustomPlaylist {
  id: string;
  name: string;
  disciplines: DisciplineId[];
  levels: TermLevel[];
  order: PlaylistSortOrder;
  createdAt: number;
  updatedAt: number;
}

export interface CustomPlaylistDraft {
  name: string;
  disciplines: DisciplineId[];
  levels: TermLevel[];
  order: PlaylistSortOrder;
}

export const ALL_TERM_LEVELS: readonly TermLevel[] = [1, 2, 3];
export const TERM_LEVEL_OPTIONS: ReadonlyArray<{ value: TermLevel; label: string; shortLabel: string }> = [
  { value: 1, label: 'L1 基础概念', shortLabel: 'L1 基础' },
  { value: 2, label: 'L2 核心机制', shortLabel: 'L2 机制' },
  { value: 3, label: 'L3 进阶延伸', shortLabel: 'L3 进阶' },
];

export const PLAYLIST_ORDER_OPTIONS: ReadonlyArray<{
  value: PlaylistSortOrder;
  label: string;
  desc: string;
}> = [
  { value: 'discipline', label: '按学科顺序', desc: '按已选学科依次播放，每科从易到难' },
  { value: 'level', label: '按难度从易到难', desc: '先听全部基础概念，再逐步进阶' },
  { value: 'random', label: '随机顺序', desc: '每次切入时打乱词条播放顺序' },
];

const VALID_LEVELS = new Set<number>(ALL_TERM_LEVELS);
const VALID_ORDERS = new Set<string>(['discipline', 'level', 'random']);
const VALID_CATEGORIES = new Set<string>(DISCIPLINE_CATEGORIES);
const MAX_PLAYLIST_NAME_LEN = 32;
const MAX_CUSTOM_PLAYLISTS = 50;

export const CUSTOM_PLAYLISTS_KEY = 'concept-radio-custom-playlists-v1';

const DISCIPLINES_BY_CATEGORY = new Map<DisciplineMeta['category'], DisciplineId[]>(
  DISCIPLINE_CATEGORIES.map((cat) => [
    cat,
    disciplines.filter((d) => d.category === cat).map((d) => d.id),
  ])
);

export function getDisciplineIdsByCategory(category: DisciplineMeta['category']): DisciplineId[] {
  return DISCIPLINES_BY_CATEGORY.get(category) ?? [];
}

export function createPlaylistId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `pl-${Date.now().toString(36)}-${rand}`;
}

function sanitizeDisciplineList(raw: unknown, rawCategories?: unknown): DisciplineId[] {
  const seen = new Set<DisciplineId>();
  const out: DisciplineId[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && disciplineByIdMap.has(item as DisciplineId)) {
        const id = item as DisciplineId;
        if (!seen.has(id)) {
          seen.add(id);
          out.push(id);
        }
      }
    }
  }
  if (Array.isArray(rawCategories)) {
    for (const cat of rawCategories) {
      if (typeof cat === 'string' && VALID_CATEGORIES.has(cat)) {
        for (const id of getDisciplineIdsByCategory(cat as DisciplineMeta['category'])) {
          if (!seen.has(id)) {
            seen.add(id);
            out.push(id);
          }
        }
      }
    }
  }
  return out;
}

function sanitizeLevels(raw: unknown): TermLevel[] {
  if (!Array.isArray(raw)) return [1, 2, 3];
  const seen = new Set<TermLevel>();
  const out: TermLevel[] = [];
  for (const item of raw) {
    const n = Number(item);
    if (VALID_LEVELS.has(n)) {
      const lvl = n as TermLevel;
      if (!seen.has(lvl)) {
        seen.add(lvl);
        out.push(lvl);
      }
    }
  }
  out.sort((a, b) => a - b);
  return out.length > 0 ? out : [1, 2, 3];
}

function sanitizeOrder(raw: unknown): PlaylistSortOrder {
  return typeof raw === 'string' && VALID_ORDERS.has(raw) ? (raw as PlaylistSortOrder) : 'discipline';
}

function sanitizeName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().slice(0, MAX_PLAYLIST_NAME_LEN);
  return trimmed || fallback;
}

export function parseCustomPlaylists(raw: unknown): CustomPlaylist[] {
  let data: unknown = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  const seenIds = new Set<string>();
  const out: CustomPlaylist[] = [];
  for (let i = 0; i < data.length && out.length < MAX_CUSTOM_PLAYLISTS; i++) {
    const item = data[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const rawId = typeof obj.id === 'string' ? obj.id.trim() : '';
    const id = rawId && !seenIds.has(rawId) ? rawId : createPlaylistId();
    const discs = sanitizeDisciplineList(obj.disciplines, obj.categories);
    if (discs.length === 0) continue;
    seenIds.add(id);
    const now = Date.now();
    const createdAt = typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt) ? obj.createdAt : now;
    const updatedAt = typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : createdAt;
    out.push({
      id,
      name: sanitizeName(obj.name, `自定义歌单 ${out.length + 1}`),
      disciplines: discs,
      levels: sanitizeLevels(obj.levels),
      order: sanitizeOrder(obj.order),
      createdAt,
      updatedAt,
    });
  }
  return out;
}

export function resolveCustomPlaylistTerms(
  playlist: Pick<CustomPlaylist, 'disciplines' | 'levels' | 'order'>,
  randomOrderIds?: readonly string[]
): TermEntry[] {
  const discOrder = new Map<DisciplineId, number>();
  playlist.disciplines.forEach((id, idx) => discOrder.set(id, idx));
  const levelSet = new Set<TermLevel>(playlist.levels);

  const matched = allTerms.filter(
    (t) => discOrder.has(t.discipline) && levelSet.has(t.level)
  );

  if (playlist.order === 'random' && randomOrderIds && randomOrderIds.length > 0) {
    const rank = new Map<string, number>();
    randomOrderIds.forEach((id, idx) => rank.set(id, idx));
    return [...matched].sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));
  }

  if (playlist.order === 'level') {
    return [...matched].sort((a, b) => {
      if (a.level !== b.level) return a.level - b.level;
      return (discOrder.get(a.discipline) ?? 0) - (discOrder.get(b.discipline) ?? 0);
    });
  }

  return [...matched].sort((a, b) => {
    const dDiff = (discOrder.get(a.discipline) ?? 0) - (discOrder.get(b.discipline) ?? 0);
    if (dDiff !== 0) return dDiff;
    return a.level - b.level;
  });
}

export function countCustomPlaylistTerms(
  draft: Pick<CustomPlaylist, 'disciplines' | 'levels'>
): number {
  if (draft.disciplines.length === 0 || draft.levels.length === 0) return 0;
  const discSet = new Set<DisciplineId>(draft.disciplines);
  const levelSet = new Set<TermLevel>(draft.levels);
  let count = 0;
  for (let i = 0; i < allTerms.length; i++) {
    const t = allTerms[i];
    if (discSet.has(t.discipline) && levelSet.has(t.level)) count++;
  }
  return count;
}

export function moveArrayItem<T>(list: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return [...list];
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

interface ExportPayloadV1 {
  app: 'concept-radio';
  version: 1;
  playlists: Array<{
    name: string;
    disciplines: DisciplineId[];
    levels: TermLevel[];
    order: PlaylistSortOrder;
  }>;
}

export function exportPlaylistsToText(playlists: readonly CustomPlaylist[]): string {
  const payload: ExportPayloadV1 = {
    app: 'concept-radio',
    version: 1,
    playlists: playlists.map((p) => ({
      name: p.name,
      disciplines: p.disciplines,
      levels: p.levels,
      order: p.order,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedPlaylists(text: string): {
  playlists: CustomPlaylist[];
  error?: string;
} {
  const trimmed = text.trim();
  if (!trimmed) {
    return { playlists: [], error: '请先粘贴歌单分享内容' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { playlists: [], error: '格式无法识别，请粘贴完整的歌单分享文本（JSON 格式）' };
  }

  let rawItems: unknown[];
  if (Array.isArray(parsed)) {
    rawItems = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.playlists)) {
      rawItems = obj.playlists;
    } else if (Array.isArray(obj.disciplines) || Array.isArray(obj.categories)) {
      rawItems = [obj];
    } else {
      return { playlists: [], error: '未找到有效的歌单配置，请检查粘贴内容是否完整' };
    }
  } else {
    return { playlists: [], error: '格式无法识别，请粘贴完整的歌单分享文本' };
  }

  const now = Date.now();
  const imported: CustomPlaylist[] = [];
  for (let i = 0; i < rawItems.length && imported.length < MAX_CUSTOM_PLAYLISTS; i++) {
    const item = rawItems[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const discs = sanitizeDisciplineList(obj.disciplines, obj.categories);
    if (discs.length === 0) continue;
    imported.push({
      id: createPlaylistId(),
      name: sanitizeName(obj.name, `导入歌单 ${imported.length + 1}`),
      disciplines: discs,
      levels: sanitizeLevels(obj.levels),
      order: sanitizeOrder(obj.order),
      createdAt: now + i,
      updatedAt: now + i,
    });
  }

  if (imported.length === 0) {
    return { playlists: [], error: '导入内容中没有包含有效的学科配置' };
  }

  return { playlists: imported };
}

export function summarizePlaylistScope(playlist: Pick<CustomPlaylist, 'disciplines' | 'levels'>): string {
  const discNames = playlist.disciplines
    .map((id) => disciplineByIdMap.get(id)?.name)
    .filter((n): n is string => Boolean(n));
  const discPart =
    discNames.length <= 2
      ? discNames.join('、')
      : `${discNames.slice(0, 2).join('、')} 等 ${discNames.length} 个学科`;
  const levelPart =
    playlist.levels.length === 3
      ? '全部难度'
      : playlist.levels.map((l) => `L${l}`).join('/');
  return `${discPart} · ${levelPart}`;
}
