import {
  pen,
  tau,
  ink,
  paper,
  cos,
  sin,
  lerp,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes, ease } from '../../../../src/illustrations/core/shared.mjs';

export const alt =
  '慢放。两根弦的中点左右往复，下方曲线记录位移。相同时间内，青弦完成两次振动，橙弦完成四次。';
export const beats = [
  [2, 0.2],
  [3, 0.25],
  [4, 0.39],
  [5, 0.47],
  [6, 0.52],
  [7, 0.62],
  [8, 0.8],
  [9, 0.93],
];
export function draw(c, p) {
  const { at, rect, dot, trace, line, fade, dash, label } = pen(c, p),
    { grad } = brushes(c);
  // One slow round trip for the narrated definition. The phase runs continuously across cuts.
  const single = ease(0.19, 0.25, p) - ease(0.47, 0.52, p);
  const cycles =
    p < 0.25
      ? (4 * p) / 0.25
      : p < 0.39
        ? 4 + ease(0.25, 0.39, p)
        : p < 0.47
          ? 5 + ease(0.39, 0.47, p)
          : 6 + ((p - 0.47) * 8) / 0.53;
  const windowSize = 2 - single;
  function string(x, color, rate) {
    at(x, 0, () => {
      const a = rate * cycles,
        dx = -62 * cos(a * tau);
      const wire = (d, col, w, y = 0) =>
        trace((u) => [d * sin(Math.PI * u), 39 + 204 * u + y], col, w);
      rect(
        -112,
        20,
        224,
        250,
        grad(-110, 0, 110, 0, '#eed5ab', '#fff9e9', '#f1dbb8'),
        null,
        0,
        65,
      );
      for (const y of [36, 246]) {
        rect(-99, y - 9, 198, 29, '#6f402d', null, 0, 14);
        rect(
          -99,
          y - 12,
          198,
          25,
          grad(0, y - 12, 0, y + 13, '#ffcf83', '#df9256', '#ac6138'),
          null,
          0,
          13,
        );
        for (const z of [-78, 78]) {
          dot(z, y, 6, '#71452e');
          line(z - 3, y + 1, z + 3, y - 1, '#ffc48b', 2);
        }
      }
      dash(() => {
        for (const d of [-62, 62]) wire(d, '#b59162', 2.5);
      });
      line(-71, 141, 71, 141, '#c2ab89', 2);
      wire(dx, '#66340922', 9, 6);
      wire(dx, ink, 8);
      wire(dx, '#fff4bc', 3);
      for (const y of [37, 245]) {
        dot(0, y, 14, ink);
        dot(0, y, 10, grad(0, y - 10, 0, y + 10, '#fff9b6', '#de8531'));
        dot(0, y, 4, ink);
      }
      dot(dx, 145, 17, '#63290930');
      dot(dx, 141, 16, color, paper, 3);
      dot(dx - 5, 135, 4, '#ffffffba');
      // A common time window. Samples enter at the right edge, in phase with the bead.
      rect(-131, 285, 262, 91, '#163e3b', null, 0, 22);
      line(-113, 331, 113, 331, '#60908a', 2);
      for (let j = 1; j < 4; j++)
        line(-115 + 57.5 * j, 296, -115 + 57.5 * j, 366, '#36605a', 2);
      const bright = rate === 1 ? '#6aebc7' : '#ffad6a';
      trace(
        (u) => [
          -115 + 230 * u,
          331 + 27 * cos(tau * (a - (1 - u) * windowSize * rate)),
        ],
        bright,
        5.5,
        180,
      );
      dot(115, 331 + 27 * cos(tau * a), 7, bright, paper, 2);
    });
  }
  string(lerp(167, 320, ease(0.28, 1, single)), '#008477', 1);
  if (single < 0.28)
    fade(1 - ease(0, 0.28, single), () => string(473, '#dc5321', 2));
  label(32, 24, '慢放', ink, 22);
}
