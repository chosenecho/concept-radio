import {
  pen,
  ink,
  teal,
  red,
  gold,
  tau,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放放大。琴弦中点在虚线两侧往复。两端相距四毫米时，单侧振幅为两毫米。再次拉开，单侧距离加倍。';
export const beats = [
  [1, 0.09],
  [2, 0.14],
  [3, 0.29],
  [4, 0.46],
  [5, 0.56],
  [6, 0.7],
  [7, 0.88],
];
export function draw(c, p) {
  const { dot, trace, label, line, fade, dash, rect, t } = pen(c, p),
    { grad } = brushes(c);

  rect(
    42,
    17,
    556,
    365,
    grad(
      40,
      20,
      600,
      60,
      '#e2af72',
      '#f9dda4',
      '#fff2d2',
      '#f9dda4',
      '#e2af72',
    ),
    null,
    0,
    70,
  );
  for (const y of [45, 355]) {
    rect(
      101,
      y - 17,
      438,
      40,
      grad(0, y - 17, 0, y + 23, '#ffdc95', '#c27539', '#834025'),
      '#81432c',
      4,
      15,
    );
    for (const x of [130, 510]) {
      dot(x, y, 10, ink);
      line(x - 4, y + 3, x + 4, y - 3, gold, 3);
    }
  }
  const grow = t(0.7, 0.775),
    a = 87 * (1 + grow);
  const dx =
    p < 0.14
      ? -87 * sin((tau * p) / 0.14)
      : p < 0.29
        ? -87 * t(0.14, 0.235) * cos((Math.PI / 2) * t(0.235, 0.29))
        : p < 0.46
          ? 87 * sin(((p - 0.29) / 0.17) * Math.PI)
          : p < 0.7
            ? -87 * sin(((tau * (p - 0.46)) / 0.24) * 2)
            : p < 0.775
              ? -174 * grow
              : -174 * cos(((tau * (p - 0.775)) / 0.225) * 3);
  for (const [width, col] of [
    [12, ink],
    [6, '#93d6c7'],
  ])
    trace((u) => [320 + dx * sin(Math.PI * u), 45 + 310 * u], col, width);
  for (const s of [-1, 1]) {
    dash(() => line(320 + s * a, 120, 320 + s * a, 281, '#ae6d48', 4));
    const col = s < 0 ? red : teal;
    line(320, 121, 320 + s * a, 121, col, 7);
    line(320 + s * a, 109, 320 + s * a, 133, col, 6);

    label(
      320 + s * (a + 40),
      121,
      grow > 0.99 ? '4 mm' : grow > 0 ? '' : '2 mm',
      col,
      23,
    );
  }
  dash(() => line(320, 49, 320, 347, ink, 4));
  fade(t(0.45, 0.49) - t(0.66, 0.7), () => {
    line(233, 281, 407, 281, ink, 6);
    for (const x of [233, 407]) line(x, 272, x, 290, ink, 5);

    label(462, 281, '4 mm', ink, 25);
  });
  for (const y of [45, 355]) dot(320, y, 12, gold, ink);
  dot(
    320 + dx,
    200,
    19,
    grad(308 + dx, 187, 335 + dx, 216, '#fff2a4', '#ff983d', red),
    ink,
    4,
  );
  label(100, 304, '慢放', ink, 21);
  label(100, 330, '放大', ink, 21);
}
