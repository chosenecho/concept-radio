import {
  pen,
  ink,
  gold,
  paper,
  tau,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放。左轮顺时针，右轮逆时针。相遇的两侧都向下走，虚线分度圆相切，两段金色弧线各跨一个齿距。';
export const beats = [
  [1, 0.09],
  [2, 0.15],
  [3, 0.23],
  [4, 0.34],
  [5, 0.42],
  [6, 0.52],
  [7, 0.62],
  [8, 0.69],
  [9, 0.77],
  [10, 0.86],
  [11, 0.92],
];
const moduleSize = 13;
// 20° involutes. Tooth thickness is just under half a pitch for running clearance.
function outline(n) {
  const r = (n * moduleSize) / 2,
    root = r - 1.25 * moduleSize,
    tip = r + moduleSize,
    base = r * cos(tau / 18);
  const involute = (radius) => {
    const t = Math.sqrt(Math.max(0, (radius / base) ** 2 - 1));
    return t - Math.atan(t);
  };
  const half = (radius) => (tau * 0.237) / n + involute(r) - involute(radius);
  const path = new Path2D();
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      start = Math.max(root, base);
    const point = (rad, angle) =>
      path.lineTo(rad * cos(angle), rad * sin(angle));
    point(root, a - half(start));
    for (let k = 0; k <= 8; k++) {
      const rad = start + ((tip - start) * k) / 8;
      point(rad, a - half(rad));
    }
    for (let k = 8; k >= 0; k--) {
      const rad = start + ((tip - start) * k) / 8;
      point(rad, a + half(rad));
    }
    point(root, a + half(start));
  }
  path.closePath();
  return path;
}

let tooth;
export function draw(c, p) {
  const { paint, at, t, dot, line, arrow, label, trace, fade, dash } = pen(
    c,
    p,
  );
  const { grad } = brushes(c);

  tooth ??= outline(20);
  const turn = tau * (p < 0.23 ? p * 1.7 : 0.391 + (p - 0.23) * 0.61),
    ring = t(0.59, 0.64);
  for (const side of [-1, 1]) {
    const angle = -side * turn + (side > 0 ? tau / 40 : 0),
      edge = side < 0 ? '#813b1f' : ink;
    at(320 + side * 130, 198, () => {
      const enamel =
        side < 0
          ? grad(-86, -110, 95, 113, '#ffdf99', '#f89543', '#c4521c')
          : grad(-86, -110, 95, 113, '#afe7c8', '#48af97', '#126661');
      at(0, 6, () => paint(tooth, edge), angle);
      at(
        0,
        0,
        () => {
          paint(tooth, enamel, edge, 2);
          dot(0, 0, 102, null, edge, 4);
          dot(0, 0, 97, null, '#fff8d499', 3);
          for (let i = 0; i < 5; i++)
            at(
              0,
              0,
              () =>
                paint(
                  'M-14 -39 Q0 -31 14 -39 L36 -68 Q42 -79 30 -82 Q0 -94 -30 -82 Q-42 -79 -36 -68Z',
                  '#f9f3e6',
                  edge,
                  5,
                ),
              (i * tau) / 5,
            );
          dot(0, -96, 9, paper, edge, 3);
          dot(0, 0, 29, grad(-20, -20, 20, 20, paper, gold), edge, 4);
          dot(0, 0, 16, ink);
          line(-8, 0, 8, 0, paper, 5);
        },
        angle,
      );
      fade(ring, () => {
        dash(() => dot(0, 0, 130, null, ink, 3));
        const s = angle + (side === 1 ? tau * 0.5 : 0);
        fade(t(0.68, 0.72), () => {
          trace(
            (u) => [
              130 * cos(s + (u * tau) / 20),
              130 * sin(s + (u * tau) / 20),
            ],
            ink,
            13,
          );
          trace(
            (u) => [
              130 * cos(s + (u * tau) / 20),
              130 * sin(s + (u * tau) / 20),
            ],
            '#ffe75c',
            7,
          );
          for (const a of [s, s + tau / 20])
            dot(130 * cos(a), 130 * sin(a), 6, gold, ink, 3);
        });
      });
      trace(
        (u) => [
          163 * cos(-tau / 4 + side * (0.85 - 0.85 * u)),
          163 * sin(-tau / 4 + side * (0.85 - 0.85 * u)),
        ],
        edge,
        6,
      );
      at(
        0,
        -163,
        () => paint('M-13 -11 L12 0 L-13 11Z', edge),
        side === 1 ? tau / 2 : 0,
      );
    });
  }
  fade(t(0.22, 0.27) * (1 - t(0.61, 0.65)), () => {
    for (const x of [298, 342]) {
      arrow(x, 174, x, 222, paper, 11);
      arrow(x, 174, x, 222, ink, 5);
    }
  });
  label(62, 36, '慢放', ink, 21);
}
