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
  floor,
} from '../../../../src/illustrations/core/pen.mjs';
import {} from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放。右侧牙盘由曲柄驱动，链条上段向右、下段向左。轮齿嵌在滚子之间。末段放慢到每次只前进一个齿距。';
export const beats = [
  [1, 0.1],
  [2, 0.15],
  [3, 0.25],
  [4, 0.35],
  [5, 0.44],
  [6, 0.55],
  [7, 0.65],
  [8, 0.74],
  [9, 0.84],
];

export function draw(c, p) {
  const { paint, at, t, dot, rect, line, arrow, label, fade } = pen(c, p);

  const N = 22,
    pitch = 24,
    angle = tau / N,
    r = pitch / (2 * sin(angle / 2)),
    span = 12,
    count = span * 2 + N;
  const step = p < 0.84 ? p * 50 : 42 + t(0.84, 0.91) + t(0.93, 1);
  const phase = step - floor(step + 0.5),
    rotation = step * angle;
  const left = 176,
    right = left + span * pitch,
    y = 204;
  // Straight runs connect equal wheels with matched angular phase, preserving every link length.
  function roller(k) {
    const j = (k + floor(step + 0.5)) % count;
    if (j < span)
      return [
        left + j * pitch + r * sin(phase * angle),
        y - r * cos(phase * angle),
      ];
    if (j < span + N / 2) {
      const a = (j - span + phase) * angle;
      return [right + r * sin(a), y - r * cos(a)];
    }
    if (j < 2 * span + N / 2)
      return [
        right - (j - span - N / 2) * pitch - r * sin(phase * angle),
        y + r * cos(phase * angle),
      ];
    const a = (j - 2 * span - N / 2 + phase) * angle;
    return [left - r * sin(a), y + r * cos(a)];
  }
  for (const x of [left, right]) {
    const edge = x === left ? ink : '#863b1e',
      color = x === left ? teal : '#ed8e38';
    at(
      x,
      y,
      () => {
        const shape = new Path2D();
        for (let j = 0; j < N; j++)
          for (const [a, h] of [
            [0, -8],
            [0.28, -4],
            [0.4, 9],
            [0.6, 9],
            [0.72, -4],
          ]) {
            shape.lineTo(
              (r + h) * sin((j + a) * angle),
              -(r + h) * cos((j + a) * angle),
            );
          }
        shape.closePath();
        paint(shape, color, edge, 3);
        dot(0, 0, r - 18, '#f9f3e6', edge, 4);
        for (let j = 0; j < 5; j++)
          at(
            0,
            0,
            () => {
              line(0, 0, 0, -68, edge, 18);
              line(0, 0, 0, -70, color, 12);
            },
            (j * tau) / 5,
          );
        dot(0, 0, 25, color, edge, 4);
        dot(0, -69, 6, paper, edge, 2);
      },
      rotation,
    );
  }
  for (let k = 0; k < count; k++) {
    const a = roller(k),
      b = roller(k + 1);
    line(...a, ...b, ink, 14);
    line(...a, ...b, k % 2 ? '#6c928b' : '#b7cec2', 8);
  }
  for (let k = 0; k < count; k++)
    dot(...roller(k), 7, k % 11 === 0 ? gold : paper, ink, 3);
  at(
    right,
    y,
    () => {
      line(0, 0, 0, -125, ink, 24);
      line(0, 0, 0, -125, '#a5c6b7', 15);
      at(
        0,
        -125,
        () => {
          rect(-31, -10, 62, 20, gold, ink, 4, 6);
          line(-20, 0, 20, 0, red, 4);
        },
        -rotation,
      );
    },
    rotation,
  );
  for (const x of [left, right]) {
    dot(x, y, 14, ink);
    dot(x, y, 7, paper);
  }
  fade(t(0.53, 0.56), () => arrow(256, 85, 360, 85, red, 6));
  fade(t(0.72, 0.75), () => arrow(360, 326, 256, 326, teal, 6));
  label(60, 42, '慢放', ink, 22);
}
