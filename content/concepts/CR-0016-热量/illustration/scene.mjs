import {
  pen,
  ink,
  paper,
  red,
  gold,
  grey,
} from '../../../../src/illustrations/core/pen.mjs';
import { brushes } from '../../../../src/illustrations/core/shared.mjs';
export const alt =
  '隔热容器内等质量的水以导热薄膜分隔。净传热由左向右，两支温度计等幅反向变化，到四十摄氏度时净传热停止。';
export const beats = [
  [3, 0.26],
  [4, 0.36],
  [5, 0.46],
  [6, 0.58],
  [7, 0.68],
  [8, 0.77],
  [9, 0.88],
];
export function draw(c, p) {
  const { at, rect, dot, line, fade, dash, label, arrow, oval, t } = pen(c, p),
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
  const q = 1 - (1 - t(0.46, 0.945)) ** 1.4;
  oval(320, 355, 280, 16, '#203f3b20');
  rect(
    39,
    82,
    562,
    270,
    grad(0, 82, 0, 350, '#a2c0ac', '#47756c', ink),
    ink,
    5,
    32,
  );
  rect(57, 96, 526, 233, paper, ink, 4, 19);
  for (let i = 0; i < 2; i++) {
    const x = 67 + i * 257,
      hot = i ? q / 2 : 1 - q / 2;
    const water = 'hsl(' + (i ? 195 - 28 * q : 21 + 17 * q) + ' 68% 63%)';
    rect(
      x,
      143,
      249,
      177,
      grad(x, 143, x, 320, water, i ? '#4788a7' : '#cc5931'),
      null,
      0,
      8,
    );
    fade(q, () =>
      rect(
        x,
        143,
        249,
        177,
        grad(0, 143, 0, 320, '#a6cfb9', '#478d87'),
        null,
        0,
        8,
      ),
    );
    oval(x + 124, 144, 124, 9, '#fffceb99');
    line(x + 14, 168, x + 14, 295, '#ffffff75', 6);
    probe(i ? 474 : 166, 258, 32 + 160 * hot);
    rect(x + 53, 277, 99, 40, paper, ink, 2, 13);
    label(x + 102, 298, Math.round(20 + 40 * hot) + '°C', ink, 27);
  }
  rect(314, 91, 12, 237, grad(314, 0, 326, 0, grey, paper, grey), ink, 2, 4);
  fade(t(0.46, 0.49) * (1 - t(0.785, 0.862)), () => {
    arrow(245, 216, 395, 216, ink, 17);
    arrow(245, 216, 395, 216, gold, 10);
    for (let j = 0; j < 3; j++)
      dot(251 + ((p * 12 + j / 3) % 1) * 126, 216, 4, paper);
  });
  dash(() => line(104, 146, 532, 146, '#294e4880', 2));
}
