import {
  pen,
  ink,
  paper,
  teal,
  red,
  gold,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放。短响向右传播，两支话筒相距三点四三米，先后亮灯。下方录音的两个脉冲相差十毫秒。';
export const beats = [
  [1, 0.06],
  [2, 0.12],
  [3, 0.19],
  [4, 0.33],
  [5, 0.39],
  [6, 0.52],
  [7, 0.62],
  [8, 0.68],
  [9, 0.81],
  [10, 0.91],
];
export function draw(c, p) {
  const { at, dot, trace, label, line, fade, rect, oval, path, t } = pen(c, p),
    { grad } = brushes(c);

  function speaker(x, y, d, k = 1) {
    at(
      x,
      y,
      () => {
        rect(
          -113,
          -70,
          67,
          140,
          grad(0, -70, 0, 70, ink, '#64958b', ink),
          ink,
          5,
          14,
        );
        rect(
          -85,
          -112,
          30,
          224,
          grad(-85, 0, -55, 0, '#be5c24', '#ffce74', '#ad4923'),
          ink,
          5,
          12,
        );
        for (const s of [-1, 1]) line(-66, s * 41, -8, s * 126, ink, 12);
        path(
          [
            [-57 + d, -33],
            [d, -112],
            [d, 112],
            [-57 + d, 33],
            [-57 + d, -33],
          ],
          ink,
          5,
          grad(0, -100, 0, 100, '#70c3ad', '#286965', '#154540'),
        );
        oval(d, 0, 17, 114, '#387572', ink, 5);
        oval(
          d,
          0,
          11,
          45,
          grad(0, -45, 0, 45, '#ffdf8e', '#ee7431', red),
          ink,
          3,
        );
        for (const s of [-1, 1]) line(-8, s * 126, d, s * 112, '#ca6a38', 10);
      },
      0,
      k,
    );
  }

  const x1 = 242,
    x2 = 519;
  const head = p < 0.39 ? 120 : 120 + 550 * Math.min(1, (p - 0.39) / 0.13);
  const pulse = (u) => Math.exp((-u * u) / 215) * sin(u * 0.36);
  speaker(110, 142, pulse(head - 133) * 12, 0.74);
  if (head > 120 && head < 646)
    for (let j = 0; j < 3; j++) {
      const x = head - 19 * j;
      if (x < 120) continue;
      fade((1 - j * 0.23) * Math.min(1, (x - 120) / 45, (655 - x) / 50), () =>
        trace((u) => [x - 19 * (2 * u - 1) ** 2, 63 + 158 * u], red, 7),
      );
    }
  for (const [x, col] of [
    [x1, teal],
    [x2, red],
  ])
    at(x, 144, () => {
      rect(-7, 38, 14, 63, grad(-7, 0, 7, 0, ink, '#accac0', ink), ink, 3);
      rect(-40, 92, 80, 14, ink, null, 0, 7);
      rect(
        -29,
        -67,
        58,
        118,
        grad(-29, 0, 29, 0, ink, '#6ca298', ink),
        ink,
        4,
        28,
      );
      for (let j = -3; j <= 3; j++)
        line(-17, -26 + j * 9, 17, -26 + j * 9, '#183734', 5);
      dot(
        0,
        23,
        11,
        head >= x ? '#ffbb30' : '#173c39',
        head >= x ? '#fff0a5' : ink,
        4,
      );
      if (head >= x)
        for (let s of [-1, 1]) line(38 * s, 23, 52 * s, 23, gold, 6);
      rect(-18, 63, 36, 10, col, null, 0, 5);
    });
  line(x1, 36, x2, 36, ink, 4);
  for (const x of [x1, x2]) line(x, 23, x, 50, ink, 4);
  rect(319, 12, 123, 43, '#f9f3e6', null);
  label(380, 34, '3.43 m', ink, 28);
  label(65, 34, '慢放', ink, 23);
  rect(
    21,
    266,
    598,
    120,
    grad(0, 266, 0, 386, '#234949', '#102c30'),
    null,
    0,
    20,
  );
  for (const [x, y, col] of [
    [x1, 298, '#70eac8'],
    [x2, 351, '#ffb061'],
  ]) {
    line(50, y, 592, y, '#42665f', 2);
    trace(
      (u) => {
        const h = 50 + Math.min(542, head - 50) * u;
        return [h, y - 24 * pulse(h - x)];
      },
      col,
      5,
      350,
    );
  }
  fade(t(0.487, 0.52), () => {
    line(x1, 327, x2, 327, paper, 3);
    for (const x of [x1, x2]) line(x, 319, x, 335, paper, 4);
    rect(327, 310, 106, 34, '#193a3a', null);
    label(380, 328, '10 ms', paper, 24);
  });
}
