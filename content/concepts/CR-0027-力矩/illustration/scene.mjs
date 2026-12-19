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
  '扳手受力示意。橙色箭头大小不变，青色垂距随用力点靠近螺母而减半。沿手柄推向轴心，垂距缩到零。';
export const beats = [
  [1, 0.08],
  [2, 0.15],
  [3, 0.28],
  [4, 0.36],
  [5, 0.45],
  [6, 0.56],
  [7, 0.64],
  [8, 0.73],
  [9, 0.86],
];

export function draw(c, p) {
  const { paint, at, t, dot, path, line, arrow, label, fade, dash } = pen(c, p);
  const { grad } = brushes(c);

  const x = 100,
    y = 204,
    d = 384 - 192 * t(0.73, 0.8),
    a = (t(0.86, 0.94) * tau) / 4;
  const arm = d * cos(a),
    u = x + arm * cos(a),
    v = y + arm * sin(a);
  const metal = grad(
    0,
    138,
    0,
    266,
    '#8ba6a3',
    '#fcf7db',
    '#95c4bb',
    '#3b716d',
  );
  at(x, y, () => {
    const body =
      'M45 -42 Q59 -21 106 -21 L427 -27 A27 27 0 0 1 427 27 L106 21 Q59 21 45 42 A62 62 0 1 1 45 -42 Z';
    at(0, 7, () => paint(body, '#355b54', ink, 3));
    paint(
      body,
      grad(0, -62, 0, 62, '#64928e', '#ffffef', '#98c4bb', '#3b716d'),
      ink,
      4,
    );
    line(85, 0, 407, 0, ink, 20);
    line(85, 1, 407, 1, teal, 14);
    line(88, 5, 407, 5, '#89ccba', 3);
    dot(427, 0, 10, paper, ink);
    dot(0, 0, 48, ink);
    path(
      Array.from({ length: 7 }, (_, i) => [
        43 * cos((i * tau) / 6),
        43 * sin((i * tau) / 6),
      ]),
      '#663b21',
      4,
      grad(-36, -24, 38, 42, '#ffe994', gold, '#af5227'),
    );
    dot(0, 0, 22, metal, ink, 4);
    dot(0, 0, 7, ink);
  });
  fade(t(0.14, 0.2), () =>
    dash(() =>
      line(
        x + d + 124 * sin(a),
        y - 124 * cos(a),
        x + d - 163 * sin(a),
        y + 163 * cos(a),
        red,
        4,
      ),
    ),
  );
  fade(t(0.26, 0.32), () => {
    if (a < 0.001) {
      dash(() => line(x, y, x, 72, teal, 3));
      line(x, 84, x + d, 84, teal, 7);
      for (const q of [x, x + d]) line(q, 72, q, 96, teal, 6);
      path(
        [
          [x + d - 22, 84],
          [x + d - 22, 106],
          [x + d, 106],
        ],
        teal,
        4,
      );
      label(
        x + d / 2,
        50,
        p < 0.56 ? '力臂' : Math.round(d / 19.2) + ' 厘米',
        ink,
        26,
      );
    } else {
      if (arm > 1) line(x, y, u, v, teal, 8);
      dot(u, v, 7, teal, ink, 2);
      label(294, 59, arm < 1 ? '力臂为零' : '力臂缩短', teal, 25);
    }
  });
  at(
    x + d,
    y,
    () => {
      arrow(0, 0, 0, 114, red, 10);
      dot(0, 0, 12, gold, ink, 4);
    },
    a,
  );
  if (p > 0.63) label(x + d + 68, y + 58, '10 牛', red, 23);
}
