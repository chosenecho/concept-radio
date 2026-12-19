import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as weak from '../listen-art/society/weak-ties.mjs';
import * as compression from '../listen-art/algorithms/algo-compression-huffman.mjs';
import * as delay from '../listen-art/systems/sys-delay-oscillation.mjs';

import { still } from '../listen-art/design/_sample-static.mjs';

const scenes = { weak, compression, delay };
const descriptions = {
  weak: '三个好友给出相同的信封，另一圈的熟人带来一封星标新信。',
  compression: '十颗珠子先用二十位编码，再压缩到十三位，解码后顺序不变。',
  delay: '上图向热处拧仍出冷水，下图反向调冷时热水才到。',
};
export type SampleId = keyof typeof scenes;
export function SampleCanvas({ id }: { id: SampleId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [progress, seek] = useState<number | null>(null);
  const [playing, play] = useState(false);
  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext('2d')!;
    ctx.save();
    ctx.scale(2, 2);
    if (progress === null || progress === 1) still(ctx, id);
    else scenes[id].draw(ctx, progress);
    ctx.restore();
  }, [id, progress]);
  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    let frame = requestAnimationFrame(tick);
    function tick(now: number) {
      const delta = Math.max(0, now - previous) / 9000;
      previous = now;
      seek(p => Math.min(1, (p ?? 0) + delta));
      frame = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => { if (progress === 1) play(false); }, [progress]);
  return <section className="sample-art" aria-label="静态与动态示例">
    <canvas ref={canvas} width={1280} height={800} role="img" aria-label={progress === null || progress === 1 ? descriptions[id] : scenes[id].alt} />
    <div className="sample-art__modes">
      <button type="button" aria-pressed={progress === null} onClick={() => { play(false); seek(null); }}>静态图</button>
      <button type="button" onClick={() => {
        if (progress === null || progress === 1) seek(0);
        play(!playing);
      }}>{playing ? '暂停' : progress === null ? '播放动画' : progress === 1 ? '重新播放' : '继续播放'}</button>
    </div>
    {progress !== null && <label className="sample-art__seek">动画进度 <input type="range" min="0" max="1000" value={Math.round(progress * 1000)} onChange={e => { play(false); seek(Number(e.target.value) / 1000); }} /></label>}
  </section>;
}
