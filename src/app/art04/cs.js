// 计算机与通信 · TP-083–091
export const palettes = {
  'TP-083': {
    dark: ['#061e1a', '#13583e', '#e4ffea', '#68f1aa', '#28b7ae', '#b2fadc'],
    light: ['#f1fbf6', '#c3eed7', '#095d3b', '#1f9166', '#64c6b4', '#106e4d'],
  },
  'TP-084': {
    dark: ['#190d29', '#56236b', '#ffebff', '#e197ff', '#8862f2', '#deb6ff'],
    light: ['#faf3ff', '#efd4fb', '#742290', '#a351cd', '#9d86ee', '#733298'],
  },
  'TP-085': {
    dark: ['#231307', '#6b371a', '#fff2d7', '#ffb457', '#e76c46', '#ffd39c'],
    light: ['#fff8ed', '#f9e1bd', '#864009', '#b76515', '#e89c5b', '#895413'],
  },
  'TP-086': {
    dark: ['#241026', '#70264b', '#ffedf8', '#ff93b4', '#e86af0', '#ffc2db'],
    light: ['#fff5f8', '#f8d4e3', '#9b214f', '#ca4e78', '#dd8bcb', '#923755'],
  },
  'TP-087': {
    dark: ['#08142a', '#143c77', '#e0faff', '#67ccff', '#477cfb', '#b2dfff'],
    light: ['#f3f8ff', '#cbe6fe', '#134993', '#237ec5', '#729bef', '#255e9b'],
  },
  'TP-088': {
    dark: ['#071d26', '#11525a', '#e5ffff', '#4ff1e1', '#2ca7df', '#a9f5f5'],
    light: ['#effbfb', '#c4eeeb', '#07576b', '#168f90', '#61bbd8', '#106675'],
  },
  'TP-089': {
    dark: ['#250d16', '#702035', '#ffece2', '#ff8c78', '#f04d8a', '#ffbfaf'],
    light: ['#fff6f2', '#fbd5cb', '#a22d29', '#cd5144', '#e681a3', '#a13539'],
  },
  'TP-090': {
    dark: ['#10142e', '#303772', '#f2f0ff', '#a6b0ff', '#6786ff', '#c8d0ff'],
    light: ['#f6f6ff', '#d8defc', '#373d9e', '#5966d4', '#839ee9', '#4952a0'],
  },
  'TP-091': {
    dark: ['#141d09', '#39551e', '#f8ffd7', '#c7f679', '#58d58c', '#d6f9a6'],
    light: ['#f8fbee', '#e4f1c4', '#3e6012', '#71972a', '#7ac68c', '#506f26'],
  },
};

const series = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const round = (n) => Number(n.toFixed(2));
const pt = (x, y) => `${round(x)} ${round(y)}`;
const filament = (d, color = 'url(#lg)', opacity = 1, width = 0.82) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${round(opacity)}"/>`;
const glow = (d, p, dark) =>
  `<path d="${d}" fill="none" stroke="${p[2]}" stroke-width="5" opacity="${dark ? 0.44 : 0.23}" filter="url(#gl)"/>`;
const bead = (x, y, r) => `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="url(#orb)"/>`;
const ring = (x, y, rx, ry, color, opacity = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${round(rx)}" ry="${round(ry)}" fill="none" stroke="${color}" stroke-width=".82" opacity="${round(opacity)}"/>`;
const fade = (svg) => `<g mask="url(#mk)">${svg}</g>`;
const mirror = (svg) => svg + `<g transform="translate(292 0) scale(-1 1)">${svg}</g>`;

export const scenes = {
  // 电子表格 · 选中的一列随纸面弯曲，几行小计沿光丝汇聚。
  'TP-083'(p, dark) {
    const edge = (u, v) => pt(90 + 146*u - 26*v + 134*v*(1-v)*(1-2*v), 45 - 17*u + 126*v);
    const column = (u) => `M${edge(u,0)}c36 42 -62 84 -26 126`;
    const row = (v) => `M${edge(0,v)}l146 -17`;
    const torn = `M${edge(0,1)}${series(10, () => 'l7.3 -6 7.3 4.3')}`;
    const outline = column(0) + row(0) + column(1) + torn;
    const grid = series(12, (i) => filament(row((i+1)/13), i === 1 || i === 9 ? p[2] : p[3], 0.85))
      + [0.1, 0.44, 0.59, 0.74].map((u) => filament(column(u), p[3])).join('');
    const totals = series(8, (i) => {
      const v = (i+2.5)/13;
      return filament(`M${edge(0.78,v)}l${pt(15+i%3*4,-2)}Q274 ${round(92+6*i)} 218 145`, p[2], 0.94-i*0.055)
        + filament(`M${edge(0.14,v)}l${pt(18+i*9%20,-3)}`, p[2], 0.68);
    });
    const curl = series(9, (i) => filament(`M${edge(i/8,0)}q${pt(-6-i, -17+0.6*i)} ${pt(-19-i, 0)}v${16-i*1.5}`, p[3], 0.88-i*0.085));
    return fade(series(9, (i) => filament(`M8 ${123+i*7}Q51 ${133+i*7} 80 89T243 32`, p[3], 0.27)))
      + glow(outline,p,dark) + curl + grid + filament(outline,p[2],1,1.04) + totals
      + glow('M192 65Q267 109 218 145',p,dark) + bead(218,145,6);
  },

  // 数据结构 · 唱片上的相邻音轨和落在其中一轨的唱针。
  'TP-084'(p, dark) {
    const tracks = series(23, (i) => ring(122,104,23+i*2.24,23+i*2.24, i%6 ? 'url(#lg)' : p[2], i%6 ? 0.62 : 1));
    const sheen = series(12, (i) => {
      const a = 0.63+i*0.043;
      const x = Math.cos(a), y = Math.sin(a);
      return filament(`M${pt(122-72*x,104-72*y)}L${pt(122-23*x,104-23*y)}M${pt(122+23*x,104+23*y)}L${pt(122+72*x,104+72*y)}`,p[2],0.52-i*0.031);
    });
    const arm = series(6, (i) => filament(`M${215+i*2} 58L${208+i*2} ${111+i}Q${207+i*2} ${118+i} ${199+i} ${122+i*1.6}L${pt(178+i,133+i*1.6)}`, i%5 ? p[3] : p[2]));
    const needle = 'M186 126l7 12 -22 13 -7 -12Z';
    return glow('M50 104a72 72 0 1 1 144 0a72 72 0 1 1 -144 0M220 58L212 118L168 145',p,dark)
      + tracks + sheen + series(4, (i) => ring(122,104,9+i*3,9+i*3,p[2],0.9-i*0.12)) + bead(122,104,4)
      + arm + `<path d="${needle}" fill="${p[1]}"/>` + filament(needle,p[2],1,1.05) + bead(168,145,3.5)
      + series(5, (i) => ring(221,53,9+2*i,9+2*i,p[2],0.98-i*0.14)) + bead(221,53,5);
  },

  // 关系数据库 · 打开的书页向上连接三层记录。
  'TP-085'(p, dark) {
    const pages = series(19, (i) => {
      const t = i/18;
      return filament(`M146 ${round(154+17*t)}Q${pt(118-15*t,84+66*t)} ${pt(68-29*t,73+66*t)}L${pt(81-25*t,60+67*t)}`,
        i%6 ? 'url(#lg)' : p[2], 0.92-t*0.21);
    });
    const spine = 'M146 171Q99 149 39 139M146 171Q193 149 253 139';
    const records = series(3, (i) => series(4, (j) => ring(146,42+i*18+j*2.7,37,10, j ? p[3] : p[2],1-j*0.11)));
    const links = series(6, (i) => filament(`M${96+i*5} ${103+i*6}Q${119+i*2} ${83+i*4} ${134+i*2} 91`,p[3],0.9-i*0.08));
    return glow(spine+'M109 42Q146 21 183 42V85Q146 106 109 85Z',p,dark)
      + mirror(pages+links) + records + filament(spine,p[2],1,1.04)
      + filament('M146 98V164M109 42V86M183 42V86',p[2],0.9) + bead(146,113,3.9);
  },

  // 文本表示 · 同样的三个点在一对形状不同的消息气泡里显示。
  'TP-086'(p, dark) {
    const bubble = (i) => `M${77+i} ${123-i}C${16+i*4} ${97-i} ${32+i*3} ${32+i*2} 116 ${32+i*2}S${216-i*3} ${121-i*2} 117 ${129-i*2}Q89 ${149-i*2} ${55+i*3} ${151-i*2}Z`;
    const answer = (i) => `M${162+i} ${80+i*2}H${222-i}Q${255-i*2} ${80+i*2} ${255-i*2} ${109+i}V${128-i}Q${255-i*2} ${151-i*2} ${226-i*2} ${151-i*2}L${243-i*3} ${174-i*3}L${198-i} ${151-i*2}H${162+i}Q${133+i*2} ${151-i*2} ${133+i*2} ${124-i}V${109+i}Q${133+i*2} ${80+i*2} ${162+i} ${80+i*2}Z`;
    const dots = series(3, (i) => bead(83+i*24,76,5.8) + bead(171+i*23,115,5.3));
    return glow(bubble(0),p,dark)
      + series(10, (i) => filament(bubble(i), i%3 ? 'url(#lg)' : p[2], 1-i*0.064))
      + `<path d="${answer(0)}" fill="${p[1]}"/>` + glow(answer(0),p,dark)
      + series(7, (i) => filament(answer(i), i%3 ? p[3] : p[2],1-i*0.08)) + dots;
  },

  // 万维网 · 倾斜的经纬网和光标落点，弧线连接远端页面。
  'TP-087'(p, dark) {
    const meridians = series(10, (i) => ring(132,104,71*Math.sin((i+1)*Math.PI/20),71,i===9 ? p[2] : 'url(#lg)',0.88));
    const parallels = series(17, (i) => {
      const a = (i-8)*Math.PI/18;
      const r = Math.cos(a)*71;
      return filament(`M${pt(132-r,104+71*Math.sin(a))}q${pt(r,r*0.38*Math.cos(a))} ${pt(2*r,0)}`,p[3],0.88);
    });
    const cursor = 'M166 105L234 132L208 138L230 163L217 174L195 149L185 174Z';
    const rays = series(6, (i) => filament(`M166 105Q${pt(208+i*5,60+i*3)} 262 88M166 105Q${pt(136-i*5,50-i*5)} 80 65`,p[2],0.88-i*0.1));
    return glow('M61 104a71 71 0 1 0 142 0a71 71 0 1 0 -142 0',p,dark)
      + `<g transform="rotate(-22 132 104)">${meridians}${parallels}</g>`
      + rays + bead(262,88,4.5) + bead(80,65,4.5) + `<path d="${cursor}" fill="${p[1]}"/>` + glow(cursor,p,dark)
      + filament(cursor,p[2],1,1.05) + series(5, (i) => filament(`M166 105L${pt(187+2*i,169-5*i)}M166 105L${pt(208+5*i,138-1.2*i)}`,p[3],0.88))
      + series(5, (i) => filament(`M166 105L${pt(218+2.5*i,173-2.1*i)}`,p[2],0.9)) + bead(166,105,4.7);
  },

  // 实时传输 · 听筒内侧的声波中断后继续。
  'TP-088'(p, dark) {
    const handset = (t) => `M${pt(67+29*t,42+40*t)}C${pt(33+44*t,87-9*t)} ${pt(144+8*t,201-71*t)} ${pt(197-41*t,163-36*t)}`;
    const cups = 'M67 42Q82 28 91 41L110 68Q115 75 96 82M156 127Q163 108 172 113L199 133Q211 142 197 163';
    const coil = series(16, (i) => filament(handset(i/15), i%5 ? 'url(#lg)' : p[2],0.97-i*0.021));
    const grills = series(8, (i) => filament(`M${pt(68+i*4,42+i*5.6)}Q${pt(81+i*4.4,33+i*4.7)} ${pt(91+i*2.8,41+i*4.3)}M${pt(156+i*5.8,127+i*5)}Q${pt(160+i*6,116+i*4)} ${pt(172+i*4.1,113+i*3.7)}`,p[3],0.91));
    const bars = series(37, (i) => {
      if (i>15 && i<22) return '';
      const h = 3 + Math.sin(i*0.26)**2 * (17+Math.cos(i*0.92)*11);
      const x = 122+i*3.5;
      return filament(`M${pt(x,68-h)}V${round(68+h)}`, i%4 ? 'url(#lg)' : p[2],1,1.02);
    });
    return glow(handset(0.5)+cups,p,dark) + coil + grills + filament(cups,p[2],1,1.02)
      + glow('M130 60L145 76L172 63M203 73L217 54L245 78',p,dark) + bars
      + series(3, (i) => bead(179+6*i,68,1.4));
  },

  // 流媒体 · 一卷起伏的胶片，播放位置两侧的画格逐渐淡出。
  'TP-089'(p, dark) {
    const y = (x) => 106 + 18*Math.sin((x-124)/57);
    const edge = (h) => `M${pt(-10,y(-10)+h)}` + series(34, (i) => `L${pt(10*i,y(10*i)+h)}`);
    const strip = series(2, (i) => {
      const side = i ? 1 : -1;
      return series(5, (j) => filament(edge(side*(38+j*3)),j%2 ? p[3] : p[2],j===2 ? 0.34 : 0.84))
        + series(24, (j) => {
          const x = 14*j;
          return filament(`M${pt(x,y(x)+side*40)}v${side*8}l8 ${round(y(x+8)-y(x))}v${-side*8}Z`,p[2],0.85);
        });
    });
    const seams = series(4, (i) => {
      const x = 6+i*94;
      return filament(`M${pt(x,y(x)-38)}v76m4 -74v74`,p[3]);
    });
    const play = series(12, (i) => {
      const k = 1-i*0.08;
      return filament(`M${pt(146-16*k,111-27*k)}l${pt(45*k,27*k)}l${pt(-45*k,27*k)}Z`,i%3 ? 'url(#lg)' : p[2],1-0.04*i);
    });
    return fade(fade(glow(edge(-43)+edge(43),p,dark)+strip+seams))
      + glow('M130 84L175 111L130 138Z',p,dark) + play;
  },

  // 信息检索 · 放大镜从众多条目中挑出一行。
  'TP-090'(p, dark) {
    const results = series(12, (i) => {
      const dy = (i-5.5)*8;
      const dx = Math.sqrt(51**2-dy**2);
      const outside = Math.sqrt(76**2-dy**2);
      const hit = i===5;
      return filament(`M${pt(127-dx,96+dy)}h${round(2*dx-(i*13)%23)}`, hit ? p[2] : p[3], hit ? 1 : 0.85)
        + filament(`M${pt(127-outside,96+dy)}H${i*7%36}M${pt(127+outside,96+dy)}H${240+(i*17)%65}`,p[3],0.54);
    });
    const frame = series(8, (i) => ring(127,96,55+i*2,55+i*2,i%3 ? 'url(#lg)' : p[2],0.92));
    const handle = series(10, (i) => filament(`M${pt(176+i*1.3,145-i*1.6)}l47 37`, i%3 ? 'url(#lg)' : p[2],0.96));
    const hit = 'M79 88H173L175 96H76Z';
    return fade(results) + glow('M65 96a62 62 0 1 0 124 0a62 62 0 1 0 -124 0M182 138L229 175',p,dark)
      + frame + handle + filament('M223 182Q240 185 234.7 167.6',p[2])
      + glow(hit,p,dark) + filament(hit,p[2],1,1.02) + bead(105,92,5.2);
  },

  // 机器学习 · 猫脸上的特征点、耳廓和成束的胡须。
  'TP-091'(p, dark) {
    const face = (i) => `M146 ${53+i*2}Q${pt(129,52+i*1.9)} ${pt(113+i*0.3,59+i*1.6)}L${pt(72+i*2.1,28+i*3)}Q${pt(67+i*2,46+i*2)} ${pt(77+i*1.65,88+i)}C${pt(47+i*2,139-i)} 98 ${174-i*2} 146 ${174-i*2}`;
    const fur = series(9, (i) => filament(face(i), i%4 ? 'url(#lg)' : p[2],1-i*0.068));
    const whiskers = series(6, (i) => filament(`M${pt(125-i*0.5,129+i*2)}Q${pt(82,113+i*6)} ${pt(26+i*3,118+i*8)}`,p[3],0.92-i*0.05));
    const eyes = series(5, (i) => filament(`M96 96Q${pt(122-i,90+i*4)} 128 112Q${pt(104+i,120-i*4)} 96 96`,p[2],0.92-i*0.08));
    const features = 'M88 54L112 104L146 129L146 80L112 104L91 138L146 129';
    return mirror(glow(face(2),p,dark)+fur+whiskers+eyes+filament(features,p[3],0.54)
      + bead(88,54,2.8)+bead(112,104,4.6)+bead(91,138,2.8))
      + filament('M138 125H154L146 133Z',p[2],1,1.05)+bead(146,129,3.4)+bead(146,80,2.4);
  },
};

export const paths = {
  // 电子表格 · 单元格、公式、相对引用、绝对引用、单元格区域、求和函数
  'CR-0493': 'M6 8h12v8H6zM6 3v2m12-2v2M6 19v2m12-2v2M2 8h1m-1 8h1M21 8h1m-1 8h1',
  'CR-0494': 'M3 3h6v5H3zM15 3h6v5h-6zM6 8v4h12V8M12 12v4M8 16h8v5H8z',
  'CR-0495': 'M3 4h9v6H3zM12 14h9v6h-9zM4 14v4h4m-2-2 2 2-2 2M16 6h4v4',
  'CR-0496': 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  'CR-0497': 'M3 3h5v5H3zM16 16h5v5h-5zM8 5h11v11M16 19H5V8M5 12h14',
  'CR-0498': 'M3 4h10M3 9h7M3 14h10M3 19h18M16 4h4v10m-3-3 3 3 2-3',

  // 数据结构 · 数组、链表、队列、双端队列、栈、循环链表
  'CR-0499': 'M3 11h18v8H3zM9 11v8m6-8v8M12 3v5m-3-3 3 3 3-3',
  'CR-0500': 'M2 8h6v8H2zM16 8h6v8h-6zM8 12h5m-2-2 2 2-2 2',
  'CR-0501': 'M3 6h13M3 18h13M4 10v4m4-4v4m4-4v4M15 12h7m-3-3 3 3-3 3',
  'CR-0502': 'M6 6h12M6 18h12M2 12h7M5 9l-3 3 3 3M15 12h7m-3-3 3 3-3 3M12 10v4',
  'CR-0503': 'M4 8v13h16V8M8 17h8M8 13h8M12 10V3M9 6l3-3 3 3',
  'CR-0504': 'M9 5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 14q-1-6 5-8m6 0q6 2 5 8M15 19q-3 2-6 0',

  // 关系数据库 · 关系表、主键、外键、空值、数据库索引、内连接
  'CR-0505': 'M3 4h18v16H3zM3 9h18M3 14.5h18M10 9v11',
  'CR-0506': 'M4 12a5 5 0 1 1 7 7 5 5 0 0 1-7-7ZM11 12l9-9M15 8l3 3m0-6 3 3M7 16h.1',
  'CR-0507': 'M14 4h7v7h-7zM14 7H8v6M5 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0M11 16h9v4m-4-4v2',
  'CR-0508': 'M3 10V5h5m8 0h5v5m0 4v5h-5m-8 0H3v-5M8 16l8-8',
  'CR-0509': 'M5 3h12v18H5zM17 5h3v4h-3m0 5h3v4h-3M8 8h5m-5 4h3',
  'CR-0510': 'M2 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M8 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 6v12',

  // 文本表示 · 字符、码点、字符编码、字形、字体回退、零宽连接符
  'CR-0511': 'M3 5h12v14H3zM7 12l2-3 2 3-2 3zM18 3h4m-2 0v18m-2 0h4',
  'CR-0512': 'M3 16h18M4 13v6m16-6v6M12 12q-7-9 0-9t0 9ZM12 7h.1',
  'CR-0513': 'M3 3h7v7H3zM13 6h5v5m-2-2 2 2 2-2M3 15v6m4-6v3m4-3v6m5-6v6m4-6v3',
  'CR-0514': 'M3 21l3-11 8-4 4 4-4 8zM12 5l3-3 7 7-3 3M3 21l7-7M9 13a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
  'CR-0515': 'M6 13H3V3h10v3M10 10h11v11H10zM3 17v3h4m-2-2 2 2-2 2M13 15l2 2 3-4',
  'CR-0516': 'M12 6c-4-6-10-2-10 6s6 11 10 6c4 5 10 2 10-6S16 0 12 6ZM6 10h.1m3.9 0h.1m4 0h.1m3.9 0h.1M8 14q4 3 8 0',

  // 万维网 · 超链接、统一资源定位符、域名系统、超文本传输协议、超文本标记语言、浏览器缓存
  'CR-0517': 'M10 7l3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3M8 16l8-8',
  'CR-0518': 'M15 17H3V5h18v4M3 9h8M18 21q-7-9 0-9t0 9ZM18 15h.1',
  'CR-0519': 'M8 3h8v5H8zM12 8v4M5 15v-3h14v3M2 15h6v5H2zM16 15h6v5h-6z',
  'CR-0520': 'M3 5v14m18-14v14M6 8h11m-3-3 3 3-3 3M18 16H7m3-3-3 3 3 3',
  'CR-0521': 'M7 6l-5 6 5 6M17 6l5 6-5 6M14 4l-4 16',
  'CR-0522': 'M8 19H3V4h17v5M3 8h17M11 16a5 5 0 1 0 10 0 5 5 0 1 0-10 0M16 13v3l2 1',

  // 实时传输 · 分组交换、排队时延、时延抖动、抖动缓冲区、丢包、丢包隐藏
  'CR-0523': 'M2 4h4v4H2zM4 16l3 3-3 3-2-3zM6 6l5 6-5 6M11 12h2M13 10h4v4h-4zM17 12l3-3 2 3-2 3z',
  'CR-0524': 'M3 6h2m3 0h2m3 0h2M3 11h3m-3 5h2M9 14a6 6 0 1 0 12 0 6 6 0 1 0-12 0M15 10v4l3 2',
  'CR-0525': 'M3 9V4m6 5V4m6 5V4m6 5V4M3 20v-5m3 5v-5m11 5v-5m4 5v-5',
  'CR-0526': 'M3 5v14h11V5M6.5 9v6m4-6v6M17 8l5 4-5 4z',
  'CR-0527': 'M2 5h5v5H2zM17 5h5v5h-5zM12 6v6M9 15l5 1-1 5-5-1z',
  'CR-0528': 'M2 13h2l2-8 3 14 2-7h3l2-5 3 9 1-3h2M10 6q2-3 4-2',

  // 流媒体 · 视频分辨率、帧率、视频码率、吞吐量、媒体分段、自适应码率流媒体
  'CR-0529': 'M2 9V4h5m10 0h5v5M2 15v5h5m10 0h5v-5M7 7h10v10H7zM7 12h10M12 7v10',
  'CR-0530': 'M3 14V4h12M6 17V7h12M9 10h12v10H9zM14 13l3 2-3 2z',
  'CR-0531': 'M3 4h13v10H3zM16 8l5-3v8l-5-3M4 18v3m4-2v2m4-4v4m4-2v2m4-4v4',
  'CR-0532': 'M3 18a10 10 0 1 1 18 0H3ZM12 15l5-7M6 12h1m10 0h1M12 7v1',
  'CR-0533': 'M3 5h4v10H3zM10 5h4v10h-4zM17 5h4v10h-4zM3 19h18m-9-2v4',
  'CR-0534': 'M3 5h8v7h10M3 15h4m-4 4h12M18 3v6m-3-3 3 3 3-3M18 16l4 2.5-4 2.5z',

  // 信息检索 · 网络爬虫、中文分词、倒排索引、布尔检索、词频、逆文档频率
  'CR-0535': 'M8 13a4 6 0 1 0 8 0 4 6 0 1 0-8 0M10 7V4l-2-2m6 5V4l2-2M8 10H5L3 7m13 3h3l2-3M8 13H3m13 0h5M9 16H6l-3 4m12-4h3l3 4',
  'CR-0536': 'M3 7h6v10H3zM15 7h6v10h-6zM12 3v18M9 3h6m-6 18h6',
  'CR-0537': 'M2 9h6v6H2zM8 12h7M12 5v14M12 5h3m-3 14h3M16 3h5v4h-5zM16 10h5v4h-5zM16 17h5v4h-5z',
  'CR-0538': 'M7 5h4a7 7 0 0 1 0 14H7zM2 8h5m-5 8h5m11-4h4',
  'CR-0539': 'M3 4h6m4 0h8M3 9h12m4 0h2M3 14h6m4 0h5M3 19h6m4 0h8',
  'CR-0540': 'M3 17V3h11M6 19V6h11M9 9h12v12H9zM15 12l2 3-2 3-2-3z',

  // 机器学习 · 图像分类、类别标签、特征、监督学习、过拟合、测试集
  'CR-0541': 'M7 3h10v8H7zM8 10l3-3 3 3M12 11v4H5v2m7-2h7v2M3 17h4v4H3zM17 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  'CR-0542': 'M3 3h9l10 10-9 9L3 12zM6.5 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
  'CR-0543': 'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M7 10h1m8 0h1M10 14l2 2 2-2',
  'CR-0544': 'M4 11a8 8 0 0 1 14-5l2 3m-5 0h5V4M20 14a8 8 0 0 1-14 4l-2-3m5 0H4v5M9 12l2 2 4-5',
  'CR-0545': 'M3 3v18h18M6 15c2-19 5 11 7-3s4-11 8-4M7 6h.1M13 16h.1M19 13h.1',
  'CR-0546': 'M4 17V3h12M8 7h12v14H8zM11 14l2 2 4-5',
};
