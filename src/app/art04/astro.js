export const palettes = {
  'TP-067': {
    dark: ['#061729', '#12556c', '#e0fffc', '#5ff1da', '#268dcc', '#87eced'],
    light: ['#f0fbfa', '#c5eee8', '#064e65', '#10868a', '#58b6c7', '#277c85'],
  },
  'TP-068': {
    dark: ['#100d2c', '#362670', '#fff2ff', '#afa1ff', '#696cec', '#c0b3ff'],
    light: ['#f8f5ff', '#e1d9fa', '#422481', '#7152c9', '#8794ec', '#574197'],
  },
  'TP-069': {
    dark: ['#240d23', '#6b264d', '#fff5e2', '#ff9eaf', '#d857aa', '#ffb3d2'],
    light: ['#fff6f6', '#fad6df', '#8b184c', '#bf406e', '#e49aac', '#9c365a'],
  },
  'TP-070': {
    dark: ['#1e0c0c', '#702c14', '#fff9c8', '#ffb341', '#ff653b', '#ffc777'],
    light: ['#fff9eb', '#ffe4b5', '#8f310d', '#c9620e', '#eea836', '#ad5b1e'],
  },
};

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const fixed = (n) => Number(n.toFixed(2));
const xy = (x, y) => `${fixed(x)} ${fixed(y)}`;
const silk = (d, color, opacity = 1, width = 0.8) =>
  `<path d="${d}" fill="none" stroke="${color}" opacity="${fixed(opacity)}" stroke-width="${width}"/>`;
const glow = (d, p, dark) =>
  `<g filter="url(#gl)">${silk(d, p[2], dark ? 0.52 : 0.28, 5)}</g>`;
const pearl = (x, y, r) => `<circle cx="${fixed(x)}" cy="${fixed(y)}" r="${r}" fill="url(#orb)"/>`;
const halo = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#core)"/>`;
const fade = (art) => `<g mask="url(#mk)">${art}</g>`;

export const scenes = {
  // 英仙座流星雨。每段发光的短迹反向延长后都经过同一辐射点。
  'TP-067'(p, dark) {
    const tail = `<defs><linearGradient id="tail" gradientUnits="userSpaceOnUse" x1="0" x2="100">
      <stop stop-color="${p[3]}" stop-opacity="0"/><stop offset=".7" stop-color="${p[3]}"/>
      <stop offset="1" stop-color="${p[2]}"/></linearGradient></defs>`;
    const stars = [[56, 66], [76, 45], [93, 52], [98, 34], [131, 43], [141, 31], [154, 50],
      [168, 76], [184, 38], [197, 43], [224, 35], [224, 120], [188, 124], [85, 107], [65, 120]];
    const trails = [[29, 91, 53], [51, 114, 78], [89, 97, 39], [76, 136, 89], [108, 116, 46],
      [128, 81, 31], [149, 139, 86], [161, 100, 43], [199, 132, 99], [205, 95, 47],
      [255, 112, 96], [228, 79, 62], [234, 57, 40]];
    const shower = trails.map(([x, y, length]) => {
      const angle = fixed(Math.atan2(y - 39, x - 123) * 180 / Math.PI);
      const bright = length > 70;
      return `<g transform="translate(${x} ${y}) rotate(${angle})">
        <g transform="translate(${-length} 0) scale(${length / 100} 1)">
        ${bright ? silk('M0 0L99 2.2M0 0L99 -2.2', 'url(#tail)', 0.6) : ''}
        ${silk('M0 0H100', 'url(#tail)', 1, 1.05)}</g>
        ${halo(0, 0, bright ? 16 : 8)}${pearl(0, 0, bright ? 2.6 : 1.55)}</g>`;
    }).join('');
    const ridge = 'M0 151L52 126 77 147 94 140 128 158 179 128 196 141 219 127 237 134 266 117 320 150';
    const folds = repeat(12, (i) => `<g transform="translate(${xy(i * 0.7, i * 3)})">
      ${silk(ridge, 'url(#lg)', 0.98 - i * 0.068)}</g>`);
    return tail + stars.map(([x, y], i) => pearl(x, y, i % 4 === 0 ? 1.65 : 1)).join('')
      + shower + fade(glow(ridge, p, dark) + folds + silk(ridge, p[2], 0.95, 1));
  },

  // 星轨。北极星的短弧也与其余星迹同心，圆心留空。
  'TP-068'(p, dark) {
    const trails = repeat(27, (i) => {
      const r = 6 + i * 4.12;
      const at = (a) => xy(135 + r * Math.cos(a), 99 + r * Math.sin(a));
      const arc = (a, b) => `M${at(a)}A${fixed(r)} ${fixed(r)} 0 0 1 ${at(b)}`;
      const a = 0.68 + i * 2.4;
      const b = a + 2.32;
      const strong = i % 4 === 0;
      const x = 135 + r * Math.cos(b);
      const y = 99 + r * Math.sin(b);
      const trail = (strong ? glow(arc(a, b), p, dark) : '')
        + silk(arc(a, b), strong ? p[2] : 'url(#lg)', 0.96, strong ? 1.05 : 0.82)
        + silk(arc(a + 3.13, b + 3.13), p[3], 0.42 + (i % 3) * 0.16)
        + pearl(x, y, i === 0 ? 3.4 : strong ? 2 : 1.2);
      return i < 19 ? trail : `<g opacity="${fixed((28 - i) / 10)}">${trail}</g>`;
    });
    return halo(135, 99, 64) + fade(trails);
  },

  // 恒星测光。光束在两倍距离处覆盖四倍面积，网格的单元大小保持不变。
  'TP-069'(p, dark) {
    const point = (t, u, v) => xy(76 + t * (73 + u * 11), 100 + t * (9 - u * 7 + v * 23));
    const grid = (t) => repeat(3 * t + 1, (i) => {
      const s = i * 2 / (3 * t) - 1;
      const outline = i === 0 || i === 3 * t;
      return silk(`M${point(t, s, -1)}L${point(t, s, 1)}M${point(t, -1, s)}L${point(t, 1, s)}`,
        outline ? p[2] : p[3], outline ? 1 : 0.8, outline ? 1.05 : 0.8);
    });
    const fan = repeat(17, (i) => silk(`M76 100L${point(2, -1, i / 8 - 1)}`,
      i % 8 === 0 ? p[2] : 'url(#lg)', i % 8 === 0 ? 0.88 : 0.64));
    const rays = repeat(8, (i) => {
      const r = i % 2 ? 32 : 53;
      return `<g transform="translate(76 100) rotate(${i * 45})">
        ${repeat(4, (j) => silk(`M6 -6Q10 ${-j} ${r - 5 * j} 0Q10 ${j} 6 6`,
          j === 0 ? p[2] : p[3], 1 - 0.14 * j))}</g>`;
    });
    const edges = `M${point(2, 1, -1)}L76 100 ${point(2, 1, 1)}`;
    return halo(76, 100, 66) + glow(edges, p, dark) + fan + silk(edges, p[2])
      + grid(2) + grid(1) + rays + pearl(76, 100, 8);
  },

  // 日环食。月轮之外的细密亮环与两侧偏食的光弧沿同一条斜线排列。
  'TP-070'(p, dark) {
    const ring = (r) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
    const ripples = repeat(24, (i) => `<ellipse rx="${fixed(56 + i * 0.88)}" ry="52"
      transform="rotate(${i * 7.5})" fill="none" stroke="url(#lg)" stroke-width=".7"
      opacity="${fixed(0.72 - i * 0.016)}"/>`);
    const partial = repeat(6, (i) => silk(`M5 -15A${16 + i} ${16 + i} 0 0 0 5 15`, p[3], 0.85))
      + silk('M5 -15A16 16 0 1 0 5 15', p[2], 1, 1.05)
      + silk('M5 -15A15 15 0 0 0 5 15', p[3]);
    const edge = repeat(7, (i) => silk(ring(45 + i), i < 4 ? p[2] : p[3], 1, 0.86));
    return `<g transform="translate(147 105) rotate(-11)">
      ${halo(0, 0, 95)}${ripples}${glow(ring(49), p, dark)}
      <circle r="44.5" fill="${p[0]}" opacity=".91"/>${edge}
      <g transform="translate(-105 0)">${partial}</g>
      <g transform="translate(105 0) scale(-1 1)">${partial}</g></g>`;
  },
};

export const paths = {
  // 太阳系小天体 · 彗星、流星体、流星、偶现流星、流星雨、辐射点
  'CR-0397': 'M3 13Q6 5 21 3q-7 5-9 14a5 5 0 1 1-9-4ZM7.5 14a1.5 1.5 0 1 0 .01 0M11 12l9-5',
  'CR-0398': 'M3 10l5-6 9 1 4 7-4 7-8 2-6-5ZM8 4l3 6-3 4-5 2M11 10l6-5M8 14l5 2 4 3',
  'CR-0399': 'M7 10l1.6 4.4L13 16l-4.4 1.6L7 22l-1.6-4.4L2 16l3.4-1.6ZM10 12L20 2M14 13l7-7',
  'CR-0400': 'M2 20l5-6 4 4 5-7 6 9ZM6 10l9-7M5 4h.1M20 7h.1',
  'CR-0401': 'M5 10l6-7M9 16 20 4M17 18l5-6M4 10a1.3 1.3 0 1 0 .01 0M8 16a1.5 1.5 0 1 0 .01 0M16 18a1.3 1.3 0 1 0 .01 0',
  'CR-0402': 'M12 4a2.5 2.5 0 1 0 .01 0M7 9l-5 3m7 0-4 7m7-6v9m3-10 4 7m-2-10 5 3',

  // 星空观测 · 天球、天极、周日运动、北极星、拱极星、恒星日
  'CR-0403': 'M12 2.5a9.5 9.5 0 1 0 .01 0M2.5 12a9.5 3.5 0 1 0 19 0 9.5 3.5 0 1 0-19 0M12 12h.1',
  'CR-0404': 'M12 6a6 6 0 1 0 .01 0M6 21 18 3m-4 1 4-1 .6 4M5.4 17l.6 4 4-1',
  'CR-0405': 'M3 19A14 14 0 0 1 17 5h3M8 19a9 9 0 0 1 9-9M13 19a4 4 0 0 1 4-4M17 2l3 3-3 3M18 19h.1',
  'CR-0406': 'M12 2l2 7 6 2-6 2-2 7-2-7-6-2 6-2ZM5 15a8 8 0 0 0 4 4M15 19a8 8 0 0 0 4-4',
  'CR-0407': 'M2 21h20M12 3a7 7 0 1 0 7 7M12 10h.1M18 2v5m-2.5-2.5h5',
  'CR-0408': 'M20 10a9 9 0 1 1-10-7M11.5 8v5l4 2M18 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z',

  // 恒星测光与测距 · 光年、周年视差、秒差距、光度、视星等、绝对星等
  'CR-0409': 'M6 3l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM3 15h18m-4-4 4 4-4 4M3 19v2h18v-2',
  'CR-0410': 'M4 17 16 5M20 17 8 5M4 17a2 2 0 1 0 .01 0M20 17a2 2 0 1 0 .01 0M6 19h12M5 2h.3M19 2h.3',
  'CR-0411': 'M6 3v17h13ZM6 15h5v5M6 11q3 0 5-2',
  'CR-0412': 'M12 8a4 4 0 1 0 .01 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  'CR-0413': 'M2 13Q12 1 22 13 12 25 2 13ZM12 9l1.2 2.8L16 13l-2.8 1.2L12 17l-1.2-2.8L8 13l2.8-1.2Z',
  'CR-0414': 'M6 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM18 3v6m-3-3h6M6 13v7m12-7v7M3 20h18',

  // 日食 · 日食、黄白交点、视直径、日全食、日环食、日偏食
  'CR-0415': 'M9 5a7 7 0 1 0 .01 0M16 6a6 6 0 1 0 .01 0',
  'CR-0416': 'M2 12h7m6 0h7M3 20Q7 19 10 14M14 10q3-5 7-6M12 9a3 3 0 1 0 .01 0',
  'CR-0417': 'M2 12l11-5.4M2 12l11 5.4M7 10q1 2 0 4M15.5 6a6 6 0 1 0 .01 0',
  'CR-0418': 'M12 6a6 6 0 1 0 .01 0M2 13q0-8 7-10M14 2q7 1 8 7M22 13q-2 7-9 9M9 21q-4-1-6-4',
  'CR-0419': 'M12 2a10 10 0 1 0 .01 0M12 5.5a6.5 6.5 0 1 0 .01 0',
  'CR-0420': 'M8 4a9 9 0 1 0 12 12A9 9 0 0 1 8 4ZM14 3v2m5 0-2 2m4 3h-2',
};
