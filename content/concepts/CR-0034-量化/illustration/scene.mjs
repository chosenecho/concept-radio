import {
  pen,
  ink,
  teal,
  red,
  gold,
  paper,
  abs,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '量化示意。橙色样本位于两级之间，青色记录点只落在近一级。两点三毫伏记作两毫伏，移到中点时两边相差各半个间隔。';
export const beats = [
  [1, 0.08],
  [2, 0.14],
  [3, 0.21],
  [4, 0.3],
  [5, 0.39],
  [6, 0.49],
  [7, 0.57],
  [8, 0.65],
  [9, 0.74],
  [10, 0.83],
  [11, 0.92],
];

export function draw(c, p) {
  const { t, dot, rect, line, label, fade, dash } = pen(c, p);
  const { grad } = brushes(c);

  const value =
    2.3 +
    0.2 * t(0.65, 0.7) +
    0.33 * t(0.74, 0.78) -
    0.63 * t(0.81, 0.865) +
    0.3 * t(0.88, 0.93);
  const y = (v) => 306 - 210 * (v - 2),
    sample = y(value),
    best = value > 2.5 ? 3 : 2;
  label(81, 40, '毫伏', ink, 23);
  label(260, 40, '采样值', red, 25);
  label(512, 40, '记录值', teal, 25);
  for (const i of [2, 3]) {
    const h = y(i);
    rect(
      51,
      h - 22,
      64,
      44,
      grad(0, h - 22, 0, h + 22, paper, '#c9e5d9'),
      ink,
      3,
      12,
    );
    label(83, h, i, ink, 28);
    line(115, h, 582, h, '#98b5aa', 5);
    dot(512, h, 13, paper, ink, 3);
  }
  dash(() => line(162, 201, 576, 201, '#bfb9a7', 3));
  line(260, 96, 260, 306, ink, 5);
  for (const i of [2, 3]) {
    const h = y(i),
      active = i === best || value === 2.5;
    const color = active ? teal : '#93785e';
    fade(t(0.29, 0.34), () => {
      line(353, h, 353, sample, color, active ? 7 : 4);
      line(341, h, 365, h, color, 4);
      label(
        403,
        (h + sample) / 2,
        abs(value - i)
          .toFixed(2)
          .replace(/0$/, ''),
        color,
        24,
      );
    });
    fade(t(0.38, 0.45) * (active ? 1 : 0), () => {
      dot(512, h, 21, teal, ink, 4);
      dot(512, h, 8, paper);
    });
  }
  line(273, sample, 362, sample, red, 4);
  dot(260, sample, 19, gold, red, 5);
  rect(138, sample - 20, 80, 40, '#fff0c8', red, 3, 10);
  label(178, sample, value.toFixed(2).replace(/0$/, ''), red, 24);
  fade(t(0.52, 0.58), () =>
    label(
      321,
      362,
      '误差大小  ' +
        abs(value - best)
          .toFixed(2)
          .replace(/0$/, '') +
        ' 毫伏',
      ink,
      24,
    ),
  );
}
