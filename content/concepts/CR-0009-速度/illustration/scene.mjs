import {
  pen,
  ink,
  paper,
  teal,
  red,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '俯视示意。两辆小车相向匀速行驶，同样两秒各走六米。等长箭头指向相反方向，向东为正。';
export const beats = [
  [1, 0.09],
  [2, 0.15],
  [3, 0.28],
  [4, 0.36],
  [5, 0.46],
  [6, 0.58],
  [7, 0.74],
  [8, 0.86],
];
export function draw(c, p) {
  const { at, label, line, arrow, fade, dash, rect, oval, paint, path, t } =
      pen(c, p),
    { grad } = brushes(c);

  const u = Math.max(0, Math.min(1, (p - 0.36) / 0.1));
  rect(
    12,
    118,
    616,
    164,
    grad(0, 118, 0, 282, '#51726c', '#295151', '#173e3e'),
    null,
    0,
    22,
  );
  for (const y of [133, 267]) line(28, y, 612, y, '#fff0cd', 4);
  dash(() => line(320, 120, 320, 279, '#b1cec2', 4));
  label(320, 48, '东', ink, 26);
  arrow(348, 48, 404, 48, ink, 5);
  for (const s of [1, -1]) {
    const start = 320 - s * 237,
      x = start + s * u * 166,
      col = s === 1 ? teal : red;
    at(
      x,
      200,
      () => {
        for (const y of [-33, 33])
          for (const a of [-36, 36])
            rect(a - 13, y - 5, 26, 10, '#102526', null, 0, 5);
        rect(
          -60,
          -32,
          120,
          64,
          s === 1
            ? grad(0, -32, 0, 32, '#c3f5d3', '#4fc1af', '#17817c')
            : grad(0, -32, 0, 32, '#ffdd94', '#ff9647', '#c65323'),
          ink,
          4,
          21,
        );
        paint('M12 -26 L31 -22 Q41 0 31 22 L12 26 Q20 0 12 -26Z', ink);
        path(
          [
            [-36, -20],
            [-25, -23],
            [-25, 23],
            [-36, 20],
            [-36, -20],
          ],
          ink,
          3,
          ink,
        );
        for (const y of [-16, 16]) {
          oval(53, y, 5, 9, paper);
          line(-54, y - 4, -54, y + 4, red, 6);
          line(-17, Math.sign(y) * 25, 7, Math.sign(y) * 25, ink, 6);
        }
        line(-14, -14, 5, -14, paper, 3);
      },
      s === 1 ? 0 : Math.PI,
    );
    arrow(x - s * 50, 99, x + s * 50, 99, col, 7);
    if (u > 0) {
      line(start, 306, x, 306, col, 6);
      for (const a of [start, x]) line(a, 295, a, 317, col, 5);
    }
    fade(t(0.43, 0.46), () => label(start + s * 83, 343, '6 m', col, 28));
    fade(t(s === 1 ? 0.74 : 0.86, s === 1 ? 0.78 : 0.9), () =>
      label(start + s * 83, 50, s === 1 ? '+3 m/s' : '−3 m/s', col, 28),
    );
  }
  label(320, 346, (2 * u).toFixed(1) + ' s', ink, 25);
}
