// Native dark and light optical palettes for topics 13–29.
export const palettes = {
  'TP-013': {
    dark: ['#0a1924', '#184c62', '#e5fbff', '#59c8f7', '#2e90e0', '#a7def6'],
    light: ['#f2f8fc', '#cce8f5', '#16699c', '#2481a8', '#85d8ea', '#1d6a8c'],
  },
  'TP-014': {
    dark: ['#241b0a', '#624018', '#ffefe5', '#f7ae59', '#e0a82e', '#f6d1a7'],
    light: ['#fcf8f2', '#f5e2cc', '#865a13', '#a86a24', '#eaaf85', '#8c581d'],
  },
  'TP-015': {
    dark: ['#1a0a24', '#3e1862', '#efe5ff', '#c48af9', '#a52ee0', '#d0a7f6'],
    light: ['#f8f2fc', '#e1ccf5', '#9320df', '#944ad9', '#ad85ea', '#822bd4'],
  },
  'TP-016': {
    dark: ['#0a1f24', '#185d62', '#e5fffd', '#59edf7', '#2eb9e0', '#a7f1f6'],
    light: ['#f2fafc', '#ccf2f5', '#126d7d', '#249fa8', '#85eae5', '#187077'],
  },
  'TP-017': {
    dark: ['#240a0d', '#621828', '#ffe5ef', '#f7597c', '#e02e3a', '#f6a7b8'],
    light: ['#fcf2f3', '#f5ccd5', '#c41c32', '#a82440', '#ea85a7', '#be2748'],
  },
  'TP-018': {
    dark: ['#0a1124', '#183562', '#e5f3ff', '#8ab5f9', '#2e58e0', '#a7c5f6'],
    light: ['#f2f5fc', '#ccdcf5', '#2059df', '#4a81d9', '#85b8ea', '#2761be'],
  },
  'TP-019': {
    dark: ['#240a22', '#5d1862', '#f9e5ff', '#f28af9', '#e02ed1', '#f1a7f6'],
    light: ['#fcf2fc', '#f2ccf5', '#ae19ac', '#cf4ad9', '#d885ea', '#a824b2'],
  },
  'TP-020': {
    dark: ['#0a2418', '#186237', '#e5ffec', '#59f79b', '#2ee093', '#a7f6c8'],
    light: ['#f2fcf7', '#ccf5dd', '#117442', '#24a85b', '#85eaa3', '#17723d'],
  },
  'TP-021': {
    dark: ['#17240a', '#456218', '#f9ffe5', '#b8f759', '#7ee02e', '#d6f6a7'],
    light: ['#f7fcf2', '#e4f5cc', '#417010', '#73a824', '#ceea85', '#4b6e17'],
  },
  'TP-022': {
    dark: ['#240a15', '#621840', '#ffe5f7', '#f759ae', '#e02e72', '#f6a7d1'],
    light: ['#fcf2f6', '#f5cce2', '#c01b65', '#a8246a', '#ea85c7', '#ba2675'],
  },
  'TP-023': {
    dark: ['#24130a', '#622a18', '#ffe8e5', '#f77e59', '#e0722e', '#f6b9a7'],
    light: ['#fcf5f2', '#f5d6cc', '#aa4618', '#a84324', '#ea9185', '#a94223'],
  },
  'TP-024': {
    dark: ['#24210a', '#625118', '#fff5e5', '#f7d259', '#e0d12e', '#f6e4a7'],
    light: ['#fcfbf2', '#f5ebcc', '#746511', '#a88924', '#eac785', '#776118'],
  },
  'TP-025': {
    dark: ['#0a2421', '#186251', '#e5fff5', '#59f7d2', '#2ee0d1', '#a7f6e4'],
    light: ['#f2fcfb', '#ccf5eb', '#107061', '#24a889', '#85eac7', '#17725d'],
  },
  'TP-026': {
    dark: ['#0c240a', '#266218', '#eeffe5', '#76f759', '#34e02e', '#b5f6a7'],
    light: ['#f3fcf2', '#d4f5cc', '#1b7411', '#3ca824', '#a3ea85', '#287217'],
  },
  'TP-027': {
    dark: ['#0f0a24', '#1f1862', '#e5e7ff', '#938af9', '#582ee0', '#ada7f6'],
    light: ['#f4f2fc', '#d0ccf5', '#4020df', '#564ad9', '#8588ea', '#392bd4'],
  },
  'TP-028': {
    dark: ['#0a1624', '#184362', '#e5f8ff', '#59b5f7', '#2e7be0', '#a7d5f6'],
    light: ['#f2f7fc', '#cce4f5', '#1966b3', '#2471a8', '#85ccea', '#20699d'],
  },
  'TP-029': {
    dark: ['#240c0a', '#62181b', '#ffe5ea', '#f7595f', '#e0432e', '#f6a7a9'],
    light: ['#fcf2f2', '#f5ccce', '#c4241c', '#a82428', '#ea8594', '#be272c'],
  },
};

// Each motif uses the same light, pearl, mask and soft focus definitions as the player.
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const fixed = (a) => Number(a.toFixed(2));
const xy = (x, y) => `${fixed(x)} ${fixed(y)}`;
const polar = (x, y, r, a) => xy(x + r * Math.cos(a), y + r * Math.sin(a));
const pearl = (x, y, r) =>
  `<circle cx="${fixed(x)}" cy="${fixed(y)}" r="${fixed(r)}" fill="url(#orb)"/>`;
const aura = (x, y, w, h, opacity = 0.55) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#core)" opacity="${opacity}"/>`;
const silk = (d, color = 'url(#lg)', opacity = 1, width = 0.8) =>
  `<path d="${d}" stroke="${color}" fill="none" stroke-width="${width}" opacity="${fixed(opacity)}"/>`;
const shine = (d, p, dark) =>
  `<path d="${d}" stroke="${p[2]}" fill="none" stroke-width="5" opacity="${dark ? 0.48 : 0.24}" filter="url(#gl)"/>`;
const fade = (markup) => `<g mask="url(#mk)">${markup}</g>`;

export const scenes03 = {
  // A keel and two sails meeting the ripples at the waterline.
  'TP-013'(p, dark) {
    const sails = repeat(18, (i) => {
      const t = i / 17;
      return silk(`M141 27Q${xy(127 - 58*t, 86 - 7*t)} ${xy(139 - 75*t, 122 + 4*t)}
        M148 39Q${xy(158 + 49*t, 85 + 2*t)} ${xy(153 + 64*t, 121 - 7*t)}`, 'url(#lg)', 1 - t * 0.3);
    });
    const deck = 'M49 130Q138 135 233 119';
    const hull = repeat(8, (i) => silk(
      `M${xy(49 + i*3.5, 130 + i*3.1)}Q137 ${fixed(135 + i*3.7)} ${xy(233 - i*4.5, 119 + i*4.3)}`,
      i === 0 ? p[2] : p[3], 1 - i * 0.045,
    ));
    const waves = repeat(11, (i) => silk(
      `M0 ${149 + i*4}q39 ${-12 + i} 89 1t75 0t80 0t84 0`, p[3], 0.83 - i * 0.06, 0.72,
    ));
    return aura(139, 115, 116, 70) + shine(deck, p, dark) + sails
      + silk('M141 26V130M64 126L139 122M153 121L217 114', p[2], 0.91, 1)
      + hull + fade(waves) + pearl(141, 27, 2.5);
  },

  // Concentric sheaves and a suspended hook.
  'TP-014'(p, dark) {
    const rope = repeat(6, (i) => {
      const r = 51 + i*3;
      return silk(`M${145-r} 0V71a${r} ${r} 0 0 0 ${r*2} 0V0`, 'url(#lg)', 0.95 - 0.11*i);
    });
    const wheel = repeat(14, (i) =>
      `<circle cx="145" cy="71" r="${48-i*2.6}" fill="none" stroke="${i%4 ? p[3] : p[2]}" stroke-width=".75" opacity="${i%4 ? 0.58 : 0.8}"/>`);
    const hook = 'M145 139v6c0 8-14 8-14 19a15 15 0 0 0 30 0l3-8';
    return aura(145, 71, 77, 76) + fade(rope) + wheel
      + silk('M139 82V131Q145 138 151 131V82', p[2], 0.85)
      + shine(hook, p, dark)
      + repeat(4, (i) => silk(`M${141+i*2} 134v9c0 7-15 7-15 20a${20-i*2} ${20-i*2} 0 0 0 ${40-i*4} 0L164 154`, i ? p[3] : p[2], 0.96))
      + pearl(145, 71, 10) + pearl(145, 135, 3.5);
  },

  // A coil threaded by the returning magnetic field.
  'TP-015'(p, dark) {
    const loops = repeat(13, (i) => {
      const a = 16 + i*5.1;
      return silk(`M146 ${fixed(101-a/6)}C${fixed(-6-3.5*i)} ${fixed(101-a/6)} 48 ${fixed(101-a)} 146 ${fixed(101-a)}
        C244 ${fixed(101-a)} ${fixed(298+3.5*i)} ${fixed(101-a/6)} 146 ${fixed(101-a/6)}Z
        M146 ${fixed(101+a/6)}C${fixed(-6-3.5*i)} ${fixed(101+a/6)} 48 ${fixed(101+a)} 146 ${fixed(101+a)}
        C244 ${fixed(101+a)} ${fixed(298+3.5*i)} ${fixed(101+a/6)} 146 ${fixed(101+a/6)}Z`, p[3], 0.78 - i*0.029, 0.65);
    });
    const coil = repeat(14, (i) =>
      `<ellipse cx="${94+i*8}" cy="101" rx="15" ry="37" stroke="${p[2]}" stroke-width=".88" opacity="${fixed(0.5 + Math.sin(Math.PI*i/13)*0.48)}"/>`);
    return `<g transform="rotate(-12 146 101)">${aura(146,101,118,52)}${fade(loops)}
      ${shine('M88 101Q146 102 204 101', p, dark)}
      <g fill="none">${coil}</g>${silk('M39 101H253', p[2], 0.85)}${pearl(39,101,3.4)}${pearl(253,101,3.4)}</g>`;
  },

  // A family of equal-angle reflections above a thin mirror.
  'TP-016'(p, dark) {
    const rays = repeat(23, (i) => {
      const x = 113 + 3*i;
      return silk(`M${x-126} 15L${x} 141L${x+126} 15`, i%5 ? 'url(#lg)' : p[2], 0.91 - Math.abs(11-i)*0.042);
    });
    const plane = repeat(10, (i) => silk(
      `M${12+i*2} ${141+i*2.8}h${276-i*4}`, p[3], 0.92 - i*0.087, 0.7,
    ));
    return aura(146, 141, 97, 54) + fade(shine('M29 24L146 141L263 24', p, dark) + rays + plane)
      + silk('M40 141H254M59 54L146 141L233 54', p[2], 0.97, 1.05)
      + pearl(146, 141, 4.1);
  },

  // A piston seen in three-quarter view, with gas confined below.
  'TP-017'(p, dark) {
    const shell = repeat(21, (i) => {
      const x = Math.cos(i*Math.PI/20)*64;
      const y = Math.sin(i*Math.PI/20)*16;
      return silk(`M${xy(145+x,46+y)}v108`, p[3], 0.63 - y*0.022, 0.68);
    });
    const ring = (y, rx = 64, ry = 16, opacity = 0.93) =>
      `<ellipse cx="145" cy="${y}" rx="${rx}" ry="${ry}" stroke="url(#lg)" stroke-width=".88" fill="none" opacity="${opacity}"/>`;
    const particles = [[106,118,4.5],[133,108,3.6],[156,123,5.5],[184,112,3.4],[174,145,4.6],[129,147,4.2],[99,141,3],[147,157,2.7],[192,132,3.4],[122,131,2.7]];
    return aura(145, 129, 79, 58) + ring(46) + ring(154) + shell
      + shine('M82 83Q145 114 208 83', p, dark)
      + repeat(8, (i) => ring(70+i*2, 63, 15, 0.85))
      + repeat(7, (i) => silk(`M${136+i*3} 23V${70+Math.min(3,i,6-i)}`, p[2], 0.72))
      + ring(23, 9, 3) + particles.map(([x, y, r]) => pearl(x, y, r)).join('');
  },

  // The last lines of an ice crystal suspended over its reflection.
  'TP-018'(p, dark) {
    const crystal = repeat(6, (i) => `<g transform="rotate(${60*i} 146 81)">
      ${repeat(5, (j) => silk(`M146 81L${140+j*3} 53 146 19M146 ${52+j*3}l-19 -19M146 ${52+j*3}l19 -19`, 'url(#lg)', 0.92 - j*0.1))}
      ${silk('M146 40l-10 -11M146 40l10 -11M146 81L146 19', p[2], 0.86)}
      ${pearl(146, 19, 2.6)}</g>`);
    const rings = repeat(10, (i) => `<ellipse cx="146" cy="167" rx="${12+i*12}" ry="${2.7+i*2.2}" stroke="url(#lg)" fill="none" stroke-width=".76" opacity="${fixed(0.94-i*0.083)}"/>`);
    return aura(146, 81, 90, 81) + shine('M146 19V143M92 50L200 112M92 112L200 50', p, dark)
      + crystal + pearl(146, 81, 6) + fade(rings)
      + '<path d="M146 148Q136 161 146 162Q156 161 146 148" fill="url(#orb)"/>';
  },

  // A large ion surrounded by its six nearest neighbours.
  'TP-019'(p, dark) {
    const point = (i, r = 68) => {
      const a = (i*60+13)*Math.PI/180;
      return [144 + r*Math.cos(a), 100 + 0.9*r*Math.sin(a)];
    };
    const shell = repeat(6, (i) => {
      const [x, y] = point(i);
      const [u, v] = point(i+1);
      return silk(`M${xy(x,y)}L${xy(u,v)}M${xy(x,y)}L${xy(...point(i,148))}`, p[3], 0.42)
        + repeat(4, (j) => silk(`M${xy(x,y)}Q${xy((x+144)/2 - (j-1.5)*(y-100)/15,(y+100)/2+(j-1.5)*(x-144)/15)} 144 100`, 'url(#lg)', 0.8));
    });
    const halo = repeat(8, (i) => `<circle cx="144" cy="100" r="${27+i*3.5}" fill="none" stroke="${p[3]}" stroke-width=".7" opacity="${fixed(0.74-i*0.082)}"/>`);
    const satellites = repeat(6, (i) => {
      const [x, y] = point(i);
      return `<circle cx="${fixed(x)}" cy="${fixed(y)}" r="15.8" fill="none" stroke="${p[3]}" stroke-width=".8"/>` + pearl(x,y,11.5);
    });
    return aura(144,100,114,98) + fade(shell) + halo
      + shine('M118 100a26 26 0 1 0 52 0a26 26 0 1 0-52 0', p, dark)
      + satellites + pearl(144,100,23.5);
  },

  // A single midrib feeding two fans of branching veins.
  'TP-020'(p, dark) {
    const leaf = 'M54 100Q145 -7 240 100Q145 207 54 100Z';
    const veins = repeat(15, (i) => {
      const t = (i+1)/16;
      const x = 54 + 182*t + 4*t*t;
      const h = 214*t*(1-t);
      const base = x - h*0.64;
      return silk(`M${xy(base,100)}Q${xy(x-7,100-h*0.46)} ${xy(x,100-h)}
        M${xy(base,100)}Q${xy(x-7,100+h*0.46)} ${xy(x,100+h)}`, 'url(#lg)', 0.95);
    });
    const fibers = repeat(9, (i) => silk(
      `M54 100Q145 ${3+i*11} 240 100Q145 ${197-i*11} 54 100`, p[3], 0.64 - i*0.039, 0.66,
    ));
    return `<g transform="rotate(-29 145 100)">${aura(145,100,120,62)}
      ${shine(leaf, p, dark)}${silk(leaf, p[2], 0.9, 1)}${fibers}${veins}
      ${silk('M21 105Q36 99 54 100H240',p[2],1,1.05)}${pearl(54,100,3.8)}${pearl(108,100,2.4)}${pearl(176,100,2.4)}</g>`;
  },

  // Grass blades bowing into a low sun.
  'TP-021'(p, dark) {
    const corona = repeat(13, (i) =>
      `<circle cx="139" cy="86" r="${30+i*4.4}" stroke="${p[3]}" stroke-width=".68" fill="none" opacity="${fixed(0.65-i*0.045)}"/>`);
    const meadow = repeat(35, (i) => {
      const x = 10 + i*8.7;
      const h = 21 + 24*Math.cos(i*0.39)**2 + 20*Math.cos(i*0.21)**2 - 21*Math.exp(-((x-139)**2)/2100);
      const y = 156 + 12*Math.sin((x/320)*Math.PI*2);
      const w = 6 + 5*Math.sin(i*1.8);
      return repeat(3, (j) => silk(`M${xy(x+j*2,y)}Q${xy(x-w+j*4,y-h*0.71)} ${xy(x-15-w*1.3,y-h)}`,
        i%4 ? 'url(#lg)' : p[2], 0.91 - 0.12*j, 0.72));
    });
    const hills = repeat(10, (i) => silk(`M0 ${152+i*3}C102 ${206+i*2} 217 ${112+i*4} 320 ${151+i*3}`, p[3], 0.8-i*0.066));
    return aura(139,86,94,82,0.8) + corona + shine('M116 86a23 23 0 1 0 46 0a23 23 0 1 0-46 0',p,dark)
      + pearl(139,86,23) + fade(meadow + hills);
  },

  // Five fluted petals and fine stamens.
  'TP-022'(p, dark) {
    const petals = repeat(5, (i) => {
      const petal = 'M145 99C55 31 122 2 145 26C168 2 235 31 145 99Z';
      const ribs = repeat(15, (j) => {
        const a = j/15;
        return silk(`M145 99C${xy(55+91*a,31+30*a)} ${xy(122+23*a,2+12*a)} 145 26
          C${xy(168-23*a,2+12*a)} ${xy(235-91*a,31+30*a)} 145 99`, j ? 'url(#lg)' : p[2], 0.98-j*0.041, 0.75);
      });
      return `<g transform="rotate(${i*72+8} 145 99)">${shine(petal, p, dark)}${ribs}</g>`;
    });
    const stamens = repeat(20, (i) => {
      const a = i*Math.PI/10;
      const r = i%2 ? 17 : 24;
      return silk(`M145 99L${polar(145,99,r,a)}`,p[2],0.85)
        + pearl(145+r*Math.cos(a),99+r*Math.sin(a),1.9);
    });
    return aura(145,99,104,100) + petals + stamens + pearl(145,99,7.6);
  },

  // Folded strata under a broken ridge.
  'TP-023'(p, dark) {
    const ridge = 'M0 129L44 103 67 107C94 80 118 69 146 32 194 87 209 80 258 112 320 125';
    const folds = repeat(31, (i) => {
      const t = i/30;
      const deformed = `M0 ${130+56*t}L${xy(44,103+79*t)}L${xy(67,107+82*t)}
        C${xy(94+25*t,80+92*t)} ${xy(118-7*t,69+83*t)} ${xy(146-4*t,32+131*t)}
        Q${xy(175+34*t,68+128*t)} ${xy(194+18*t,87+94*t)}
        L${xy(209+18*t,80+96*t)}Q${xy(257,117+36*t)} ${xy(320,125+49*t)}`;
      return silk(deformed, i%7 ? 'url(#lg)' : p[2], 0.96 - t*0.46, i%7 ? 0.68 : 0.98);
    });
    return aura(146,93,115,88) + fade(shine(ridge, p, dark) + folds + silk(ridge, p[2], 1, 1))
      + pearl(146,32,2.5);
  },

  // A tilted Earth, meridians, and oblique rays from the Sun.
  'TP-024'(p, dark) {
    const rays = repeat(16, (i) => silk(`M0 ${32+i*9}l316 -30`, p[3], 0.68, 0.71));
    const sphere = repeat(10, (i) => `<ellipse cx="168" cy="101" rx="${fixed(66*Math.sin((i+1)*Math.PI/20))}" ry="66" stroke="url(#lg)" stroke-width=".78" opacity=".96" fill="none"/>`)
      + repeat(15, (i) => {
        const a = (i-7)*Math.PI/16;
        const w = Math.cos(a)*66;
        const y = 101+Math.sin(a)*66;
        return silk(`M${xy(168-w,y)}q${xy(w,w*0.31)} ${xy(w*2,0)}`, i===7 ? p[2] : p[3], 0.96, i===7 ? 1.05 : 0.78);
      });
    return fade(rays) + aura(56,98,61,61,0.95) + pearl(56,98,15)
      + `<g transform="rotate(23.4 168 101)"><circle cx="168" cy="101" r="66" fill="${p[1]}" stroke="${p[2]}" stroke-width="1"/>
        ${aura(110,102,78,84)}${shine('M168 35a66 66 0 0 0 0 132',p,dark)}
        ${sphere}${silk('M168 13V189', p[2],0.94,1)}${pearl(168,14,3.1)}${pearl(168,188,3.1)}</g>`;
  },

  // Rings on a contour map and a single survey point.
  'TP-025'(p, dark) {
    const contours = repeat(29, (i) => {
      const t = fixed(0.1+i*0.076);
      return `<g transform="translate(135 114) scale(${t} ${fixed(t*0.82)})">
        <path d="M-84 -18C-74 -45 -41 -33 -26 -58C-10 -86 36 -77 43 -43
          C51 -5 96 -27 106 4S73 73 17 56C-19 46 -25 76 -59 55S-97 10 -84 -18Z"
          fill="none" stroke="${i%5 ? p[3] : p[2]}" stroke-width="${fixed((i%5 ? 0.73 : 1.03)/t)}" opacity="${fixed(1-i*0.023)}"/></g>`;
    });
    const pin = 'M135 114C122 97 101 79 101 60a34 34 0 1 1 68 0C169 79 148 97 135 114Z';
    return fade(contours) + aura(135,114,58,45)
      + `<path d="${pin}" fill="${p[1]}"/>` + shine(pin,p,dark) + silk(pin,p[2],1,1.05)
      + repeat(5, (i) => `<circle cx="135" cy="60" r="${15+3*i}" stroke="${p[3]}" stroke-width=".72" fill="none" opacity="${1-i*0.16}"/>`)
      + pearl(135,60,10.5) + pearl(135,114,3.6);
  },

  // Concentric paths and a fan of water jets inside a circular lawn.
  'TP-026'(p, dark) {
    const rings = repeat(20, (i) => `<circle cx="143" cy="102" r="${9+i*3.6}" stroke="url(#lg)" fill="none" stroke-width="${i%5 ? 0.68 : 1.0}" opacity="${i%5 ? 0.54 : 0.96}"/>`);
    const jets = repeat(25, (i) => {
      const a = (i*3.75-90)*Math.PI/180;
      const end = polar(143,102,66,a);
      return silk(`M143 102L${end}`,p[2],0.96-i*0.02)
        + (i%3===0 ? pearl(143+66*Math.cos(a),102+66*Math.sin(a),2.2) : '');
    });
    const rim = 'M76 102a67 67 0 1 0 134 0a67 67 0 1 0-134 0';
    return aura(143,102,103,94) + rings + shine(rim,p,dark)
      + silk(rim,p[2],0.9,1.02) + jets + pearl(143,102,6.5);
  },

  // One of the four balls is drawn from the bag.
  'TP-027'(p, dark) {
    const rim = 'M72 79C72 53 220 53 220 79S72 105 72 79Z';
    const threads = repeat(24, (i) => {
      const a = i*Math.PI/23;
      const c = Math.cos(a);
      return silk(`M${xy(146+c*74,79+19*Math.sin(a))}C${xy(146+c*58,107)} ${xy(146+c*82,154)} ${xy(146+c*44,171-6*c*c)}`,
        'url(#lg)', 0.92 - Math.sin(a)*0.52, 0.76);
    });
    const weft = repeat(13, (i) => {
      const r = 63-0.16*(i-4)**2;
      return silk(`M${xy(146-r,98+i*5.1)}q${xy(r,39-i*1.32)} ${xy(2*r,0)}`,p[3],0.66,0.72);
    });
    return aura(146,94,113,89) + shine(rim,p,dark) + silk(rim,p[2],0.9)
      + pearl(115,97,21) + pearl(175,97,21) + pearl(145,134,21)
      + threads + weft + silk('M102 165Q146 186 190 165M72 79C72 105 220 105 220 79',p[2],0.88)
      + silk('M145 69Q143 42 169 30',p[3],0.6)
      + aura(169,30,32,30) + pearl(169,30,19.5);
  },

  // A tiny landscape assembled out of pixels.
  'TP-028'(p, dark) {
    const raster = repeat(28, (i) => repeat(16, (j) => {
      const high = 3 + Math.abs(i-10);
      const low = 7 + Math.abs(i-19);
      const disk = (i-18)**2 + (j-3)**2 < 5.5;
      const terrain = Math.min(high,low);
      const lit = j >= terrain;
      const color = disk || j===terrain || (j>=high && i<10) ? p[2] : p[3];
      const opacity = disk ? 1 : lit ? 0.97-(j-terrain)*0.052 : 0.1;
      return `<rect x="${39+i*8}" y="${37+j*8}" width="6.4" height="6.4" rx=".95" fill="${color}" opacity="${fixed(opacity)}"/>`;
    }));
    return aura(135,112,116,76,0.45) + shine('M55 131L122 63L175 119L194 97L250 153',p,dark)
      + `<rect x="31" y="29" width="238" height="142" rx="6" stroke="url(#lg)" stroke-width=".84" fill="none"/>${raster}`;
  },

  // Alternate roads glow dimly around a connected route.
  'TP-029'(p, dark) {
    const nodes = [[40,133],[76,63],[98,116],[103,165],[134,36],[151,72],[156,144],[203,115],[211,55],[237,160],[268,85]];
    const links = [[0,1],[0,3],[1,2],[1,4],[1,5],[2,3],[2,6],[2,7],[3,6],[4,5],[4,8],[5,6],[5,8],[6,7],[6,9],[7,8],[7,9],[8,10],[9,10]];
    const roads = links.map(([i, j]) => silk(`M${xy(...nodes[i])}L${xy(...nodes[j])}`,p[3],0.68)).join('');
    const route = [0,2,5,7,10];
    const trace = route.map((n, i) => `${i?'L':'M'}${xy(...nodes[n])}`).join('');
    const ribbon = repeat(9, (i) => route.slice(1).map((n, k) => {
      const [x,y] = nodes[route[k]], [u,v] = nodes[n];
      return silk(`M${xy(x,y)}Q${xy((x+u)/2-(v-y)*(i-4)/27,(y+v)/2+(u-x)*(i-4)/27)} ${xy(u,v)}`,p[3],0.74,0.67);
    }).join(''));
    const hubs = nodes.map(([x,y], i) => pearl(x,y,i===0||i===10 ? 9 : route.includes(i) ? 6.5 : 3.5)).join('');
    return aura(151,99,128,90,0.46) + roads + ribbon + shine(trace,p,dark) + silk(trace,p[2],1,1.04) + hubs;
  },
};
