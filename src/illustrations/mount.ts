import { illustrationFor } from './registry';
import { progressAt } from './progress';

type Entry = { id: string; duration: number; lines: { start: number }[] };
let cleanup: () => void = () => {};

export function mountScene(
  canvas: HTMLCanvasElement | null,
  entry: Entry,
  audio: HTMLAudioElement,
  visible: () => boolean,
  position: () => number,
) {
  cleanup();
  if (!canvas) return;
  const target = canvas,
    ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const episode = { cues: entry.lines, duration: entry.duration };
  let active = true,
    frame = 0,
    start = performance.now();
  target.hidden = true;
  void illustrationFor(entry.id)?.()
    .then((scene) => {
      if (!active || !target.isConnected) return;
      target.setAttribute('aria-label', scene.alt);
      target.dataset.scene = entry.id;
      const paint = (now: number) => {
        if (!active || !target.isConnected) return;
        if (!target.hidden && visible()) {
          const elapsed = audio.paused
            ? 0
            : Math.min(0.35, (now - start) / 1000);
          const time =
            (audio.readyState ? audio.currentTime : position()) +
            elapsed * audio.playbackRate;
          ctx.save();
          try {
            ctx.setTransform(1.25, 0, 0, 1.25, 0, 0);
            ctx.fillStyle = '#f9f3e6';
            ctx.fillRect(0, 0, 640, 400);
            scene.draw(
              ctx,
              Math.min(1, Math.max(0, progressAt(scene, episode, time))),
            );
          } catch (error) {
            console.warn('场景渲染失败', entry.id, error);
          } finally {
            ctx.restore();
          }
          start = now;
        }
        frame = requestAnimationFrame(paint);
      };
      target.hidden = reduced.matches;
      frame = requestAnimationFrame(paint);
    })
    .catch((error) => console.warn('保留静态图', entry.id, error));
  const onReduced = () => {
    target.hidden = reduced.matches;
    start = performance.now();
  };
  reduced.addEventListener('change', onReduced);

  cleanup = () => {
    active = false;
    cancelAnimationFrame(frame);
    reduced.removeEventListener('change', onReduced);
  };
  return cleanup;
}
