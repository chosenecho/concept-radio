import { getEpisode } from '../episodes';
import { approvedSourceId, groupEndMessage, isApprovedTail } from './completion';
import type { ResumePoint } from './types';
import {
  allTerms,
  DISCIPLINE_CATEGORIES,
  disciplineByIdMap,
  disciplines,
  getTermsByDiscipline,
  termByIdMap,
} from '../data';
import { resolveCustomPlaylistTerms } from '../library/playlists';
import type { DisciplineId, DisciplineMeta } from '../types';
import {
  DEFAULT_QUEUE_SOURCE_ID,
  EDITORIAL_SERIES,
  editorialSeriesByIdMap,
  LISTENING_SERIES,
  getEditorialSeries,
} from './editorial';
import type {
  QueueAdvanceMode,
  QueueAdvanceResult,
  QueueResolveContext,
  QueueReturnSnapshot,
  QueueSourceId,
  QueueState,
  QueueSwitchResult,
  SourceDescriptor,
  UpcomingQueueItem,
} from './types';

const VALID_CATEGORIES = new Set<string>(DISCIPLINE_CATEGORIES);
const FALLBACK_TERM_ID = EDITORIAL_SERIES[0]?.steps[0]?.termId ?? allTerms[0]?.id ?? '';

const MSG_EMPTY_STARS = '还没有收藏任何概念，可先去探索或收听并收藏';
const MSG_EMPTY_DEFAULT = '当前来源暂无可收听的概念';
const MSG_ALL_FILTERED = '当前来源的概念已全部标记掌握，可关闭「跳过已掌握」或切换其他专题';
const MSG_NO_PLAYABLE_AUDIO = '当前专题暂无预制录音且系统朗读不可用，可继续阅读图文内容或切换已录音专题';
const MSG_COMPLETED_SERIES = '精选专题已结束，可重听本专题或探索更多学科';
const MSG_COMPLETED_SCOPED = '当前队列已结束，可重听或切换其他专题';

function isQueueKey(id: string): boolean {
  return termByIdMap.has(id) || Boolean(getEpisode(id));
}

function dedupeValidTermIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    if (!seen.has(id) && isQueueKey(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

function appendUnique(list: readonly string[], item: string): string[] {
  if (list.includes(item)) return [...list];
  return [...list, item];
}

function getCustomPlaylistIdSet(ctx: QueueResolveContext): ReadonlySet<string> {
  const set = new Set<string>();
  for (let i = 0; i < ctx.customPlaylists.length; i++) {
    set.add(ctx.customPlaylists[i].id);
  }
  return set;
}

function isAudioPlayable(termId: string, ctx: QueueResolveContext): boolean {
  if (ctx.canUseSpeech === false) {
    return Boolean(getEpisode(termId)) || ctx.recordedTermIds.has(termId);
  }
  return true;
}

function isTermAllowedByMastered(
  termId: string,
  sourceId: QueueSourceId,
  ctx: QueueResolveContext,
  masteredSet: ReadonlySet<string>,
): boolean {
  if (!ctx.skipMastered || sourceId === 'preset:stars') return true;
  return !masteredSet.has(getEpisode(termId)?.termId ?? termId);
}

export function isValidQueueSourceId(
  id: string,
  customPlaylistIds?: ReadonlySet<string>,
): id is QueueSourceId {
  if (id === 'preset:l1-core' || id === 'preset:random' || id === 'preset:stars') {
    return true;
  }
  if (id.startsWith('series:')) {
    return editorialSeriesByIdMap.has(id.slice('series:'.length));
  }
  if (id.startsWith('disc:')) {
    return disciplineByIdMap.has(id.slice('disc:'.length) as DisciplineId);
  }
  if (id.startsWith('cat:')) {
    return VALID_CATEGORIES.has(id.slice('cat:'.length));
  }
  if (id.startsWith('custom:')) {
    const playlistId = id.slice('custom:'.length);
    return Boolean(customPlaylistIds && customPlaylistIds.has(playlistId));
  }
  return false;
}

export function resolveSourceDescriptor(
  sourceId: QueueSourceId,
  ctx: QueueResolveContext,
): SourceDescriptor {
  const bridgeReasons = new Map<string, string>();
  let label = '概念队列';
  let rawIds: string[] = [];
  let isEditorial = false;
  let isUserScoped = true;
  let editorialAudioProfile: 'all-recorded' | 'mixed-or-speech' | null = null;

  if (sourceId.startsWith('series:')) {
    isEditorial = true;
    isUserScoped = false;
    const seriesId = sourceId.slice('series:'.length);
    const series = getEditorialSeries(seriesId);
    if (series) {
      label = series.title;
      editorialAudioProfile = series.audioProfile;
      for (let i = 0; i < series.steps.length; i++) {
        const step = series.steps[i];
        const key = step.episodeId ?? step.termId;
        if (isQueueKey(key)) {
          bridgeReasons.set(key, step.bridgeReason);
          rawIds.push(key);
        }
      }
      rawIds = dedupeValidTermIds(rawIds);
    } else {
      label = '未知专题';
    }
  } else if (sourceId.startsWith('disc:')) {
    const discId = sourceId.slice('disc:'.length) as DisciplineId;
    const meta = disciplineByIdMap.get(discId);
    label = meta?.name ?? discId;
    rawIds = getTermsByDiscipline(discId).map((t) => t.id);
  } else if (sourceId.startsWith('cat:')) {
    const category = sourceId.slice('cat:'.length) as DisciplineMeta['category'];
    label = category;
    for (let i = 0; i < disciplines.length; i++) {
      const disc = disciplines[i];
      if (disc.category === category) {
        const terms = getTermsByDiscipline(disc.id);
        for (let j = 0; j < terms.length; j++) {
          rawIds.push(terms[j].id);
        }
      }
    }
  } else if (sourceId.startsWith('custom:')) {
    const playlistId = sourceId.slice('custom:'.length);
    const playlist = ctx.customPlaylists.find((p) => p.id === playlistId);
    if (playlist) {
      label = playlist.name;
      rawIds = resolveCustomPlaylistTerms(playlist, ctx.randomOrderIds).map((t) => t.id);
    } else {
      label = '已删除歌单';
      rawIds = [];
    }
  } else if (sourceId === 'preset:l1-core') {
    label = 'L1 核心入门';
    rawIds = allTerms.filter((t) => t.level === 1).map((t) => t.id);
  } else if (sourceId === 'preset:random') {
    label = '全库随机漫游';
    if (ctx.randomOrderIds && ctx.randomOrderIds.length > 0) {
      const ranked = dedupeValidTermIds(ctx.randomOrderIds);
      const rankedSet = new Set<string>(ranked);
      const rest = allTerms.filter((t) => !rankedSet.has(t.id)).map((t) => t.id);
      rawIds = [...ranked, ...rest];
    } else {
      rawIds = allTerms.map((t) => t.id);
    }
  } else if (sourceId === 'preset:stars') {
    label = '我的收藏';
    rawIds = dedupeValidTermIds(ctx.starredIds);
  }

  // Prefer recorded terms in default editorial all-recorded series when configured
  let candidateIds = rawIds;
  if (isEditorial && ctx.preferRecordedInDefault && editorialAudioProfile === 'all-recorded') {
    const recorded = rawIds.filter((id) => getEpisode(id) || ctx.recordedTermIds.has(id));
    if (recorded.length > 0) {
      candidateIds = recorded;
    }
  }

  if (candidateIds.length === 0) {
    return {
      label,
      termIds: [],
      isEditorial,
      isUserScoped,
      bridgeReasons,
      exhaustedReason: 'empty',
      exhaustedMessage: sourceId === 'preset:stars' ? MSG_EMPTY_STARS : MSG_EMPTY_DEFAULT,
    };
  }

  // Filter mastered terms when skipMastered is enabled (never filter preset:stars)
  let termIds = candidateIds;
  if (ctx.skipMastered && sourceId !== 'preset:stars') {
    const masteredSet = new Set<string>(ctx.masteredIds);
    termIds = candidateIds.filter((id) => !masteredSet.has(getEpisode(id)?.termId ?? id));
    if (termIds.length === 0) {
      return {
        label,
        termIds: [],
        isEditorial,
        isUserScoped,
        bridgeReasons,
        exhaustedReason: 'all-filtered',
        exhaustedMessage: MSG_ALL_FILTERED,
      };
    }
  }

  // When system speech is unavailable and source has zero recorded terms,
  // mark no-playable-audio while keeping termIds intact for reading fallback.
  if (ctx.canUseSpeech === false) {
    const hasRecorded = termIds.some((id) => getEpisode(id) || ctx.recordedTermIds.has(id));
    if (!hasRecorded) {
      return {
        label,
        termIds,
        isEditorial,
        isUserScoped,
        bridgeReasons,
        exhaustedReason: 'no-playable-audio',
        exhaustedMessage: MSG_NO_PLAYABLE_AUDIO,
      };
    }
  }

  return {
    label,
    termIds,
    isEditorial,
    isUserScoped,
    bridgeReasons,
    exhaustedReason: null,
    exhaustedMessage: null,
  };
}

export function createInitialQueueState(
  ctx: QueueResolveContext,
  saved?: Partial<QueueState>,
): QueueState {
  const customIds = getCustomPlaylistIdSet(ctx);

  if (saved && typeof saved.sourceId === 'string' && isValidQueueSourceId(saved.sourceId, customIds)) {
    const sourceId = saved.sourceId;
    const descriptor = resolveSourceDescriptor(sourceId, ctx);
    const savedQueue = Array.isArray(saved.queueTermIds)
      ? dedupeValidTermIds(saved.queueTermIds)
      : [];
    const queueTermIds = savedQueue.length > 0 ? savedQueue : descriptor.termIds;

    const currentTermId =
      typeof saved.currentTermId === 'string' && isQueueKey(saved.currentTermId)
        ? saved.currentTermId
        : queueTermIds[0] ?? FALLBACK_TERM_ID;

    // A FIFO insertion or single play may be outside the list, or correspond to
    // a later entry. Its identity is independent of the original list cursor.
    const cursorIndex = typeof saved.cursorIndex === 'number' && Number.isInteger(saved.cursorIndex)
      && saved.cursorIndex >= 0 && saved.cursorIndex < queueTermIds.length
      ? saved.cursorIndex : queueTermIds.length ? Math.max(0, queueTermIds.indexOf(currentTermId)) : -1;

    const upNextIds = Array.isArray(saved.upNextIds)
      ? dedupeValidTermIds(saved.upNextIds).filter(id => id !== currentTermId) : [];

    let singleReturnSnapshot: QueueReturnSnapshot | null = null;
    if (
      saved.singleReturnSnapshot &&
      typeof saved.singleReturnSnapshot.sourceId === 'string' &&
      isValidQueueSourceId(saved.singleReturnSnapshot.sourceId, customIds) &&
      Array.isArray(saved.singleReturnSnapshot.queueTermIds)
    ) {
      const snapQueue = dedupeValidTermIds(saved.singleReturnSnapshot.queueTermIds);
      singleReturnSnapshot = {
        resumePoint: saved.singleReturnSnapshot.resumePoint,
        sourceId: saved.singleReturnSnapshot.sourceId,
        queueTermIds: snapQueue,
        cursorIndex:
          typeof saved.singleReturnSnapshot.cursorIndex === 'number'
            ? Math.max(-1, Math.min(saved.singleReturnSnapshot.cursorIndex, snapQueue.length - 1))
            : 0,
        sourceLabel:
          saved.singleReturnSnapshot.sourceLabel ||
          resolveSourceDescriptor(saved.singleReturnSnapshot.sourceId, ctx).label,
      };
    }

    const visitedInPass = Array.isArray(saved.visitedInPass)
      ? dedupeValidTermIds(saved.visitedInPass)
      : queueTermIds.length > 0
        ? [currentTermId]
        : [];

    const derivedExhaustedReason =
      queueTermIds.length === 0 || descriptor.exhaustedReason === 'no-playable-audio'
        ? descriptor.exhaustedReason
        : null;
    const derivedExhaustedMessage = derivedExhaustedReason ? descriptor.exhaustedMessage : null;
    const exhaustedReason = saved.exhaustedReason ?? derivedExhaustedReason;
    const exhaustedMessage = saved.exhaustedMessage ?? derivedExhaustedMessage;

    return {
      sourceId,
      queueTermIds,
      cursorIndex,
      currentTermId,
      upNextIds,
      singleReturnSnapshot,
      selectionReason: saved.selectionReason || '恢复上次收听',
      exhaustedReason,
      exhaustedMessage,
      visitedInPass,
    };
  }

  // First launch uses the configured series, if available.
  const descriptor = resolveSourceDescriptor(DEFAULT_QUEUE_SOURCE_ID, ctx);
  const hasItems = descriptor.termIds.length > 0;
  const currentTermId = hasItems ? descriptor.termIds[0] : FALLBACK_TERM_ID;

  return {
    sourceId: DEFAULT_QUEUE_SOURCE_ID,
    queueTermIds: descriptor.termIds,
    cursorIndex: hasItems ? 0 : -1,
    currentTermId,
    upNextIds: [],
    singleReturnSnapshot: null,
    selectionReason: '编辑精选起点',
    exhaustedReason: descriptor.exhaustedReason,
    exhaustedMessage: descriptor.exhaustedMessage,
    visitedInPass: hasItems ? [currentTermId] : [],
  };
}

interface NextSeriesPick {
  sourceId: QueueSourceId;
  seriesTitle: string;
  descriptor: SourceDescriptor;
  cursorIndex: number;
  termId: string;
}

function findNextEditorialSeriesTerm(
  currentSeriesId: string,
  ctx: QueueResolveContext,
  visitedSet: ReadonlySet<string>,
  masteredSet: ReadonlySet<string>,
  recentSet: ReadonlySet<string>,
): NextSeriesPick | null {
  const total = EDITORIAL_SERIES.length;
  if (total <= 1) return null;

  const startIdx = EDITORIAL_SERIES.findIndex((s) => s.id === currentSeriesId);
  const preferRecordedOnly = Boolean(ctx.preferRecordedInDefault || ctx.canUseSpeech === false);

  let fallbackPick: NextSeriesPick | null = null;

  // Bounded strictly to at most 1 pass across all other editorial series
  const maxSteps = startIdx === -1 ? total : total - 1;
  for (let offset = 1; offset <= maxSteps; offset++) {
    const idx = startIdx === -1 ? offset - 1 : (startIdx + offset) % total;
    const candidateSeries = EDITORIAL_SERIES[idx];
    if (preferRecordedOnly && candidateSeries.audioProfile !== 'all-recorded') {
      continue;
    }

    const candidateSourceId: QueueSourceId = `series:${candidateSeries.id}`;
    const descriptor = resolveSourceDescriptor(candidateSourceId, ctx);
    if (descriptor.termIds.length === 0) continue;
    if (ctx.canUseSpeech === false && descriptor.exhaustedReason === 'no-playable-audio') {
      continue;
    }

    // Tier 1: pick first eligible term that is neither visited in this pass nor recently played
    for (let i = 0; i < descriptor.termIds.length; i++) {
      const termId = descriptor.termIds[i];
      if (visitedSet.has(termId)) continue;
      if (!isTermAllowedByMastered(termId, candidateSourceId, ctx, masteredSet)) continue;
      if (!isAudioPlayable(termId, ctx)) continue;

      if (!recentSet.has(termId)) {
        return {
          sourceId: candidateSourceId,
          seriesTitle: candidateSeries.title,
          descriptor,
          cursorIndex: i,
          termId,
        };
      }

      if (!fallbackPick) {
        fallbackPick = {
          sourceId: candidateSourceId,
          seriesTitle: candidateSeries.title,
          descriptor,
          cursorIndex: i,
          termId,
        };
      }
    }
  }

  // Tier 2: if all unvisited editorial terms were in recentPlayedIds, still allow 1 pass
  return fallbackPick;
}

// The interrupted recording may also be explicitly selected or enqueued.
// Consume that return exactly once, including its recording-specific clock.
function resumeInterrupted(state: QueueState, snap: QueueReturnSnapshot, upNextIds: string[]): QueueState {
  const point = snap.resumePoint!;
  return {
    ...state, sourceId: snap.sourceId, queueTermIds: snap.queueTermIds, cursorIndex: snap.cursorIndex,
    currentTermId: point.key, resumePoint: point, upNextIds, singleReturnSnapshot: null,
    selectionReason: '回到原来的位置', exhaustedReason: null, exhaustedMessage: null,
    visitedInPass: appendUnique(state.visitedInPass, point.key),
  };
}

export function advanceQueueNext(
  state: QueueState,
  ctx: QueueResolveContext,
  mode: QueueAdvanceMode,
): QueueAdvanceResult {
  const originalPoint = state.resumePoint;
  if (originalPoint) state = { ...state, resumePoint: undefined };
  const masteredSet = new Set<string>(ctx.masteredIds);
  const visitedSet = new Set<string>(state.visitedInPass);
  if (state.currentTermId) {
    visitedSet.add(state.currentTermId);
  }

  // Priority 1: User-queued "接着听" FIFO
  for (let i = 0; i < state.upNextIds.length; i++) {
    const nextId = state.upNextIds[i];
    if (!isQueueKey(nextId) || nextId === state.currentTermId) continue;
    const remainingUpNext = state.upNextIds.slice(i + 1);
    const snap = state.singleReturnSnapshot;
    if (snap?.resumePoint?.key === nextId && isValidQueueSourceId(snap.sourceId, getCustomPlaylistIdSet(ctx))) {
      return { state: resumeInterrupted(state, snap, remainingUpNext), didAdvance: true };
    }
    return {
      state: {
        ...state,
        currentTermId: nextId,
        upNextIds: remainingUpNext,
        selectionReason: '接着听',
        exhaustedReason: null,
        exhaustedMessage: null,
        visitedInPass: appendUnique(state.visitedInPass, nextId),
      },
      didAdvance: true,
    };
  }

  // Priority 2: Return to original queue after "播放这条" detour
  let effectiveSourceId: QueueSourceId = state.sourceId;
  let effectiveQueue: string[] = state.queueTermIds;
  let effectiveCursor = state.cursorIndex;
  let returningFromSingle = false;

  if (state.singleReturnSnapshot) {
    const snap = state.singleReturnSnapshot;
    const customIds = getCustomPlaylistIdSet(ctx);
    if (isValidQueueSourceId(snap.sourceId, customIds)) {
      if (snap.resumePoint && snap.resumePoint.key !== state.currentTermId && isQueueKey(snap.resumePoint.key)) {
        return { state: resumeInterrupted(state, snap, []), didAdvance: true };
      }
      effectiveSourceId = snap.sourceId;
      effectiveQueue = [...snap.queueTermIds];
      effectiveCursor = snap.cursorIndex;
      returningFromSingle = true;

      // Search from snap.cursorIndex onward for current/next unvisited eligible item
      const startIndex = Math.max(0, snap.cursorIndex);
      for (let i = startIndex; i < effectiveQueue.length; i++) {
        const termId = effectiveQueue[i];
        if (!isQueueKey(termId)) continue;
        if (visitedSet.has(termId)) continue;
        if (!isTermAllowedByMastered(termId, effectiveSourceId, ctx, masteredSet)) continue;
        if (!isAudioPlayable(termId, ctx)) continue;

        return {
          state: {
            ...state,
            sourceId: effectiveSourceId,
            queueTermIds: effectiveQueue,
            cursorIndex: i,
            currentTermId: termId,
            upNextIds: [],
            singleReturnSnapshot: null,
            selectionReason: '回到原队列',
            exhaustedReason: null,
            exhaustedMessage: null,
            visitedInPass: appendUnique(state.visitedInPass, termId),
          },
          didAdvance: true,
        };
      }
    }
  }

  // Priority 3: Next eligible item in current queueTermIds after cursorIndex (strictly 1 pass)
  if (!returningFromSingle) {
    const descriptor = resolveSourceDescriptor(effectiveSourceId, ctx);
    const startIndex = Math.max(0, effectiveCursor + 1);
    for (let i = startIndex; i < effectiveQueue.length; i++) {
      const termId = effectiveQueue[i];
      if (!isQueueKey(termId)) continue;
      if (visitedSet.has(termId)) continue;
      if (!isTermAllowedByMastered(termId, effectiveSourceId, ctx, masteredSet)) continue;
      if (!isAudioPlayable(termId, ctx)) continue;

      const bridgeReason = descriptor.bridgeReasons.get(termId);
      const selectionReason =
        bridgeReason ?? (mode === 'manual' ? '手动切到下一条' : '当前队列下一条');

      return {
        state: {
          ...state,
          cursorIndex: i,
          currentTermId: termId,
          upNextIds: [],
          singleReturnSnapshot: null,
          selectionReason,
          exhaustedReason: null,
          exhaustedMessage: null,
          visitedInPass: appendUnique(state.visitedInPass, termId),
        },
        didAdvance: true,
      };
    }
  }

  // Priority 4: ONLY if editorial series, advance to next editorial series (bounded to 1 pass)
  if (effectiveSourceId.startsWith('series:') && effectiveSourceId !== 'series:' + LISTENING_SERIES.id) {
    const currentSeriesId = effectiveSourceId.slice('series:'.length);
    const recentSet = new Set<string>(ctx.recentPlayedIds);
    const nextSeriesPick = findNextEditorialSeriesTerm(
      currentSeriesId,
      ctx,
      visitedSet,
      masteredSet,
      recentSet,
    );

    if (nextSeriesPick) {
      const bridgeReason = nextSeriesPick.descriptor.bridgeReasons.get(nextSeriesPick.termId);
      const selectionReason = bridgeReason
        ? `下一专题「${nextSeriesPick.seriesTitle}」：${bridgeReason}`
        : `进入下一专题：${nextSeriesPick.seriesTitle}`;

      return {
        state: {
          ...state,
          sourceId: nextSeriesPick.sourceId,
          queueTermIds: nextSeriesPick.descriptor.termIds,
          cursorIndex: nextSeriesPick.cursorIndex,
          currentTermId: nextSeriesPick.termId,
          upNextIds: [],
          singleReturnSnapshot: null,
          selectionReason,
          exhaustedReason: null,
          exhaustedMessage: null,
          visitedInPass: appendUnique(state.visitedInPass, nextSeriesPick.termId),
        },
        didAdvance: true,
      };
    }
  }

  // Priority 5: Exhausted — stay on current term and report clear reason
  const finalDescriptor = resolveSourceDescriptor(effectiveSourceId, ctx);
  const approved = effectiveSourceId === approvedSourceId;
  const reachedTail = approved && mode === 'natural' && !state.singleReturnSnapshot && !state.upNextIds.length &&
    isApprovedTail(effectiveQueue, effectiveCursor, state.currentTermId,
      originalPoint?.revision ?? getEpisode(state.currentTermId)?.revision);
  const exhaustedReason = finalDescriptor.exhaustedReason ?? (approved && !reachedTail ? null : 'completed');
  const endMessage = effectiveSourceId.startsWith('series:') ? MSG_COMPLETED_SERIES : MSG_COMPLETED_SCOPED;
  const exhaustedMessage = finalDescriptor.exhaustedMessage ??
    (reachedTail ? groupEndMessage : approved ? null : endMessage);

  return {
    state: {
      ...state,
      // Stay on the same recording at the last boundary, including older cuts.
      resumePoint: originalPoint && { ...originalPoint, currentTimeSec: 0, stageIndex: 0, sentenceIndex: 0 },
      sourceId: effectiveSourceId,
      queueTermIds: effectiveQueue,
      cursorIndex: effectiveCursor,
      upNextIds: [],
      singleReturnSnapshot: null,
      exhaustedReason,
      exhaustedMessage,
    },
    didAdvance: false,
  };
}

export function advanceQueuePrev(
  state: QueueState,
  ctx: QueueResolveContext,
): QueueAdvanceResult {
  if (state.resumePoint) state = { ...state, resumePoint: undefined };
  // If in a single-term detour, restore original queue snapshot cleanly
  if (state.singleReturnSnapshot) {
    const snap = state.singleReturnSnapshot;
    const customIds = getCustomPlaylistIdSet(ctx);
    if (isValidQueueSourceId(snap.sourceId, customIds) && snap.queueTermIds.length > 0) {
      const idx = Math.max(0, Math.min(snap.cursorIndex, snap.queueTermIds.length - 1));
      const termId = snap.resumePoint?.key ?? snap.queueTermIds[idx];

      if (termId && isQueueKey(termId)) {
        return {
          state: {
            ...state,
            sourceId: snap.sourceId,
            queueTermIds: [...snap.queueTermIds],
            cursorIndex: idx,
            resumePoint: snap.resumePoint,
            currentTermId: termId,
            upNextIds: state.upNextIds.filter(id => id !== termId),
            visitedInPass: state.visitedInPass.filter(id => id !== state.currentTermId),
            singleReturnSnapshot: null,
            selectionReason: '回到原队列',
            exhaustedReason: null,
            exhaustedMessage: null,
          },
          didAdvance: true,
        };
      }
    }
    return {
      state: {
        ...state,
        singleReturnSnapshot: null,
      },
      didAdvance: false,
    };
  }

  if (state.queueTermIds.length === 0) {
    return { state, didAdvance: false };
  }

  const masteredSet = new Set<string>(ctx.masteredIds);

  // If currently playing an up-next item (currentTermId != queueTermIds[cursorIndex]),
  // stepping back first returns to queueTermIds[cursorIndex].
  const startIndex =
    state.cursorIndex >= 0 &&
    state.cursorIndex < state.queueTermIds.length &&
    state.queueTermIds[state.cursorIndex] !== state.currentTermId
      ? state.cursorIndex
      : Math.min(state.cursorIndex - 1, state.queueTermIds.length - 1);

  for (let i = startIndex; i >= 0; i--) {
    const termId = state.queueTermIds[i];
    if (!isQueueKey(termId)) continue;
    if (!isTermAllowedByMastered(termId, state.sourceId, ctx, masteredSet)) continue;
    if (!isAudioPlayable(termId, ctx)) continue;

    return {
      state: {
        ...state,
        cursorIndex: i,
        currentTermId: termId,
        upNextIds: state.upNextIds.filter(id => id !== termId),
        visitedInPass: state.visitedInPass.filter(id => id !== state.currentTermId),
        selectionReason: '上一条',
        exhaustedReason: null,
        exhaustedMessage: null,
      },
      didAdvance: true,
    };
  }

  return { state, didAdvance: false };
}

export function playSingleTerm(
  state: QueueState,
  termId: string,
  ctx: QueueResolveContext,
  resumePoint?: ResumePoint,
): QueueState {
  if (!isQueueKey(termId) || termId === state.currentTermId) return state;

  const snap = state.singleReturnSnapshot;
  if (snap?.resumePoint?.key === termId && isValidQueueSourceId(snap.sourceId, getCustomPlaylistIdSet(ctx))) {
    return resumeInterrupted(state, snap, state.upNextIds.filter(id => id !== termId));
  }

  const returnSnapshot: QueueReturnSnapshot =
    state.singleReturnSnapshot ?? {
      sourceId: state.sourceId,
      queueTermIds: [...state.queueTermIds],
      cursorIndex: state.cursorIndex,
      sourceLabel: resolveSourceDescriptor(state.sourceId, ctx).label,
      ...(resumePoint ? { resumePoint } : {}),
    };

  return {
    ...state,
    currentTermId: termId,
    resumePoint: undefined,
    upNextIds: state.upNextIds.filter(key => key !== termId),
    singleReturnSnapshot: returnSnapshot,
    selectionReason: '单条播放（播完回到原队列）',
    exhaustedReason: null,
    exhaustedMessage: null,
    visitedInPass: appendUnique(state.visitedInPass, termId),
  };
}

export function enqueueUpNext(state: QueueState, termId: string): QueueState {
  if (!isQueueKey(termId) || state.currentTermId === termId) return state;
  const deduped = state.upNextIds.filter((id) => id !== termId);
  return {
    ...state,
    upNextIds: [...deduped, termId],
    exhaustedReason: state.exhaustedReason === 'completed' ? null : state.exhaustedReason,
    exhaustedMessage: state.exhaustedReason === 'completed' ? null : state.exhaustedMessage,
  };
}

export function removeUpNext(state: QueueState, termId: string): QueueState {
  if (!state.upNextIds.includes(termId)) return state;
  return {
    ...state,
    upNextIds: state.upNextIds.filter((id) => id !== termId),
  };
}

export function switchQueueSource(
  state: QueueState,
  nextSourceId: QueueSourceId,
  ctx: QueueResolveContext,
  startTermId?: string,
): QueueSwitchResult {
  const customIds = getCustomPlaylistIdSet(ctx);
  const resolvedSourceId: QueueSourceId = isValidQueueSourceId(nextSourceId, customIds)
    ? nextSourceId
    : DEFAULT_QUEUE_SOURCE_ID;

  const descriptor = resolveSourceDescriptor(resolvedSourceId, ctx);
  let queueTermIds = [...descriptor.termIds];
  let cursorIndex = -1;
  let currentTermId = state.currentTermId;
  let exhaustedReason = descriptor.exhaustedReason;
  let exhaustedMessage = descriptor.exhaustedMessage;

  if (startTermId && isQueueKey(startTermId)) {
    const foundIdx = queueTermIds.indexOf(startTermId);
    if (foundIdx >= 0) {
      cursorIndex = foundIdx;
      currentTermId = startTermId;
    } else {
      // Never drop the user's explicit pick
      queueTermIds = [startTermId, ...queueTermIds];
      cursorIndex = 0;
      currentTermId = startTermId;
      if (exhaustedReason === 'all-filtered' || exhaustedReason === 'empty') {
        exhaustedReason = null;
        exhaustedMessage = null;
      }
    }
  } else if (queueTermIds.length > 0) {
    cursorIndex = 0;
    currentTermId = queueTermIds[0];
  }

  const selectionReason =
    cursorIndex >= 0
      ? descriptor.bridgeReasons.get(currentTermId) ?? `切换到：${descriptor.label}`
      : descriptor.exhaustedMessage ?? `切换到：${descriptor.label}`;

  const nextState: QueueState = {
    sourceId: resolvedSourceId,
    queueTermIds,
    cursorIndex,
    currentTermId,
    upNextIds: state.upNextIds.filter(id => id !== currentTermId),
    singleReturnSnapshot: null,
    selectionReason,
    exhaustedReason,
    exhaustedMessage,
    visitedInPass: cursorIndex >= 0 ? [currentTermId] : [],
  };

  return {
    nextState,
    undoSnapshot: state,
  };
}

export function handleCustomPlaylistDeleted(
  state: QueueState,
  deletedPlaylistId: string,
  ctx: QueueResolveContext,
): QueueState {
  const deletedSourceId: QueueSourceId = `custom:${deletedPlaylistId}`;
  const sanitizedCtx: QueueResolveContext = {
    ...ctx,
    customPlaylists: ctx.customPlaylists.filter((p) => p.id !== deletedPlaylistId),
  };

  if (state.sourceId === deletedSourceId) {
    const { nextState } = switchQueueSource(state, DEFAULT_QUEUE_SOURCE_ID, sanitizedCtx);
    return {
      ...nextState,
      selectionReason: '原自定义歌单已删除，已切换回精选专题',
    };
  }

  if (state.singleReturnSnapshot?.sourceId === deletedSourceId) {
    return {
      ...state,
      singleReturnSnapshot: null,
    };
  }

  return state;
}

export function replayCurrentQueue(
  state: QueueState,
  ctx: QueueResolveContext,
): QueueState {
  const customIds = getCustomPlaylistIdSet(ctx);
  const sourceId: QueueSourceId = isValidQueueSourceId(state.sourceId, customIds)
    ? state.sourceId
    : DEFAULT_QUEUE_SOURCE_ID;

  const descriptor = resolveSourceDescriptor(sourceId, ctx);
  const hasItems = descriptor.termIds.length > 0;
  const currentTermId = hasItems ? descriptor.termIds[0] : state.currentTermId;

  return {
    ...state,
    sourceId,
    queueTermIds: descriptor.termIds,
    cursorIndex: hasItems ? 0 : -1,
    currentTermId,
    singleReturnSnapshot: null,
    resumePoint: undefined,
    selectionReason: '重听当前专题',
    upNextIds: state.upNextIds.filter(id => id !== currentTermId),
    exhaustedReason: descriptor.exhaustedReason,
    exhaustedMessage: descriptor.exhaustedMessage,
    visitedInPass: hasItems ? [currentTermId] : [],
  };
}

export function getUpcomingItems(
  state: QueueState,
  ctx: QueueResolveContext,
  limit = 5,
): UpcomingQueueItem[] {
  // Simulate the very same decisions used by the player, including detours.
  const items: UpcomingQueueItem[] = [];
  let previous = state;
  while (items.length < limit) {
    const { state: next, didAdvance } = advanceQueueNext(previous, ctx, 'natural');
    if (!didAdvance) break;
    const source = previous.upNextIds.includes(next.currentTermId) ? 'up-next'
      : state.sourceId !== next.sourceId ? 'next-series'
      : state.singleReturnSnapshot ? 'return-queue' : 'current-queue';
    const revision = next.resumePoint?.revision;
    items.push({ termId: next.currentTermId, source, reason: next.selectionReason,
      ...(revision && getEpisode(next.currentTermId, revision) ? { revision } : {}) });
    previous = next;
  }
  return items;
}
