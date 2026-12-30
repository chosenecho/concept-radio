// 电子与能源 · 丝绒底、底光、主光、中间色、暗部强调、点阵。
export const palettes = {
  'TP-092': {
    dark: ['#061d18', '#10543a', '#e3ffec', '#61f5ac', '#28b297', '#9bf3d5'],
    light: ['#f2fcf6', '#c9efd9', '#075834', '#128458', '#75c5ac', '#176f55'],
  },
  'TP-093': {
    dark: ['#160d2a', '#492071', '#f8e8ff', '#d19aff', '#8e70ed', '#e3bffd'],
    light: ['#f9f4ff', '#e8d3fa', '#642293', '#8a48c0', '#af94e2', '#803ca5'],
  },
  'TP-094': {
    dark: ['#09172a', '#154471', '#e1f7ff', '#75c3ff', '#5180dc', '#b4d8fa'],
    light: ['#f2f8ff', '#d0e6ff', '#144788', '#2469af', '#75a9de', '#205e95'],
  },
  'TP-095': {
    dark: ['#260e0b', '#69261e', '#fff0df', '#ff9469', '#ed5058', '#ffbba4'],
    light: ['#fff7f2', '#ffdbcd', '#982a14', '#c34a2b', '#eb8972', '#ab402e'],
  },
  'TP-096': {
    dark: ['#21150b', '#613711', '#fff9de', '#ffd078', '#ef7951', '#fce5bc'],
    light: ['#fffbf2', '#fae8c5', '#824109', '#b46a13', '#e5a158', '#945817'],
  },
  'TP-097': {
    dark: ['#10122b', '#2f3375', '#f2f5ff', '#9bafff', '#7d73f1', '#becaff'],
    light: ['#f5f6ff', '#d7defd', '#2c359a', '#5265be', '#968bd8', '#4146a5'],
  },
  'TP-098': {
    dark: ['#061c25', '#0a4e5a', '#e2ffff', '#59e1ec', '#2095d4', '#a1e4ed'],
    light: ['#f0fbfc', '#c5edf3', '#07506d', '#127e90', '#5eb1c8', '#146782'],
  },
  'TP-099': {
    dark: ['#0e1f13', '#305121', '#f6ffe4', '#aff27d', '#41c484', '#d6f7b6'],
    light: ['#f7fcf1', '#ddf0ce', '#305e16', '#588729', '#79bb88', '#427426'],
  },
  'TP-100': {
    dark: ['#250c1d', '#671e46', '#fff0f8', '#ff94cb', '#cc63c3', '#fac1de'],
    light: ['#fff4fa', '#f6d6e9', '#902052', '#b43b83', '#df89bd', '#983169'],
  },
};

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const round = (v) => Number(v.toFixed(2));
const xy = (x, y) => `${round(x)} ${round(y)}`;
const line = (d, color = 'url(#lg)', opacity = 1, width = 0.8) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${round(opacity)}"/>`;
const shine = (d, p, dark) =>
  `<path d="${d}" fill="none" stroke="${p[2]}" stroke-width="5" filter="url(#gl)" opacity="${dark ? 0.46 : 0.23}"/>`;
const glow = (x, y, rx, ry) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#core)" opacity=".52"/>`;
const bead = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#orb)"/>`;
const fade = (svg) => `<g mask="url(#mk)">${svg}</g>`;

export const scenes = {
  // 恒流段过后，电芯里的电流曲线向右下收束。
  'TP-092'(p, dark) {
    const current = 'M72 82H143C149 82 148 126 210 126';
    const shell = repeat(5, (i) => {
      const t = i * 3;
      const r = 21 - t;
      return line(`M74 ${48+t}H207q${r} 0 ${r} ${r}V139q0 ${r} ${-r} ${r}H74q${-r} 0 ${-r} ${-r}V69q0 ${-r} ${r} ${-r}Z`,
        i === 0 ? p[2] : p[3], 1 - i * 0.13);
    });
    const bundle = repeat(17, (i) => {
      const t = i / 16;
      return line(`M72 ${82+i*3}H${143-25*t}C${xy(149-25*t,82+i*3)} 148 ${126+9*t} 210 ${126+9*t}`,
        'url(#lg)', 0.97 - 0.45*t);
    });
    const tail = repeat(13, (i) => line(`M238 ${92+2*i}Q260 ${92+2*i} 284 ${66+7*i}T334 ${74+6*i}`, p[3], 0.68));
    return glow(138, 105, 124, 85) + fade(tail) + shine(current, p, dark) + shell + bundle
      + line('M228 84h6q5 0 5 5v30q0 5-5 5h-6M234 89v30', p[2], 0.94, 1)
      + line(current, p[2], 1, 1.05) + bead(143, 82, 3.1) + bead(210, 126, 1.9);
  },

  // 充电宝的层叠外壳和手机，经底部弯曲的充电线连接。
  'TP-093'(p, dark) {
    const cable = 'M99 145C105 200 181 191 191 158';
    const bank = repeat(6, (i) => line(`M${64+i*2} ${46-1.6*i}h55q11 0 11 11v86q0 11-11 11H${64+i*2}q-11 0-11-11V${57-1.6*i}q0-11 11-11Z`,
      i === 5 ? p[2] : p[3], 0.58 + 0.08*i));
    const coil = repeat(7, (i) => {
      const r = 9 + 3*i;
      return line(`M101 ${97-r}a${r} ${r} 0 1 0 .01 0`, 'url(#lg)', 0.98 - i*0.035);
    });
    const phone = repeat(3, (i) => {
      const r = 12 - 3*i;
      return line(`M178 ${63-r}h45q${r} 0 ${r} ${r}v84q0 ${r} ${-r} ${r}h-45q${-r} 0 ${-r} ${-r}V63q0 ${-r} ${r} ${-r}Z`,
        p[i ? 3 : 2], 0.94);
    });
    return glow(135, 111, 135, 91) + shine(cable, p, dark)
      + `<g transform="rotate(-9 101 92)">${bank}${coil}${repeat(4, i => bead(75+i*6, 51, 1.8))}</g>`
      + `<g transform="rotate(10 200 105)">${phone}`
      + line('M193 63h15M191 147h19M180 96h38v19h-38zM221 102v7', p[2], 1, 1)
      + repeat(7, i => line(`M${184+i*3} 99v13`, p[3], 1, 1)) + '</g>'
      + repeat(3, i => line(`M${99+i*2} 145C${105+i*2} ${200-i*4} ${181-i*2} ${191-i*4} ${191-i*2} 158`, i ? p[3] : p[2], 1, 1));
  },

  // 两座不同远近的输电塔和跨越档距的弧垂。
  'TP-094'(p, dark) {
    const tower = (x, y, scale) => {
      const legs = 'M-35 141L-12 74L-10 29L0 0L10 29L12 74L35 141M-39 141h17l20-67V28M39 141H22L2 74V28';
      const braces = repeat(4, i => {
        const w = 12 + 5.75*i;
        return line(`M${xy(-w,74+i*16.75)}l${2*w+5.75} 16.75M${xy(w,74+i*16.75)}l${-2*w-5.75} 16.75`, p[3], 0.84);
      });
      const arms = repeat(3, i => {
        const w = 38 + i * 8;
        const h = 25 + i * 23;
        return line(`M${-w} ${h}L-10 ${h-8}H10L${w} ${h}H${-w}Zm0 3v6M${w} ${h+3}v6M-10 ${h}l20 15M10 ${h}l-20 15`, p[2], 0.94, 1)
          + bead(-w,h+9,1.9) + bead(w,h+9,1.9);
      });
      return `<g transform="translate(${x} ${y}) scale(${scale})">${line(legs,p[2],1,1)}${braces}${arms}</g>`;
    };
    const cables = repeat(3, i => {
      const w = 38+8*i;
      const h = 34+23*i;
      return repeat(3, j => line(
        `M${111+w} ${29+h}Q${xy(202,138+18*i+5*j)} ${xy(243+w*0.5,90+h*0.5)}Q293 ${119+i*10+5*j} 329 ${69+i*20}`
        + `M${111-w} ${29+h}Q24 ${91+22*i+4*j} -12 ${75+i*21}`, 'url(#lg)', 0.92-0.14*j));
    });
    return glow(113, 105, 117, 92) + shine('M57 100H165M76 170L99 103L111 29L123 103L146 170',p,dark)
      + fade(cables) + tower(111,29,1) + tower(243,90,0.5)
      + fade(repeat(7, i => line(`M17 ${172+i*4}Q88 ${169+i*2} 147 ${171+i*3}T312 ${142+7*i}`,p[3],0.53-i*0.06)));
  },

  // 多支路汇入开关，受热弯曲的双金属片顶开动触点。
  'TP-095'(p, dark) {
    const feed = repeat(3, i => repeat(7, j => {
      const y = 47 + 53*i + 3*j;
      return line(`M${18+j*2} ${y}H43C72 ${y} 67 ${94+10*i+1.6*j} 106 ${94+10*i+1.6*j}`, 'url(#lg)', 0.88);
    }));
    const switchArm = repeat(7, i => line(`M${xy(106+i*1.3,104+i*1.9)}l90-66`, i === 0 ? p[2] : p[3], 0.94));
    const strip = repeat(2, i => repeat(5, j => {
      const r = i*11+j*2;
      return line(`M${82+r} 169Q${xy(164+r*0.7,169)} ${xy(158+r*0.7,79-r*0.5)}`, i ? p[2] : p[3], 0.78);
    }));
    return glow(153,105,127,87) + fade(feed) + shine('M110 110L200 44M106 169Q181 169 172 69',p,dark)
      + strip + switchArm + line('M106 104l90-66 8 12-90 66ZM76 169h38m-38 4h38',p[2],1,1)
      + fade(repeat(8, i => line(`M205 ${99+3*i}H320`,p[3],1-i*0.065)))
      + repeat(4, i => line(`M205 ${112-12+3*i}a${12-3*i} ${12-3*i} 0 1 0 .01 0M110 ${110-12+3*i}a${12-3*i} ${12-3*i} 0 1 0 .01 0`,p[2],0.97))
      + bead(110,110,3.2) + bead(205,112,3.2)
      + repeat(5, i => line(`M${xy(213+i*5,68+i*4)}q-5-4-2-8t0-7`,p[3],0.9-0.11*i));
  },

  // 灯珠的半球封装、引脚、反光杯与向外扩展的出射光。
  'TP-096'(p, dark) {
    const dome = repeat(14, i => {
      const r = 51 - 3.5*i;
      return line(`M${139-r} 134V93a${r} 51 0 0 1 ${2*r} 0v41`, 'url(#lg)', i ? 0.69 : 1, i ? 0.72 : 1.05);
    });
    const rays = repeat(15, i => {
      const a = (i-7)*0.2;
      const end = 66 + 22*Math.abs(Math.sin(a)) + 10*(i%2);
      return repeat(3, j => {
        const angle = a + (j-1)*0.035;
        return line(`M${xy(139+56*Math.sin(angle),93-56*Math.cos(angle))}L${xy(139+end*Math.sin(angle),93-end*Math.cos(angle))}`,p[3],j === 1 ? 0.9 : 0.59);
      });
    });
    const cup = 'M113 96h53l-13 18h-27ZM129 96V87H150V96M151 114v20M128 134v-13l-24-13V97Q123 67 139 87';
    return glow(139,86,126,98) + shine('M88 133V93a51 51 0 0 1 102 0v40M116 95H162',p,dark)
      + fade(rays) + dome + line(cup,p[2],1,1.05)
      + repeat(5, i => line(`M${114+i*2.5} ${96+i*3.5}H${165-i*2.5}`,p[2],0.85))
      + repeat(5, i => line(`M81 ${134+i*2.5}h116M${120+i*2} 144v39M${151+i*2} 144v28`,p[i ? 3 : 2],0.94))
      + line('M81 134v10h116v-10M120 183h8M151 172h8',p[2]) + bead(139,87,4);
  },

  // 斜照光束落在倾斜的晶硅电池栅线上。
  'TP-097'(p, dark) {
    const rim = 'M80 78l180 24-40 72-180-24Z';
    const sun = repeat(9, i => {
      const r = 10 + 2.5*i;
      return line(`M77 ${48-r}a${r} ${r} 0 1 1 -.01 0`, i ? p[3] : p[2], 1-i*0.08);
    });
    const beams = repeat(14, i => line(`M${xy(72+i*3,61-i*2.7)}l${xy(52+i*4,42+i*3.2)}`,p[2],0.86-0.024*i));
    const panel = repeat(6, col => repeat(3, row => {
      const x = 80 + col*30 - row*40/3;
      const y = 78 + col*4 + row*24;
      return line(`M${xy(x+4,y+2)}l23 3 1.5 3-9 16-3.5 1-23-3-1.5-3 9-16Z`,p[3],0.95);
    }));
    const grid = repeat(30, i => line(`M${xy(83+i*6,78.4+i*0.8)}l-40 72`, 'url(#lg)', 0.53, 0.65));
    return glow(143,104,133,83) + shine('M56 48a21 21 0 0 1 42 0L173 107',p,dark)
      + sun + panel + grid + line(rim + 'M40 150v6l180 24 40-72v-6M220 174v6',p[2],0.96,1)
      + beams + bead(77,48,3.4) + bead(153,99,2.8);
  },

  // 上、下水库之间的压力管道和水轮机转轮。
  'TP-098'(p, dark) {
    const lake = (x,y,scale) => {
      const ripples = repeat(8, i => {
        const r = 13 + i*6;
        return line(`M${-r} 0a${r} ${2+i*1.6} 0 1 0 ${2*r} 0a${r} ${2+i*1.6} 0 1 0 ${-2*r} 0`,p[3],0.94-i*0.05);
      });
      return `<g transform="translate(${x} ${y}) scale(${scale})">${ripples}`
        + repeat(6, i => line(`M${-55+i*2} ${i*4}q${55-i*2} 26 ${110-i*4} 0`, i%5 ? p[3] : p[2],0.87)) + '</g>';
    };
    const race = repeat(10, i => line(`M52 ${55+i*2.1}H103C139 ${55+i*2.1} ${141-i*2} ${112+i*1.5} ${176-i*1.5} ${123+i*1.8}`, 'url(#lg)',0.94));
    const runner = repeat(9, i => `<g transform="rotate(${40*i} 185 138)">`
      + line('M185 131Q171 122 179 115Q174 123 190 133',p[2],0.92) + '</g>');
    const shore = repeat(11, i => line(`M${16+i*3} ${85+6*i}Q59 ${106+i*5} 97 ${84+6*i}C132 ${126+5*i} 129 ${181+i*2} 258 ${177+i*3}`,p[3],0.67-i*0.048));
    return glow(135,105,146,90) + fade(shore) + lake(81,48,1) + lake(232,149,0.92)
      + shine('M48 65H103C139 65 131 119 167 131M185 111a27 27 0 1 1-.01 0',p,dark)
      + race + runner + line('M185 111a27 27 0 1 1-.01 0M185 114a24 24 0 1 1-.01 0M185 131a7 7 0 1 1-.01 0',p[2],0.98,1)
      + bead(185,138,3.6);
  },

  // 三片扭转翼型叶片切过风的流线，后方尾流扩张。
  'TP-099'(p, dark) {
    const air = repeat(18, i => {
      const y = 46 + 5.4*i;
      return line(`M0 ${y+20}C45 ${y+18} 74 ${y-7} 128 ${y}S218 ${y+4} 320 ${6+i*10}`,p[3],0.3+0.015*i,0.7);
    });
    const blades = repeat(3, blade => `<g transform="rotate(${blade*120+12} 129 93)">` + repeat(10, i => {
      const t = i/9;
      return line(`M${xy(125+8*t,87)}C${xy(106+23*t,66)} ${xy(122+12*t,40)} 135 17`, i%9 ? 'url(#lg)' : p[2],0.98);
    }) + '</g>');
    const arcs = repeat(3, i => `<g transform="rotate(${i*120+12} 129 93)">`
      + repeat(5, j => line(`M145 ${17+3*j}Q${xy(184-j*3,25+j*2)} ${xy(201-j*2,68+j*3)}`,p[3],0.72-j*0.1)) + '</g>');
    return glow(130,99,114,92) + fade(air) + shine('M129 93L150 20M129 93L176 148M129 93L56 105',p,dark)
      + repeat(6, i => line(`M${124+i*2} 100L${119+i*4} 179`,p[3],0.87))
      + line('M116 179h26M129 85a8 8 0 1 0 .01 0',p[2],1,1)
      + arcs + blades + bead(129,93,4.8);
  },

  // 两块圆形极板间的电场与断电后仍亮着的指示灯。
  'TP-100'(p, dark) {
    const field = repeat(23, i => line(`M92 ${49+i*5}Q137 ${45+i*5.35} 182 ${49+i*5}`, 'url(#lg)',0.74));
    const fringe = repeat(6, i => line(`M92 49Q137 ${1+7*i} 182 49M92 159Q137 ${207-7*i} 182 159`,p[3],0.93-0.09*i));
    const plates = repeat(2, side => repeat(9, i => {
      const r = 20-i*2;
      return line(`M${92+90*side} 42a${r} 62 0 1 0 .01 0`,i ? p[3] : p[2],0.97-i*0.055,i ? 0.75 : 1.05);
    }));
    const light = repeat(6, i => line(`M244 ${82+3*i}a${22-3*i} ${22-3*i} 0 1 0 .01 0`,p[2],0.94-i*0.1));
    return glow(137,104,122,95) + glow(244,104,48,48)
      + shine('M92 42a20 62 0 1 0 .01 0M182 42a20 62 0 1 0 .01 0M244 90a14 14 0 1 0 .01 0',p,dark)
      + field + fringe + plates + light + bead(244,104,5)
      + line('M33 101H92M33 107H92M182 101H222M182 107H222M266 101H284M266 107H284',p[2],0.96,1)
      + repeat(10, i => `<g transform="rotate(${18+i*36} 244 104)">${line('M244 77v-9',p[3],0.95,1)}</g>`);
  },
};

export const paths = {
  // 电池充电 · 锂离子电池、荷电状态、电池内阻、恒流充电、恒压充电、充电终止电流
  'CR-0547': 'M6 5h12v16H6zM10 5V2h4v3M9 10h6M12 7v6M9 17h6',
  'CR-0548': 'M12 3a9 9 0 1 0 9 9h-9zM16 3.5a8 8 0 0 1 4.5 4.5H16z',
  'CR-0549': 'M3 6h16v12H3zM19 10h2v4h-2M3 12h4l2-3 3 6 2-3h5',
  'CR-0550': 'M3 5h18M3 19h18M3 12h18m-4-4 4 4-4 4',
  'CR-0551': 'M3 5h18M3 10h4q2 9 14 9',
  'CR-0552': 'M3 3C4 15 8 16 17 16M17 10v11M3 16h2m3 0h1M21 12v7',

  // 移动电源 · 电池容量、标称电压、瓦时、升压变换器、电源转换效率、能量守恒定律
  'CR-0553': 'M3 6h16v12H3zM19 10h2v4h-2M7 9v6m4-6v6m4-6v6',
  'CR-0554': 'M3 4h10l8 8-9 9-9-9zM7.5 8h.1M10 12h5m-2.5-2.5v5',
  'CR-0555': 'M15 20a9 9 0 1 1 5-11M11 6v6l-4 2M20 11l-4 5h5l-4 6',
  'CR-0556': 'M2 17h3a3 3 0 0 1 6 0a3 3 0 0 1 6 0h5M5 10h6l6-6m-6 0h6v6',
  'CR-0557': 'M2 8h19l-4-4m4 4-4 4M2 12h6q4 0 4 4v5m-3-3 3 3 3-3',
  'CR-0558': 'M12 3v17m-4 0h8M4 6h16M5 6l-3 8h6zM19 6l-3 8h6z',

  // 输电 · 电阻率、焦耳定律、有效值、有功功率、变压器、变比
  'CR-0559': 'M6 10a3 5 0 1 0 .01 0M6 10l12-5c4 0 4 10 0 10L6 20M10 12l8-3M10 16l8-3',
  'CR-0560': 'M2 16h4v-3h12v6H6v-3m12 0h4M7 9C4 6 9 6 7 3m5 6c-3-3 2-3 0-6m5 6c-3-3 2-3 0-6',
  'CR-0561': 'M2 13C5 2 9 2 12 13s7 11 10 0M3 8h3m5 0h3m4 0h3',
  'CR-0562': 'M7 16a7 7 0 1 1 10 0l-2 2H9zM9 21h6M12 18v-6L9 9m3 3 3-3',
  'CR-0563': 'M4 3v3a3 3 0 0 1 0 6 3 3 0 0 1 0 6v3M20 3v3a3 3 0 0 0 0 6 3 3 0 0 0 0 6v3M10 4v16m4-16v16',
  'CR-0564': 'M3 7a2.25 2.25 0 0 1 4.5 0 2.25 2.25 0 0 1 4.5 0 2.25 2.25 0 0 1 4.5 0 2.25 2.25 0 0 1 4.5 0M3 12h18M3 19a4.5 4.5 0 0 1 9 0 4.5 4.5 0 0 1 9 0',

  // 配电保护 · 并联电路、基尔霍夫电流定律、额定电流、过载、双金属片、热脱扣器
  'CR-0565': 'M2 12h3M5 6v12m14-12v12m0-6h3M5 6h4a3 3 0 1 0 6 0 3 3 0 1 0-6 0m6 0h4M5 18h4a3 3 0 1 0 6 0 3 3 0 1 0-6 0m6 0h4',
  'CR-0566': 'M2 12h10l8-8m-5 0h5v5M12 12l8 8m-5 0h5v-5M5 9l3 3-3 3',
  'CR-0567': 'M3 18a9 9 0 0 1 18 0ZM12 18l4-7M15 5q4 1 6 5',
  'CR-0568': 'M3 11h18v9H3zM7 14v3m3-3v3m4-3v3m3-3v3M8 8c-3-2 2-3 0-5m7 5c-3-2 2-3 0-5',
  'CR-0569': 'M3 20h3Q5 6 21 4v7Q12 12 13 20H6M9.5 20Q9 9 21 7.5',
  'CR-0570': 'M2 10h4l11-7M18 10h4M5 21q7 0 7-11m-3 3 3-3 3 3',

  // 半导体照明 · 半导体、空穴、发光二极管、带隙、荧光粉、相关色温
  'CR-0571': 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  'CR-0572': 'M6 5h.2M12 5h.2M18 5h.2M6 12h.2M18 12h.2M6 19h.2M12 19h.2M18 19h.2M12 9a3 3 0 1 0 .01 0',
  'CR-0573': 'M7 15V9a5 5 0 0 1 10 0v6M5 15h14M10 15v6m4-6v4M2 8h1m18 0h1M5 3l1 1m12 0 1-1',
  'CR-0574': 'M3 3h18v3H3zM3 18h18v3H3zM12 15V9m-3 3 3-3 3 3',
  'CR-0575': 'M3 14q9-5 18 0v5H3zM7 16h.1m5-2h.1m5 2h.1M12 8V3M7 9 4 6m13 3 3-3',
  'CR-0576': 'M5 14V5a2.5 2.5 0 0 1 5 0v9a4 4 0 1 1-5 0ZM7.5 12v5M17.5 3v8M14 5l7 4m0-4-7 4M14 19a3.5 3.5 0 1 1 7 0z',

  // 光伏发电 · 光伏效应、辐照度、最大功率点、标准测试条件、功率温度系数、光伏逆变器
  'CR-0577': 'M2 18 6 9h16l-4 9zM4 13.5h16M10 9l-4 9M16 9l-4 9M7 2l4 4m2-4 4 4',
  'CR-0578': 'M3 20h18M3 5l6 11H5m4 0 1-4M10 5l6 11h-4m4 0 1-4M17 5l4 7',
  'CR-0579': 'M3 3v18h18M6 18q3-10 7-11M18 8q2 3 3 9M15.5 3a2.5 2.5 0 1 0 .01 0',
  'CR-0580': 'M4 20V4h16v16ZM8 8h8M10 11l-2 4m6-4 2 4M7 17h10',
  'CR-0581': 'M5 14V5a2.5 2.5 0 0 1 5 0v9a4 4 0 1 1-5 0ZM7.5 8v9M14 6l7 11h-6m6 0v-6',
  'CR-0582': 'M3 3h18v18H3zM3 21 21 3M6 8h5M12 17q1-4 3-1t3-1',

  // 水力储能 · 电力负荷、抽水蓄能、水头、可逆式水泵水轮机、储能时长、往返效率
  'CR-0583': 'M3 20h18M4 16v-5h4v5m2 0V7h4v9m2 0V3h4v13',
  'CR-0584': 'M3 3v6h9V3M3 6h9M3 15v6h9v-6M3 18h9M12 18q6 0 6-6V5m-3 3 3-3 3 3',
  'CR-0585': 'M3 5q2-2 5 0t5 0M3 19q2-2 5 0t5 0M18 5v14m-3-3 3 3 3-3M15 8l3-3 3 3',
  'CR-0586': 'M12 3a9 9 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M12 9q-5 0-5-4M15 12q0-5 4-5M12 15q5 0 5 4M9 12q0 5-4 5',
  'CR-0587': 'M5 3h14M5 21h14M7 3v4l5 5-5 5v4M17 3v4l-5 5 5 5v4M7 7h10M8 18h8',
  'CR-0588': 'M4 10a8 8 0 0 1 14-3l2 3m0-6v6h-6M20 14a8 8 0 0 1-14 3l-2-3m0 6v-6h6',

  // 风力发电 · 扫风面积、风功率密度、贝茨极限、切入风速、变桨控制、切出风速
  'CR-0589': 'M12 3a9 9 0 1 0 .01 0M12 3v9l8 4m-8-4-8 4M12 12l5-7',
  'CR-0590': 'M2 7h9a2.5 2.5 0 1 0-2.5-2.5M2 12h15a3 3 0 1 0-3-3M2 17h9a2.5 2.5 0 1 1-2.5 2.5',
  'CR-0591': 'M12 3a3 9 0 1 0 .01 0M2 8h6M2 12h10M2 16h6M17 9h4M17 15h3',
  'CR-0592': 'M2 7h6M2 12h8M2 17h6M13 5l9 7-9 7z',
  'CR-0593': 'M3 15q4-10 18-8Q5 21 3 15ZM7 5q2-3 6-2m-6-1v3h4M17 19q-2 3-6 2m6 1v-3h-4',
  'CR-0594': 'M4 21V3l17 2v5l-17 3M10 4v8m6-7v6M13 16v5m5-5v5',

  // 储能电路 · 电容器、电容、电场能、电容放电、时间常数、伏安特性
  'CR-0595': 'M2 12h7m0-8v16m6-16v16m0-8h7',
  'CR-0596': 'M4 9h16M4 15h16M12 3v6m0 6v6M5 5h.1m3 0h.1m8 0h.1m3 0h.1M5 19h.1m3 0h.1m8 0h.1m3 0h.1',
  'CR-0597': 'M5 5v14M19 5v14M5 5q7-5 14 0M5 9h14M5 15h14M5 19q7 5 14 0',
  'CR-0598': 'M9 3v7M15 3v7M9 6H3v12h6m6 0h6V6h-6M12 15a3 3 0 1 0 .01 0',
  'CR-0599': 'M3 3v18h18M6 4q1 13 15 13M11 13v8m-8-8h8',
  'CR-0600': 'M3 3v18h18M6 17h5Q17 17 19 3',
};
