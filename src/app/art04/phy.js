// 声学、运动学、动量与碰撞、圆周运动、光学
export const palettes = {
  'TP-030': {
    dark: ['#110c25', '#422676', '#f6ebff', '#c49bff', '#8561ee', '#d3b9ff'],
    light: ['#f9f5ff', '#e5d7f9', '#56279b', '#8854d3', '#b399f6', '#6340a0'],
  },
  'TP-031': {
    dark: ['#061e1d', '#105452', '#dcfff1', '#59ebc6', '#1ab29f', '#a2f8dc'],
    light: ['#f0fbf7', '#c6eee1', '#06604c', '#198e79', '#71cdb7', '#126653'],
  },
  'TP-032': {
    dark: ['#280b12', '#702035', '#fff1db', '#ff8979', '#f44e70', '#ffc1ad'],
    light: ['#fff5f2', '#ffd9d3', '#a12436', '#d7514b', '#fa9e87', '#a12b39'],
  },
  'TP-033': {
    dark: ['#201505', '#624013', '#fff7db', '#ffcf67', '#de8a31', '#ffdda2'],
    light: ['#fff9ed', '#f4e3b8', '#744006', '#af7011', '#e0af53', '#7e5417'],
  },
  'TP-034': {
    dark: ['#071627', '#173e66', '#e7fbff', '#73d7ff', '#5686ec', '#acf0ff'],
    light: ['#f3faff', '#d4ebfc', '#114c86', '#2980b2', '#82c7eb', '#1c6592'],
  },
};

const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const num = (n) => Number(n.toFixed(2));
const xy = (x, y) => `${num(x)} ${num(y)}`;
const silk = (d, stroke = 'url(#lg)', opacity = 1, width = 0.82) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${num(opacity)}"/>`;
const ring = (x, y, rx, ry, color, opacity = 1) =>
  `<ellipse cx="${num(x)}" cy="${num(y)}" rx="${num(rx)}" ry="${num(ry)}" fill="none" stroke="${color}" stroke-width=".82" opacity="${num(opacity)}"/>`;
const bead = (x, y, r) => `<circle cx="${num(x)}" cy="${num(y)}" r="${r}" fill="url(#orb)"/>`;
const halo = (x, y, w, h) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#core)" opacity=".55"/>`;
const glow = (d, p, dark) =>
  `<path d="${d}" fill="none" stroke="${p[2]}" stroke-width="5" opacity="${dark ? 0.5 : 0.25}" filter="url(#gl)"/>`;
const fade = (content) => `<g mask="url(#mk)">${content}</g>`;

export const scenes = {
  // 两束反相波在耳罩间收束，汇成平静的中线。
  'TP-030'(p, dark) {
    const band = repeat(9, (i) => {
      const r = 83 - 2 * i;
      return silk(`M${148-r} 119V105a${r} ${r} 0 0 1 ${2*r} 0v14`, i ? 'url(#lg)' : p[2], 1 - i * 0.045);
    });
    const cup = `<g transform="rotate(-18 81 138)">${repeat(9, (i) =>
      ring(70 + i*3, 138, 13, 28 + i*1.15, i === 8 ? p[2] : p[3], 0.65 + 0.04*i),
    )}${ring(94, 138, 8, 29, p[2])}${bead(81, 99, 3.3)}</g>`;
    const wave = (h) => `M8 133q12 ${h} 24 0t24 0M109 133q9 ${h} 18 0 9 ${num(-h*0.68)} 18 0 9 ${num(h*0.32)} 18 0`;
    const waves = repeat(11, (i) => {
      const h = 12 + 3.4*i;
      return silk(wave(h), p[3], 0.44 + 0.05*i) + silk(wave(-h), p[2], 0.39 + 0.05*i);
    });
    return halo(147, 128, 116, 62) + glow('M73 106a75 75 0 0 1 150 0', p, dark)
      + band + cup + `<g transform="translate(296 0) scale(-1 1)">${cup}</g>`
      + fade(waves) + silk('M163 133H188', p[2], 1, 1) + bead(163, 133, 2.6);
  },

  // 两次水平抛出的等时频闪。横向位移正比于时间，竖向位移正比于时间的平方。
  'TP-031'(p, dark) {
    const ledge = repeat(10, (i) => silk(
      `M0 ${55 + 2*i}H${76-2*i}V170`, i === 0 ? p[2] : p[3], 1 - i * 0.075,
    ));
    const trace = (range) => `M76 46q${range/2} 0 ${range} 114`;
    const flight = (range, color) => {
      const ribbons = repeat(9, (i) => silk(trace(range - i*2.8), color, 0.88 - i*0.088));
      const instants = repeat(5, (i) => {
        const t = (i+1)/5;
        return bead(76 + t*range, 46 + t*t*114, [3.2, 4, 4.8, 5.6, 7][i]);
      });
      return glow(trace(range), p, dark) + ribbons + instants
        + repeat(4, (i) => ring(76+range, 167, 10+7*i, 1.8+1.4*i, color, 0.88-i*0.18));
    };
    const floor = repeat(6, (i) => silk(`M0 ${167+i*3}H320`, p[3], 0.67-i*0.1));
    return halo(128, 91, 118, 68) + fade(ledge + floor) + flight(100, p[3])
      + flight(182, p[2]) + bead(76, 46, 9);
  },

  // 一高一低的两辆玩具车，车头在同一处接触。
  'TP-032'(p, dark) {
    const wheel = (x) => repeat(5, (i) => ring(x, 132, 17-2.7*i, 17-2.7*i, i ? p[3] : p[2]))
      + bead(x, 132, 3);
    const chassis = repeat(6, (i) => silk(`M40 ${102+i*2.4}H252`, p[3], 1-i*0.075))
      + silk('M40 102V132H50M84 132H101M135 132H157M191 132H208M242 132H252V102M146 102V132', p[2], 1, 1);
    const roofs = repeat(10, (i) => silk(
      `M${40+2*i} 102V${71+i*2}q0-8 8-8H${89-i}q9 0 14 8L${122-2*i} 102
       M${164+2*i} 102L${181+i} ${81+i*2}q5-6 13-6H${220-i}q8 0 12 6L${252-2*i} 102`,
      i ? 'url(#lg)' : p[2], 1-i*0.055,
    ));
    const rays = repeat(13, (i) => {
      const a = -0.92 + i*0.153;
      const r = 36 + 34*Math.cos(a) - (i%2)*22;
      return silk(`M${xy(146+12*Math.sin(a), 98-12*Math.cos(a))}L${xy(146+r*Math.sin(a), 98-r*Math.cos(a))}`,
        i%2 ? p[3] : p[2], 0.92-Math.abs(a)*0.4);
    });
    const tracks = repeat(6, (i) => silk(`M0 ${149+3*i}H320M0 ${100+4*i}H35M257 ${100+4*i}H320`, p[3], 0.82-i*0.12));
    return halo(146, 102, 124, 70) + fade(tracks) + glow('M115 114L146 100L177 114', p, dark)
      + roofs + chassis + [67, 118, 174, 225].map(wheel).join('') + rays + bead(146, 102, 5);
  },

  // 同一转盘上的两条同心轨迹。两枚相同硬币扫过等角度、不同长度的弧。
  'TP-033'(p, dark) {
    const edge = repeat(6, (i) => silk(`M29 ${104+i*2}a116 58 0 0 0 232 0`, i ? p[3] : p[2], 1-i*0.11));
    const grooves = repeat(28, (i) => {
      const r = 116 - 4*i;
      return ring(145, 104, r, r/2, i%7 ? p[3] : p[2], i%7 ? 0.38 : 0.9);
    });
    const coin = (r, angle) => {
      const at = (radius, a) => [145 + radius*Math.cos(a), 104 + radius*Math.sin(a)/2];
      const [x, y] = at(r, angle);
      const trail = (radius) => {
        const start = at(radius, angle - 1.78);
        return `M${xy(...start)}A${xy(radius, radius/2)} 0 0 1 ${xy(...at(radius, angle))}`;
      };
      const rim = repeat(4, (i) => ring(x, y-2*i, 15, 7.5, i === 3 ? p[2] : p[3]));
      return glow(trail(r), p, dark) + repeat(7, (i) => silk(trail(r+3*i-9), p[2], 0.97-Math.abs(i-3)*0.15))
        + `<ellipse cx="${num(x)}" cy="${num(y-5)}" rx="15" ry="8" fill="${p[1]}"/>`
        + rim + ring(x, y-6, 10, 5, p[2]) + ring(x, y-6, 6, 3, p[3]);
    };
    return `<g transform="rotate(-9 145 104)">${halo(145, 104, 129, 72)}${edge}${grooves}
      ${coin(94, 2.42)}${coin(42, -0.35)}${bead(145, 104, 5.5)}</g>`;
  },

  // 主虹由外向内从红过渡到紫，近处雨珠中可见一次内反射的光路。
  'TP-034'(p, dark) {
    const colors = dark
      ? ['#ff8e8a', '#ffb96b', '#fff487', '#64f7b2', '#68e3ff', '#8ea0ff', '#d19aff']
      : ['#d44357', '#d87126', '#b38b08', '#119554', '#0984a4', '#445bcf', '#9343bd'];
    const arc = (r) => `M${142-r} 155a${r} ${r} 0 0 1 ${2*r} 0`;
    const bow = colors.map((color, i) => repeat(4, (j) =>
      silk(arc(118 - 7*i - j*1.75), color, 0.99-j*0.065, 1),
    )).join('');
    const rain = repeat(15, (i) => {
      const x = 35 + i*16;
      const y = 14 + (i*31)%76;
      return silk(`M${x} ${y}l-9 24m-4 12-13 36m-3 10-5 14`, p[3], 0.3);
    });
    const drop = repeat(5, (i) => ring(210, 130, 42-2*i, 42-2*i, i ? p[3] : p[2], 1-i*0.2));
    const ray = 'M96 94H188L249 115L218 171';
    return fade(rain) + halo(144, 93, 141, 82) + glow(arc(96), p, dark) + bow
      + `<circle cx="210" cy="130" r="42" fill="${p[1]}"/>` + halo(210, 130, 43, 43) + drop
      + glow(ray, p, dark) + silk(ray, p[2], 1, 1.05) + bead(188, 94, 2.8) + bead(249, 115, 2.8)
      + bead(218, 171, 2.8) + silk('M218 171L195 192', p[2], 0.85)
      + bead(80, 137, 4) + bead(117, 113, 2.6) + bead(262, 91, 3.2);
  },
};

export const paths = {
  // 声压、纯音、相位、波的叠加原理、相消干涉、主动降噪
  'CR-0175': 'M12 3q-3 4 0 9t0 9M2 12h6M5 9l3 3-3 3M22 12h-6m3-3-3 3 3 3',
  'CR-0176': 'M2 12q2.5-14 5 0t5 0 5 0 5 0',
  'CR-0177': 'M2 8q4-8 8 0t8 0M6 16q4-8 8 0t8 0',
  'CR-0178': 'M2 7q3-6 6 0l3 5M2 17q3-6 6 0l3-5M11 12c2-12 4-12 6 0s3 12 5 0',
  'CR-0179': 'M2 12q3.5-13 7 0t7 0M2 12q3.5 13 7 0t7 0M16 12h6',
  'CR-0180': 'M3 16v-4a9 9 0 0 1 18 0v4M3 13h5v8H6a3 3 0 0 1-3-3zm18 0h-5v8h2a3 3 0 0 0 3-3z',

  // 重力、重力加速度、自由落体运动、匀速直线运动、运动的合成与分解、平抛运动
  'CR-0181': 'M12 2a4 4 0 1 0 .01 0M12 6v15m-5-5 5 5 5-5',
  'CR-0182': 'M5 4v6M2.5 7.5 5 10l2.5-2.5M12 4v11m-2.5-2.5L12 15l2.5-2.5M19 4v16m-2.5-2.5L19 20l2.5-2.5',
  'CR-0183': 'M12 2a2 2 0 1 0 .01 0M12 8a2 2 0 1 0 .01 0M12 17a2 2 0 1 0 .01 0M6 11v6M18 13v6',
  'CR-0184': 'M3 7h18m-3-3 3 3-3 3M5 14a2 2 0 1 0 .01 0M12 14a2 2 0 1 0 .01 0M19 14a2 2 0 1 0 .01 0',
  'CR-0185': 'M4 4h16m-3-2.5L20 4l-3 2.5M4 4v16m-2.5-3L4 20l2.5-3M4 4l16 16m-6 0h6v-6',
  'CR-0186': 'M2 9h5v11M7 5q10 0 12 11M19 16a2.5 2.5 0 1 0 .01 0',

  // 动量、牛顿第三定律、冲量、动量定理、动量守恒定律、完全非弹性碰撞
  'CR-0187': 'M7 7a5 5 0 1 0 .01 0M7 12h15m-4-4 4 4-4 4',
  'CR-0188': 'M10 5v14M14 5v14M10 12H2m3-3-3 3 3 3M14 12h8m-3-3 3 3-3 3',
  'CR-0189': 'M3 3v17h18M4 20c5 0 5-16 9-16s3 16 8 16M11 11v9m4-9v9',
  'CR-0190': 'M20 3v18M3 4l12 8-12 8m1-5-1 5 5 1M16 9a3 3 0 1 0 .01 0',
  'CR-0191': 'M2 8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4M2 16a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4M3 12h18m-3-3 3 3-3 3M9 9v6',
  'CR-0192': 'M2 7h20v9H2zM12 7v9M6 16a2 2 0 1 0 .01 0M18 16a2 2 0 1 0 .01 0',

  // 圆周运动、角速度、线速度、向心加速度、静摩擦力、向心力
  'CR-0193': 'M20 8a9 9 0 1 0 1 7M20 3v5h-5M12 12h.1',
  'CR-0194': 'M4 19 10 3M4 19h17M7 11a9 9 0 0 1 6 8M13 5a15 15 0 0 1 6 9m-4-2 4 2 2-4',
  'CR-0195': 'M3 15a6 6 0 1 0 12 0 6 6 0 1 0-12 0M3 9h18m-4-4 4 4-4 4',
  'CR-0196': 'M3 3a18 18 0 0 1 18 18M16 8 7 17m0-6v6h6M3 21h.2',
  'CR-0197': 'M2 15h20M6 15V5h12v10M16 19H7m3-3-3 3 3 3',
  'CR-0198': 'M5 17a2 2 0 1 0 .01 0M18 2a4 4 0 1 0 .01 0M15 9l-8 8m0-5v5h5M21 13a17 17 0 0 1-8 8',

  // 可见光、单色光、复色光、折射率、光的色散、虹
  'CR-0199': 'M2 12q10-15 20 0-10 15-20 0ZM12 9a3 3 0 1 0 .01 0',
  'CR-0200': 'M11 3v6m0 6v6M3 12h18m-3-3 3 3-3 3',
  'CR-0201': 'M2 5l10 7-10 7M2 12h20m-4-4 4 4-4 4',
  'CR-0202': 'M2 11h20M3 3l10 8 4 10M4 16h4m-2 4h5',
  'CR-0203': 'M13 18H3L10 4l3 6M2 12h11l9-6M13 12h9M13 12l9 6',
  'CR-0204': 'M2 17a10 10 0 0 1 20 0M5.5 17a6.5 6.5 0 0 1 13 0M9 17a3 3 0 0 1 6 0',
};
