import { afterEach, expect, it, vi } from 'vitest';
import { createPlayback } from '../src/player/playback';
import { createStorage } from '../src/app/storage';
import { nextAfterEnd } from '../src/player/queue';

afterEach(() => vi.unstubAllGlobals());

function setup() {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() });
  const entry = (id: string) => ({
    id,
    scriptSha256: 'v1',
    voices: [
      {
        voice: 'Serena',
        url: id + '-s',
        duration: 12,
        lines: [
          { start: 0, end: 4 },
          { start: 4, end: 12 },
        ],
      },
      {
        voice: 'Ryan',
        url: id + '-r',
        duration: 12,
        lines: [
          { start: 0, end: 10 },
          { start: 10, end: 12 },
        ],
      },
    ],
  });
  const topics = [
    { id: 'A', entries: [entry('first'), entry('second')] },
    { id: 'B', entries: [entry('first')] },
  ];
  const storage = createStorage(topics);
  const state = storage.restore()!;
  const failed = vi.fn();
  const audio = {
    src: '',
    currentSrc: '',
    paused: true,
    seeking: false,
    ended: false,
    error: null,
    currentTime: 0,
    readyState: 0,
    getAttribute() {
      return this.src;
    },
    pause() {
      this.paused = true;
    },
    play: vi.fn(async () => {
      audio.paused = false;
    }),
    onwaiting: vi.fn(),
    onplaying: vi.fn(),
    onseeked: vi.fn(),
    onended: vi.fn(),
    ontimeupdate: vi.fn(),
    onpause: vi.fn(),
  };
  const playback = createPlayback({
    topics,
    state,
    storage,
    audio,
    failed,
    render: vi.fn(),
    status: vi.fn(),
    sync: vi.fn(),
  });
  return { playback, audio, state, failed };
}

it('shares one cue position across topics, applies a new voice to unselected entries and preserves pause', () => {
  const { playback, state, audio } = setup();
  playback.start(0, 0);
  playback.seek(8);
  playback.step(1);
  playback.seek(2);
  playback.togglePlayback();
  playback.setVoice('Ryan');
  expect(audio.paused).toBe(true);
  expect(state.pos).toBe(5);
  expect(audio.currentTime).toBe(5);
  playback.start(1, 0);
  expect(audio.src).toBe('first-r');
  expect(audio.currentTime).toBe(11);
  expect(state.recent).toEqual(['1,0', '0,1']);
  expect(state.playIds).toEqual(['1,0']);
  playback.setVoice('Serena');
  expect(state.pos).toBe(8);
});

it('follows media events, samples the last position on external pause and ignores stale media', () => {
  const { playback, state, audio } = setup();
  playback.start(0, 0);
  expect(playback.media.phase).toBe('loading');
  audio.readyState = 4;
  audio.currentSrc = audio.src;
  audio.onplaying();
  expect(playback.media.phase).toBe('playing');
  audio.onwaiting();
  expect(playback.media.phase).toBe('buffering');
  audio.onplaying();
  audio.seeking = true;
  playback.seek(5);
  expect(playback.media.phase).toBe('seeking');
  audio.seeking = false;
  audio.onseeked();
  expect(playback.media.phase).toBe('playing');
  audio.currentTime = 6;
  audio.paused = true;
  audio.onpause();
  expect(playback.media.phase).toBe('paused');
  expect(state.pos).toBe(6);
  playback.step(1);
  audio.currentTime = 9;
  audio.ontimeupdate();
  expect(state.pos).toBe(0);
});

it('ignores late promise failures after switching or cancelling and retries from the failed position', async () => {
  const { playback, state, audio, failed } = setup();
  audio.play
    .mockRejectedValueOnce(Error('stale'))
    .mockRejectedValueOnce(Error('cancelled'));
  playback.start(0, 0);
  playback.step(1);
  playback.togglePlayback();
  await vi.waitFor(() => expect(audio.play).toHaveBeenCalledTimes(2));
  await Promise.resolve();
  expect(failed).not.toHaveBeenCalled();
  playback.seek(7);
  audio.play.mockRejectedValueOnce(Error('offline'));
  playback.togglePlayback();
  await vi.waitFor(() => expect(failed).toHaveBeenCalledOnce());
  expect(playback.media.phase).toBe('error');
  expect(state.pos).toBe(7);
  audio.currentTime = 0;
  playback.togglePlayback();
  expect(audio.currentTime).toBe(7);
  expect(state.playIds).toEqual(['0,0', '0,1']);
});

it('obeys each automatic advance rule and resets the completed track', () => {
  const { playback, state, audio } = setup();
  const ids = state.playIds;
  expect(nextAfterEnd(ids, '0,1', '列表循环')).toEqual([0, 0]);
  expect(nextAfterEnd(ids, '0,1', '单个循环')).toEqual([0, 1]);
  expect(nextAfterEnd(ids, '0,0', '顺序播放')).toEqual([0, 1]);
  state.mode = '顺序播放';
  playback.start(0, 1);
  playback.seek(9);
  audio.ended = true;
  audio.onended();
  expect(playback.media.active).toBe(false);
  expect(state.n).toBe(1);
  expect(state.pos).toBe(0);
  expect(state.positions.second).toMatchObject({ cue: 0, fraction: 0 });
  playback.step(1);
  expect(state.n).toBe(0);
});
