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
  '慢放示意。扬声器振膜来回推动空气，密集区和稀疏区向右传播。橙色空气团只在原位附近往复。';
export const beats = [
  [1, 0.09],
  [2, 0.13],
  [3, 0.28],
  [4, 0.43],
  [5, 0.55],
  [6, 0.68],
  [7, 0.74],
  [8, 0.85],
];
export function draw(c, p) {
  const { at, dot, label, line, arrow, dash, rect, oval, path } = pen(c, p),
    { grad } = brushes(c);

  function speaker(x, y, d, k = 1) {
    at(
      x,
      y,
      () => {
        rect(
          -113,
          -70,
          67,
          140,
          grad(0, -70, 0, 70, ink, '#64958b', ink),
          ink,
          5,
          14,
        );
        rect(
          -85,
          -112,
          30,
          224,
          grad(-85, 0, -55, 0, '#be5c24', '#ffce74', '#ad4923'),
          ink,
          5,
          12,
        );
        for (const s of [-1, 1]) line(-66, s * 41, -8, s * 126, ink, 12);
        path(
          [
            [-57 + d, -33],
            [d, -112],
            [d, 112],
            [-57 + d, 33],
            [-57 + d, -33],
          ],
          ink,
          5,
          grad(0, -100, 0, 100, '#70c3ad', '#286965', '#154540'),
        );
        oval(d, 0, 17, 114, '#387572', ink, 5);
        oval(
          d,
          0,
          11,
          45,
          grad(0, -45, 0, 45, '#ffdf8e', '#ee7431', red),
          ink,
          3,
        );
        for (const s of [-1, 1]) line(-8, s * 126, d, s * 112, '#ca6a38', 10);
      },
      0,
      k,
    );
  }

  rect(
    123,
    60,
    510,
    271,
    grad(0, 60, 0, 331, '#f1deba', '#fff9e6', '#f1deba'),
    null,
    0,
    45,
  );
  const clock =
    p < 0.13
      ? (2 * p) / 0.13
      : p < 0.43
        ? 2 + (0.5 * (p - 0.13)) / 0.3
        : p < 0.74
          ? 2.5 + (0.5 * (p - 0.43)) / 0.31
          : 3 + (4 * (p - 0.74)) / 0.26;
  const displacement = (u) => 22 * sin(tau * (clock - u / 198));
  speaker(139, 196, displacement(0));
  dash(() => line(374, 73, 374, 320, '#9a8c6b', 3));
  for (let j = 1; j <= 24; j++) {
    const x = 158 + 18 * j + displacement(j * 18);
    for (let i = -4; i <= 4; i++) {
      const focus = j === 12 && i === 0;
      dot(
        x,
        196 + i * 26,
        focus ? 11 : 5,
        focus ? '#ff962e' : teal,
        focus ? red : null,
        3,
      );
    }
  }
  arrow(195, 32, 550, 32, ink, 5);
  label(95, 364, '慢放示意', ink, 23);
  line(352, 355, 396, 355, red, 5);
  for (const x of [352, 396]) line(x, 347, x, 363, red, 4);
  dot(374 + displacement(216), 355, 10, '#ff962e', red);
}
