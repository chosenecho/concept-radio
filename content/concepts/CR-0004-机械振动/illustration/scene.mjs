import {
  pen,
  ink,
  red,
  tau,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放放大。音叉两臂在各自虚线两侧对称弯曲，从最外侧到最内侧是半次，再回到外侧才是一次。';
export const beats = [
  [1, 0.09],
  [2, 0.12],
  [3, 0.21],
  [4, 0.32],
  [5, 0.45],
  [6, 0.58],
  [7, 0.74],
  [8, 0.84],
];
export function draw(c, p) {
  const { at, dot, label, line, arrow, fade, dash, rect, paint } = pen(c, p),
    { grad } = brushes(c);

  label(83, 364, '慢放放大', ink, 23);
  const phase =
    p < 0.09
      ? sin((p / 0.09) * tau)
      : p < 0.21
        ? 0
        : p < 0.32
          ? sin(((p - 0.21) / 0.11) * tau * 1.25)
          : cos(
              Math.PI *
                (Math.min(1, Math.max(0, (p - 0.32) / 0.42)) +
                  Math.max(0, (p - 0.84) / 0.16)),
            );
  const metal = grad(
    300,
    0,
    340,
    0,
    '#224b50',
    '#9ed5cb',
    '#f8fff3',
    '#548284',
    ink,
  );
  rect(300, 277, 40, 109, metal, ink, 4, 16);
  for (const y of [319, 332, 345, 358]) line(304, y, 336, y, '#315051', 3);
  for (const s of [-1, 1])
    at(320, 0, () => {
      c.scale(s, 1);
      const x = 103 + 71 * phase;
      dash(() => line(103, 22, 103, 240, '#81948b', 5));
      fade(0.3, () => {
        for (const e of [32, 174]) line(e, 32, e, 82, red, 4);
      });
      const arm = (u) => [
        103 + ((x - 103) * u * u * (3 - u)) / 2,
        211 - 159 * u + 10 * phase * phase * u * u * u,
      ];
      for (const [offset, w, col] of [
        [0, 44, ink],
        [0, 36, '#527a7b'],
        [-4, 26, '#8dc7bd'],
        [-8, 10, '#e1f6df'],
      ]) {
        const shape = new Path2D();
        shape.moveTo(0, 294 + offset);
        shape.bezierCurveTo(
          61,
          294 + offset,
          103 + offset,
          260,
          103 + offset,
          211,
        );
        for (let i = 0; i <= 60; i++) {
          const [a, b] = arm(i / 60);
          shape.lineTo(a + offset, b);
        }
        paint(shape, null, col, w);
      }
      const y = arm(1)[1];
      dot(
        x,
        y,
        15,
        grad(x - 13, y - 10, x + 10, y + 14, '#fff3a5', '#fb9b35', red),
        ink,
        3,
      );
      if (Math.abs(phase) > 0.12)
        fade(Math.min(1, Math.abs(phase) * 2), () => {
          const start = phase > 0 ? x - 32 : x + 32;
          arrow(start, y, start - 55 * phase, y, red, 6);
        });
    });
  label(542, 363, '弹力', red, 23);
  arrow(464, 363, 498, 363, red, 5);
}
