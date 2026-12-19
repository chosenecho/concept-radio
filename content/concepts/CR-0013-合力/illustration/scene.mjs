import {
  pen,
  ink,
  teal,
  red,
  gold,
  tau,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '受力示意。车上向右十牛顿与向左六牛顿首尾相接，余四牛顿向右。再扣去向左一牛顿阻力，净剩三牛顿。';
export const beats = [
  [1, 0.13],
  [2, 0.23],
  [3, 0.32],
  [4, 0.4],
  [5, 0.57],
  [6, 0.63],
  [7, 0.74],
  [8, 0.86],
];
export function draw(c, p) {
  const { at, dot, label, line, arrow, fade, dash, rect, t } = pen(c, p),
    { grad } = brushes(c);

  function road(y) {
    rect(
      14,
      y,
      612,
      19,
      grad(0, y, 0, y + 19, '#65887f', '#345953', ink),
      null,
      0,
      9,
    );
    for (let x = 40; x < 620; x += 47)
      line(x, y + 5, x - 5, y + 13, '#94afa0', 3);
  }
  function cart(x, y, dist, w = 128, k = 1) {
    at(
      x,
      y,
      () => {
        rect(
          -w / 2,
          -59,
          w,
          26,
          grad(0, -59, 0, -33, '#9edbc9', '#3f9a8e', '#19635d'),
          ink,
          4,
          8,
        );
        line(-w / 2 + 8, -54, w / 2 - 8, -54, '#d9fae6', 3);
        for (const s of [-1, 1])
          at(
            s * (w / 2 - 26),
            -22,
            () => {
              dot(0, 0, 21, '#183a39', ink, 2);
              dot(0, 0, 14, '#92bdb3', '#c2ddd1', 3);
              for (let i = 0; i < 3; i++) {
                const a = (tau * i) / 3;
                line(0, 0, 11 * cos(a), 11 * sin(a), ink, 4);
              }
              dot(0, 0, 5, gold, ink, 2);
            },
            dist / (22 * k),
          );
      },
      0,
      k,
    );
  }

  road(194);
  cart(280, 194, 0, 140, 1.42);
  for (const s of [-1, 1]) {
    const a = 280 + s * 104,
      b = a + s * (s === 1 ? 220 : 132),
      col = s === 1 ? teal : red;
    line(a, 131, b, 131, '#986031', 9);
    dash(() => line(a, 131, b, 131, '#ffdd87', 4));
    dot(a, 131, 7, gold, ink);
    arrow(a, 81, b, 81, col, 8);
    label((a + b) / 2, 43, s === 1 ? '10 N' : '6 N', col, 29);
  }
  fade(t(0.75, 0.81), () => {
    arrow(190, 170, 168, 170, red, 6);
    label(126, 171, '1 N', red, 23);
  });
  const start = 192,
    unit = 28,
    end = start + unit * 10;
  const back = end - 6 * unit;
  rect(
    35,
    230,
    570,
    151,
    grad(0, 230, 0, 381, '#f1dfbf', '#f4e7cc'),
    null,
    0,
    25,
  );
  arrow(start, 259, end, 259, teal, 8);
  fade(t(0.32, 0.38), () => arrow(end, 296, back, 296, red, 8));
  const loss = t(0.86, 0.93);
  fade(t(0.41, 0.47), () =>
    dash(() => {
      line(start, 271, start, 347, ink, 3);
      line(back - unit * loss, 308, back - unit * loss, 349, ink, 3);
      line(end, 273, end, 284, ink, 3);
    }),
  );

  fade(t(0.47, 0.54) - t(0.72, 0.75) + t(0.93, 0.95), () => {
    arrow(start, 348, back - unit * loss, 348, ink, 8);
    label(115, 348, '合力', ink, 24);
    label(444, 349, loss === 1 ? '3 N' : loss ? '' : '4 N', ink, 30);
  });
  fade(t(0.8, 0.85), () => arrow(back, 296, back - unit, 296, '#96391d', 7));
}
