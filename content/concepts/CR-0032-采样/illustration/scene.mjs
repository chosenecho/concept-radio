import {
  pen,
  ink,
  teal,
  red,
  gold,
  paper,
  tau,
  cos,
  lerp,
} from '../../../../src/illustrations/core/pen.mjs';
import {} from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放。橙点只记录等间隔的三个时刻，读数为零、二、一毫伏。后两个时刻之间多出一个三毫伏的波峰，三个读数仍然不变。';
export const beats = [
  [1, 0.08],
  [2, 0.16],
  [3, 0.25],
  [4, 0.36],
  [5, 0.45],
  [6, 0.56],
  [7, 0.66],
  [8, 0.73],
  [9, 0.91],
];

export function draw(c, p) {
  const { t, dot, line, arrow, label, trace, fade, dash } = pen(c, p);

  const rise = t(0.73, 0.82),
    x = (i) => 112 + i * 202,
    y = (v) => 302 - 77 * v;
  const signal = (i) => {
    if (i <= 1) return 1 - cos(Math.PI * i);
    const u = i - 1;
    const hill = u < 0.5 ? 2.5 - 0.5 * cos(tau * u) : 2 - cos(tau * u);
    return lerp(1.5 + 0.5 * cos(Math.PI * u), hill, rise);
  };
  label(91, 32, '毫伏', ink, 23);
  for (let i = 1; i <= 3; i++) {
    line(81, y(i), 567, y(i), '#dcd9c4', 3);
    label(51, y(i), i, ink, 23);
  }
  arrow(80, 304, 80, 52, ink, 4);
  arrow(80, 302, 586, 302, ink, 4);
  for (let i = 0; i < 3; i++) {
    dash(() => line(x(i), 62, x(i), 302, '#9db7ab', 3));
    label(x(i), 341, i, ink, 25);
  }
  label(576, 342, '毫秒', ink, 21);
  trace((u) => [x(2 * u), y(signal(2 * u))], teal, 8);
  const h = 2 * t(0.25, 0.53);
  fade((1 - t(0.53, 0.56)) * t(0.21, 0.25), () => {
    line(x(h), 60, x(h), 302, red, 3);
    dot(x(h), y(signal(h)), 10, gold, ink, 4);
  });
  for (const [i, v] of [0, 2, 1].entries()) {
    const k = t(0.247 + 0.14 * i, 0.267 + 0.14 * i);
    const radius = 13 + 5 * (i === 1 ? t(0.55, 0.58) * (1 - t(0.68, 0.71)) : 0);
    fade(1 - t(0.13, 0.16) + k, () => {
      dot(x(i), y(v), radius, '#ff943b', ink, 4);
      dot(x(i), y(v), 4, paper);
    });
  }
  fade(t(0.84, 0.9), () => {
    dash(() => line(x(1.5), y(3) + 13, x(1.5), 300, red, 4));
    dot(x(1.5), y(3), 12, paper, red, 5);
  });
}
