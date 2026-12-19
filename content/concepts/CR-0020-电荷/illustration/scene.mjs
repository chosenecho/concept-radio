import {
  pen,
  ink,
  paper,
  red,
  gold,
  teal,
  blue,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes, ease } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '电荷示意，距离未按比例。两球各移走两个电子后同为正电，相互排斥。右球先补足两个电子，再多得两个，变为负电，两球相吸。';
export const beats = [
  [2, 0.16],
  [3, 0.26],
  [4, 0.35],
  [5, 0.46],
  [6, 0.54],
  [7, 0.63],
  [8, 0.74],
  [9, 0.9],
];
export function draw(c, p) {
  const { at, rect, dot, trace, line, fade, arrow, t } = pen(c, p),
    { grad } = brushes(c);

  rect(72, 29, 496, 28, grad(0, 29, 0, 57, '#dab580', '#a57343'), ink, 4);
  function sign(x, y, plus) {
    dot(x, y, 15, plus ? red : blue, ink, 2);
    line(x - 8, y, x + 8, y, paper, 4);
    if (plus) line(x, y - 8, x, y + 8, paper, 4);
  }
  const repel = t(0.633, 0.723) - t(0.762, 0.828),
    attract = t(0.9, 0.98);
  for (let side of [-1, 1]) {
    const anchor = 320 + side * 150,
      angle = 0.29 * repel - 0.274 * attract;
    const x = anchor + side * 211 * sin(angle),
      y = 58 + 211 * cos(angle);
    dot(anchor, 51, 9, gold, ink, 3);
    line(anchor, 58, x, y, ink, 4);
    dot(
      x,
      y,
      76,
      grad(
        x - 47,
        y - 65,
        x + 51,
        y + 56,
        '#668489',
        '#eafff7',
        '#bdcec9',
        '#859c9d',
        '#c7d7ce',
      ),
      ink,
      5,
    );
    at(x, y, () => {
      trace(
        (u) => [65 * cos(3.48 + u * 1.2), 65 * sin(3.48 + u * 1.2)],
        '#ffffffaa',
        6,
      );
      for (let j of [-1, 1]) {
        sign(j * 21, -18, true);
        const start = j < 0 ? 0.356 : 0.466;
        const away = t(start, start + 0.064),
          back =
            side === 1 ? t(j < 0 ? 0.744 : 0.791, j < 0 ? 0.782 : 0.829) : 0;
        const f = away - back;
        fade(1 - ease(0.77, 1, f), () =>
          sign(j * (21 + f * 55), 20 - 166 * f, false),
        );
        if (side === 1) {
          const f2 = t(j < 0 ? 0.837 : 0.872, j < 0 ? 0.867 : 0.899);
          fade(ease(0, 0.16, f2), () =>
            sign(j * 56 + 35 * (1 - f2), -134 * (1 - f2), false),
          );
        }
      }
    });
    const show = t(0.631, 0.655) - t(0.754, 0.81) + t(0.902, 0.927);
    fade(show, () => {
      const dir = p < 0.82 ? side : -side;
      arrow(
        x + dir * 11,
        y - 103,
        x + dir * 69,
        y - 103,
        p < 0.82 ? red : teal,
        9,
      );
    });
  }
}
