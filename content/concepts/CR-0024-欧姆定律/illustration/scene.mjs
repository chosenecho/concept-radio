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
  '同一只十欧电阻器的电压逐级调高，两条量程配对的表柱等比例增加。换成白炽灯后，电压翻倍时电流不到两倍，虚线标出翻倍位置。';
export const beats = [
  [3, 0.31],
  [4, 0.39],
  [5, 0.46],
  [6, 0.55],
  [7, 0.64],
  [8, 0.72],
  [9, 0.8],
  [10, 0.89],
];
export function draw(c, p) {
  const { at, rect, dot, trace, line, fade, dash, label, paint, t } = pen(c, p),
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
  const swap = t(0.73, 0.79),
    lampMode = p >= 0.76;
  const u = 1 + t(0.46, 0.51) + t(0.55, 0.6) - 2 * swap + t(0.89, 0.96);
  const current = u ** (1 - 0.42 * swap);
  rect(28, 46, 584, 308, grad(0, 46, 0, 354, '#c9d9ce', '#93b4ab'), ink, 5, 29);
  for (let a of [48, 592])
    for (let b of [66, 334]) {
      dot(a, b, 8, grey, ink, 2);
      line(a - 4, b + 3, a + 4, b - 3, ink, 2);
    }
  rect(56, 87, 186, 224, grad(56, 87, 241, 311, teal, ink), ink, 3, 20);
  fade(1 - swap, () => {
    line(69, 161, 230, 161, paper, 8);
    rect(
      86,
      134,
      126,
      54,
      grad(0, 134, 0, 188, '#cf985c', '#ffe3a0', '#a86d39'),
      ink,
      3,
      18,
    );
    for (let [x, color] of [
      [104, '#843a22'],
      [127, '#282720'],
      [150, '#282720'],
      [183, gold],
    ])
      rect(x, 135, 12, 52, color, null, 0, 3);
    label(149, 219, '10 Ω', paper, 27);
  });
  fade(swap, () => lamp(149, 155, 0.68, 0.35 + 0.6 * t(0.89, 0.96)));
  dot(149, 267, 35, grad(126, 236, 167, 298, paper, grey), ink, 4);
  at(149, 267, () => line(0, -13, 0, -30, red, 8), (u - 2) * 1.18);
  for (let i = 0; i < 2; i++) {
    const y = 152 + i * 119,
      v = i ? current : u,
      col = i ? teal : red;
    rect(269, y - 35, 310, 68, paper, ink, 3, 13);
    rect(
      278,
      y - 25,
      96 * v,
      48,
      grad(0, y - 25, 0, y + 23, i ? '#76c7ae' : '#f8a662', col),
      null,
      0,
      6,
    );
    for (let j = 1; j <= 3; j++)
      line(278 + j * 96, y + 21, 278 + j * 96, y + 29, ink, 4);
    const val = i
      ? lampMode
        ? '电流示意'
        : (v / 10).toFixed(2) + ' A'
      : lampMode
        ? '电压示意'
        : u.toFixed(1) + ' V';
    fade(1 - 4 * swap * (1 - swap), () => label(424, y - 57, val, ink, 28));
  }
  fade(swap, () => dash(() => line(470, 236, 470, 303, ink, 3)));
}
