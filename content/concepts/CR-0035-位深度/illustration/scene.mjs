import {
  pen,
  ink,
  teal,
  red,
  gold,
  paper,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '同一段电压范围，左边用两位分成四份。右边每份再分成两份，用三位区分八个中点。连接线显示每个二位编码对应哪两个三位编码。';
export const beats = [
  [1, 0.09],
  [2, 0.16],
  [3, 0.23],
  [4, 0.38],
  [5, 0.5],
  [6, 0.58],
  [7, 0.69],
  [8, 0.82],
  [9, 0.9],
];

export function draw(c, p) {
  const { t, dot, rect, path, line, label, fade } = pen(c, p);
  const { grad } = brushes(c);

  const expand = t(0.37, 0.485);
  const y = (i) => 360 - 38 * (i + 0.5);
  label(149, 31, '2 位', ink, 25);
  fade(expand, () => label(493, 31, '3 位', ink, 25));
  for (const x of [77, 560]) {
    line(x, 56, x, 360, ink, 4);
    for (const h of [56, 360]) line(x - 8, h, x + 8, h, ink, 4);
  }
  for (let i = 0; i < 4; i++) {
    const h = y(2 * i + 0.5),
      bit = i.toString(2).padStart(2, '0');
    const color = i % 2 ? '#9cdbbf' : '#c5e9d6';
    rect(96, h - 37, 134, 74, grad(96, h, 230, h, paper, color), ink, 3, 8);
    line(80, h, 112, h, ink, 4);
    fade(t(0.54, 0.58) * (1 - t(0.68, 0.71)), () =>
      dot(121, h, 15, null, teal, 4),
    );
    dot(121, h, 8, teal, ink, 2);
    label(173, h, bit, ink, 32);
    for (let k = 0; k < 2; k++) {
      const z = y(i * 2 + k);
      fade(0.18 + 0.82 * expand, () => {
        path(
          [
            [230, h],
            [290, h],
            [355, z],
            [406, z],
          ],
          k ? red : teal,
          4,
        );
        rect(406, z - 18, 136, 36, k ? '#ffdb9d' : '#c2e7d5', ink, 3, 7);
        label(458, z, bit, ink, 25);
        label(481, z, k, red, 25);
        line(527, z, 557, z, ink, 3);
        fade(t(0.69, 0.75) * (1 - t(0.83, 0.9)), () =>
          dot(521, z, 13, null, ink, 3),
        );
        dot(521, z, 7, k ? gold : teal, ink, 2);
      });
    }
    fade(expand, () => dot(289, h, 7, ink));
  }
}
