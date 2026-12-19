import { illustrationFor } from './registry';
import { progressAt, type Scene } from './progress';

type Entry = { id: string; duration: number; lines: { start: number }[] };
let cleanup: (() => void) | undefined;

export function mountScene(
  canvas: HTMLCanvasElement | null,
  entry: Entry,
  audio: HTMLAudioElement,
  visible: () => boolean,
  position: () => number,
) {
  cleanup?.();
  if (!canvas) return;
  const target = canvas;
  target.hidden = true;
  const load = illustrationFor(entry.id);
  if (!load) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const { signal } = listeners;
  let scene: Scene | undefined;
  let ctx: CanvasRenderingContext2D | null;
  let frame: number | undefined;
  let waiting = false;

  function cancelFrame() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
  }

  function stop() {
    if (signal.aborted) return;
    listeners.abort();
    cancelFrame();
    target.hidden = true;
    delete target.dataset.scene;
    if (cleanup === stop) cleanup = undefined;
  }

  function render() {
    cancelFrame();
    if (signal.aborted) return;
    if (!target.isConnected) return stop();
    if (reduced.matches || !visible() || !scene || !ctx) {
      target.hidden = true;
      return;
    }

    // Only reveal a complete frame. The cover stays underneath the canvas.
    try {
      const time = audio.readyState ? audio.currentTime : position();
      const episode = { cues: entry.lines, duration: entry.duration };
      ctx.save();
      try {
        ctx.setTransform(1.25, 0, 0, 1.25, 0, 0);
        ctx.fillStyle = '#f9f3e6';
        ctx.fillRect(0, 0, 640, 400);
        scene.draw(ctx, progressAt(scene, episode, time));
      } finally {
        ctx.restore();
      }
      if (target.hidden) {
        target.dataset.scene = entry.id;
        target.hidden = false;
      }
    } catch (error) {
      stop();
      console.warn('场景渲染失败', entry.id, error);
      return;
    }
    if (!audio.paused && !audio.seeking && !waiting && audio.readyState >= 3) {
      frame = requestAnimationFrame(render);
    }
  }

  function mediaChanged(event: Event) {
    if (event.type === 'waiting') waiting = true;
    if (event.type === 'playing' || event.type === 'seeked') waiting = false;
    render();
  }

  cleanup = stop;
  reduced.addEventListener('change', render, { signal });
  target
    .closest('.panel-track')
    ?.addEventListener('panelchange', render, { signal });
  for (const type of [
    'loadedmetadata',
    'playing',
    'waiting',
    'pause',
    'seeking',
    'seeked',
    'ended',
  ]) {
    audio.addEventListener(type, mediaChanged, { signal });
  }

  async function start() {
    try {
      ctx = target.getContext('2d');
      if (!ctx) return stop();
      scene = await load();
      if (signal.aborted) return;
      target.setAttribute('aria-label', scene.alt);
      render();
    } catch (error) {
      if (signal.aborted) return;
      stop();
      console.warn('保留静态图', entry.id, error);
    }
  }
  void start();
  return stop;
}
