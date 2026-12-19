import {
  pen,
  ink,
  paper,
  red,
  teal,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '同温、等质量的水和橄榄油吸收相同热量。虚线为起始读数，油的温升约为水的两倍。';
export const beats = [
  [1, 0.11],
  [2, 0.24],
  [3, 0.38],
  [4, 0.56],
  [5, 0.75],
  [6, 0.88],
];
export function draw(c, p) {
  const { at, rect, dot, line, fade, dash, label, paint, oval, t } = pen(c, p),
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
  const heat = t(0.41, 0.81);
  for (let i = 0; i < 2; i++)
    at(170 + 300 * i, 0, () => {
      oval(0, 357, 134, 12, '#203f3b20');
      rect(-119, 309, 238, 45, grad(0, 308, 0, 354, teal, ink), ink, 4);
      rect(-99, 305, 198, 20, '#633f30', ink, 3);
      fade(t(0.4, 0.44) - t(0.8, 0.84), () => {
        for (let j = -3; j <= 3; j++)
          rect(j * 26 - 10, 310, 20, 10, '#ffae34', null, 0, 5);
      });
      paint(
        'M-109 78L-126 56H126L109 78V281Q109 306 84 306H-84Q-109 306 -109 281Z',
        grad(-110, 0, 110, 0, '#bdceca', paper, '#dcebe5'),
        ink,
        4,
      );
      let level = i ? 119 : 135;
      rect(
        -103,
        level,
        206,
        300 - level,
        grad(
          -100,
          0,
          100,
          0,
          ...(i
            ? ['#c08618', '#ffdf61', '#d19711']
            : ['#4286a1', '#9ad9e0', '#4998a7']),
        ),
        null,
        0,
        17,
      );
      oval(0, level, 103, 9, i ? '#ffec9d' : '#c0eff2');
      line(-90, 85, -90, 263, '#ffffff96', 7);
      probe(-41, 255, 62 + heat * (i ? 120 : 60));
      dash(() => line(-72, 193, 87, 193, ink, 3));
      const top = 193 - heat * (i ? 120 : 60);
      if (top < 191) {
        line(22, 193, 22, top, red, 9);
        line(8, top, 39, top, red, 5);
      }
      rect(-8, 215, 103, 71, paper, ink, 2, 12);
      label(43, 236, i ? '橄榄油' : '水', ink, 25);
      label(43, 267, '1 kg', ink, 23);
    });
}
