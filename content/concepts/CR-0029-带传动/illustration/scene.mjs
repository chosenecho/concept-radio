import {
  pen,
  ink,
  teal,
  red,
  gold,
  paper,
  tau,
  cos,
  sin,
  max,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放示意。左侧电机顺时针转，未交叉的皮带带动右侧风扇同向转。末段皮带变松，主动轮的白色标记逐渐超前。';
export const beats = [
  [1, 0.1],
  [2, 0.2],
  [3, 0.29],
  [4, 0.39],
  [5, 0.49],
  [6, 0.58],
  [7, 0.7],
  [8, 0.79],
  [9, 0.9],
];

export function draw(c, p) {
  const { paint, at, t, dot, rect, line, label, trace, fade } = pen(c, p);
  const { grad } = brushes(c);

  const y = 200,
    r = 81,
    L = 298,
    left = 171,
    right = left + L,
    circ = 2 * L + tau * r;
  const input = 4 * p,
    output = input - 3.4 * max(0, p - 0.9),
    sag = 6 + 44 * t(0.79, 0.9);
  at(right, y, () => {
    for (let i = 0; i < 5; i++)
      at(
        0,
        0,
        () =>
          paint(
            'M-23 -39 C-82 -110 -62 -166 6 -164 Q70 -160 54 -131 C30 -98 25 -69 21 -42Z',
            grad(-34, -133, 45, -65, '#afe0c8', '#68b4a7', '#236662'),
            ink,
            4,
          ),
        (i * tau) / 5 + output * tau,
      );
  });
  rect(46, 299, 244, 23, '#436963', ink, 4);
  rect(83, 250, 176, 50, teal, ink, 4);
  dot(left, y, 111, grad(74, 100, 248, 284, '#96d0b8', '#277466'), ink, 4);
  for (let i = 0; i < 20; i++)
    at(left, y, () => line(0, -96, 0, -104, ink, 6), (i * tau) / 20);
  for (const [x, turn, col] of [
    [left, input, red],
    [right, output, teal],
  ]) {
    at(x, y, () => {
      dot(0, 0, r, grad(-60, -70, 63, 75, paper, col), ink, 4);
      dot(0, 0, 67, col, ink, 3);
      at(
        0,
        0,
        () => {
          line(0, -27, 0, -73, paper, 10);
          for (let i = 0; i < 3; i++)
            at(0, 0, () => dot(0, 47, 12, ink, '#ffefc0aa', 3), (i * tau) / 3);
          dot(0, 0, 25, gold, ink, 4);
          dot(0, 0, 15, ink);
          line(-7, 0, 7, 0, paper, 4);
        },
        turn * tau,
      );
    });
  }
  function belt(s) {
    s = (s + circ) % circ;
    if (s < L) return [left + s, y - r + sag * sin((Math.PI * s) / L) ** 2];
    s -= L;
    if (s < (tau * r) / 2) return [right + r * sin(s / r), y - r * cos(s / r)];
    s -= (tau * r) / 2;
    if (s < L) return [right - s, y + r];
    s -= L;
    return [left - r * sin(s / r), y + r * cos(s / r)];
  }
  trace((u) => belt(circ * u), ink, 18, 240);
  trace((u) => belt(circ * u), '#986443', 10, 240);
  for (let i = 0; i < 32; i++) {
    const s = (circ * i) / 32 + output * tau * r;
    trace(
      (u) => belt(s + u * 10),
      i % 8 ? '#fed395' : paper,
      i % 8 ? 5 : 10,
      5,
    );
  }
  fade(t(0.48, 0.53) * (1 - t(0.76, 0.8)), () => {
    line(276, 309, 364, 309, red, 9);
    line(301, 88, 339, 88, red, 9);
    label(320, 345, '拉力大', ink, 22);
    label(320, 49, '拉力小', ink, 22);
  });
  label(53, 34, '慢放', ink, 21);
  fade(t(0.9, 0.92), () => label(165, 353, '打滑', red, 24));
}
