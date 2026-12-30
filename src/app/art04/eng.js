// 工程技术 · 外缘、底光、主丝、中间色、暗部、微粒。
export const palettes = {
  'TP-071': {
    dark: ['#071931', '#124966', '#e2fbff', '#73e5fa', '#4995fa', '#afe7ff'],
    light: ['#eff9ff', '#c6ebfb', '#064567', '#1684a8', '#668be9', '#0d7198'],
  },
  'TP-072': {
    dark: ['#291207', '#703511', '#fff4d0', '#ffbe61', '#ff754d', '#ffe2b9'],
    light: ['#fff8ed', '#f9debe', '#803109', '#bf5a15', '#df794c', '#8c470e'],
  },
  'TP-073': {
    dark: ['#10102b', '#32306a', '#f3f1ff', '#afadff', '#7d70fa', '#d1cbff'],
    light: ['#f5f4ff', '#deddfc', '#34277b', '#6154be', '#8771e4', '#433da3'],
  },
  'TP-074': {
    dark: ['#260d1b', '#651c46', '#fff1ed', '#ff90b5', '#eb5199', '#fac0cf'],
    light: ['#fff4f7', '#f8d6e4', '#882144', '#c13668', '#d36bb6', '#922854'],
  },
  'TP-075': {
    dark: ['#101f0b', '#32541b', '#f5ffe1', '#b1eb6d', '#52bc63', '#d2f3af'],
    light: ['#f6fbee', '#dfefc7', '#325711', '#608e22', '#49aa68', '#547d22'],
  },
  'TP-076': {
    dark: ['#07102a', '#193968', '#e8f4ff', '#7cbfff', '#6181ed', '#b7dcff'],
    light: ['#f2f6ff', '#d0e5fc', '#153f83', '#326cc0', '#657add', '#2e549b'],
  },
  'TP-077': {
    dark: ['#29100e', '#67201e', '#fff1e3', '#ff9470', '#f75258', '#fac8b5'],
    light: ['#fff5ef', '#fbd7cc', '#882d15', '#c34b33', '#e37a60', '#9e422c'],
  },
  'TP-078': {
    dark: ['#041e1c', '#09544b', '#e4fff5', '#56e6c4', '#25aeba', '#a3f2dd'],
    light: ['#edfbf7', '#c6ebe2', '#034f47', '#0b8976', '#39a5b3', '#156c60'],
  },
  'TP-079': {
    dark: ['#1d0a30', '#4b1e6d', '#fbefff', '#d59aff', '#9769ff', '#e9b9fc'],
    light: ['#faf4ff', '#ead6fa', '#591983', '#873dbe', '#956ce2', '#633199'],
  },
  'TP-080': {
    dark: ['#211906', '#594613', '#fff9df', '#ffdd6a', '#f89839', '#ffeeb9'],
    light: ['#fffaec', '#f8ebbd', '#67440a', '#a5750d', '#d7872a', '#826315'],
  },
  'TP-081': {
    dark: ['#081a24', '#10495a', '#e9ffff', '#72e7e2', '#409ed6', '#b1eaf5'],
    light: ['#eefafb', '#c9eaed', '#09505d', '#177e8d', '#5299d1', '#21697e'],
  },
  'TP-082': {
    dark: ['#290c16', '#701b31', '#fff0d9', '#ff8790', '#ff5d5a', '#ffc1c5'],
    light: ['#fff5f4', '#fbd7d8', '#881632', '#c33a47', '#e97354', '#9a2840'],
  },
};

const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / (n - 1))).join('');
const round = (v) => Number(v.toFixed(2));
const point = (x, y) => `${round(x)} ${round(y)}`;
const line = (d, opacity = 1, color = 'url(#lg)', width = 0.85) =>
  `<path d="${d}" opacity="${round(opacity)}" stroke="${color}" stroke-width="${width}"/>`;
const fade = (body) => `<g mask="url(#mk)">${body}</g>`;
const turn = (angle, x, y, body) => `<g transform="rotate(${angle} ${x} ${y})">${body}</g>`;
const oval = (x, y, w, h) =>
  `M${point(x - w, y)}a${point(w, h)} 0 1 0 ${round(2 * w)} 0a${point(w, h)} 0 1 0 ${round(-2 * w)} 0`;
const layer = (p, dark, glow, body) =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${glow}" filter="url(#gl)" stroke="${p[2]}" stroke-width="5" opacity="${dark ? 0.46 : 0.23}"/>
    ${body}</g>`;

export const scenes = {
  // 制冷工程 · 霜晶、蛇形换热盘管与外侧升腾的热流。
  'TP-071'(p, dark) {
    const coil = (s) => `M114 ${44+s}H193a${11-s} ${11-s} 0 0 1 0 ${22-2*s}H112
      a${11+s} ${11+s} 0 0 0 0 ${22+2*s}H193a${11-s} ${11-s} 0 0 1 0 ${22-2*s}H112
      a${11+s} ${11+s} 0 0 0 0 ${22+2*s}H193a${11-s} ${11-s} 0 0 1 0 ${22-2*s}H114`;
    const fins = series(23, (i) => line(`M${119+3*i} 36v126`, 0.32, p[3], 0.65));
    const crystal = series(6, (i) => turn(i * 60, 59, 100,
      line('M59 100V68M50 78l9 9 9-9M53 70l6 6 6-6M59 89l-9 5', 0.95, p[2])));
    const plume = series(15, (_, t) => line(`M${point(207+42*t, 166-20*t)}
      c52 -55 -32 -61 ${point(21+11*t, -142+56*t)}`, 0.9 - 0.42*t));
    return layer(p, dark, coil(0), fins + series(7, (i) => line(coil(i-3), 1-i*0.07)) + crystal + fade(plume));
  },

  // 桥梁工程 · 两侧主缆在塔顶折转，吊索一直垂到加劲梁。
  'TP-072'(p, dark) {
    const cable = 'M20 131Q52 95 78 39Q150 174 222 39Q248 95 280 131';
    const towers = [78, 222].map((x) => series(6, (i) =>
      line(`M${x-3+i} 30L${x-7+2.6*i} 157`, 0.94-i*0.06))).join('');
    const hangers = series(23, (i) => {
      const x = 84 + 6*i;
      return line(`M${point(x, 106.5 - 67.5*((x-150)/72)**2)}V132`, 0.83);
    });
    const cables = series(6, (i) => line(`M20 ${131+i}Q52 95 78 ${39+i}
      Q150 ${174+2*i} 222 ${39+i}Q248 95 280 ${131+i}`, 1 - i*0.09));
    const deck = series(5, (i) => line(`M16 ${132+1.5*i}H284`, 0.9-i*0.07));
    const water = series(12, (i) => line(`M${point(19 + i*3, 149+i*2)}q34 -7 69 0t69 0t69 0t69 0`, 0.59-i*0.036));
    return layer(p, dark, `${cable}M27 134H272`, fade(water + deck) + towers + hangers + cables);
  },

  // 结构力学 · 沿纵向拉伸工字截面，露出两块翼缘和竖向腹板。
  'TP-073'(p, dark) {
    const face = 'M52 75h88v12h-38v68h38v12H52v-12h38V87H52Z';
    const top = series(18, (_, t) => line(`M${point(52+88*t, 75)}l104 -46`, 0.86));
    const web = series(20, (_, t) => line(`M102 ${round(104+50*t)}l104 -46`, 0.78-0.32*t));
    const lower = series(10, (_, t) => line(`M${point(102+38*t,155)}l104 -46`, 0.95));
    const caps = series(5, (i) => line(`M140 ${75+3*i}l104 -46M140 ${155+3*i}l104 -46`, 0.96));
    const end = series(4, (i) => line(`M${52+i} ${75+i}H${140-i}V${87-i}H${102-i}V${155+i}
      H${140-i}V${167-i}H${52+i}V${155+i}H${90+i}V${87-i}H${52+i}Z`, 0.98-0.16*i, p[2]));
    return layer(p, dark, `${face}M52 75l104 -46h88M140 167l104 -46`,
      top + web + lower + caps + line('M156 29h88v12l-38 17v51h38v12') + end);
  },

  // 材料力学 · 回形针的自由端来回弯折，亮点落在同一处折痕。
  'TP-074'(p, dark) {
    const wire = (r) => `M164 ${118+r}H83a${26-r} ${26-r} 0 0 1 0 ${-52+2*r}
      H211a${36-r} ${36-r} 0 0 1 0 ${72-2*r}H92`;
    const arm = (r) => `M164 ${118+r}a${16+r} ${16+r} 0 0 0 0 ${-32-2*r}H110L${65+r} ${33-r}`;
    const sweep = series(17, (_, t) => {
      const a = 0.82 - 1.63*t;
      return line(`M110 86L${point(110-69*Math.cos(a), 86-69*Math.sin(a))}`, 0.75-0.54*t);
    });
    const joint = series(5, (i) => line(oval(110, 86, 4+4*i, 4+4*i), 0.94-0.18*i, p[2]));
    const body = series(8, (i) => line(wire(i-3) + arm(i-3), 0.96-0.07*i));
    return turn(-21, 150, 105, layer(p, dark, wire(0) + arm(0), sweep + body + joint));
  },

  // 注塑 · 四枚圆柱凸点、积木外壁与分开的型腔。
  'TP-075'(p, dark) {
    const rhombus = (y) => `M62 ${y}l84 -37 84 37 -84 37Z`;
    const mold = series(7, (i) => line(`M${point(40+i*3,136)}l${point(106-i*3, 45-i*1.4)}
      l${point(106-i*3, -45+i*1.4)}l-26 -11M${point(40+i*3,136)}l26 -11`, 0.4+i*0.08));
    const faces = series(12, (i) => line(`M62 ${69+i*3}l84 37 84 -37`, 0.9-0.04*i));
    const studs = [[146,50],[104,69],[188,69],[146,88]].map(([x,y]) =>
      series(5, (i) => line(oval(x, y-12+i*3, 17, 7), 1-i*0.12))).join('');
    const sides = line('M62 69v33M146 106v33M230 69v33M62 69l84 -37 84 37M62 112v9M230 112v9M146 147v9', 1, p[2]);
    return layer(p, dark, rhombus(69) + 'M62 102l84 37 84 -37', mold + faces + sides + studs);
  },

  // 机械制造 · 轴和轴套同轴，留出装配前的轴向距离。
  'TP-076'(p, dark) {
    const shaft = series(15, (_, t) => {
      const a = Math.PI * t;
      return line(`M${point(40-10*Math.sin(a), 105-26*Math.cos(a))}h86`, 0.94-0.55*t);
    });
    const rim = series(9, (i) => line(oval(188,105,11+1.15*i,27+2.6*i), 1-0.065*i));
    const sleeve = series(19, (_, t) => {
      const a = Math.PI*t;
      return line(`M${point(188+20.2*Math.sin(a),105-48*Math.cos(a))}h63`, 0.88-0.47*t);
    });
    const plug = series(7, (i) => line(oval(126,105,10-i*1.4,26-i*3.6), 0.99-0.1*i));
    const axis = series(8, (i) => line(`M${130+8*i} 105h4`, 0.97, p[2]));
    return turn(-10, 139, 105, layer(p, dark, oval(126,105,10,26) + oval(188,105,15,37),
      shaft + plug + rim + sleeve + axis + line('M251 57a20.2 48 0 0 1 0 96M40 79a10 26 0 0 0 0 52')));
  },

  // 螺旋传动 · 手柄、成对钳口和两者之间的丝杠。
  'TP-077'(p, dark) {
    const jaw = (s) => `M${104-s} 96V${49+s}H${67+s}v20Q${67+s} 85 ${48+s} 96v${42-s}H${104-s}V130
      M${161+s} 96V${49+s}H${198-s}v20Q${198-s} 85 ${217-s} 96v${42-s}H${161+s}V130`;
    const jaws = series(7, (i) => line(jaw(i*1.7), 1-0.085*i));
    const screw = series(16, (i) => line(`M${63+10*i} 113c0 -22 19 -22 19 0s-9 22 -9 0`, 0.95));
    const spindle = series(4, (i) => line(`M51 ${96+2*i}H231M51 ${130-2*i}H231`, 0.83));
    const handle = series(4, (i) => line(`M${222+2*i} 62l23 103M${219+2*i} 62l12 -3M${242+2*i} 165l12 -3`, 0.97));
    const torque = series(8, (i) => line(`M${223-i*2} 67C${298-i*3} 56 ${292-i*2} 171 244 168`, 0.72-0.064*i));
    const base = series(5, (i) => line(`M${133+i*2} 139h64l18 ${15+i*2}H${108-i*2}Z`, 0.64));
    return layer(p, dark, jaw(0) + 'M52 113H235M225 61l23 103', base + jaws + spindle + screw + handle + fade(torque));
  },

  // 液压传动 · 小柱塞向大缸压油，升起的活塞托住载荷。
  'TP-078'(p, dark) {
    const fluid = series(14, (i, t) => {
      const x = 56 + 35*t;
      const y = 165 - 34*t;
      const end = 204 - 71*t;
      return line(`M${point(x,102)}V125Q${point(x,y)} ${point(101,y)}H122Q${point(end,y)} ${point(end,123)}V88`, 0.97-t*0.37);
    });
    const walls = series(4, (i) => line(`M${46+2*i} 79v63q0 27 27 27H${201-2*i}
      q16 0 16 -20V64M${100-2*i} 79v48h${24+4*i}V64`, 0.94-0.09*i));
    const piston = series(6, (i) => line(`M55 ${91+2*i}h36M133 ${76+2*i}h74M145 ${32+i*2}h51`, 1-0.1*i));
    const rod = series(9, (i) => line(`M${158+i*3} 42V76M${69+i} 68V91`, 0.93-0.06*i));
    const lever = series(4, (i) => line(`M27 ${36+i*2}l75 45`, 0.97));
    const lift = series(7, (i) => line(`M${227+4*i} ${153-i*4}q${22-3*i} -32 0 ${-83+i*7}`, 0.73-i*0.07));
    return layer(p, dark, 'M73 100V127Q73 148 101 148H122Q170 148 170 123V92M133 80h74M170 34V79',
      fluid + walls + piston + rod + lever + lift + line(oval(73,67,5,5), 1, p[2]));
  },

  // 汽车转向 · 同心圆弧是四个轮心的轨迹，内侧前轮的偏角较大。
  'TP-079'(p, dark) {
    const wheels = [[68,158],[132,158],[68,79],[132,79]];
    const tracks = wheels.map(([x,y]) => series(6, (i) => {
      const radius = Math.hypot(211-x,158-y) + i*2.6-6.5;
      return line(`M${point(211-radius,184)}v-26a${round(radius)} ${round(radius)} 0 0 1 ${point(radius,radius*-1)}`,
        0.89 - i*0.055);
    })).join('');
    const tyres = wheels.map(([x,y]) => {
      const angle = Math.atan2(158-y,211-x)*180/Math.PI;
      return turn(round(angle),x,y,series(5, (i) => line(`M${x-9+i*2} ${y-17+i}h${18-i*4}v${34-2*i}h${4*i-18}Z`, 1-i*0.1, p[2])));
    }).join('');
    const axle = series(4, (i) => line(`M78 ${76+i*2}h44M78 ${155+i*2}h44M${97+2*i} 82v73`, 0.87));
    const radii = line('M68 79L211 158 132 79M141 158H211', 0.88, p[2]);
    return '<g transform="translate(44 22) scale(.89)">' +
      layer(p, dark, 'M68 165v-7A143 143 0 0 1 211 15M132 165v-7a79 79 0 0 1 79 -79',
        fade(tracks) + axle + radii + tyres + line(oval(211,158,5,5), 1, p[2])) + '</g>';
  },

  // 铁道工程 · 从近处的枕木向远处弯去的两根钢轨，轮对横跨轨道。
  'TP-080'(p, dark) {
    const rail = (s) => `M${round(101+s)} 188Q${round(75+0.8*s)} 61 236 33`;
    const ties = series(24, (_, u) => {
      const t = u**1.65;
      const x = 236-322*t+187*t*t;
      const y = 33+56*t+99*t*t;
      return line(`M${point(x-81*t, y)}h${round(162*t)}`, 0.8-0.27*u);
    });
    const rails = series(6, (i) => line(rail(-60+i*2)+rail(50+i*2), 1-i*0.08));
    const wheels = [47,135].map((x) => `<path d="${oval(x,91,15,33)}M${x} 58h12a15 33 0 0 1 0 66H${x}Z" fill="${p[1]}"/>` +
      series(7, (i) => line(oval(x+i*2,91,15,33), 0.95-i*0.075)) + line(oval(x+12,91,10,23),0.98,p[2])).join('');
    const axle = series(6, (i) => line(`M59 ${85+2.4*i}H135`, 0.98-i*0.1, p[2]));
    return layer(p, dark, rail(-55)+rail(55)+oval(53,91,15,33)+oval(141,91,15,33),
      fade(ties + rails) + wheels + axle);
  },

  // 建筑热工 · 透视窗格旁的空气下降，贴近地面后向室内铺开。
  'TP-081'(p, dark) {
    const frame = (s) => `M${44+s} ${56+s}L${146-s} ${27+s*1.5}V${147-s}L${44+s} ${158-s}Z`;
    const panes = series(5, (i) => line(frame(i*1.6), 0.97-i*0.1));
    const bars = series(3, (i) => line(`M${86+2*i} 50V147M51 ${103+i*2}l88 -18`, 0.97));
    const reflections = series(11, (i) => line(`M${54+i*2.6} 93l17 -36M${96+i*2.6} 139l17 -36`, 0.52-i*0.036));
    const draft = series(18, (_,t) => line(`M${point(198+44*t,22+42*t)}
      Q${point(163+46*t,33+26*t)} ${point(163+46*t,100)}
      C${point(163+46*t,194-77*t)} ${point(222+32*t,147-48*t)} ${point(292-24*t,167-45*t)}`, 0.89-0.24*t));
    const sill = series(4, (i) => line(`M37 ${162+i*2}l118 -13`, 0.9-i*0.14));
    return layer(p, dark, frame(0) + 'M216 50Q175 30 175 109T271 147',
      reflections + panes + bars + sill + fade(draft));
  },

  // 航空工程 · 接地时机鼻略仰，机翼后掠，主轮下方的跑道光带向后展开。
  'TP-082'(p, dark) {
    const hull = (s) => `M60 ${102+s}Q90 ${96+s} 201 ${79+s}Q233 ${76+s} 252 91
      Q259 98 228 ${101-s}L105 ${118-s}Z`;
    const body = series(8, (i) => line(hull(i*1.2), 1-i*0.08));
    const tail = series(8, (i) => line(`M${70+4*i} 101L${41+2*i} 61l12 -2 53 37`, 1-i*0.095));
    const wing = series(11, (i) => line(`M${171+i*3} 97L${70+2*i} 137l-15 2 80 -38`, 0.96-i*0.064, p[2]));
    const far = series(7, (i) => line(`M${140+i*6} 88L${92+3*i} 60h17l81 21`, 0.72-i*0.065));
    const gear = line(`M145 113l8 23m-4 -24 9 24M221 103l4 18${oval(155,143,7,7)}${oval(225,126,5,5)}`, 1,p[2]);
    const runway = series(10, (i) => line(`M${point(13+i*8,155+i*3)}l267 -9`, 0.82-i*0.057));
    const trails = series(9, (i) => line(`M5 ${79+i*4}Q23 ${94+i*2} 68 ${104+i}`, 0.59-i*0.04));
    return layer(p, dark, hull(0) + 'M75 137L174 98M53 59L87 99M22 155L267 146',
      fade(trails + runway) + tail + far + body + wing + gear);
  },
};

// 24 × 24，颜色、线宽和圆角由 symbol 统一提供。
export const paths = {
  // 制冷剂、蒸发器、制冷压缩机、冷凝器、毛细管节流、蒸气压缩制冷循环
  'CR-0421': 'M10 3C8 7 3 11 3 15a7 7 0 0 0 14 0c0-3-4-7-7-12ZM7 15q0 3 3 3M18 4a2 2 0 1 0 .01 0M21 11h.1',
  'CR-0422': 'M3 5h15a3.5 3.5 0 0 1 0 7H6a3.5 3.5 0 0 0 0 7h15M8 3v18M15 3v18',
  'CR-0423': 'M5 19v-8a7 7 0 0 1 14 0v8ZM3 21h18M5 11H2V6M16 5V2h5M9 15l6-3-6-3Z',
  'CR-0424': 'M3 12h15a2 2 0 0 1 0 4H6a2 2 0 0 0 0 4h15M6 9c3-3-2-3 1-6M12 9c3-3-2-3 1-6M18 9c3-3-2-3 1-6',
  'CR-0425': 'M2 5h5l4 5h11M2 19h5l4-5h11M3 12h4M15 4v3m-2-2 2 2 2-2M15 20v-3m-2 2 2-2 2 2',
  'CR-0426': 'M3 12a9 9 0 0 1 16-6l1 2m0-5v5h-5M21 12a9 9 0 0 1-16 6l-1-2m0 5v-5h5M13 7l-4 6h6l-4 5',

  // 加劲梁、吊索、主缆、矢跨比、索塔、锚碇
  'CR-0427': 'M2 8h20M2 16h20M2 16l5-8 5 8 5-8 5 8M3 20h18',
  'CR-0428': 'M3 3q9 8 18 0M5 5v14M12 7v12M19 5v14M2 19h20',
  'CR-0429': 'M2 16 6 5q6 16 12 0l4 11M6 4v16M18 4v16',
  'CR-0430': 'M3 5q9 23 18 0M3 5h18M12 5v11M9 13l3 3 3-3M3 20h18',
  'CR-0431': 'M4 21 7 3h10l3 18M7 8h10M6 15h12M12 8v7M2 21h20',
  'CR-0432': 'M2 21h20M5 21v-8l6-4h9v12M2 3l13 13M11 18l6-6',

  // 简支梁、弯矩、中性轴、截面惯性矩、翼缘、腹板
  'CR-0433': 'M2 13h20M5 13l-3 6h6ZM19 13l-3 6h6ZM12 3v7M9 7l3 3 3-3',
  'CR-0434': 'M3 12q9 6 18 0v5q-9 6-18 0ZM6 3q7-1 9 7m-4-2 4 2 2-4',
  'CR-0435': 'M3 5q9 6 18 0v11q-9 6-18 0ZM3 10l4 2M10 13h4M17 12l4-2',
  'CR-0436': 'M3 16h10v4H3ZM17 4h4v16h-4ZM8 3v9M5 9l3 3 3-3',
  'CR-0437': 'M4 3h16v4H4ZM4 17h16v4H4ZM12 7v10',
  'CR-0438': 'M4 4h16M4 20h16M10 4v16M14 4v16M3 12h4m-2-2 2 2-2 2M21 12h-4m2-2-2 2 2 2',

  // 弹性变形、屈服强度、塑性变形、加工硬化、应力集中、低周疲劳
  'CR-0439': 'M7 3v2l4 2-8 3 8 3-8 3 4 2v3M18 4v16M15 7l3-3 3 3M15 17l3 3 3-3',
  'CR-0440': 'M3 3v18h18M6 18l5-11q2-3 4-1t6-2M11 10v2m0 4v1',
  'CR-0441': 'M4 3v12q0 5 5 5h12M8 3v11q0 2 2 2h11M12 4q7 0 7 7m-3-2 3 3 3-3',
  'CR-0442': 'M2 8h4q3 3 6 3h10M2 16h4q3-3 6-3h10M12 3a3.5 3.5 0 1 0 .01 0M12 14a3.5 3.5 0 1 0 .01 0',
  'CR-0443': 'M2 8h7l3 5 3-5h7M2 18h20M12 3v3M5 12l3 2M19 12l-3 2',
  'CR-0444': 'M3 18l6-7 1 3 2-2-6 9ZM21 6l-5 6-2-3-2 1 6-7ZM3 5l4 2M9 3l1 3M16 16l4 2M14 18l1 3',

  // 热塑性塑料、注射成型、浇口、保压、成型收缩率、脱模斜度
  'CR-0445': 'M4 9c-3-3 3-3 0-6M11 9c-3-3 3-3 0-6M18 9c-3-3 3-3 0-6M6 13a3 3 0 1 0 .01 0M12 13h8v6h-8Z',
  'CR-0446': 'M2 10h9l5 3-5 3H2ZM5 10 3 4h9l-2 6M16 10V5h5v15h-5v-4',
  'CR-0447': 'M6 3h12l-4 6v2h5q2 0 2 2v5q0 2-2 2H5q-2 0-2-2v-5q0-2 2-2h5V9ZM10 11h4M12 15h.1',
  'CR-0448': 'M3 4h6v16H3M21 4h-6v16h6M2 12h4m-2-2 2 2-2 2M22 12h-4m2-2-2 2 2 2M12 7v10',
  'CR-0449': 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M7 7h10v10H7Z',
  'CR-0450': 'M3 5l4 16h10l4-16M8 5l2 12h4l2-12M12 11V2m-3 3 3-3 3 3',

  // 互换性、极限尺寸、尺寸公差、间隙配合、过盈配合、极限量规
  'CR-0451': 'M3 7h17m-4-4 4 4-4 4M21 17H4m4 4-4-4 4-4M5 4v6M19 14v6',
  'CR-0452': 'M3 3h18M3 21h18M6 8h12v8H6ZM3 8v8M21 8v8',
  'CR-0453': 'M3 5h18M3 19h18M8 5v14M5 8l3-3 3 3M5 16l3 3 3-3M15 5v14M19 5v14',
  'CR-0454': 'M12 3a9 9 0 1 0 .01 0M12 7.5a4.5 4.5 0 1 0 .01 0',
  'CR-0455': 'M12 7a5 5 0 1 0 .01 0M6 5q6-5 12 0M6 19q6 5 12 0M2 12h4m-2-2 2 2-2 2M22 12h-4m2-2-2 2 2 2',
  'CR-0456': 'M3 5h5v14H3ZM8 10h8V8h5v8h-5v-2H8M12 7V4M12 17v3',

  // 螺纹、螺距、导程、螺旋副、机械利益、螺旋自锁
  'CR-0457': 'M7 3h10v17l-5 2-5-2ZM5 9l14-4M5 14l14-4M5 19l14-4',
  'CR-0458': 'M2 19l5-8 5 8 5-8 5 8M7 7V3M17 7V3M7 5h10',
  'CR-0459': 'M5 4c-5 4 0 9 7 9s10-3 8-6-9-3-11 0M5 5v12M5 20h15m-3-3 3 3-3 2',
  'CR-0460': 'M2 9h5l3-4h5l3 4h4M2 15h5l3 4h5l3-4h4M7 9v6M18 9v6M10 15l3-6M14 15l2-4',
  'CR-0461': 'M2 15 21 9M16 11l-4 9h8ZM4 3v8M2 9l2 2 2-2M20 6V2m-2 2 2-2 2 2',
  'CR-0462': 'M4 11h16v10H4ZM7 11V7a5 5 0 0 1 10 0v4M9 14l-2 4M14 14l-2 4M18 14l-2 4',

  // 液压油、帕斯卡原理、液压缸、柱塞泵、单向阀、排量
  'CR-0463': 'M3 9h9l6 6-5 5H6L3 9ZM7 9V5h6v4M12 9l8-4M19 10q-4 5 0 5t0-5Z',
  'CR-0464': 'M3 6v14h18V6M7 6v9h5V6M2 6h6M11 6h11M5 3v3M16.5 6V2',
  'CR-0465': 'M5 6v15h14V6M5 11h14v4H5ZM10 11V3h4v8M8 3h8M19 18h3',
  'CR-0466': 'M4 3 16 8M9 5v6M4 8v12h10V8M4 11h10M14 17h8m-3-3 3 3-3 3',
  'CR-0467': 'M2 9h6l3-5h10M2 15h6l3 5h10M12 8a4 4 0 1 0 .01 0M16 12l2-2 2 4 2-2',
  'CR-0468': 'M3 4v16h12V4M3 8h12M3 15h12M19 8v7M17 8h4M17 15h4',

  // 轴距、轮距、转向器、阿克曼转向几何、差速器、内轮差
  'CR-0469': 'M2 13l2-6h12l5 5v3M6 11a2.5 2.5 0 1 0 .01 0M17 11a2.5 2.5 0 1 0 .01 0M9 14h5M6 19h11M6 18v2M17 18v2',
  'CR-0470': 'M3 4h4v10H3ZM17 4h4v10h-4ZM7 9h10M5 17v4M19 17v4M5 19h14',
  'CR-0471': 'M12 3a6 6 0 1 0 .01 0M12 9l-5-2M12 9l5-2M12 9v6M3 19h18m-2-2 2 2-2 2M5 17l-2 2 2 2',
  'CR-0472': 'M3 10l2-7 3 1-2 7ZM12 8l5-5 2 2-5 5ZM7 8l14 11-5-12M3 19h18M5 16v5M13 16v5',
  'CR-0473': 'M2 12h5l5-5 5 5h5M7 12l5 5 5-5M12 3v4M4 7v10M20 5v14M12 12h.1',
  'CR-0474': 'M3 21V16A13 13 0 0 1 16 3h5M9 21v-4a8 8 0 0 1 8-8h4M15 21v-6h6',

  // 轮对、车轮踏面、滚动半径差、轮缘、转向架、曲线超高
  'CR-0475': 'M6 4a3 8 0 1 0 .01 0M18 4a3 8 0 1 0 .01 0M6 12h12',
  'CR-0476': 'M4 3v9l14 2V3M3 17h18M8 17v4M16 17v4M8 8l3 3 3-3',
  'CR-0477': 'M8 5a6 6 0 1 0 .01 0M8 11v6M19 11a3 3 0 1 0 .01 0M19 14v3M2 20h20',
  'CR-0478': 'M3 4v7h10v6q0 3 4 3V4M3 14h7v7M22 15h-5m3-3-3 3 3 3',
  'CR-0479': 'M2 4h20M12 4v5M3 9h18v4H3ZM7 13a3.5 3.5 0 1 0 .01 0M17 13a3.5 3.5 0 1 0 .01 0',
  'CR-0480': 'M2 18l20-7M5 17l-2-5 4-1 2 5M16 13l-2-5 4-1 2 5M4 21h17M21 16v5',

  // 传热系数、中空玻璃、低辐射玻璃、热桥、隔热条、冷吹风感
  'CR-0481': 'M10 3v18M14 3v18M2 8h19m-3-3 3 3-3 3M2 16h19m-3-3 3 3-3 3',
  'CR-0482': 'M4 3h4v18H4ZM16 3h4v18h-4ZM8 5h8M8 19h8M12 9h.1M12 14h.1',
  'CR-0483': 'M16 3v18M20 3v18M3 4l10 8-10 8M3 16v4h4',
  'CR-0484': 'M8 3h8v6H8ZM8 15h8v6H8ZM3 12h18M18 9l3 3-3 3M3 5q1 5 5 7-4 2-5 7',
  'CR-0485': 'M2 6h7v12H2ZM15 6h7v12h-7ZM9 9h6M9 15h6M4 12h2M18 12h2',
  'CR-0486': 'M4 3v17h16M8 4v8q0 4 4 4h9m-3-3 3 3-3 3M13 3v5q0 3 3 3h2',

  // 襟翼、起落架缓冲支柱、扰流板、反推装置、盘式制动器、防滑刹车系统
  'CR-0487': 'M3 11Q1 3 14 9v4H6q-3 0-3-2ZM16 10l6 6-2 3-6-6Z',
  'CR-0488': 'M6 3h12M9 3v8h6V3M12 11v3M12 14a4 4 0 1 0 .01 0M4 6l3 3-3 3',
  'CR-0489': 'M3 15q0-7 10-4l9 5H4ZM10 10l6-7 2 2-5 6M3 7q5 0 7-4',
  'CR-0490': 'M4 8h11l5 3v2l-5 3H4q-4-4 0-8ZM7 8v8M16 9Q16 3 9 3m2-1-2 1 2 2M16 15q0 6-7 6m2-2-2 2 2 1',
  'CR-0491': 'M18 6a9 9 0 1 0 0 12M12 9a3 3 0 1 0 .01 0M17 6h4v12h-4ZM8 6h.1M6 12h.1M8 18h.1',
  'CR-0492': 'M12 2a6 6 0 1 0 .01 0M12 6a2 2 0 1 0 .01 0M3 17q4-2 8 0t10 0M3 21q4-2 8 0t10 0',
};
