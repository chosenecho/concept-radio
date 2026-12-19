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
  '三次等时实验。两千克小车从静止出发，合力加倍后走过两倍路程。合力不变，装货使总质量也加倍，路程回到第一组。';
export const beats = [
  [1, 0.12],
  [2, 0.18],
  [3, 0.28],
  [4, 0.39],
  [5, 0.47],
  [6, 0.56],
  [7, 0.65],
  [8, 0.77],
  [9, 0.88],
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
  function crate(x, y, k = 1) {
    at(
      x,
      y,
      () => {
        rect(
          -39,
          -58,
          78,
          58,
          grad(0, -58, 0, 0, '#ffe5a1', '#eeaa56', '#cc7538'),
          '#8c4c2c',
          4,
          6,
        );
        for (const a of [-42, -23, -10]) line(-28, a, 21, a - 3, '#b56a33', 2);
        for (const s of [-1, 1]) {
          rect(s * 27 - 5, -57, 10, 56, '#9e5933', null, 0, 2);
          dot(s * 27, -48, 2.5, paper);
        }
      },
      0,
      k,
    );
  }

  for (let j = 0; j < 3; j++) {
    const y = 104 + 132 * j;
    const start = [0.65, 0.79, 0.9][j],
      duration = [0.11, 0.077, 0.088][j];
    const u = Math.min(1, Math.max(0, (p - start) / duration));
    const dist = 148 * u * u * (j === 1 ? 2 : 1);
    const x = 129 + dist,
      k = 0.74;
    const show = j === 0 ? 1 : j === 1 ? t(0.77, 0.79) : t(0.88, 0.9);
    road(y);
    dash(() => line(129, y - 66, 129, y - 7, '#a19b83', 3));
    fade(show, () => {
      line(129, y - 15, x, y - 15, teal, 5);
      cart(x, y, dist, 128, k);
      if (j === 2) crate(x, y - 45, k);
      label(53, y - 74, j === 2 ? '4 kg' : '2 kg', ink, 23);
      const f = j === 0 ? 4 : 8;
      const split = j === 0 ? 1 - t(0.39, 0.46) : 0;
      const a = x + 58,
        b = a + 16 * (f + split);
      arrow(a, y - 35, b, y - 35, red, 7);
      label(
        (a + b) / 2,
        y - 71,
        split === 1 ? '5 N' : split ? '' : f + ' N',
        red,
        24,
      );
      if (split > 0)
        fade(split, () => {
          arrow(x - 54, y - 35, x - 70, y - 35, red, 5);
          label(30, y - 34, '1 N', red, 21);
        });
      if (j === 0 && p > 0.56)
        label(499, y - 73, (2 * u).toFixed(1) + ' s', ink, 25);
      if (u === 1)
        label(
          j === 2 ? 535 : x,
          y - (j === 2 ? 35 : 76),
          (j === 1 ? '8' : '4') + ' m/s',
          teal,
          25,
        );
    });
  }
}
