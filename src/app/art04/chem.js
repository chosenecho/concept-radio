// 界面化学、酸碱化学、金属腐蚀、物质分离、食品化学、分子结构
export const palettes = {
  'TP-035': {
    dark: ['#041d1b', '#0c5950', '#eeffed', '#65f5c1', '#29b9be', '#a1ebd6'],
    light: ['#f2fbf7', '#c3efe3', '#075945', '#138b77', '#4eacc3', '#136b5c'],
  },
  'TP-036': {
    dark: ['#200b28', '#542257', '#ffe6f6', '#f189ee', '#9e6ff0', '#ebafe0'],
    light: ['#fcf4fc', '#f0d3f0', '#78105e', '#ad3fa3', '#8b69d3', '#9d3a8d'],
  },
  'TP-037': {
    dark: ['#21100b', '#622e19', '#fff1da', '#ffa16c', '#ed5d3a', '#f4b28c'],
    light: ['#fcf5ef', '#f7dcc5', '#7d2d0f', '#be4d1c', '#d48143', '#9a4926'],
  },
  'TP-038': {
    dark: ['#041724', '#084967', '#e8fcff', '#69dcf7', '#4d96e8', '#97e3f4'],
    light: ['#f2fafc', '#cdeaf7', '#06476e', '#117eaa', '#54adc5', '#145e89'],
  },
  'TP-039': {
    dark: ['#211707', '#584316', '#fff9e4', '#ffda80', '#f1a344', '#f8e5b3'],
    light: ['#fdfaf0', '#f3e4bb', '#6f4508', '#a67515', '#d89f45', '#825917'],
  },
  'TP-040': {
    dark: ['#0c1030', '#253574', '#eef6ff', '#a4c2ff', '#9071fc', '#bcc4f8'],
    light: ['#f6f6ff', '#d8e1ff', '#233c91', '#4e62c5', '#9384e2', '#3c519d'],
  },
};

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const round = (x) => Number(x.toFixed(2));
const silk = (d, color = 'url(#lg)', opacity = 1, width = 0.8) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${round(opacity)}"/>`;
const pearl = (x, y, r) =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="url(#orb)"/>`;
const glow = (d, color, dark) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="6" opacity="${dark ? 0.5 : 0.25}" filter="url(#gl)"/>`;
const fade = (svg) => `<g mask="url(#mk)">${svg}</g>`;

export const scenes = {
  // 油滴周围的亲水头朝外，细链朝向油相，水流沿滴面分开。
  'TP-035'(p, dark) {
    const oil = dark ? '#ffdb85' : '#b1610d';
    const current = repeat(14, (i) => {
      const y = 131 + 3 * i;
      return silk(`M0 ${y}C65 ${y - 46} 75 ${201 - i} 162 ${165 + i * 2}S237 ${93 + i * 6} 320 ${123 + i * 3}`,
        p[3], 0.85 - i * 0.045);
    });
    const shell = repeat(36, (i) =>
      `<g transform="rotate(${i * 10} 134 93)">`
      + silk('M134 35Q141 42 136 49T138 61M136 35Q144 42 139 49T141 61', p[2], 0.88)
      + pearl(134, 32, 3.25) + '</g>');
    const lens = repeat(13, (i) => {
      const r = 29 - 2 * i;
      return silk(`M${134 - r} ${93 - i / 2}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
        i % 4 ? oil : p[2], 0.95 - i * 0.04);
    });
    return fade(current) + glow('M105 93a29 29 0 1 0 58 0a29 29 0 1 0-58 0', oil, dark)
      + lens + shell + silk('M211 85a13 13 0 1 0 26 0a13 13 0 1 0-26 0M215 85a9 9 0 0 1 9-9', p[2])
      + pearl(204, 58, 4) + pearl(241, 67, 2.8) + pearl(50, 98, 5.5);
  },

  // 三份指示液从玫红经紫色到蓝色，试管倾斜而液面保持水平。
  'TP-036'(p, dark) {
    const tube = (x, y, angle, height, level, ink) => {
      const delta = round(17 * Math.tan(angle * Math.PI / 180));
      const rim = `M-20 ${-height}h40v5h-40zM-17 ${5 - height}V0a17 17 0 0 0 34 0V${5 - height}`;
      const fill = repeat(18, (i) => {
        const t = i / 17;
        const slope = round(delta * (1 - t));
        const h = round(level * (1 - t));
        return silk(`M-17 ${round(-h + slope)}Q0 ${round(4 * t - h)} 17 ${round(-h - slope)}`, ink, 1 - 0.35 * t, 0.95);
      });
      const base = repeat(5, (i) => silk(`M-17 0Q0 ${5 + i * 6} 17 0`, ink, 0.82));
      return `<g transform="translate(${x} ${y}) rotate(${angle})">`
        + glow(`M0 ${-level}V0q0 6 6 6`, ink, dark) + fill + base
        + silk(rim, p[2], 0.95, 1) + silk(`M-13 ${10 - height}V-4M13 ${10 - height}V-4`, p[3], 0.62) + '</g>';
    };
    const drops = 'M138 32Q138 25 145 15Q152 25 152 32a7 7 0 1 1-14 0Z';
    return '<ellipse cx="145" cy="30" rx="24" ry="21" fill="url(#core)"/>'
      + silk(drops, p[2], 1, 1) + pearl(143, 32, 2)
      + tube(94, 141, -14, 104, 57, dark ? '#ff879f' : '#c42e57')
      + tube(145, 157, 0, 107, 49, p[3])
      + tube(196, 141, 14, 104, 68, dark ? '#76e7ff' : '#187ca8');
  },

  // 海边的双横杆向远处收窄，近端铁柱接缝有一圈圈锈斑。
  'TP-037'(p, dark) {
    const rail = repeat(6, (i) => silk(
      `M36 ${27 + 3 * i}L232 ${83 + i}M36 ${92 + 2.4 * i}L232 ${113 + i}`,
      i === 0 ? p[2] : p[3], 0.95 - i * 0.08));
    const post = (x, top, bottom, r) => repeat(6, (i) => {
      const dx = round(r * Math.cos(i * Math.PI / 5));
      return silk(`M${x + dx} ${top}V${bottom}`, i === 0 ? p[2] : p[3], 0.85);
    }) + silk(`M${x - r} ${top}a${r} ${r} 0 0 1 ${2 * r} 0Z`, p[2]);
    const pits = repeat(5, (i) =>
      `<path d="M-15 -7L-4 -9 1 -16 8 -9 15 -8 10 -1 14 3 4 7 1 18 -6 14 -6 6 -13 4 -10 -2Z" transform="translate(78 105) scale(${round(1 - i * 0.16)})" stroke="${i % 2 ? p[4] : p[2]}" vector-effect="non-scaling-stroke" stroke-width="1" fill="none"/>`);
    const sea = repeat(13, (i) => {
      const y = 146 + 3 * i;
      return silk(`M0 ${y}C49 ${y - 23} 65 ${y + 29} 110 ${y - 3}S158 ${80 + 7 * i} 188 ${107 + 5 * i}S228 ${y - 33} 262 ${y - 20}Q292 ${y - 9} 320 ${y - 3}`,
        p[3], 0.94 - 0.055 * i);
    });
    return fade(sea) + glow('M36 27L232 83M78 36V146', p[2], dark) + rail
      + post(78, 31, 152, 11) + post(139, 53, 118, 7) + post(183, 67, 103, 5) + post(218, 79, 120, 4)
      + glow('M64 103Q74 87 92 104T68 115Z', p[4], dark) + pits
      + pearl(201, 98, 2.4) + pearl(188, 94, 1.7) + pearl(105, 124, 2.5);
  },

  // 折叠滤纸留住颗粒，滤液从漏斗颈滴入水面。
  'TP-038'(p, dark) {
    const funnel = 'M60 48L139 111V133L151 128V111L230 48';
    const folds = repeat(29, (i) => {
      const a = i * Math.PI / 28;
      const x = round(Math.cos(a));
      const y = round(48 + 16 * Math.sin(a));
      return silk(`M${round(145 + 85 * x)} ${y}L${round(145 + 6 * x)} 111`, 'url(#lg)', 0.82);
    });
    const dots = [[94, 46, 3], [110, 51, 2], [145, 48, 4], [169, 51, 2.5], [189, 44, 3], [128, 42, 2]];
    const ripples = repeat(9, (i) =>
      `<ellipse cx="145" cy="165" rx="${12 + 11 * i}" ry="${3 + 2 * i}" stroke="${p[3]}" stroke-width="0.75" fill="none" opacity="${round(0.95 - i * 0.085)}"/>`);
    return glow(funnel, p[3], dark) + folds + silk(funnel, p[2], 1, 1)
      + silk('M60 48a85 16 0 1 1 170 0a85 16 0 1 1-170 0M68 48a77 12 0 1 1 154 0a77 12 0 1 1-154 0', p[2])
      + dots.map(([x, y, r]) => pearl(x, y, r)).join('') + ripples
      + silk('M145 137Q135 153 145 153T145 137Z', p[2], 1, 1) + pearl(144, 149, 2.5);
  },

  // 米粒、碗腹和上升的热气分别用短椭圆、弧线和回旋的丝束表现。
  'TP-039'(p, dark) {
    const grains = repeat(4, (row) => repeat(4 + 2 * row, (i) => {
      const dx = i - 1.5 - row;
      const x = 144 + dx * 17;
      const y = round(65 + row * 10 + 0.28 * dx * dx);
      return `<ellipse cx="${x}" cy="${y}" rx="7.2" ry="3.7" transform="rotate(${(i + row) % 2 ? -25 : 21} ${x} ${y})" fill="none" stroke="${p[2]}" stroke-width="0.86"/>`;
    }));
    const steam = repeat(7, (i) => silk(
      `M${118 + i * 2} 53q12 -8 0 -17t${7 + i} -20M${156 + i * 2} 53q13 -7 0 -14t${4 + i} -16`,
      p[3], 0.88 - 0.08 * i));
    const bowl = repeat(16, (i) => {
      const t = i / 15;
      const x = round(58 + 16 * t + 38 * t * t);
      const h = round(105 + 92 * t - 32 * t * t);
      return silk(`M${x} ${h}Q144 ${round(h + 14 - 7 * t)} ${round(288 - x)} ${h}`, 'url(#lg)', 0.95 - 0.025 * i);
    });
    const contour = 'M58 105Q66 151 112 165V173Q144 180 176 173V165Q222 151 230 105Q144 118 58 105Z';
    return glow(contour, p[2], dark) + steam + grains + bowl + silk(contour, p[2], 1, 1)
      + silk('M113 168Q144 175 175 168', p[3]);
  },

  // 沸腾时完整离开液面的水分子，两个氢原子与氧原子呈折线形。
  'TP-040'(p, dark) {
    const atom = (x, y, r) => {
      const grid = repeat(7, (i) => {
        const a = (i + 1) * Math.PI / 16;
        const rx = round(r * Math.sin(a));
        return `<ellipse rx="${rx}" ry="${r}"/><ellipse rx="${r}" ry="${rx}" opacity="0.55"/>`;
      });
      return `<g transform="translate(${x} ${y}) rotate(-22)" fill="none" stroke="${p[3]}" stroke-width="0.76">`
        + `<circle r="${r}" stroke="${p[2]}" stroke-width="1"/>${grid}</g>`;
    };
    const bonds = repeat(6, (i) => silk(
      `M${111 + i * 1.8} ${73 + i * 2.2}l-22 17M${177 - i * 1.8} ${73 + i * 2.2}l22 17`, p[2], 0.96 - 0.08 * i));
    const boiling = repeat(11, (i) => silk(
      `M0 ${145 + 4 * i}q23 ${-15 + i} 46 0t46 0 46 0 46 0 46 0 46 0 46 0`, 'url(#lg)', 0.95 - 0.07 * i));
    return fade(boiling) + glow('M79 108L144 57L209 108', p[2], dark) + bonds
      + atom(144, 57, 36) + atom(79, 108, 19) + atom(209, 108, 19)
      + pearl(138, 117, 5) + pearl(151, 131, 2.5) + pearl(58, 78, 3.6) + pearl(237, 125, 3);
  },
};

export const paths = {
  // 界面化学 · 表面活性剂、界面张力、润湿、乳化、胶束、增溶作用
  'CR-0205': 'M7 3a4 4 0 1 0 .01 0M10 10l4 1 1 4 4 1 1 5',
  'CR-0206': 'M3 14Q12 5 21 14M3 14l1-5m-1 5 5 1M21 14l-1-5m1 5-5 1M5 19h14',
  'CR-0207': 'M2 18h20M3 18c3-9 12-10 18 0M12 3v4m-2-2 2 2 2-2',
  'CR-0208': 'M7 10a4.5 4.5 0 1 0 .01 0M15 3a3 3 0 1 0 .01 0M18 13a2.5 2.5 0 1 0 .01 0M5 5h.1M14 21h.1',
  'CR-0209': 'M12 2a2 2 0 1 0 .01 0M12 18a2 2 0 1 0 .01 0M4 10a2 2 0 1 0 .01 0M20 10a2 2 0 1 0 .01 0M12 6v3m0 6v3M6 12h3m6 0h3',
  'CR-0210': 'M12 2C9 6 6 9 6 12a6 6 0 0 0 12 0c0-3-3-6-6-10ZM12 10a2 2 0 1 0 .01 0M3 20q4 2 9 1t9-1',

  // 酸碱化学 · 酸（醋瓶）、碱（小苏打）、酸碱度、中和反应、酸碱指示剂、变色范围
  'CR-0211': 'M8 3h8M10 3v5l-4 4v7q0 2 2 2h8q2 0 2-2v-7l-4-4V3M6 14q3-2 6 0t6 0',
  'CR-0212': 'M3 11q4-8 9 0M2 11q1 5 6 5t6-5H2M14 11l7-5M6 20h.1M10 21h.1M14 19h.1',
  'CR-0213': 'M9 3h6v11H9zM12 14v5M3 12v9h18v-9M3 16h3m12 0h3M12 7h.1',
  'CR-0214': 'M6 3Q1 10 6 10t0-7ZM18 3q-5 7 0 7t0-7ZM3 13l3 8h12l3-8M8 14h.1M12 17h.1M15 13h.1',
  'CR-0215': 'M2 5h8M4 5v13a2.5 2.5 0 0 0 5 0V5M4 11h5M14 5h8M15 5v13a2.5 2.5 0 0 0 5 0V5M15 14h5',
  'CR-0216': 'M3 18V3h6v15a3 3 0 0 1-6 0ZM9 11l6-6 4 4L8 20M13 15h8v6H6M6 17h.1',

  // 金属腐蚀 · 金属腐蚀、氧化反应、还原反应、电解质、吸氧腐蚀、镀锌
  'CR-0217': 'M3 9h5l2 3 3-4 3 2h5v9H3ZM6 15h2m8-1h1M10 4h.1M15 3l2 2',
  'CR-0218': 'M8 10a6 6 0 1 0 6 6M5 7Q9 2 15 5m-2-3 2 3-3 2M20 4a1.8 1.8 0 1 0 .01 0',
  'CR-0219': 'M7 13a4 4 0 1 0 .01 0M17 13a4 4 0 1 0 .01 0M11 17h2M12 3v9m-3-3 3 3 3-3',
  'CR-0220': 'M3 9v11h18V9M7 3v9m10-9v9M6 16h4m-2-2v4M14 16h4',
  'CR-0221': 'M5 16Q3 12 12 3q9 9 7 13M2 16h7l3 4 3-4h7M9 10a1.6 1.6 0 1 0 .01 0M15 10a1.6 1.6 0 1 0 .01 0',
  'CR-0222': 'M3 10h18v9H3ZM3 10V5h7l2 5 2-5h7v5M7 14h10',

  // 物质分离 · 悬浊液、絮凝、沉降、过滤、吸附、反渗透
  'CR-0223': 'M4 3v17h16V3M4 8q4-2 8 0t8 0M8 12h.1M11 16h.1M15 11h.1M17 16h.1M7 17h.1',
  'CR-0224': 'M7 8a4 4 0 0 1 8-1 4 4 0 0 1 3 7 4 4 0 0 1-7 4 4 4 0 0 1-6-5Q2 9 7 8ZM9 11h.1M14 12h.1M11 15h.1M20 4h.1M3 20h.1',
  'CR-0225': 'M3 10v11h18V10M12 3v10m-4-4 4 4 4-4M3 17q4-2 9 0t9 0M6 12h.1M18 14h.1',
  'CR-0226': 'M3 4h18l-7 9v3l-4 1v-4ZM7 9h10M12 20v1',
  'CR-0227': 'M3 20v-8h4v4h5V9h4v5h5v6ZM5 5a2 2 0 1 0 .01 0M14 3a1.5 1.5 0 1 0 .01 0M19 8a1.5 1.5 0 1 0 .01 0',
  'CR-0228': 'M3 5h18M3 19h18M13 4v5m0 6v5M3 12h18m-3-3 3 3-3 3M6 8h.1M9 16h.1',

  // 食品化学 · 多糖、淀粉、直链淀粉、支链淀粉、淀粉糊化、淀粉老化
  'CR-0229': 'M2 10l4-3 4 3v5l-4 3-4-3ZM14 10l4-3 4 3v5l-4 3-4-3ZM10 13h4M6 7V3m12 15v3',
  'CR-0230': 'M4 18C0 12 13 0 19 5S10 26 4 18ZM8 16c-2-3 5-10 8-8s-5 11-8 8Z',
  'CR-0231': 'M4 13a2 2 0 1 0 .01 0M6 14l3-6 5 8 4-6M20 7a2 2 0 1 0 .01 0',
  'CR-0232': 'M3 20l17-17M9 14H3m6 0v7M15 8V3m0 5h6',
  'CR-0233': 'M2 12h20M5 12v5a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4v-5M8 8Q5 6 8 3m5 5q-3-2 0-5M9 16h.1M14 17h.1',
  'CR-0234': 'M3 5q4-3 6 0h12M3 12h18M3 19h12q3-3 6 0M10 5v7m5 0v7M6 12v7m12-14v7',

  // 分子结构 · 分子、共价键、电负性、极性分子、氢键、汽化热
  'CR-0235': 'M12 3a5 5 0 1 0 .01 0M5 14a3 3 0 1 0 .01 0M19 14a3 3 0 1 0 .01 0M9 12l-2 3m8-3 2 3',
  'CR-0236': 'M9 5a7 7 0 1 0 .01 0M15 5a7 7 0 1 0 .01 0M12 10h.1m0 4h.1',
  'CR-0237': 'M7 7a5 5 0 1 0 .01 0M20 10a2 2 0 1 0 .01 0M20 6Q15 2 10 4m3-2-3 2 3 2M15 11h.1m0 3h.1',
  'CR-0238': 'M9 5h6a7 7 0 0 1 0 14H9A7 7 0 0 1 9 5ZM5 12h5m-2.5-2.5v5M14 12h5',
  'CR-0239': 'M5 9a3 3 0 1 0 .01 0M10 10a2 2 0 1 0 .01 0M14.5 12h.1M19.5 9a3 3 0 1 0 .01 0M5 9l2-4M19.5 15l-2 4',
  'CR-0240': 'M2 14q5-3 10 0t10 0M8 10Q4 7 8 3m8 7q-4-3 0-7M12 22v-6m-3 3 3-3 3 3',
};
