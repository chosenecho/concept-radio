import {
  pen,
  ink,
  teal,
  red,
  gold,
  tau,
  sin,
  max,
  min,
} from '../../../../src/illustrations/core/pen.mjs';
import {} from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '同一毫秒内，上下两条波形各变化一周。上面等间隔采八次，下面在相邻读数间各加一次，变成十六次。右端是下一周期起点。';
export const beats = [
  [1, 0.1],
  [2, 0.21],
  [3, 0.32],
  [4, 0.45],
  [5, 0.55],
  [6, 0.65],
  [7, 0.77],
  [8, 0.86],
];

export function draw(c, p) {
  const { t, dot, line, label, trace, fade } = pen(c, p);

  label(320, 31, '1 毫秒', ink, 24);
  for (const x of [86, 566]) {
    line(x, 30, x, 361, '#b4c7ba', 3);
    line(x, 32, x === 86 ? 245 : 395, 32, ink, 4);
  }
  for (const y of [125, 294]) {
    const second = y > 200;
    const fn = (u) => [86 + u * 480, y - 59 * sin(tau * u)];
    line(70, y, 585, y, '#91b5a6', 4);
    trace(fn, teal, 6);
    const sweep = t(0.31, 0.55),
      extra = t(0.65, 0.77);
    for (let i = 0; i < 16; i++) {
      const u = i / 16,
        [x, py] = fn(u);
      if (i % 2 && !second) continue;
      const amount =
        i % 2
          ? min(1, max(0, (extra - u) * 16))
          : min(1, max(0, (sweep - u) * 12));
      const intro = 1 - t(0.07, 0.11);
      fade(max(amount, intro), () => {
        line(x, y + 70, x, py, i % 2 ? '#d4925a' : '#8bbcac', 3);
        dot(x, py, 10, i % 2 ? '#ff9636' : gold, ink, 3);
        line(x - 4, y + 70, x + 4, y + 70, ink, 4);
      });
    }
    fade(t(0.53, 0.56) * (second ? 1 - t(0.64, 0.66) : 1), () =>
      label(41, y, '8', ink, 31),
    );
    if (second) fade(t(0.76, 0.79), () => label(41, y, '16', red, 31));
  }
  const h = 480 * t(0.12, 0.3);
  fade(t(0.11, 0.13) * (1 - t(0.3, 0.32)), () => {
    line(86 + h, 52, 86 + h, 355, red, 3);
    for (const y of [125, 294])
      dot(86 + h, y - 59 * sin((tau * h) / 480), 10, gold, ink, 3);
  });
}
