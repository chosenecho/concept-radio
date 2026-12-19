import {
  pen,
  ink,
  paper,
  red,
  gold,
  teal,
  grey,
  tau,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '两灯电压相同，工作电流分别为零点五安培和一安培。共用计时器走过十秒，等宽的能量条分别累计到三十和六十焦耳。光晕仅示意灯在工作。';
export const beats = [
  [2, 0.15],
  [4, 0.33],
  [5, 0.41],
  [6, 0.49],
  [7, 0.57],
  [8, 0.65],
  [9, 0.88],
  [10, 0.94],
];
export function draw(c, p) {
  const { at, rect, dot, trace, line, fade, label, paint, oval, t } = pen(c, p),
    { grad } = brushes(c);
  function lamp(x, y, k, b) {
    at(
      x,
      y,
      () => {
        fade(b, () => {
          const halo = c.createRadialGradient(0, 0, 0, 0, 0, 103);
          halo.addColorStop(0, '#ffb00b');
          halo.addColorStop(1, '#ffc60100');
          dot(0, 0, 103, halo);
          for (let j = -3; j <= 3; j++)
            at(0, 0, () => line(0, -73, 0, -88, gold, 6), j * 0.6);
        });
        paint(
          'M-26 72C-26 39 -60 40 -60 0A60 60 0 1 1 60 0C60 40 26 39 26 72Z',
          grad(-60, 0, 60, 0, '#d7dbcd', paper, '#e6d9b9'),
          ink,
          4,
        );
        fade(b, () =>
          paint(
            'M-24 70C-24 39 -58 40 -58 0A58 58 0 1 1 58 0C58 40 24 39 24 70Z',
            '#ffd455cd',
          ),
        );
        trace(
          (u) => [47 * cos(3.36 + u * 0.85), 47 * sin(3.36 + u * 0.85)],
          paper,
          8,
        );
        for (let side of [-1, 1]) line(side * 9, 68, side * 23, 1, ink, 4);
        trace((u) => [-23 + 46 * u, -7 * sin(u * tau * 3)], red, 5);
        rect(-20, 91, 40, 17, ink);
        for (let j = 0; j < 3; j++)
          rect(
            -30,
            63 + j * 11,
            60,
            13,
            grad(-30, 0, 30, 0, grey, paper, grey),
            ink,
            3,
            6,
          );
      },
      0,
      k,
    );
  }
  const clock = Math.min(1, Math.max(0, (p - 0.655) / 0.207));
  for (let i = 0; i < 2; i++)
    at(169 + 302 * i, 0, () => {
      oval(0, 266, 106, 13, '#203f3b25');
      lamp(0, 110, 1, 1);
      rect(-83, 211, 166, 54, grad(0, 211, 0, 265, teal, ink), ink, 4, 16);
      label(0, 239, i ? '6 V · 1 A' : '6 V · 0.5 A', paper, 25);
      const color = i ? red : teal;
      rect(-128, 300, 256, 41, paper, ink, 4, 13);
      const amount = clock * (i + 1);
      if (amount > 0)
        rect(
          -122,
          306,
          122 * amount,
          29,
          grad(0, 306, 0, 335, i ? '#ffbf66' : '#7ed5bb', color),
          null,
          0,
          8,
        );
      for (let j = 1; j < 6; j++)
        line(
          -122 + (j * 244) / 6,
          305,
          -122 + (j * 244) / 6,
          335,
          '#203f3b66',
          3,
        );
      fade(t(0.485 + i * 0.08, 0.53 + i * 0.08), () =>
        label(
          0,
          372,
          (i ? '6 W' : '3 W') +
            (clock > 0
              ? ' · ' + Math.floor(clock * 10) * 3 * (i + 1) + ' J'
              : ''),
          ink,
          28,
        ),
      );
    });
  dot(320, 111, 51, grad(284, 76, 353, 158, '#a0beba', ink), ink, 4);
  dot(320, 111, 42, paper, ink, 3);
  for (let j = 0; j < 10; j++)
    at(320, 111, () => line(0, -32, 0, -37, ink, 3), (j * tau) / 10);
  at(320, 111, () => line(0, 7, 0, -31, red, 6), tau * clock);
  dot(320, 111, 6, ink);
  label(320, 186, Math.floor(clock * 10) + ' s', ink, 26);
}
