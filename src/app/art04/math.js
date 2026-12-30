export const palettes = {
  'TP-058': {
    dark: ['#211108', '#673116', '#fff2ce', '#ffa867', '#df6039', '#fec797'],
    light: ['#fff7ed', '#fbdcbc', '#8b3512', '#b65819', '#ec915e', '#9b4b21'],
  },
  'TP-059': {
    dark: ['#041b1d', '#095351', '#e2fff5', '#52efcd', '#0ba4bb', '#9de3d8'],
    light: ['#effaf8', '#c0efe5', '#025c53', '#128a7f', '#60cbd0', '#056b63'],
  },
  'TP-060': {
    dark: ['#250b19', '#671839', '#fff0df', '#ff81a7', '#cf457d', '#ffc2ca'],
    light: ['#fff4f4', '#fad0da', '#92183e', '#c04264', '#e87b9d', '#922641'],
  },
  'TP-061': {
    dark: ['#160d2c', '#44236c', '#fff1ff', '#cca0ff', '#8669ef', '#d9b8ff'],
    light: ['#faf5ff', '#e8d6fc', '#572398', '#8850c9', '#aea0f2', '#653196'],
  },
  'TP-062': {
    dark: ['#061629', '#133a75', '#e7fbff', '#74cbff', '#5985fa', '#afddff'],
    light: ['#f0f7ff', '#ccdefa', '#103e89', '#296fba', '#67abeb', '#214f90'],
  },
};

const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const round = (value) => Number(value.toFixed(2));
const xy = (x, y) => `${round(x)} ${round(y)}`;
const silk = (d, color = 'url(#lg)', opacity = 1, width = 0.8) =>
  `<path d="${d}" fill="none" stroke="${color}" opacity="${round(opacity)}" stroke-width="${width}"/>`;
const glow = (d, p, dark) =>
  `<path d="${d}" fill="none" stroke="${p[2]}" stroke-width="5" opacity="${dark ? 0.46 : 0.22}" filter="url(#gl)"/>`;
const orb = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#orb)"/>`;
const halo = (x, y, rx, ry) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#core)" opacity=".55"/>`;
const fade = (art) => `<g mask="url(#mk)">${art}</g>`;

export const scenes = {
  // 梯子靠墙。前梯梁是直角三角形的斜边，以梯脚为圆心画角弧。
  'TP-058'(p, dark) {
    const wall = repeat(17, (i) => silk(
      `M${xy(74 - 4*i, 10 + 2*i)}v158H${253 - 4*i}`, p[3], 0.64 - 0.034*i, 0.68,
    ));
    const rails = 'M74 38l120 130M108 22l120 130';
    const rungs = repeat(9, (i) => {
      const x = 86 + 12*i, y = 51 + 13*i;
      return silk(`M${xy(x,y)}l34-16`, p[2], 0.96, 1)
        + silk(`M${xy(x+2,y+2.17)}l34-16`, p[3], 0.85);
    });
    const angles = repeat(17, (i) => {
      const r = 24 + i*4;
      const end = xy(194 - r*12/Math.sqrt(313), 168 - r*13/Math.sqrt(313));
      return silk(`M${194-r} 168A${r} ${r} 0 0 1 ${end}`, i === 4 ? p[2] : p[3], 1 - i*0.052);
    });
    return fade(wall) + halo(135, 110, 100, 90) + glow(rails, p, dark)
      + silk('M74 38V168H194M74 151h17v17', p[2], 0.98, 1)
      + silk('M74 168l34-16h120M194 168l34-16M108 22V152', p[3], 0.52)
      + angles + rungs + silk(rails, p[2], 1, 1.05)
      + silk('M78 36l120 130M104 24l120 130') + orb(74,38,4) + orb(194,168,4);
  },

  // 水柱落进透明圆筒，在椭圆水面上荡出一圈圈涟漪。
  'TP-059'(p, dark) {
    const ring = (y, r, h) => `M${148-r} ${y}a${r} ${h} 0 1 0 ${2*r} 0a${r} ${h} 0 1 0 ${-2*r} 0`;
    const spout = repeat(5, (i) => silk(
      `M30 ${26+i*3}H128Q${154-i*3} ${26+i*3} ${154-i*3} 50`, 'url(#lg)', 1 - i*0.09,
    ));
    const stream = repeat(7, (i) => silk(
      `M${142+i*2} 50q${xy(4-i,24)} ${xy(1-i/3,52)}`, i === 2 ? p[2] : p[3], 0.9,
    ));
    const ripples = repeat(10, (i) => silk(ring(103, 6+i*8, 1.5+i*1.65), 'url(#lg)', 1 - i*0.045));
    const water = repeat(14, (i) => silk(
      `M70 ${106+i*4}c21 ${21-i} 122 ${3+i} 156 0`, 'url(#lg)', 0.94 - i*0.036, 0.74,
    ));
    const glass = repeat(6, (i) => {
      const dx = round(78*Math.cos(i*0.15)), dy = round(16*Math.sin(i*0.15));
      return silk(`M${xy(148-dx,65+dy)}v93M${xy(148+dx,65+dy)}v93`, p[3], 0.88 - i*0.13);
    });
    return halo(148,108,114,78) + glow(ring(103,78,16), p, dark)
      + silk(ring(65,78,16) + ring(158,78,16), p[2], 0.86, 1) + glass
      + water + ripples + silk(ring(103,78,16), p[2], 0.96, 1)
      + fade(spout) + silk('M72 16H106M87 16V26M91 16V26M139 50h18', p[2], 1, 1)
      + stream + silk('M128 91Q137 87 141 102M156 102Q162 84 170 90', p[2], 0.87)
      + orb(125,92,2.2) + orb(174,91,2.6) + orb(148,103,4);
  },

  // 小剧场的舞台和四排扇形座席，每排在两侧各加一座。
  'TP-060'(p, dark) {
    const arc = (r, angle) => {
      const x = r*Math.sin(angle), y = 25 + r*Math.cos(angle);
      return `M${xy(148-x,y)}A${r} ${r} 0 0 0 ${xy(148+x,y)}`;
    };
    const stage = repeat(10, (i) => silk(arc(9 + 4*i, 1.38), 'url(#lg)', 0.32 + i*0.07));
    const seat = silk('M-8 1v-5q0-4 4-4h8q4 0 4 4v5M-11-2v8q0 3 3 3H8q3 0 3-3v-8', p[3], 1, 1)
      + silk('M-9 5Q0 1 9 5M-9 8Q0 4 9 8', p[2], 0.96);
    const rows = repeat(4, (i) => {
      const r = 61 + 27*i, count = 4 + 2*i;
      const seats = repeat(count, (j) => {
        const a = (j - (count-1)/2)*27/r;
        const center = xy(148 + r*Math.sin(a), 25 + r*Math.cos(a));
        return `<g transform="translate(${center}) rotate(${round(-a*180/Math.PI)})">${seat}</g>`;
      });
      return silk(arc(r+13, count*13.5/r), p[3], 0.52, 0.68) + seats;
    });
    const curtains = repeat(12, (i) => silk(
      `M${48+i*4} 12Q85 ${47-i*2} ${xy(9+2*i, 98-4*i)}M${248-i*4} 12Q211 ${47-i*2} ${xy(270-2*i,98-4*i)}`,
      p[3], 0.64 - 0.025*i,
    ));
    return fade(curtains) + halo(148,75,114,100) + glow(arc(45,1.38), p, dark)
      + stage + silk(arc(45,1.38), p[2], 1, 1.04) + rows;
  },

  // 以同一组坐标画两次风景，照片、山脊与太阳的长宽都同比放大。
  'TP-061'(p, dark) {
    const photo = (x, y, scale) => {
      const frame = 'M0 0H150V100H0ZM5 5H145V95H5Z';
      const ridge = (t) => `M5 ${round(79+16*t)}Q30 ${round(53+42*t)} 57 ${round(29+66*t)}L99 ${round(76+19*t)}L119 ${round(55+40*t)}L145 ${round(82+13*t)}`;
      const hills = repeat(16, (i) => silk(ridge(i/16), 'url(#lg)', 1 - i*0.028, round(0.76/scale)));
      const sun = repeat(5, (i) => silk(`M102 ${18-i*3}a${12+i*3} ${12+i*3} 0 1 0 .01 0`, p[3], 0.7 - i*0.14, round(0.7/scale)));
      return `<g transform="translate(${x} ${y}) scale(${scale})">
        <rect width="150" height="100" fill="${p[1]}"/>
        ${halo(84,57,85,56)}${glow(ridge(0),p,dark)}${sun}${orb(102,30,10)}
        ${hills}${silk(ridge(0)+frame,p[2],0.97,round(0.96/scale))}</g>`;
    };
    const rays = repeat(11, (i) => silk(
      `M${xy(30+7.5*i,121)}L${xy(90+15*i,31)}M105 ${121+i*5}L240 ${31+i*10}`,
      p[3], 0.75 - 0.046*i, 0.7,
    ));
    return halo(140,112,130,86) + rays + silk('M105 171L240 131M30 121L90 31', p[2], 0.91)
      + photo(90,31,1) + photo(30,121,0.5);
  },

  // 合照的四个位置。交叉的光丝把上方的四个起点一一连向新的站位。
  'TP-062'(p, dark) {
    const places = [66,120,174,228];
    const routes = [1,3,0,2].map((target, i) => {
      const x = places[i], end = places[target];
      return repeat(7, (j) => silk(
        `M${x} 34C${x} ${36+j*5} ${end} ${45+j*5} ${end} 78`,
        i%2 ? p[2] : p[3], 0.86 - j*0.066, 0.72,
      )) + orb(x,34,3.6);
    }).join('');
    const group = places.map((x) => {
      const shoulder = repeat(10, (i) => silk(
        `M${x-24} ${156-i}Q${x} ${77+i*7} ${x+24} ${156-i}`, 'url(#lg)', 0.95 - i*0.057,
      ));
      return halo(x,108,41,47) + shoulder + orb(x,99,15)
        + silk(`M${x-24} 156Q${x} 77 ${x+24} 156`, p[2], 0.93, 1);
    }).join('');
    const finder = 'M30 95V72h22M242 72h22v23M30 149v22h22M242 171h22v-22';
    return glow(finder,p,dark) + silk(finder,p[2],1,1.05) + routes + group;
  },
};

export const paths = {
  // 直角三角形、勾股定理、余角、正弦、余弦、正切
  'CR-0343': 'M4 4v16h16ZM4 15h5v5',
  'CR-0344': 'M9 9h-6v6h12v6H9V9l6-6 6 6-6 6Z',
  'CR-0345': 'M4 3v17h17M4 20 20 8M4 10a10 10 0 0 1 8 4M9.6 15.8A7 7 0 0 1 11 20',
  'CR-0346': 'M2 20 15 5v15ZM20 20V5m-2 2 2-2 2 2',
  'CR-0347': 'M3 15 20 3v12ZM3 20h17m-2-2 2 2-2 2',
  'CR-0348': 'M3 19h18M3 19 16 6M16 3v18M3 6a13 13 0 0 1 13 13',

  // 函数、定义域、正比例函数、一次函数、反比例函数、分段函数
  'CR-0349': 'M5 3a2.5 2.5 0 1 0 .01 0M5 16a2.5 2.5 0 1 0 .01 0M18 9a3 3 0 1 0 .01 0M9 7l6 5-6 5',
  'CR-0350': 'M4 12Q7 4 20 4M4 16a2 2 0 1 0 .01 0M20 16a2 2 0 1 0 .01 0M6 18h12',
  'CR-0351': 'M4 3v17h17M4 20 20 4M15 4h5v5',
  'CR-0352': 'M4 3v17h17M4 13 21 5M4 11a2 2 0 1 0 .01 0',
  'CR-0353': 'M3 3v18h18M6 3C7 14 10 16 21 18',
  'CR-0354': 'M3 3v18h18M3 21 10 8 21 4M10 12v2m0 4v2',

  // 数列、等差数列、递推公式、通项公式、等差中项、等差数列的前 n 项和
  'CR-0355': 'M4 7a2 2 0 1 0 .01 0M12 6a3 3 0 1 0 .01 0M20 7a2 2 0 1 0 .01 0M3 17h18m-3-3 3 3-3 3',
  'CR-0356': 'M3 20v-5h6v-5h6V5h6M3 20h18',
  'CR-0357': 'M4 2a2 2 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0M20 18a2 2 0 1 0 .01 0M6 4h6v3m-2-2 2 2 2-2M14 12h6v3m-2-2 2 2 2-2',
  'CR-0358': 'M3 17h4v4H3ZM17 3h4v4h-4ZM5 13Q5 5 13 5m-3-3 3 3-3 3',
  'CR-0359': 'M3 6v12m18-12v12M3 12h5m8 0h5M12 8l4 4-4 4-4-4Z',
  'CR-0360': 'M3 4h18v16H3ZM3 16h6v-4h6V8h6',

  // 宽高比、比例、相似图形、相似比、相似多边形的周长比、相似多边形的面积比
  'CR-0361': 'M3 8h13v12H3ZM3 4h13M20 8v12',
  'CR-0362': 'M3 3h12v8H3ZM12 15h9v6h-9ZM3 15v4h5M19 5h2v6',
  'CR-0363': 'M3 11V3h8ZM21 7v14H7Z',
  'CR-0364': 'M3 21v-7h7v7ZM3 10V3h7m4 18h7v-7M11 13 21 3m-5 0h5v5',
  'CR-0365': 'M7.5 8h9v8h-9ZM3 15V4h18v16H3m3-3-3 3 3 2',
  'CR-0366': 'M4 4h16v16H4ZM4 12h16M12 4v16M4 17l5-5M7 20l5-5',

  // 分类加法计数原理、分步乘法计数原理、排列、组合、全排列、捆绑法
  'CR-0367': 'M5 3a2.5 2.5 0 1 0 .01 0M19 3a2.5 2.5 0 1 0 .01 0M5 8v5h14V8M12 13v8m-3-3 3 3 3-3',
  'CR-0368': 'M3 12h4l5-6h4l5-3M16 6l5 3M7 12l5 6h4l5-3M16 18l5 3',
  'CR-0369': 'M3 4h16l-3-2M19 4l-3 3M21 20H5l3 2M5 20l3-3M6 9a3 3 0 1 0 .01 0M15 9h6v6h-6Z',
  'CR-0370': 'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM7 9a3 3 0 1 0 .01 0M14 9h5v6h-5Z',
  'CR-0371': 'M3 4h.2M9 4h.2M15 4h.2M21 4h.2M3 8l6 8M9 8l12 8M15 8 3 16M21 8l-6 8M3 20h.2M9 20h.2M15 20h.2M21 20h.2',
  'CR-0372': 'M6 5h12v14H6ZM2 12h.2M22 12h.2M10 10.5a1.5 1.5 0 1 0 .01 0M14 10.5a1.5 1.5 0 1 0 .01 0',
};
