import {
  pen,
  ink,
  teal,
  red,
  tau,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放后定格。沿声波传播方向量相邻密集区中心，三个中心之间有两个等长间隔，全长两米，每段一米。';
export const beats = [
  [1, 0.09],
  [2, 0.17],
  [3, 0.32],
  [4, 0.51],
  [5, 0.62],
  [6, 0.73],
  [7, 0.9],
];
export function draw(c, p) {
  const { dot, label, line, arrow, fade, rect, t } = pen(c, p),
    { grad } = brushes(c);

  const shift = p < 0.32 ? 220 * (p / 0.32 - 1) : 0;
  rect(
    14,
    75,
    612,
    220,
    grad(0, 75, 0, 295, '#e5d0ab', '#fff5dd', '#ead0a7'),
    null,
    0,
    36,
  );
  const scan = 100 + 220 * t(0.32, 0.55) + 220 * t(0.73, 0.85);
  fade(t(0.29, 0.33), () =>
    rect(scan - 19, 78, 38, 214, '#ffc568', null, 0, 18),
  );
  for (let i = -12; i <= 44; i++) {
    const u = (i * 220) / 14;
    const x = 100 + u - 24 * sin((tau * (u - shift)) / 220);
    if (x < 30 || x > 610) continue;
    for (let j = -4; j <= 4; j++) {
      dot(
        x,
        185 + 23 * j,
        5.8,
        Math.abs(x - scan) < 18 && p > 0.32 ? red : teal,
      );
    }
  }
  for (const [a, b, col] of [
    [100, 320, red],
    [320, 540, teal],
  ]) {
    const end = Math.min(scan, b);
    if (end <= a) continue;
    line(a, 58, end, 58, col, 7);
    for (const x of [a, end]) line(x, 45, x, 71, col, 6);
    if (end === b) label(a + 110, 27, p > 0.9 ? '1 m' : '一个波长', col, 25);
  }
  fade(1 - t(0.25, 0.32), () => {
    arrow(90, 39, 554, 39, ink, 6);
    label(320, 344, '慢放示意', ink, 24);
  });
  fade(t(0.32, 0.38) - t(0.7, 0.73), () =>
    label(320, 340, '同一时刻', ink, 24),
  );
  fade(t(0.8, 0.86), () => {
    line(100, 321, 540, 321, ink, 5);
    for (const x of [100, 540]) line(x, 306, x, 336, ink, 5);
    label(320, 360, '2 m', ink, 30);
  });
}
