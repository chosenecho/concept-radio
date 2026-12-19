import {
  pen,
  ink,
  paper,
  red,
  cos,
  sin,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '接触测温示意。两支探头接触铝和木材后都降到二十摄氏度。温暖的指尖同时接触两板，铝板一侧热流箭头更粗，指尖降温更快。';
export const beats = [
  [1, 0.08],
  [2, 0.22],
  [4, 0.33],
  [6, 0.49],
  [7, 0.58],
  [8, 0.66],
  [9, 0.74],
  [10, 0.84],
];
export function draw(c, p) {
  const { at, rect, dot, trace, line, fade, label, arrow, paint, oval, t } =
      pen(c, p),
    { grad } = brushes(c);
  function probe(x, y, h) {
    at(x, y, () => {
      rect(
        -17,
        -214,
        34,
        214,
        grad(-17, 0, 17, 0, '#a0c0b6', paper, '#dbebe7'),
        ink,
        4,
        17,
      );
      dot(0, 0, 23, paper, ink, 4);
      line(0, -193, 0, 0, '#b2cbca', 11);
      for (let j = 0; j <= 8; j++)
        line(14, -32 - j * 20, j % 2 ? 22 : 29, -32 - j * 20, ink, 3);
      line(0, -h, 0, 0, red, 11);
      dot(0, 0, 15, red);
      dot(-5, -5, 4, '#ffd38b');
    });
  }
  const down = t(0.03, 0.11),
    lift = t(0.71, 0.79),
    touch = t(0.75, 0.84);
  for (let i = 0; i < 2; i++)
    at(169 + i * 302, 0, () => {
      oval(0, 353, 137, 13, '#203f3b20');
      rect(
        -130,
        266,
        260,
        83,
        i
          ? grad(0, 266, 0, 350, '#ffc882', '#b87943')
          : grad(
              -130,
              266,
              125,
              343,
              '#77929b',
              '#eef6ee',
              '#7996a0',
              '#bed4d7',
            ),
        ink,
        4,
      );
      if (i) {
        for (let j = 0; j < 6; j++)
          trace(
            (u) => [
              244 * u - 122,
              278 + j * 12 + 4 * sin(u * 8 + j) + 2 * cos(u * 15),
            ],
            '#98522f80',
            2,
          );
        oval(64, 311, 30, 11, null, '#99562d', 3);
        oval(64, 311, 15, 5, '#99562d');
      } else
        for (let j = 0; j < 7; j++)
          line(-117, 281 + j * 9, 115, 281 + j * 9, '#ffffff65', 2);
      line(-121, 273, 121, 273, '#fff7d8', 4);
      probe(-65, 243 - 26 * (1 - down), 152 - 80 * t(0.11, 0.27));
      fade(t(0.23, 0.28), () => label(-64, 310, '20°C', ink, 29));
      at(53, 266 - 310 * (1 - touch), () => {
        fade(lift, () => {
          paint(
            'M-48 -340H48V-51C48 17 -48 17 -48 -51Z',
            grad(-48, 0, 48, 0, '#d48258', '#ffddaf', '#eda171'),
            ink,
            4,
          );
          rect(
            -32,
            -107,
            64,
            76,
            grad(0, -110, 0, -30, '#fff3db', '#f6ae95'),
            '#b86f54',
            3,
            25,
          );
          line(-23, -83, -23, -68, paper, 4);
          for (let j = 0; j < 2; j++)
            line(-25, -142 - j * 10, 23, -144 - j * 10, '#b67351', 3);
          const cool = t(0.84, i ? 1 : 0.92) * (i ? 0.21 : 0.87);
          fade(cool, () =>
            paint('M-45 -49Q-45 -2 0 -2Q45 -2 45 -49Q0 -13 -45 -49', '#397e9f'),
          );
        });
      });
      fade(t(0.84, 0.87), () =>
        arrow(53, 247, 53, i ? 291 : 331, red, i ? 6 : 14),
      );
    });
}
