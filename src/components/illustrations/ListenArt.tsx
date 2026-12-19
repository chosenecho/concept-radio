import { useEffect, useRef, useState } from 'react';
import type { Episode } from '../../types';
import { illustrationFor } from '../../listen-art';
import { progressAt, type Scene } from '../../listen-art/scene';
import '../../styles/listen-art.css';

interface ArtProps {
  episode: Episode;
  seconds: number;
  running: boolean;
  rate: number;
}

export function ListenArt({ episode, seconds, running, rate }: ArtProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<Scene>();
  const load = illustrationFor(episode.episodeId);
  useEffect(() => {
    let active = true;
    // Missing artwork must not interrupt audio or hide the plain transcript.
    load?.().then(value => {
      if (active && value.alt && Array.isArray(value.beats) && typeof value.draw === 'function') {
        setScene(value);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [load]);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!scene || !ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    let frame = 0;
    function paint(now: number) {
      if (!ctx || !scene) return;
      // Interpolate between timeupdate events, without animating through a stall.
      const elapsed = running ? Math.min(.35, (now - start) / 1000) : 0;
      const time = seconds + elapsed * rate;
      ctx.save();
      try {
        ctx.setTransform(1.25, 0, 0, 1.25, 0, 0);
        ctx.fillStyle = '#f9f3e6';
        ctx.fillRect(0, 0, 640, 400);
        scene.draw(ctx, reduced.matches ? .78 : progressAt(scene, episode, time));
      } catch {
        setScene(undefined);
        return;
      } finally {
        ctx.restore();
      }
      if (running && !reduced.matches && elapsed < .35) frame = requestAnimationFrame(paint);
    }
    const redraw = () => { cancelAnimationFrame(frame); paint(performance.now()); };
    redraw();
    reduced.addEventListener('change', redraw);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', redraw);
    };
  }, [scene, episode, seconds, running, rate]);

  return scene ? (
    <div className="listen-art">
      <canvas ref={canvas} width={800} height={500} role="img" aria-label={scene.alt} />
    </div>
  ) : null;
}
