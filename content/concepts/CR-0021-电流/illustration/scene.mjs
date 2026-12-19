import {
  pen,
  ink,
  paper,
  red,
  blue,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '放大慢放示意。自由电子在截面两侧来回穿过，通电后整体向左漂移，电流向右。最后用等量电荷标记比较两根导线，同样两秒净通过四份和六份。';
export const beats = [
  [3, 0.25],
  [4, 0.33],
  [5, 0.4],
  [6, 0.47],
  [7, 0.61],
  [8, 0.69],
  [9, 0.76],
  [10, 0.92],
];
export function draw(c, p) {
  const { at, rect, dot, line, fade, label, arrow, oval, t } = pen(c, p),
    { grad } = brushes(c);

  function wire(y) {
    at(0, y, () => {
      rect(
        34,
        -62,
        562,
        124,
        grad(0, -62, 0, 62, '#a7542f', '#ffd38e', '#d9824b', '#853b29'),
        ink,
        4,
        26,
      );
      oval(596, 0, 21, 62, grad(574, 0, 617, 0, '#f7c785', '#b45023'), ink, 4);
      rect(
        55,
        -47,
        512,
        94,
        grad(0, -47, 0, 47, '#7e483a', '#d59864'),
        ink,
        3,
        20,
      );
      oval(320, 0, 22, 62, '#eafce326', paper, 4);
    });
  }
  function electron(x, y, r = 14) {
    dot(x, y, r, blue, ink, 2);
    line(x - 7, y, x + 7, y, paper, 4);
  }
  label(111, 35, '放大慢放示意', ink, 22);
  const pair = t(0.688, 0.74),
    power = t(0.47, 0.51);
  wire(200 - 90 * pair);
  fade(1 - pair, () => {
    c.save();
    c.beginPath();
    c.roundRect(55, 153, 512, 94, 20);
    c.clip();
    const shift = 950 * Math.max(0, p - 0.47);
    for (let side of [-1, 1])
      for (let j = 0; j < 15; j++) {
        const a = p * 117 + j * 13;
        const x =
          320 + side * (16 + j * 45 + 31 * sin(a) + 9 * cos(a * 2.7)) - shift;
        electron(x, 200 + side * (19 + 9 * cos(a) + 4 * sin(3 * a)), 12);
      }
    c.restore();
    fade(power, () => {
      arrow(440, 94, 200, 94, blue, 8);
      electron(471, 94);
      arrow(200, 309, 440, 309, red, 8);
      label(151, 309, '电流', red, 26);
    });
  });
  fade(pair, () => {
    wire(294);
    const elapsed = Math.min(1, Math.max(0, (p - 0.76) / 0.16));
    for (let i = 0; i < 2; i++) {
      const y = 110 + i * 184,
        n = i ? 6 : 4;
      c.save();
      c.beginPath();
      c.rect(55, y - 45, 512, 90);
      c.clip();
      for (let j = -6; j <= 12; j++)
        electron(320 + 66 * (j + 0.5 - elapsed * n), y, 17);
      c.restore();
      for (let j = 0; j < n; j++)
        dot(
          320 - 19 * (n - 1) + 38 * j,
          y + 82,
          11,
          elapsed * n >= j + 0.5 ? blue : paper,
          ink,
          2,
        );
    }
  });
}
