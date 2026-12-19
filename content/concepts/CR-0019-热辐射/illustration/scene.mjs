import {
  pen,
  ink,
  paper,
  gold,
  tau,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '慢放示意。黄色波线由太阳射到岩石，部分向右上方反射，其余被吸收。红色长波从岩石表面向外发射，邻近岩石也送来红外线。';
export const beats = [
  [1, 0.11],
  [2, 0.21],
  [3, 0.33],
  [4, 0.43],
  [5, 0.57],
  [6, 0.66],
  [7, 0.75],
  [8, 0.86],
  [9, 0.94],
];
export function draw(c, p) {
  const { at, rect, dot, trace, line, fade, label, paint, oval, t } = pen(c, p),
    { grad } = brushes(c);

  rect(
    19,
    20,
    602,
    360,
    grad(0, 20, 0, 380, '#183d42', '#326274', '#abc7b8'),
    ink,
    4,
    31,
  );
  for (let j = 0; j < 24; j++)
    dot(
      55 + ((j * 137) % 533),
      43 + ((j * 37) % 121),
      j % 3 === 0 ? 2.5 : 1.5,
      '#fffae9a0',
    );
  label(558, 53, '慢放示意', paper, 22);
  at(122, 119, () => {
    for (let j = 0; j < 20; j++)
      at(
        0,
        0,
        () => line(0, -71, 0, -82 - 5 * sin(j + p * 26), gold, 6),
        (j * tau) / 20,
      );
    dot(
      0,
      0,
      65,
      grad(-19, -65, 23, 65, '#fffad2', '#ffcf49', '#eb7922'),
      '#ffd477',
      5,
    );
    for (let j = 0; j < 16; j++)
      dot(42 * sin(j * 5), 31 * cos(j * 11), 3 + (j % 5), '#ffe28990');
  });
  paint(
    'M21 300L140 269L352 294L619 254V349Q619 378 588 378H50Q21 378 21 349Z',
    grad(0, 275, 0, 380, '#e7c892', '#99714f'),
  );
  paint('M22 310L55 245L98 238L151 294L132 335H59Z', '#656d68', ink, 4);
  paint('M25 307L55 245L98 238L72 286Z', '#bba283');
  oval(387, 341, 183, 17, '#48292055');
  paint(
    'M209 326L253 258L314 221H416L488 261L533 330L470 347H267Z',
    grad(266, 211, 401, 346, '#baa992', '#735f53', '#474a49'),
    ink,
    5,
  );
  paint('M215 324L255 259L315 223H414L366 260L291 272Z', '#d9be94');
  paint('M366 260L414 223L487 264L463 307Z', '#a59782');
  paint('M294 275L365 263L320 343H266Z', '#927765');
  fade(t(0.435, 0.55), () =>
    paint(
      'M215 324L255 259L315 223H414L366 260L291 272Z',
      grad(322, 221, 333, 290, '#ffac49', '#ff873400'),
    ),
  );
  function wave(x, y, b, d, color, start, period, w) {
    const length = Math.hypot(b - x, d - y),
      front = Math.min(1, Math.max(0, (p - start) / 0.105));
    if (!front) return;
    at(
      x,
      y,
      () => {
        const fn = (u) => {
          let z = u * length * front;
          return [
            z,
            7 *
              sin(tau * (z / period - p * 24)) *
              Math.min(1, z / 16, (front * length - z) / 16),
          ];
        };
        trace(fn, ink, w + 3);
        trace(fn, color, w);
        const tip = front * length;
        if (tip > 22)
          at(tip, 0, () => paint('M0 0L-18 -11V11Z', color, ink, 2));
      },
      Math.atan2(d - y, b - x),
    );
  }
  wave(181, 148, 334, 220, '#ffcd3b', 0.01, 32, 8);
  wave(334, 219, 480, 111, '#ffdf7b', 0.45, 32, 4);
  wave(310, 220, 274, 76, '#ff7950', 0.57, 63, 6);
  wave(466, 245, 576, 162, '#ff7950', 0.59, 63, 6);
  wave(126, 273, 248, 261, '#ff7950', 0.75, 63, 6);
}
