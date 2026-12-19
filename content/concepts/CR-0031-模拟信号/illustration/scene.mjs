import {
  pen,
  ink,
  teal,
  red,
  gold,
  paper,
  tau,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '麦克风剖面示意，位移放大、时间放慢。左侧振膜随声压来回弯曲，背板不动。右侧记录输出电压，振幅加倍后周期不变。';
export const beats = [
  [1, 0.08],
  [2, 0.16],
  [3, 0.25],
  [4, 0.35],
  [5, 0.43],
  [6, 0.51],
  [7, 0.6],
  [8, 0.69],
  [9, 0.79],
  [10, 0.89],
];

export function draw(c, p) {
  const { at, dot, rect, path, line, label, trace } = pen(c, p);
  const { grad } = brushes(c);

  const u = p * 10,
    gain = (q) => 1 + Math.max(0, Math.min(1, (q - 7.9) / 0.5));
  const wave = (q) => gain(q) * sin(tau * q);
  const bend = 17 * wave(u),
    slab = 212;
  label(146, 37, '慢放 · 位移放大', ink, 21);
  for (let i = 0; i < 7; i++) {
    const a = 18 + 20 * i;
    for (let k = 0; k < 9; k++)
      dot(
        a + (i / 6) * bend * sin((Math.PI * (6 + 22 * k)) / 188),
        111 + 22 * k,
        3.6,
        '#5f9f98',
      );
  }
  for (const flip of [-1, 1]) {
    at(192, 199 + 112 * flip, () => {
      rect(
        -58,
        -19,
        112,
        38,
        grad(-10, -19, 0, 19, '#b9dad0', '#43887e'),
        ink,
        4,
        9,
      );
      line(-37, -6, -37, 6, ink, 5);
      line(35, -6, 35, 6, ink, 5);
    });
  }
  rect(
    slab - 7,
    105,
    16,
    188,
    grad(0, 105, 0, 293, paper, gold, '#b86d33'),
    ink,
    3,
    5,
  );
  for (let j = 0; j < 8; j++) dot(slab + 1, 124 + j * 21, 4, ink);
  trace((q) => [159 + bend * sin(Math.PI * q), 105 + 188 * q], ink, 12);
  trace((q) => [159 + bend * sin(Math.PI * q), 105 + 188 * q], '#ff9a37', 6);
  path(
    [
      [221, 199],
      [279, 199],
    ],
    ink,
    6,
  );
  rect(244, 174, 37, 50, teal, ink, 4, 6);
  line(255, 189, 270, 209, paper, 4);
  label(153, 355, '振膜', red, 21);
  label(227, 355, '背板', ink, 21);
  rect(294, 70, 322, 260, '#d0e7dc', ink, 4, 23);
  rect(305, 81, 300, 238, '#184945', ink, 3, 16);
  for (let i = 1; i <= 6; i++)
    line(315 + i * 40, 94, 315 + i * 40, 304, '#447065', 2);
  for (let i = 0; i < 5; i++)
    line(316, 104 + i * 48, 594, 104 + i * 48, '#447065', 2);
  line(315, 200, 592, 200, '#a1cdb6', 3);
  trace((q) => [317 + 271 * q, 200 - 46 * wave(u - 2 * (1 - q))], '#ffe27b', 6);
  dot(588, 200 - 46 * wave(u), 8, paper, red, 3);
  label(351, 43, '电压', ink, 23);
  label(546, 358, '时间 →', ink, 22);
}
