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
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放。圆盘上两个标记始终沿同一条半径排列。转过同样角度，外圈标记的弧长是内圈的两倍。';
export const beats = [
  [1, 0.08],
  [2, 0.17],
  [3, 0.25],
  [4, 0.35],
  [5, 0.45],
  [6, 0.55],
  [7, 0.67],
  [8, 0.77],
  [9, 0.87],
];

export function draw(c, p) {
  const { at, t, dot, rect, line, label, trace, fade } = pen(c, p);
  const { grad } = brushes(c);

  const turn =
    p < 0.45
      ? p * 4
      : p < 0.55
        ? 1.8 + (p - 0.45) * 10
        : p < 0.67
          ? 2.8 + ((p - 0.55) * 2) / 0.12
          : 4.8 + (p - 0.67) / 0.33;
  const a = tau * (turn - 4.8) - tau / 4,
    arc = tau * (p < 0.67 ? 0.23 * (1 - t(0.62, 0.67)) : (p - 0.67) / 0.33);
  at(320, 197, () => {
    dot(0, 7, 179, '#164f4a', ink, 3);
    dot(
      0,
      0,
      179,
      grad(-98, -154, 120, 167, '#caf1d6', '#63bcaa', '#298478'),
      ink,
      4,
    );
    dot(0, 0, 167, '#f0f2d9', ink, 3);
    for (let i = 0; i < 48; i++)
      at(
        0,
        0,
        () => line(0, -158, 0, i % 4 ? -153 : -147, ink, i % 4 ? 2 : 4),
        (tau * i) / 48,
      );
    for (const r of [66, 132]) {
      dot(0, 0, r, null, '#aec6b6', 3);
      trace(
        (u) => [r * cos(a - arc * u), r * sin(a - arc * u)],
        r === 66 ? teal : red,
        10,
      );
    }
    at(
      0,
      0,
      () => {
        line(0, 0, 132, 0, ink, 9);
        line(0, 0, 132, 0, paper, 3);
        dot(66, 0, 14, teal, ink, 4);
        dot(66, 0, 5, paper);
        rect(119, -13, 26, 26, '#ff912e', ink, 4, 5);
        dot(0, 0, 22, grad(-8, -22, 10, 22, paper, gold, '#b85c29'), ink, 4);
        line(-9, 0, 9, 0, ink, 5);
      },
      a,
    );
  });
  label(64, 46, '慢放', ink, 22);
  fade(t(0.67, 0.7), () => {
    label(66, 182, '内圈', teal, 23);
    label(574, 182, '外圈', red, 23);
    for (const [x, r, col] of [
      [66, 66, teal],
      [574, 132, red],
    ]) {
      const h = (r * arc) / tau;
      line(x, 344, x, 212, '#e1dccb', 13);
      line(x, 344, x, 344 - h, col, 13);
      dot(x, 344 - h, 9, col, ink, 2);
    }
  });
}
