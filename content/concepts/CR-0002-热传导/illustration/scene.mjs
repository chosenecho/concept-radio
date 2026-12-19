import {
  pen,
  ink,
  paper,
  cos,
  sin,
  lerp,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes, ease } from '../../../../src/illustrations/core/shared.mjs';

export const alt =
  '铜棒左端受热，沿棒温度计从左到右先后升高。放大示意中，铜原子在原位振动，电子双向穿越虚线，向右携带的能量更多。颜色越暖表示温度越高，电子光晕大小表示携能多少。';
export const beats = [
  [2, 0.19],
  [3, 0.23],
  [4, 0.3],
  [5, 0.35],
  [6, 0.39],
  [7, 0.47],
  [8, 0.595],
  [9, 0.65],
  [10, 0.71],
  [11, 0.8],
  [12, 0.93],
];
export function draw(c, p) {
  const { rect, at, line, dot, paint, fade, dash, label, arrow } = pen(c, p),
    { grad } = brushes(c);
  const micro = ease(0.29, 0.35, p),
    heat = (x) =>
      ease(0.002 + 0.149 * x, 0.135 + 0.153 * x, p) * (1 - 0.64 * x);
  const y = lerp(208, 118, micro);
  at(0, y, () => {
    // A copper cylinder with a warm false-colour overlay and a fixed source.
    rect(
      49,
      -27,
      541,
      55,
      grad(0, -27, 0, 28, '#a45734', '#ffdaa1', '#d78349', '#8c4329'),
      '#803e25',
      3,
      10,
    );
    const mask = c.createLinearGradient(50, 0, 590, 0);
    for (let j = 0; j <= 20; j++)
      mask.addColorStop(j / 20, 'rgba(255,56,0,' + heat(j / 20) * 0.82 + ')');
    rect(50, -26, 539, 53, mask, null, 0, 9);
    line(64, -16, 575, -16, '#fff6cb80', 4);
    c.save();
    c.translate(587, 0);
    c.scale(0.48, 1);
    dot(0, 0, 27, grad(0, -27, 0, 27, '#ffd696', '#b6623e'), '#81472a', 4);
    c.restore();
    for (const x of [97, 246, 395, 544]) {
      const h = heat((x - 97) / 447);
      rect(x - 12, -103, 24, 100, paper, ink, 4, 12);
      dot(x, -10, 21, paper, ink, 4);
      const color = 'hsl(' + (181 - 175 * ease(0, 0.32, h)) + ',80%,42%)';
      line(x, -30, x, -38 - 53 * h, color, 12);
      dot(x, -10, 15, color);
    }
    at(96, 32, () => {
      paint(
        'M0 70 Q-52 64 -17 20 L-16 38 Q4 23 4 -6 Q38 28 29 52 Q23 70 0 70',
        grad(0, 0, 0, 72, '#ffbb29', '#eb3c15'),
      );
      paint('M0 68 Q-21 61 3 28 Q27 63 0 68', '#fff17b');
      rect(-33, 70, 66, 13, ink, null, 0, 5);
      rect(-22, 83, 44, 15, '#527872', null, 0, 3);
    });
  });
  if (micro <= 0.93) return;
  fade(ease(0.93, 1, micro), () => {
    line(228, 146, 167, 202, '#b99b79', 3);
    line(483, 146, 608, 202, '#b99b79', 3);
    rect(
      152,
      190,
      468,
      192,
      grad(0, 190, 0, 382, '#27514e', '#0d2d2e'),
      null,
      0,
      26,
    );
    label(78, 300, '放大示意', ink, 24);
    const electron = ease(0.59, 0.625, p),
      section = ease(0.798, 0.82, p);
    // Each site stays fixed while its vibration amplitude increases from left to right.
    for (let j = 0; j < 8; j++)
      for (let k = 0; k < 3; k++) {
        const x = 197 + 54 * j,
          yy = 239 + k * 47;
        const hot =
          ease(0.463 + j * 0.011, 0.5 + j * 0.011, p) * (1 - 0.09 * j);
        const phase = p * 540 + j * 4 - k * 7,
          amp = 2 + 8 * hot;
        const r = 16 - 4 * electron;
        at(x + amp * cos(phase), yy + amp * sin(phase * 1.23), () => {
          const g = c.createRadialGradient(-6, -6, 1, 0, 0, r);
          g.addColorStop(0, '#ffedbf');
          g.addColorStop(0.6, 'hsl(' + (27 - hot * 22) + ',80%,61%)');
          g.addColorStop(1, '#8c4323');
          dot(0, 0, r, g);
        });
      }
    fade(section, () => dash(() => line(386, 200, 386, 372, paper, 3)));
    fade(electron, () => {
      // A pair of crossing paths carries unequal energy through the same plane.
      function carrier(x, y, e) {
        const halo = 8 + 10 * e;
        dot(x, y, halo, '#75fffe4a');
        dot(x, y, 5 + 3 * e, '#5af7fc', '#edffff', 2);
      }
      for (let j = 0; j < 10; j++) {
        const phase = p * (140 + j * 7) + j * 13;
        carrier(
          278 + 216 * (j % 2) + 81 * cos(phase),
          286 + 52 * sin(phase * 1.48 + j),
          j % 2 ? 0.08 : 0.75,
        );
      }
      for (const d of [-1, 1]) {
        const a = (p - 0.8) * 108;
        const x = 386 + d * 136 * sin(a);
        const yy = 286 - d * 23 + 6 * sin(a * 4);
        const energy = ease(-0.26, 0.26, d * cos(a));
        carrier(x, yy, energy);
      }
    });
    fade(section, () => {
      arrow(327, 208, 446, 208, '#69fbff', 9);
      arrow(415, 365, 357, 365, '#69fbff', 4);
    });
  });
}
