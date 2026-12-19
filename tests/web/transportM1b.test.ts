import './fixtures/install';
import './fixtures/single';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { termByIdMap } from '../../src/data';
import { listeningTerm } from '../../src/episodes';
import { createPlaybackSessionController, resetMissingAudioCache, type AudioElementLike,
  type PlaybackSessionController, type UsePlaybackSessionOptions } from '../../src/playback';
import { selectChapter } from '../../src/playback/chapters';
import { PlayedIntervals } from '../../src/playback/playedIntervals';

const a = termByIdMap.get('elec-ohm')!;
const b = termByIdMap.get('econ-opportunity-cost')!;
const c = termByIdMap.get('econ-comparative-advantage')!;
const edited = listeningTerm(b);
const index = {
  version: 1, bytes: 3, sha256: 'a'.repeat(64), url: '/m1b-chapters/aaaaaaaaaaaaaaaa.mp3',
  chapters: [a, b, c].map((term, i) => ({
    url: term.audioUrl, key: term.id, termId: term.id, revision: '1.0.0',
    start: i * 40, end: (i + 1) * 40, sha256: 'a'.repeat(64),
  })),
};
const sessions: PlaybackSessionController[] = [];
afterEach(() => {
  sessions.splice(0).forEach(s => s.dispose());
  vi.useRealTimers();
  vi.unstubAllGlobals();
  resetMissingAudioCache();
});

function harness(patch: Partial<UsePlaybackSessionOptions> = {}) {
  const audio = {
    src: '', currentTime: 0, duration: 120, readyState: 4, playbackRate: 1, muted: false,
    volume: 1, seeking: false, paused: true, ended: false,
    played: { length: 1, start: () => 0, end: () => audio.currentTime },
    play: vi.fn(async () => { audio.paused = false; audio.onplaying?.(); }),
    pause: vi.fn(() => { audio.paused = true; }),
  } as unknown as { -readonly [K in keyof AudioElementLike]: AudioElementLike[K] };
  const opts: UsePlaybackSessionOptions = {
    term: a, nextTerm: b, chapterOrder: [a.id, b.id, c.id], disciplineName: '测试',
    rate: 1, chimeEnabled: false, announceTitle: false, loopMode: 'all',
    onPlayedInterval: vi.fn(), onNaturalEnd: vi.fn(), onPositionSnapshot: vi.fn(),
    onSkipNext: vi.fn(), onSkipPrev: vi.fn(), ...patch,
  };
  const prefetchAudio = vi.fn();
  const actions = new Map();
  const media = { setActionHandler: (key: string, handler: unknown) => actions.set(key, handler) };
  const controller = createPlaybackSessionController(opts, {
    createAudio: () => audio, prefetchAudio,
    getMediaSession: () => media as unknown as MediaSession,
    isSpeechAvailable: () => true,
  });
  sessions.push(controller);
  return { controller, audio, opts, prefetchAudio, actions };
}

function enableChapters() {
  vi.stubGlobal('location', { search: '?transport=merged' });
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(index))));
}

describe('M1b chapter transport', () => {
  it('plays one resource through natural transitions, catches up and seeks locally', async () => {
    enableChapters();
    const { controller, audio, opts, prefetchAudio, actions } = harness();
    controller.play();
    controller.play();
    await vi.waitFor(() => expect(audio.src).toBe(index.url));
    audio.onloadedmetadata?.();
    expect(controller.getState().position.durationSec).toBe(40);
    expect(prefetchAudio).not.toHaveBeenCalled();
    audio.currentTime = 86;
    audio.ontimeupdate?.();
    expect(opts.onNaturalEnd).toHaveBeenCalledTimes(1);
    controller.updateOptions({ ...opts, term: b, nextTerm: c });
    await Promise.resolve();
    expect(opts.onNaturalEnd).toHaveBeenCalledTimes(2);
    controller.updateOptions({ ...opts, term: c, nextTerm: null });
    await Promise.resolve();
    expect(controller.getState().position.currentTimeSec).toBe(6);
    expect(audio.play).toHaveBeenCalledTimes(1);
    actions.get('seekto')({ seekTime: 12 });
    expect(audio.currentTime).toBe(92);
    actions.get('pause')();
    expect(audio.paused).toBe(true);
    expect(opts.onPositionSnapshot).toHaveBeenLastCalledWith(c.id, expect.objectContaining({ currentTimeSec: 12 }));
    actions.get('play')();
    expect(audio.currentTime).toBe(92);
    audio.currentTime = 120;
    audio.ended = true;
    audio.onended?.();
    expect(opts.onNaturalEnd).toHaveBeenCalledTimes(3);
  });

  it.each([false, true])('does not restart after a frozen clock crosses chapters, ended=%s', async ended => {
    enableChapters();
    const { controller, audio, opts } = harness();
    controller.play();
    await vi.waitFor(() => expect(audio.src).toBe(index.url));
    audio.currentTime = ended ? 120 : 85;
    audio.paused = true;
    audio.ended = ended;
    if (ended) audio.ontimeupdate?.();
    else audio.onpause?.();
    controller.updateOptions({ ...opts, term: b, nextTerm: c });
    await Promise.resolve();
    controller.updateOptions({ ...opts, term: c, nextTerm: null });
    await Promise.resolve();
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(controller.getState().status).toBe(ended ? 'ended' : 'interrupted');
    expect(controller.getState().position.currentTimeSec).toBe(ended ? 40 : 5);
    expect(opts.onNaturalEnd).toHaveBeenCalledTimes(ended ? 3 : 2);
    expect(opts.onPlayedInterval).not.toHaveBeenCalled();
  });

  it('rejects a changed version, next recording or reordered queue', () => {
    const { opts } = harness();
    expect(selectChapter(index, opts)).toBe(index.chapters[0]);
    expect(selectChapter(index, { ...opts, nextTerm: edited })).toBeNull();
    expect(selectChapter(index, { ...opts, chapterOrder: [a.id, c.id, b.id] })).toBeNull();
    expect(selectChapter({ ...index, chapters: index.chapters.map(t => ({ ...t, revision: 'old' })) }, opts)).toBeNull();
  });

  it('falls back to the same local position if the next item changes', async () => {
    enableChapters();
    const { controller, audio, opts } = harness({ term: b, nextTerm: c, initialPosition: { currentTimeSec: 5 } });
    controller.play();
    await vi.waitFor(() => expect(audio.src).toBe(index.url));
    audio.onloadedmetadata?.();
    expect(audio.currentTime).toBe(45);
    controller.updateOptions({ ...opts, nextTerm: a });
    expect(audio.src).toBe(b.audioUrl);
    audio.onloadedmetadata?.();
    expect(audio.currentTime).toBe(5);
  });

  it('cancels a pending blob load and never plays after pause', async () => {
    vi.stubGlobal('location', { search: '?transport=blob' });
    const fetcher = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify(index)))
      .mockImplementationOnce((_, { signal }) => new Promise((_, reject) => {
        signal.addEventListener('abort', () => reject(new Error('cancelled')));
      }));
    vi.stubGlobal('fetch', fetcher);
    const { controller, audio } = harness();
    controller.play();
    await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
    controller.pause();
    expect(fetcher.mock.calls[1][1].signal.aborted).toBe(true);
    await Promise.resolve();
    expect(controller.getState().status).toBe('paused');
    expect(audio.play).not.toHaveBeenCalled();
  });
});

describe('M1b media evidence', () => {
  it('prefetches one next episode once and supports exact resume and external interruption', async () => {
    const { controller, audio, opts, prefetchAudio } = harness({ nextTerm: edited });
    controller.play();
    await Promise.resolve();
    expect(prefetchAudio).toHaveBeenCalledExactlyOnceWith(edited.audioUrl, expect.any(AbortSignal));
    controller.updateOptions({ ...opts, term: edited, nextTerm: null, initialPosition: { currentTimeSec: 28 } });
    audio.onloadedmetadata?.();
    expect(audio.currentTime).toBe(28);
    expect(prefetchAudio.mock.calls[0][1].aborted).toBe(true);
    audio.paused = true;
    audio.onpause?.();
    await Promise.resolve();
    expect(controller.getState().status).toBe('interrupted');
    expect(opts.onPositionSnapshot).toHaveBeenLastCalledWith(edited.episode!.episodeId,
      expect.objectContaining({ currentTimeSec: 28 }));
  });

  it('keeps a stalled recording in place and retries without changing voice', async () => {
    vi.useFakeTimers();
    const { controller, audio, opts } = harness();
    controller.play();
    await Promise.resolve();
    audio.currentTime = 14;
    audio.ontimeupdate?.();
    audio.onwaiting?.();
    await vi.advanceTimersByTimeAsync(21000);
    expect(controller.getState().status).toBe('error');
    expect(opts.onNaturalEnd).not.toHaveBeenCalled();
    controller.play();
    audio.onloadedmetadata?.();
    expect(audio.src).toBe(a.audioUrl);
    expect(audio.currentTime).toBe(14);
  });

  it('reports real ranges by recording key, excluding seek jumps, stalls and muted playback', async () => {
    vi.useFakeTimers();
    const { controller, audio, opts } = harness({ term: edited });
    controller.play();
    await Promise.resolve();
    const tick = (at: number) => {
      vi.advanceTimersByTime(500);
      audio.currentTime = at;
      audio.ontimeupdate?.();
    };
    tick(0.5);
    controller.seekToTime(12);
    tick(12.5);
    tick(13);
    audio.muted = true;
    tick(13.5);
    audio.muted = false;
    tick(14);
    tick(14);
    audio.onwaiting?.();
    vi.advanceTimersByTime(4000);
    tick(18);
    controller.pause();
    expect(opts.onPlayedInterval).toHaveBeenCalledTimes(2);
    expect(opts.onPlayedInterval).toHaveBeenLastCalledWith(edited.episode!.episodeId, edited.episode!.revision, 12.5, 13);
  });

  it('intersects played ranges at speed and leaves long sample gaps unknown', () => {
    const evidence = new PlayedIntervals();
    const report = vi.fn();
    const audio = { currentTime: 0, playbackRate: 2,
      played: { length: 2, start: (i: number) => i ? 0.7 : 0, end: (i: number) => i ? 1 : 0.4 } };
    evidence.observe(audio, 0, report);
    audio.currentTime = 1;
    evidence.observe(audio, 500, report);
    audio.currentTime = 10;
    evidence.observe(audio, 5000, report);
    expect(report.mock.calls).toEqual([[0, 0.4], [0.7, 1]]);
  });
});
