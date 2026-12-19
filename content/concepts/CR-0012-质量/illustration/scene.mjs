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
  '两次等时实验。合力相同时，载货车走过空车一半的路程。载货车合力加倍，两车并齐。';
export const beats = [
  [1, 0.1],
  [2, 0.23],
  [3, 0.28],
  [4, 0.4],
  [5, 0.56],
  [6, 0.71],
  [7, 0.78],
  [8, 0.85],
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

  const second = p >= 0.56;
  const u = Math.max(
    0,
    Math.min(1, second ? (p - 0.59) / 0.11 : (p - 0.4) / 0.135),
  );
  for (const y of [161, 359]) road(y);
  fade(1 - t(0.545, 0.56) + t(0.56, 0.58), () => {
    for (const [y, loaded] of [
      [161, false],
      [359, true],
    ]) {
      const dist = 302 * u * u * (loaded && !second ? 0.5 : 1);
      const x = 94 + dist;
      dash(() => line(94, y - 69, 94, y - 5, '#8ea59c', 4));
      line(94, y - 21, x, y - 21, teal, 6);
      cart(x, y, dist);
      if (loaded)
        fade(t(0.28, 0.36), () => crate(x, y - 61 - 17 * (1 - t(0.28, 0.36))));
      fade(loaded ? 1 - t(0.27, 0.29) + t(0.36, 0.38) : 1, () =>
        label(
          x,
          y - (loaded ? 141 : 94),
          loaded && p >= 0.36 ? '4 kg' : '2 kg',
          ink,
          26,
        ),
      );
      const f = loaded && second ? 2 : 1;
      arrow(x + 71, y - 48, x + 71 + 77 * f, y - 48, red, 7);
      label(x + 71 + 38 * f, y - 85, f === 2 ? '双倍合力' : '合力', red, 24);
    }
  });
}
