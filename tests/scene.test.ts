import { afterEach, expect, it, vi } from 'vitest';
import { mountScene } from '../src/illustrations/mount';
import { progressAt, type Scene } from '../src/illustrations/progress';
import { illustrationFor } from '../src/illustrations/registry';

vi.mock('../src/illustrations/registry', () => ({ illustrationFor: vi.fn() }));

const entry = { id: 'test', lines: [{ start: 0 }, { start: 4 }], duration: 10 };
function setup() {
  const draw = vi.fn<Scene['draw']>();
  const scene: Scene = { alt: '测试画面', beats: [], draw };
  vi.mocked(illustrationFor).mockReturnValue(async () => scene);
  const media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal('matchMedia', () => media);
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (key: number) => frames.delete(key));
  const audio = Object.assign(new EventTarget(), {
    currentTime: 2,
    readyState: 4,
    paused: false,
    seeking: false,
  });
  const panel = new EventTarget();
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    setTransform: vi.fn(),
    fillRect: vi.fn(),
  };
  const canvas = {
    isConnected: true,
    hidden: false,
    dataset: {} as Record<string, string>,
    setAttribute: vi.fn(),
    closest: () => panel,
    getContext: () => ctx,
  };
  const mount = (visible = () => true) =>
    mountScene(
      canvas as unknown as HTMLCanvasElement,
      entry,
      audio as HTMLAudioElement,
      visible,
      () => 3,
    );
  return { mount, frames, media, draw, audio, canvas, ctx, panel };
}

afterEach(() => {
  mountScene(
    null,
    entry,
    {} as HTMLAudioElement,
    () => false,
    () => 0,
  );
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('hides a partially drawn frame immediately and never retries the broken scene', async () => {
  const { mount, draw, frames, canvas, audio, media, ctx } = setup();
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  mount();
  expect(canvas.hidden).toBe(true);
  await Promise.resolve();
  expect(canvas.hidden).toBe(false);
  expect(frames.size).toBe(1);
  draw.mockImplementationOnce(() => {
    throw new Error('broken frame');
  });
  frames.values().next().value!(500);
  expect(canvas.hidden).toBe(true);
  expect(canvas.dataset.scene).toBeUndefined();
  expect(ctx.restore).toHaveBeenCalledTimes(2);
  audio.dispatchEvent(new Event('playing'));
  media.dispatchEvent(new Event('change'));
  expect(draw).toHaveBeenCalledTimes(2);
  expect(warning).toHaveBeenCalledTimes(1);
  expect(frames.size).toBe(0);
});

it('tracks media time without extrapolation and stops scheduling during pauses and stalls', async () => {
  const { mount, audio, frames, draw, ctx } = setup();
  mount();
  await Promise.resolve();
  frames.values().next().value!(5000);
  expect(draw).toHaveBeenLastCalledWith(ctx, 0.2);
  audio.dispatchEvent(new Event('waiting'));
  expect(frames.size).toBe(0);
  audio.dispatchEvent(new Event('playing'));
  expect(frames.size).toBe(1);
  audio.paused = true;
  audio.dispatchEvent(new Event('pause'));
  audio.currentTime = 7;
  audio.dispatchEvent(new Event('seeked'));
  expect(draw).toHaveBeenLastCalledWith(ctx, 0.7);
  expect(frames.size).toBe(0);
});

it('draws the saved position before metadata and waits for playable audio after a seek', async () => {
  const { mount, audio, frames, draw, ctx } = setup();
  audio.readyState = 0;
  mount();
  await Promise.resolve();
  expect(draw).toHaveBeenLastCalledWith(ctx, 0.3);
  expect(frames.size).toBe(0);
  audio.currentTime = 4;
  audio.readyState = 2;
  audio.dispatchEvent(new Event('seeked'));
  expect(draw).toHaveBeenLastCalledWith(ctx, 0.4);
  expect(frames.size).toBe(0);
  audio.readyState = 4;
  audio.dispatchEvent(new Event('playing'));
  expect(frames.size).toBe(1);
});

it('uses the cover in reduced motion, resuming at the current position only on the visual panel', async () => {
  const { mount, media, draw, canvas, frames, panel, audio, ctx } = setup();
  media.matches = true;
  let visible = true;
  mount(() => visible);
  await Promise.resolve();
  expect(draw).not.toHaveBeenCalled();
  expect(canvas.hidden).toBe(true);
  expect(frames.size).toBe(0);
  media.matches = false;
  media.dispatchEvent(new Event('change'));
  expect(frames.size).toBe(1);
  visible = false;
  panel.dispatchEvent(new Event('panelchange'));
  expect(frames.size).toBe(0);
  visible = true;
  audio.currentTime = 8;
  panel.dispatchEvent(new Event('panelchange'));
  expect(draw).toHaveBeenLastCalledWith(ctx, 0.8);
  media.matches = true;
  media.dispatchEvent(new Event('change'));
  expect(canvas.hidden).toBe(true);
  expect(frames.size).toBe(0);
});

it('ignores late scene loads after cleanup and retains the cover on a rejected import', async () => {
  const { mount, draw, canvas, frames } = setup();
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  mount()?.();
  await Promise.resolve();
  expect(draw).not.toHaveBeenCalled();
  vi.mocked(illustrationFor).mockReturnValue(async () => {
    throw new Error('missing scene');
  });
  mount();
  await Promise.resolve();
  expect(canvas.hidden).toBe(true);
  expect(frames.size).toBe(0);
  expect(warning).toHaveBeenCalledTimes(1);
});

it('interpolates valid cues and handles missing, invalid and zero-length intervals', () => {
  const scene: Scene = {
    alt: '',
    draw: vi.fn(),
    beats: [
      [9, 0.1],
      [0, NaN],
      [1, 0.6],
      [2, 1],
    ],
  };
  const episode = { duration: 10, cues: [...entry.lines, { start: 10 }] };
  expect(progressAt(scene, episode, 2)).toBeCloseTo(0.3);
  expect(progressAt(scene, episode, 7)).toBeCloseTo(0.8);
  expect(progressAt(scene, episode, 10)).toBe(1);
  expect(progressAt(scene, { duration: 0, cues: [] }, 0)).toBe(0);
  expect(progressAt(scene, episode, NaN)).toBe(0);
});
