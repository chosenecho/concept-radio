import {
  pen,
  tau,
  ink,
  paper,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes, ease } from '../../../../src/illustrations/core/shared.mjs';

export const alt =
  '慢放示意。橙色二十齿主动轮顺时针转一圈，青色六十齿从动轮逆时针转三分之一圈。两轮啮合处每次各经过一个齿。';
export const beats = [
  [1, 0.08],
  [2, 0.17],
  [3, 0.23],
  [4, 0.36],
  [5, 0.45],
  [6, 0.53],
  [7, 0.65],
  [8, 0.75],
  [9, 0.87],
  [10, 0.91],
];
const moduleSize = 5.6;
// 20° involutes. Tooth thickness is just under half a pitch for running clearance.
function outline(n) {
  const r = (n * moduleSize) / 2,
    root = r - 1.25 * moduleSize,
    tip = r + moduleSize,
    base = r * cos(tau / 18);
  const involute = (radius) => {
    const t = Math.sqrt(Math.max(0, (radius / base) ** 2 - 1));
    return t - Math.atan(t);
  };
  const half = (radius) => (tau * 0.237) / n + involute(r) - involute(radius);
  const path = new Path2D();
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      start = Math.max(root, base);
    const point = (rad, angle) =>
      path.lineTo(rad * cos(angle), rad * sin(angle));
    point(root, a - half(start));
    for (let k = 0; k <= 8; k++) {
      const rad = start + ((tip - start) * k) / 8;
      point(rad, a - half(rad));
    }
    for (let k = 8; k >= 0; k--) {
      const rad = start + ((tip - start) * k) / 8;
      point(rad, a + half(rad));
    }
    point(root, a + half(start));
  }
  path.closePath();
  return path;
}
let small, large;
export function draw(c, p) {
  small ??= outline(20);
  large ??= outline(60);
  const { at, dot, paint, line, fade, label, trace } = pen(c, p),
    { grad } = brushes(c);
  // The first three steps isolate a pitch at a time. The following 17 restore both hands to noon.
  const step = (a, b) => ease(a, b, p);
  const turns =
    p < 0.36
      ? p / 0.18
      : p < 0.75
        ? 2 +
          (step(0.36, 0.397) +
            step(0.405, 0.442) +
            step(0.45, 0.49) +
            17 * step(0.49, 0.75)) /
            20
        : p < 0.91
          ? 3 + step(0.75, 0.87)
          : 4 + step(0.91, 1) * 3;
  const sector = step(0.75, 0.87);
  function wheel(x, n, theta) {
    const driver = n === 20,
      r = (n * moduleSize) / 2;
    const body = driver ? small : large,
      edge = driver ? '#873916' : '#143e40';
    const enamel = driver
      ? grad(-r, -r, r, r, '#ffda89', '#f89137', '#c04823')
      : grad(-r, -r, r, r, '#9fe2bc', '#3ca491', '#126869');
    const face = () =>
      at(
        0,
        0,
        () => paint(body, enamel, edge, 1.1),
        theta + (driver ? 0 : tau / 120),
      );
    at(x, 195, () => {
      c.save();
      c.shadowColor = '#55341c4d';
      c.shadowBlur = 12;
      c.shadowOffsetY = 9;
      at(0, 5, () => paint(body, edge), theta + (driver ? 0 : tau / 120));
      c.restore();
      face();
      dot(0, 0, r - 13, enamel, edge, 3);
      dot(0, 0, r - 17, null, '#fff8cc99', 2);
      if (!driver)
        at(
          0,
          0,
          () => {
            for (let i = 0; i < 6; i++)
              at(
                0,
                0,
                () => {
                  paint(
                    'M49 -10 Q49 -15 60 -20 L98 -46 Q121 -58 126 -39 A135 135 0 0 1 126 39 Q121 58 98 46 L60 20 Q49 15 49 10 Q51 0 49 -10 Z',
                    '#f9f3e6',
                    edge,
                    5,
                  );
                },
                (i * tau) / 6,
              );
          },
          theta,
        );
      const sign = driver ? 1 : -1;
      const radius = r - 25;
      const mark = theta - tau / 4;
      if (p >= 0.75)
        fade(1 - step(0.87, 0.91), () => {
          trace(
            (u) => [
              radius * sin(sign * tau * sector * u * (driver ? 1 : 1 / 3)),
              -radius * cos(sign * tau * sector * u * (driver ? 1 : 1 / 3)),
            ],
            '#ffe775',
            driver ? 7 : 10,
          );
        });
      line(
        0,
        0,
        radius * cos(mark),
        radius * sin(mark),
        edge,
        driver ? 12 : 21,
      );
      line(
        0,
        0,
        radius * cos(mark),
        radius * sin(mark),
        paper,
        driver ? 6 : 10,
      );
      dot(
        radius * cos(mark),
        radius * sin(mark),
        driver ? 7 : 11,
        paper,
        edge,
        3,
      );
      dot(
        0,
        0,
        driver ? 18 : 33,
        grad(0, -23, 0, 23, '#fff2ca', '#b68448'),
        edge,
        3,
      );
      dot(
        0,
        0,
        driver ? 11 : 20,
        grad(-10, -10, 10, 10, '#9abaa8', ink),
        ink,
        2,
      );
      line(
        -5 * cos(theta),
        -5 * sin(theta),
        5 * cos(theta),
        5 * sin(theta),
        paper,
        3,
      );
      if (driver) {
        trace(
          (u) => [86 * sin(u * 1.64 - 1.14), -86 * cos(u * 1.64 - 1.14)],
          edge,
          6,
        );
        at(
          86 * sin(0.5),
          -86 * cos(0.5),
          () => paint('M-8 -10 L12 0 L-8 10 Z', edge),
          0.5,
        );
      }
    });
  }
  wheel(151, 20, tau * turns);
  wheel(375, 60, (-tau * turns) / 3);
  label(74, 42, '慢放', ink, 22);
}
