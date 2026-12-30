export const palettes = {
  'TP-063': {
    dark: ['#250e0c', '#72291d', '#fff3d5', '#ff995b', '#ef4747', '#ffc498'],
    light: ['#fff6ef', '#f7dac5', '#922f0c', '#c54d24', '#ee9461', '#ac4830'],
  },
  'TP-064': {
    dark: ['#081b2e', '#144e70', '#edffff', '#8be6ff', '#5493ff', '#b1e6ff'],
    light: ['#f3fbff', '#cfebfa', '#114d83', '#2487b4', '#77c8df', '#175d89'],
  },
  'TP-065': {
    dark: ['#041c20', '#07534e', '#e2fff2', '#50e8c5', '#25a5c0', '#90e9df'],
    light: ['#f1fbf8', '#c5ebe2', '#00534a', '#178e81', '#5bc8c2', '#116359'],
  },
  'TP-066': {
    dark: ['#0e1231', '#373578', '#f6f1ff', '#acbaff', '#6f7ef8', '#cac8ff'],
    light: ['#f6f5ff', '#dedffb', '#373384', '#586dc2', '#8f9eef', '#464e9b'],
  },
};

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const round = (v) => Number(v.toFixed(2));
const xy = (x, y) => `${round(x)} ${round(y)}`;
const silk = (d, color = 'url(#lg)', opacity = 1, width = 0.8) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${round(opacity)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const glow = (d, p, dark) =>
  `<path d="${d}" fill="none" stroke="${p[2]}" stroke-width="5" opacity="${dark ? 0.46 : 0.23}" filter="url(#gl)"/>`;
const pearl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#orb)"/>`;
const fade = (s) => `<g mask="url(#mk)">${s}</g>`;

export const scenes = {
  // 三个台站的测距圆都经过同一个震中，横穿圆心区域的是地震记录。
  'TP-063'(p, dark) {
    const x = 142, y = 106;
    const stations = [[86, 110], [151, 65], [186, 129]];
    const rings = stations.map(([cx, cy]) => {
      const radius = Math.hypot(cx - x, cy - y);
      return repeat(12, (i) => {
        const r = round(radius * (1 - i * 0.075));
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${i === 0 ? p[2] : 'url(#lg)'}" stroke-width="${i === 0 ? 1.05 : 0.75}" opacity="${round(1 - i * 0.071)}"/>`;
      }) + pearl(cx, cy, 2.7);
    }).join('');
    const trace = 'M0 106H43l5 -2 4 4 5 -6 5 7 6 -3h16l5 -8 4 16 5 -9 5 2 4 -14 5 24 4 -17 5 8 4 -27 5 46 5 -16 3 -5H142l5 -41 6 78 6 -61 5 38 5 -18 4 7 5 -16 6 22 5 -12 6 4 6 -2 6 1 5 -5 6 8 5 -4H320';
    return fade(glow(trace, p, dark)) + rings + fade(silk(trace, p[2], 1, 1.05))
      + '<ellipse cx="142" cy="106" rx="22" ry="22" fill="url(#core)"/>'
      + pearl(x, y, 4.6);
  },

  // 细枝和冰壳沿枝干上挑。每束冰凌都从枝条下缘收尖。
  'TP-064'(p, dark) {
    const twig = 'M16 151Q103 121 159 105T271 80M120 117Q86 98 70 51M175 101Q196 86 210 48';
    const branches = repeat(8, (i) => silk(
      `M16 ${149 + 2*i}Q103 ${119 + 1.6*i} 159 ${103 + 1.1*i}T271 ${78 + 0.5*i}
       M${121 - i*1.6} ${116 + i*0.6}Q${87 - i*1.3} 98 ${71 - i*0.25} 51
       M${172 + i*1.8} 100Q${194 + i} 86 ${209 + i*0.25} 48`,
      i === 0 || i === 7 ? p[2] : 'url(#lg)', 0.92,
    ));
    const forks = repeat(4, (i) => silk(
      `M${93 - i} ${96 + i}Q69 ${84 + i} 47 80M${198 + i} ${76 - i}Q218 ${72 - i} 226 59`,
      'url(#lg)', 0.94,
    ));
    const ice = [[64, 24, 6], [86, 43, 8], [103, 25, 5], [132, 44, 8], [151, 25, 6],
      [173, 49, 9], [192, 34, 6], [215, 20, 5], [234, 31, 7]].map(([x, h, w]) => repeat(5, (i) => {
      const u = (i - 2) * w / 2;
      const y = x < 159 ? 109.5 + (159 - x)*0.365 : 109.5 - (x - 159)*0.348 + 0.00078*(x - 159)**2;
      return silk(`M${xy(x + u, y - u/3)}Q${xy(x + 0.45*u, y + h*0.24)} ${xy(x, y + h)}`,
        i === 0 ? p[2] : 'url(#lg)', 0.95 - i*0.07);
    })).join('');
    const rain = repeat(21, (i) => {
      const x = 14 + i*11, y = 14 + i*37 % 58;
      return silk(`M${x} ${y}l-6 21`, p[3], 0.25 + (i%4)*0.09, 0.7);
    });
    const drops = [[50, 106], [108, 53], [141, 83], [179, 42], [236, 54]].map(([x, y]) =>
      silk(`M${x} ${y - 13}c-2 4 -6 9 -6 13a5 5 0 0 0 10 0q0 -4 -4 -13Z`, p[2], 0.91, 0.95)
      + pearl(x - 3, y, 1.6)).join('');
    return fade(rain) + glow(twig, p, dark) + branches + forks + ice + drops;
  },

  // 俯瞰海岸，两侧碎波之间留出缺口。沿岸的水汇入窄流，在外海扇开。
  'TP-065'(p, dark) {
    const beach = repeat(8, (i) => silk(
      `M0 ${151 + 4*i}Q68 ${175 + 3*i} 147 ${155 + 4*i}T320 ${148 + 4*i}`, p[3], 0.84 - i*0.08,
    ));
    const swell = repeat(3, (j) => repeat(7, (i) => {
      const y = 64 + 32*j + 2*i, gap = 6*j - i;
      return silk(`M0 ${y - 6}q24 ${14 - i} 48 2T${115 - gap} ${y + 4}
        M${179 + gap} ${y - 4}q34 ${-15 + i} 67 -4T320 ${y - 9}`,
        i === 6 ? p[2] : 'url(#lg)', 0.4 + 0.09*i, i === 6 ? 1 : 0.72);
    }));
    const foam = repeat(3, (j) => {
      const y = 82 + j*32;
      return silk(`M25 ${y}q9 5 16 1t16 -4 13 -3 18 0 15 4
        M${184 + j*6} ${y - 11}q8 -4 15 -4t16 -2 19 1 18 2 14 2`, p[2], 0.94, 0.93);
    });
    const jet = (s, t) => `M${xy(145 + s*(92 - t*38), 145 + t*10)}
      C${xy(145 + s*7, 144 + t*13)} ${xy(145 + s*(22 - t*20), 116)} ${xy(145 + s*(18 - t*17), 87)}
      C${xy(145 + s*(15 - t*16), 37 - t*20)} ${xy(145 + s*(60 - t*35), 37 - t*23)} ${xy(145 + s*(72 - t*30), 48 - t*32)}`;
    const streams = [-1, 1].map((s) => repeat(10, (i) =>
      silk(jet(s, i/9), i % 4 ? 'url(#lg)' : p[2], 0.96 - i*0.025),
    )).join('');
    return fade(beach + swell + foam) + glow(jet(-1, 0.56) + jet(1, 0.56), p, dark) + streams;
  },

  // 山脊围成冰斗，弯曲的冰舌向近处展宽，末端露出弧形冰崖。
  'TP-066'(p, dark) {
    const peaks = repeat(14, (i) => {
      const t = i/13;
      return silk(`M${xy(10 + t*74, 125 - t*22)}L77 55L${xy(99 - t*12, 76 + t*25)}
        M${xy(62 + 62*t, 111 - t*29)}L135 25L${xy(176 - 29*t, 76 + t*9)}
        M${xy(156 + 28*t, 86 + t*11)}L199 46L${xy(256 - t*38, 103 - t*5)}`,
        i === 0 ? p[2] : 'url(#lg)', 0.97 - t*0.42,
      );
    });
    const valley = repeat(12, (i) => silk(
      `M${4 + i*4} ${99 + i*8}Q52 ${105 + i*3} ${88 + i} ${125 + i*3}
       M${300 - i*2} ${77 + i*8}Q${224 + i*2} ${100 + i*5} ${171 + i*4} ${110 + i*4}`,
      p[3], 0.72 - i*0.035,
    ));
    const ice = (t) => `M${xy(107 + t*43, 87 - t*6)}C${xy(212 + t*24, 100 - t*10)} ${xy(41 + t*70, 119 - t*19)} ${xy(96 + t*121, 153 + 39*t*(1 - t))}`;
    const tongue = repeat(30, (i) => silk(ice(i/29), i%6 ? 'url(#lg)' : p[2], 0.94));
    const face = repeat(6, (i) => silk(`M96 ${153 + i*3}Q156 ${172.5 + i*4} 217 ${153 + i*2}`,
      i === 0 ? p[2] : p[3], 1 - 0.11*i));
    const rims = 'M107 87L150 81M96 153v15M217 153v10';
    return fade(valley) + peaks + glow(ice(0.5), p, dark) + tongue + face + silk(rims, p[2]);
  },
};

export const paths = {
  // 地震学 · 断层、震源、震中、地震纵波、地震横波、震中距
  'CR-0373': 'M15 2 9 22M2 5h12M2 10h10M2 15h9M13 9h9M11 14h11M10 19h12',
  'CR-0374': 'M2 4h20M12 12a3 3 0 1 0 .01 0M7 10q-5 5 0 10M17 10q5 5 0 10M17 5l-4 7M11 18l-2 4',
  'CR-0375': 'M2 8h7m6 0h7M12 5a3 3 0 1 0 .01 0M12 14v1M10 19l2-2 2 2-2 2z',
  'CR-0376': 'M3 10v9M9 10v9M12 10v9M15 10v9M21 10v9M5 5h14m-2-2 2 2-2 2M7 3 5 5l2 2',
  'CR-0377': 'M2 12C6-7 10 31 14 12Q18 0 22 12M5 12v9m-2-2 2 2 2-2M11 3v9M9 5l2-2 2 2',
  'CR-0378': 'M3 11l4-8 4 8zM18 5a3 3 0 1 0 .01 0M7 15v6m11-6v6M7 18h11',

  // 气象学 · 雪花、逆温层、融化层、过冷水、冻雨、雨凇
  'CR-0379': 'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10l3-1-1-3M18 18l-1-3 3-1M4 14l3 1-1 3M18 6l-1 3 3 1',
  'CR-0380': 'M3 3v18h18M10 18l-3-4 11-6-4-5M3 8h9M12 14h9',
  'CR-0381': 'M3 9h18M3 13h18M7 2v4M5 3l4 2M5 5l4-2M16 15q-5 6 0 6t0-6Z',
  'CR-0382': 'M11 3Q4 12 4 15a7 7 0 0 0 14 0q0-2-2-5M8 15q0 3 3 3M16 5h6',
  'CR-0383': 'M6 3 4 8M12 4l-2 5M19 2l-2 5M2 17l20-6M8 15l2 6 2-7M16 13l1 4 2-5',
  'CR-0384': 'M5 15l14-7M10 12 8 7M4 12l2-1-1-3a3 3 0 0 1 6-2l1 2 5-3a3.5 3.5 0 0 1 3 6L6 18q-3 2-4-2-1-3 2-4Z',

  // 海洋学 · 风浪、涌浪、波浪浅化、碎波、波浪增水、离岸流
  'CR-0385': 'M2 6h9a2 2 0 1 0-2-2M5 10h13a2 2 0 1 0-2-2M2 18q4 0 6-4 2 8 8 0 2 5 6 4',
  'CR-0386': 'M2 7q5-5 10 0t10 0M2 13q5-5 10 0t10 0M2 19q5-5 10 0t10 0',
  'CR-0387': 'M2 10q4-6 8 0t6-1q2-11 4 0l2 3M2 21Q13 20 22 15',
  'CR-0388': 'M2 19C9 17 5 5 15 5q6 0 6 6c-3-4-8-2-7 3q1 5 8 5M6 20q3-2 4-6M18 13h.1M21 15h.1',
  'CR-0389': 'M2 13q3-4 6 0t6 0Q17 9 22 9M2 21q14 0 20-8M15 9V2m-3 3 3-3 3 3',
  'CR-0390': 'M2 18q10 0 10-7V3m-4 4 4-4 4 4M22 18q-10 0-10-7M2 11q3-3 6 0m8 0q3-3 6 0M3 21h18',

  // 冰川学 · 粒雪、冰川冰、冰川运动、冰川消融、冰川物质平衡、冰川退缩
  'CR-0391': 'M2 20h20M5 13a2.5 2.5 0 1 0 .01 0M12 13a2.5 2.5 0 1 0 .01 0M19 13a2.5 2.5 0 1 0 .01 0M9 7a2 2 0 1 0 .01 0M15 6a2 2 0 1 0 .01 0M12 3h.1',
  'CR-0392': 'M3 7l9-5 9 5v11l-9 4-9-4zM3 7l9 4 9-4M12 11v11M7 11a2 2 0 1 0 .01 0M17 15h.1',
  'CR-0393': 'M2 7q5 11 20 14M2 12q5 9 12 10M7 13V3h5l-2 2 2 2H7M14 9l7 7m-5 0h5v-5',
  'CR-0394': 'M2 10h12l-2 6H2ZM6 10V2M2 6h1m6 0h2m3 0h2M18 11q-8 10 0 10t0-10ZM2 20h9',
  'CR-0395': 'M12 3v17m-5 0h10M3 7h18M6 7l-4 8q4 4 8 0ZM18 7l-4 8q4 4 8 0Z',
  'CR-0396': 'M2 6q4 5 10 6l-2 6M2 13q6 6 20 8M21 6H11m3-3-3 3 3 3M19 13v1m0 3v1',
};
