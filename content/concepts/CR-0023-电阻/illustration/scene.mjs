import {
  pen,
  ink,
  paper,
  red,
  teal,
  blue,
  grey,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '同材质、同粗细的电阻丝，下方有首尾相接的两段。接入相同电压后，长丝的电流表偏转只有短丝的一半。箭头示意电流。';
export const beats = [
  [1, 0.09],
  [2, 0.21],
  [5, 0.49],
  [6, 0.59],
  [7, 0.68],
  [8, 0.8],
];
export function draw(c, p) {
  const { at, rect, dot, line, fade, label, paint, path, t } = pen(c, p),
    { grad } = brushes(c);

  const on = t(0.8, 0.86),
    join = t(0.58, 0.67);
  for (let i = 0; i < 2; i++)
    at(0, 109 + 186 * i, () => {
      const end = 298 + 182 * i + (1 - join) * 31 * i;
      paint('M116 -29 V-49 M' + end + ' -49V48H116V25', null, ink, 9);
      rect(35, -35, 98, 76, grad(36, -35, 132, 41, teal, ink), ink, 4);
      rect(47, -26, 71, 49, '#eeebcf', ink, 3);
      label(82, -1, on > 0 ? 'U' : '0', ink, 32);
      dot(115, -49, 9, red, ink);
      dot(116, 48, 9, blue, ink);
      line(116, -49, 116, -32, red, 6);
      line(116, 32, 116, 48, blue, 6);
      for (let j = 0; j <= i; j++) {
        const x = 116 + 182 * j + (1 - join) * 31 * j;
        rect(
          x,
          -64,
          182,
          30,
          grad(0, -64, 0, -34, '#837258', '#ffe1b1', '#c77f44', '#734528'),
          ink,
          3,
          4,
        );
        line(x + 10, -56, x + 172, -56, '#fff3d0', 3);
      }
      if (i) fade(join, () => rect(292, -68, 12, 38, grey, ink, 3, 4));

      const m = on / (1 + i);
      fade(on, () => {
        for (let j = 0; j <= i; j++) {
          for (let k = 0; k < 3; k++) {
            const u = (k / 3 + ((p - 0.8) * 7) / (1 + i)) % 1;
            const a = 124 + 166 * u + j * 182;
            path(
              [
                [a - 7, -57],
                [a + 2, -49],
                [a - 7, -41],
              ],
              ink,
              4,
            );
          }
        }
      });
      // Series ammeter on the return lead.
      at(207, 48, () => {
        rect(-63, -34, 126, 72, grad(0, -34, 0, 38, grey, ink), ink, 4, 16);
        rect(-55, -27, 110, 51, paper, ink, 2, 10);
        for (let j = 0; j < 5; j++) {
          const a = (j / 4 - 0.5) * 1.95;
          line(
            45 * sin(a),
            24 - 45 * cos(a),
            38 * sin(a),
            24 - 38 * cos(a),
            ink,
            3,
          );
        }
        const a = (m - 0.5) * 1.95;
        line(0, 24, 40 * sin(a), 24 - 40 * cos(a), red, 5);
        dot(0, 24, 6, ink);
        label(84, 23, 'A', ink, 24);
      });
      fade(on, () =>
        rect(
          332,
          62,
          232 * m,
          23,
          grad(0, 62, 0, 85, '#60b4a2', teal),
          ink,
          3,
          7,
        ),
      );
    });
}
