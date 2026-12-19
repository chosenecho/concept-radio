import {
  pen,
  ink,
  paper,
  red,
  gold,
  teal,
  blue,
  grey,
  tau,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '锅中水流示意。中央受热的水上升，到上部向两侧分流，靠壁下降后沿底部返回。标记代表水团，不是气泡。';
export const beats = [
  [1, 0.08],
  [2, 0.16],
  [3, 0.23],
  [4, 0.31],
  [6, 0.44],
  [7, 0.57],
  [8, 0.7],
  [9, 0.81],
  [10, 0.9],
];
export function draw(c, p) {
  const { at, rect, dot, trace, fade, paint, oval, t } = pen(c, p),
    { grad } = brushes(c);

  oval(320, 364, 163, 15, '#203f3b21');
  rect(215, 336, 210, 28, grad(0, 336, 0, 364, teal, ink), ink, 4);
  for (let side of [-1, 1])
    at(320, 0, () => {
      c.scale(side, 1);
      paint(
        'M212 92H288Q312 92 294 116L236 161H212Z',
        grad(0, 90, 0, 160, '#527971', ink),
        ink,
        4,
      );
      paint('M230 110H272L230 138Z', '#f9f3e6');
    });
  paint(
    'M89 48H551V232Q551 309 472 309H168Q89 309 89 232Z',
    grad(90, 0, 550, 0, '#678083', '#d4e0d7', '#9eb5ae', '#ebefdc', '#648382'),
    ink,
    5,
  );
  rect(102, 58, 436, 234, paper, ink, 3, 52);
  rect(102, 53, 436, 120, paper, null, 0, 0);
  rect(78, 35, 484, 22, grad(0, 35, 0, 57, paper, grey), ink, 4);
  rect(
    104,
    95,
    432,
    195,
    grad(0, 95, 0, 290, '#bde8e2', '#68b4c2'),
    null,
    0,
    51,
  );
  rect(104, 95, 432, 72, grad(0, 95, 0, 290, '#bde8e2', '#68b4c2'), null, 0, 0);
  oval(320, 95, 216, 8, '#92cfcc');
  const on = t(0.09, 0.16),
    rise = t(0.438, 0.59),
    flow = t(0.46, 0.69);
  fade(on, () => {
    for (let j = -3; j <= 3; j++)
      at(
        320 + 26 * j,
        337,
        () => {
          paint(
            'M-10 0Q-10 -9 0 -26Q19 -1 5 1Z',
            grad(0, -26, 0, 0, gold, red),
          );
        },
        0,
        0.89 + 0.08 * sin(p * 180 + j * 4),
      );
  });
  const glow = c.createRadialGradient(320, 282, 0, 320, 282, 113);
  glow.addColorStop(0, '#ff7b29');
  glow.addColorStop(1, '#ffca4b00');
  fade(t(0.16, 0.24), () => {
    c.save();
    c.beginPath();
    c.rect(160, 100, 320, 190);
    c.clip();
    c.translate(320, 282);
    c.scale(1, 0.34 + 1.2 * rise);
    c.translate(-320, -282);
    dot(320, 282, 113, glow);
    c.restore();
  });
  for (let side of [-1, 1]) {
    const pos = (a) => [320 + side * (100 - 77 * cos(a)), 192 - 74 * sin(a)];
    const phase =
      p < 0.44
        ? 0
        : (p < 0.51 ? (p - 0.44) ** 2 / 0.14 : p - 0.475) * tau * 3.2;
    fade(flow, () => trace((u) => pos(tau * u), '#235f6180', 4));
    for (let j = 0; j < 8; j++) {
      const a = phase + (j * tau) / 8 - 0.73;
      const [x, y] = pos(a),
        warm = (1 + cos(a + 0.55)) / 2;
      fade(j === 0 ? t(0.17, 0.23) : flow, () =>
        at(
          x,
          y,
          () => {
            const color = grad(
              0,
              -10,
              0,
              10,
              warm > 0.55 ? '#ffcf60' : '#b9f1ff',
              warm > 0.55 ? red : blue,
            );
            paint('M16 0L-10 -10L-6 0L-10 10Z', color, ink, 2.5);
          },
          Math.atan2(-74 * cos(a), side * 77 * sin(a)),
          j === 0 ? 0.8 + 0.54 * t(0.22, 0.32) : 1,
        ),
      );
    }
  }
}
