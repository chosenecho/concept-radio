import {
  pen,
  ink,
  teal,
  red,
  gold,
  paper,
  cos,
  lerp,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '四个等距电压等级从低到高标为 00、01、10、11。三个等间隔样本依次归到最低、第三级、第二级，按时间写成 00、10、01。';
export const beats = [
  [1, 0.1],
  [2, 0.21],
  [3, 0.32],
  [4, 0.41],
  [5, 0.49],
  [6, 0.62],
  [7, 0.72],
  [8, 0.84],
  [9, 0.92],
];

export function draw(c, p) {
  const { t, dot, rect, line, arrow, label, trace, fade, dash } = pen(c, p);
  const { grad } = brushes(c);

  const y = (v) => 282 - 70 * v;
  const X = (i) => 230 + i * 141;
  const levels = [0, 2, 1];
  const quant = t(0.49, 0.58);
  const v = (i) => levels[i] + [0.24, -0.31, 0.23][i] * (1 - quant);
  const fn = (u) => {
    const a = u < 1 ? 0 : 1;
    return lerp(
      [0.24, 1.69, 1.23][a],
      [0.24, 1.69, 1.23][a + 1],
      0.5 - 0.5 * cos(Math.PI * (u - a)),
    );
  };
  const bits = (i) => i.toString(2).padStart(2, '0');
  for (let i = 0; i < 4; i++) {
    const h = y(i);
    line(136, h, 580, h, '#9cb9af', 4);
    const hot =
      i < 3 ? t(0.5 + 0.03 * [0, 2, 1][i], 0.53 + 0.03 * [0, 2, 1][i]) : 0;
    rect(46, h - 23, 90, 46, hot ? '#ffe0a7' : '#daeadc', ink, 3, 10);
    label(91, h, bits(i), ink, 28);
  }
  fade(1 - 0.82 * quant, () => trace((u) => [X(u * 2), y(fn(u * 2))], teal, 7));
  for (let i = 0; i < 3; i++) {
    const x = X(i),
      h = y(v(i)),
      q = levels[i];
    const write = t(0.615 + i * 0.032, 0.653 + i * 0.032);
    const read = t(0.72 + i * 0.032, 0.746 + i * 0.032);
    dash(() => line(x, 48, x, 313, '#839e95', 3));
    fade(quant, () => line(137, h, x, h, teal, 5));
    fade(write, () => {
      line(x, h, x, 329, red, 4);
      rect(
        x - 48,
        326,
        96,
        51,
        grad(0, 326, 0, 377, '#fff4c3', '#ffb654'),
        ink,
        3,
        11,
      );
      label(x, 352, bits(q), ink, 30);
      dot(x, lerp(h, 326, write * (1 - read)), 7, ink);
    });
    fade(t(0.095 + i * 0.028, 0.124 + i * 0.028), () => {
      dot(x, h, 15, gold, ink, 4);
      dot(x, h, 5, paper);
    });
  }
  arrow(204, 29, 540, 29, ink, 4);
  label(578, 29, '时间', ink, 19);
}
