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
  '侧视示意。两辆车同时刹停，光滑车板上的木块等速向前。另一块受向后的摩擦力，向前滑得越来越慢。';
export const beats = [
  [1, 0.1],
  [2, 0.18],
  [3, 0.28],
  [4, 0.46],
  [5, 0.58],
  [6, 0.7],
  [7, 0.81],
  [8, 0.9],
];
export function draw(c, p) {
  const { at, dot, label, line, arrow, fade, rect, t } = pen(c, p),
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

  const u = Math.min(0.58, p < 0.28 ? p : 0.28 + ((p - 0.28) * 0.3) / 0.7),
    v = Math.max(0, u - 0.28);
  // At the comparison pause both blocks are still on the deck.
  const travel =
    545 *
    (Math.min(0.28, u) + Math.min(0.08, v) - Math.min(0.08, v) ** 2 / 0.16);
  for (const [y, rough] of [
    [161, false],
    [359, true],
  ]) {
    const slip = 545 * (u - (rough ? (v * v) / 0.69 : 0));
    road(y);
    cart(195 + travel, y, travel, 326);
    if (rough)
      for (let x = 47; x < 346; x += 10)
        line(x + travel, y - 61, x + travel + 4, y - 61, ink, 3);
    crate(99 + slip, y - 61);
    label(80, y - 139, rough ? '有摩擦' : '光滑', ink, 24);
    const speed = rough ? 1 - v / 0.345 : 1;
    arrow(
      99 + slip + 47,
      y - 92,
      99 + slip + 47 + Math.max(16, 98 * speed),
      y - 92,
      teal,
      7,
    );
    if (rough)
      fade(t(0.28, 0.33), () =>
        arrow(99 + slip - 44, y - 72, 99 + slip - 107, y - 72, red, 6),
      );
    fade(t(0.28, 0.46), () => {
      line(591, y - 6, 591, y - 93, red, 7);
      dot(591, y - 106, 17, red);
      line(582, y - 106, 600, y - 106, paper, 5);
    });
  }
}
