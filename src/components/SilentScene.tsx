import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { illustrationFor } from '../listen-art';
import type { Scene } from '../listen-art/scene';

// Standalone silent example. No synthetic audio timings or saved listening progress.
export function SilentScene({ id }: { id: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<Scene>();
  const [failed, setFailed] = useState(false);
  const [running, setRunning] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [stillVersion, setStillVersion] = useState(0);
  const progress = useRef(running ? 0 : .78);
  const [ended, setEnded] = useState(!running);
  useLayoutEffect(() => {
    let current = true;
    illustrationFor(id)?.().then(value => {
      if (current) setScene(value);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [id]);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !scene) return;
    let frame = 0;
    let previous = performance.now();
    const paint = (now: number) => {
      if (running) progress.current = Math.min(1, progress.current + Math.min(100, now - previous) / 10000);
      previous = now;
      ctx.save();
      try {
        ctx.setTransform(1.25, 0, 0, 1.25, 0, 0);
        ctx.fillStyle = '#f9f3e6';
        ctx.fillRect(0, 0, 640, 400);
        if (ended && scene.drawStill) scene.drawStill(ctx);
        else scene.draw(ctx, progress.current);
      } catch {
        setFailed(true);
        return;
      } finally {
        ctx.restore();
      }
      if (running && progress.current < 1) frame = requestAnimationFrame(paint);
      else if (running) { setEnded(true); setRunning(false); }
    };
    paint(previous);
    return () => cancelAnimationFrame(frame);
  }, [scene, running, ended, stillVersion]);

  if (failed) return <p role="status">动画暂时无法加载，仍可阅读原文。</p>;
  if (!scene) return <p role="status" aria-live="polite">概念画面加载中…</p>;
  return (
    <>
      <canvas ref={canvas} width={800} height={500} role="img" aria-label={scene?.alt ?? '加载动画'} />
      <button type="button" className="scene-toggle" disabled={!scene} onClick={() => {
        if (ended) { progress.current = 0; setEnded(false); }
        setRunning(!running);
      }}>{running ? '暂停动画' : ended ? '重播动画' : '继续动画'}</button>
      <button type="button" className="scene-toggle" disabled={!scene} onClick={() => {
        progress.current = .78; setRunning(false); setEnded(true); setStillVersion(v => v + 1);
      }}>静态图</button>
    </>
  );
}

