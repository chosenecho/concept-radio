import {
  pen,
  ink,
  paper,
  teal,
  red,
  gold,
  tau,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '俯视示意。小车沿圆形跑道匀速转向。把两端速度箭头的起点对齐，从初速度尖端连向末速度尖端，变化方向先西北、后西南。';
export const beats = [
  [1, 0.08],
  [2, 0.17],
  [3, 0.23],
  [4, 0.33],
  [5, 0.39],
  [6, 0.48],
  [7, 0.56],
  [8, 0.65],
  [9, 0.77],
  [10, 0.88],
];
export function draw(c, p) {
  const { at, dot, label, line, arrow, fade, dash, rect, t } = pen(c, p),
    { grad } = brushes(c);

  const h =
    p < 0.33
      ? 3 + Math.min(1, p / 0.23)
      : p < 0.39
        ? 4
        : p < 0.48
          ? 4 + (p - 0.39) / 0.09
          : p < 0.77
            ? 5
            : 5 + Math.min(1, (p - 0.77) / 0.11);
  const a = (h * tau) / 4;
  dot(194, 200, 174, grad(0, 20, 0, 370, '#55746d', '#23484b'), ink, 4);
  dot(194, 200, 110, '#f9f3e6', ink, 4);
  dash(() => dot(194, 200, 142, null, '#c9d2b9', 3));
  const x = 194 + 142 * sin(a),
    y = 200 + 142 * cos(a);
  at(
    x,
    y,
    () => {
      rect(
        -34,
        -19,
        68,
        38,
        grad(0, -19, 0, 19, '#ffe19d', '#ff9a49', '#d0552d'),
        ink,
        3,
        11,
      );
      rect(5, -15, 13, 30, ink, null, 0, 5);
      for (const s of [-1, 1]) {
        line(-17, s * 14, -2, s * 14, ink, 3);
        dot(28, s * 9, 4, paper);
      }
    },
    -a,
  );
  arrow(
    x + 36 * cos(a),
    y - 36 * sin(a),
    x + 84 * cos(a),
    y - 84 * sin(a),
    gold,
    7,
  );
  label(194, 164, '北', ink, 24);
  arrow(173, 225, 233, 225, ink, 5);
  arrow(173, 225, 173, 181, ink, 5);
  label(252, 225, '东', ink, 22);
  const second = p >= 0.77;
  const ox = second ? 565 : 441,
    oy = 253;
  label(509, 55, second ? '后两秒' : '头两秒', ink, 27);
  const b = ((p < 0.23 ? -1 : second ? 1 : 0) * tau) / 4;
  const sx = ox + 108 * cos(b),
    sy = oy - 108 * sin(b),
    ex = ox + 108 * cos(a),
    ey = oy - 108 * sin(a);
  arrow(ox, oy, sx, sy, teal, 8);
  arrow(ox, oy, ex, ey, '#ca8b18', 6);
  dot(ox, oy, 7, ink);
  fade(second ? t(0.88, 0.91) : t(0.48, 0.53) - t(0.74, 0.77), () =>
    dash(() => {
      line(sx, sy, ex, sy, red, 4);
      if (second || p > 0.56) line(ex, sy, ex, ey, red, 4);
    }),
  );
  fade(second ? t(0.91, 0.97) : t(0.65, 0.7) - t(0.74, 0.77), () => {
    arrow(sx, sy, ex, ey, red, 8);
    label(508, 332, second ? '变化向西南' : '变化向西北', red, 25);
  });
}
