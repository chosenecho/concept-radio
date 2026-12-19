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
  '电压表跨接电池正负极，读数为一点五伏。两支表笔离开后改接亮着的灯泡两端，红接高电势，黑接低电势，读数相同。';
export const beats = [
  [6, 0.43],
  [7, 0.5],
  [8, 0.64],
  [9, 0.75],
  [10, 0.91],
];
export function draw(c, p) {
  const { at, rect, dot, trace, line, fade, label, paint, t } = pen(c, p),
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
  const move = t(0.756, 0.86),
    lift = t(0.75, 0.77) - t(0.85, 0.87),
    connect = t(0.485, 0.54);
  const y = 272 - 45 * lift - 46 * (1 - connect);
  paint('M86 272V331H47V373H430V272H477', null, ink, 11);
  paint('M86 272V331H47V373H430V272H477', null, red, 6);
  const wire = 'M211 272V331H410Q430 295 450 331H555V272H516';
  paint(wire, null, '#f9f3e6', 19);
  paint(wire, null, ink, 10);
  line(211, 302, 211, 331, ink, 10);
  c.save();
  c.translate(0, 44);
  rect(86, 260, 125, 57, grad(0, 260, 0, 317, grey, paper, grey), ink, 4);
  rect(
    86,
    260,
    51,
    57,
    grad(0, 260, 0, 317, '#9e4629', '#ffb550', red),
    ink,
    3,
  );
  label(111, 289, '+', paper, 31);
  label(178, 289, '−', ink, 31);
  lamp(493, 139, 0.84, 1);
  rect(458, 222, 70, 35, grad(458, 0, 528, 0, teal, ink), ink, 4);
  c.restore();
  const x1 = 86 + 344 * move,
    x2 = 211 + 344 * move;
  for (let j = 0; j < 2; j++) {
    const col = j ? ink : red,
      x = j ? x2 : x1;
    for (let a of [86, 430]) dot(a + j * 125, 272, 14, gold, ink, 4);
    paint(
      'M' +
        (247 + j * 108) +
        ' 113 Q' +
        (x + (j ? 80 : -64)) +
        ' 119 ' +
        x +
        ' ' +
        (y - 73),
      null,
      col,
      8,
    );
    line(x, y - 73, x, y, ink, 7);
    line(x, y - 72, x, y - 5, grey, 3);
    rect(x - 10, y - 83, 20, 58, col, ink, 3, 7);
    line(x - 16, y - 28, x + 16, y - 28, col, 7);
  }
  rect(
    203,
    26,
    195,
    106,
    grad(203, 26, 398, 132, '#ffce5c', '#dc802b'),
    ink,
    4,
    18,
  );
  rect(218, 39, 164, 60, '#dce7c9', ink, 4, 7);
  label(300, 70, connect === 1 && lift === 0 ? '1.5 V' : '— V', ink, 39);
  dot(247, 115, 10, red, ink);
  dot(355, 115, 10, ink);
}
