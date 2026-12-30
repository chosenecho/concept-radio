import { palettes as palettes03, scenes03 } from './posters03.js';
import { palettes as palettes04, scenes as scenes04 } from './art04/index.js';

// Unified luminous optical SVG posters (8:5, 320x200).
// Both dark and light variants are authored natively with userSpaceOnUse
// gradients so thin straight/vertical paths render crisply across engines.
const rep = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i)).join('');

const PALETTES = {
  'TP-001': {
    dark: ['#130e26', '#3d2878', '#f0e9ff', '#b294ff', '#6a4be0', '#cbb8ff'],
    light: ['#f5f2fc', '#e2d9fa', '#4c28a6', '#7b58d6', '#b7a1f5', '#6b48c4'],
  },
  'TP-002': {
    dark: ['#210a10', '#6d1f1c', '#fff0d6', '#ff8b5e', '#d63e2e', '#ffc29e'],
    light: ['#fcf4ef', '#f9d8c9', '#a62e14', '#e0603b', '#f2a484', '#c44d2a'],
  },
  'TP-003': {
    dark: ['#061916', '#104c3d', '#e0ffef', '#56dca4', '#168c64', '#9ff2cd'],
    light: ['#eef8f3', '#ceeadd', '#0d5e3d', '#24996b', '#7ad4ad', '#167a52'],
  },
  'TP-004': {
    dark: ['#1c1106', '#5c340b', '#fff6d6', '#ffbe47', '#c46c12', '#ffe099'],
    light: ['#fbf6ea', '#f3e1b8', '#7d4a03', '#c98212', '#e8be6b', '#a36408'],
  },
  'TP-005': {
    dark: ['#1d0c18', '#5a1e47', '#ffe6f1', '#ec7eb4', '#a83673', '#f7b8d7'],
    light: ['#faf0f5', '#f2d2e2', '#821c51', '#c44b88', '#e899c0', '#9c3269'],
  },
  'TP-006': {
    dark: ['#06181e', '#0d4a49', '#dcfffa', '#3cdbc5', '#108982', '#94f2e6'],
    light: ['#edf7f6', '#cae9e7', '#045c57', '#189c94', '#74d1cb', '#0c7872'],
  },
  'TP-007': {
    dark: ['#081329', '#143d82', '#e2f5ff', '#6caaff', '#3468dc', '#a6cfff'],
    light: ['#eff5ff', '#cddfff', '#153c9a', '#427ee1', '#91bcff', '#255ccc'],
  },
  'TP-008': {
    dark: ['#061924', '#10465e', '#e5fbff', '#64d9fc', '#2597d3', '#a3e7ff'],
    light: ['#eef9fc', '#c9ebf8', '#074e79', '#2295bd', '#81cde7', '#1875a5'],
  },
  'TP-009': {
    dark: ['#210927', '#591e60', '#ffe9ff', '#e491f4', '#ac48dd', '#f3bdfb'],
    light: ['#faf1fc', '#f1d8f6', '#76228b', '#b157ca', '#dc9de6', '#913da9'],
  },
  'TP-010': {
    dark: ['#0e1b0b', '#344c19', '#f5ffce', '#b2df64', '#659f40', '#d5f69a'],
    light: ['#f4f8ed', '#e0edc5', '#395d16', '#7da431', '#b6d57e', '#557f1f'],
  },
  'TP-011': {
    dark: ['#0c0e28', '#272c68', '#f4f4ff', '#9aa8ff', '#635bce', '#c1c8ff'],
    light: ['#f3f3fd', '#d9dafa', '#323794', '#6970d5', '#a9abf8', '#5055ac'],
  },
  'TP-012': {
    dark: ['#270914', '#68192d', '#ffe5e8', '#ff8698', '#cd365b', '#ffb6bd'],
    light: ['#fff2f4', '#fbd4dc', '#9b1f41', '#db4e67', '#f7a3ae', '#b12b52'],
  },
  ...palettes03,
  ...palettes04,
};

function fineGearPath(cx, cy, rp, teeth, addendum, dedendum, rotDeg = 0) {
  const rot = (rotDeg * Math.PI) / 180;
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = rot + i * step;
    const nodes = [
      [a - step * 0.34, rp - dedendum],
      [a - step * 0.24, rp - dedendum],
      [a - step * 0.19, rp],
      [a - step * 0.11, rp + addendum],
      [a + step * 0.11, rp + addendum],
      [a + step * 0.19, rp],
      [a + step * 0.24, rp - dedendum],
      [a + step * 0.34, rp - dedendum],
    ];
    for (const [ang, r] of nodes) {
      pts.push(
        `${(cx + Math.cos(ang) * r).toFixed(2)},${(cy + Math.sin(ang) * r).toFixed(2)}`,
      );
    }
  }
  return `M${pts[0]} L${pts.slice(1).join(' L')} Z`;
}

function arcPath(cx, cy, r, a0Deg, a1Deg) {
  const a0 = (a0Deg * Math.PI) / 180;
  const a1 = (a1Deg * Math.PI) / 180;
  const x0 = cx + Math.cos(a0) * r;
  const y0 = cy + Math.sin(a0) * r;
  const x1 = cx + Math.cos(a1) * r;
  const y1 = cy + Math.sin(a1) * r;
  const large = Math.abs(a1Deg - a0Deg) > 180 ? 1 : 0;
  const sweep = a1Deg >= a0Deg ? 1 : 0;
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r.toFixed(2)},${r.toFixed(2)} 0 ${large} ${sweep} ${x1.toFixed(2)},${y1.toFixed(2)}`;
}

const scenes = {
  // 01 Acoustics — 40-strand harmonic interference moiré ribbon
  'TP-001'(p, dark) {
    const ribbons = rep(40, (i) => {
      const t = i / 39;
      const env = Math.sin(t * Math.PI);
      const op = (0.09 + 0.62 * env * env).toFixed(2);
      const y0 = 104 + 14 * (t - 0.5);
      const c1x = 58 + 16 * t;
      const c1y = 104 - 92 * (t - 0.5) * 1.65;
      const c2x = 112 - 12 * t;
      const c2y = 104 + 114 * (t - 0.5) * 1.65;
      const mx = 160;
      const my = 104 + 10 * (t - 0.5);
      const c3x = 212 + 12 * t;
      const c3y = 104 - 90 * (t - 0.5) * 1.5;
      const x1 = 334;
      const y1 = 104 - 16 * (t - 0.5);
      return `<path d="M-14 ${y0.toFixed(1)} C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${mx} ${my.toFixed(1)} S${c3x.toFixed(1)} ${c3y.toFixed(1)} ${x1} ${y1.toFixed(1)}" opacity="${op}"/>`;
    });
    const spine = `<path d="M-14 104 C66 36 98 172 160 104 S256 46 334 104" fill="none" stroke="${p[2]}" stroke-width="1.2" opacity="${dark ? 0.72 : 0.45}"/>`;
    return `<g fill="none" stroke="${p[3]}" stroke-width="2.4" opacity="${dark ? 0.3 : 0.16}" filter="url(#gl)">${spine}</g>
      <g fill="none" stroke="url(#lg)" stroke-width="${dark ? 0.72 : 0.78}">${ribbons}</g>
      ${spine}
      <circle cx="80" cy="88" r="1.8" fill="${p[2]}" opacity=".85"/>
      <circle cx="160" cy="104" r="2.2" fill="${p[2]}" opacity=".95"/>
      <circle cx="242" cy="82" r="1.4" fill="${p[2]}" opacity=".65"/>`;
  },

  // 02 Heat — thermal convection plume & concentric isotherms
  'TP-002'(p, dark) {
    const cx = 142;
    const cy = 118;
    const plumes = rep(36, (i) => {
      const u = (i / 35) * 2 - 1;
      const au = Math.abs(u);
      const spread = u * 185;
      const op = (0.12 + 0.56 * (1 - au * 0.72)).toFixed(2);
      const bx = cx + u * 22;
      const c1x = cx + u * 14;
      const c1y = cy - 44 + au * 12;
      const c2x = cx + spread * 0.56;
      const c2y = 26 - au * 8;
      const ex = cx + spread * 1.18;
      const ey = -28 + au * 165;
      return `<path d="M${bx.toFixed(1)} 228 C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" opacity="${op}"/>`;
    });
    const rings = rep(12, (i) => {
      const rx = 24 + i * 13.8;
      const ry = 20 + i * 10.6;
      const yShift = cy - i * 3.2;
      const op = ((dark ? 0.54 : 0.44) * Math.pow(1 - i / 12.6, 1.3)).toFixed(
        2,
      );
      return `<ellipse cx="${cx}" cy="${yShift.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" stroke-width="${i < 2 ? 0.9 : 0.6}" opacity="${op}"/>`;
    });
    const strata = rep(7, (i) => {
      const y = 144 + i * 9.5;
      const op = (0.28 - i * 0.035).toFixed(2);
      return `<path d="M-12 ${y} C64 ${y - 16 + i * 2} 96 ${y - 26 + i * 3} ${cx} ${y - 22 + i * 2.4} S226 ${y - 6 + i} 332 ${y + 8}" opacity="${op}"/>`;
    });
    return `<circle cx="${cx}" cy="${cy - 4}" r="76" fill="url(#core)" opacity="${dark ? 0.85 : 0.58}" filter="url(#gl)"/>
      <g mask="url(#mk)">
        <g fill="none" stroke="url(#lg)" stroke-width="${dark ? 0.72 : 0.78}">${plumes}</g>
        <g fill="none" stroke="${p[2]}">${rings}</g>
        <g fill="none" stroke="${p[3]}" stroke-width="0.65">${strata}</g>
      </g>
      <circle cx="${cx}" cy="${cy}" r="36" fill="url(#core)" opacity="${dark ? 0.92 : 0.72}" filter="url(#gl)"/>
      <circle cx="${cx}" cy="${cy}" r="18" fill="url(#core)" opacity="${dark ? 0.96 : 0.85}"/>
      <circle cx="${cx}" cy="${cy}" r="11" fill="${dark ? '#ffeed2' : '#ff9b73'}" opacity="${dark ? 0.82 : 0.68}" filter="url(#gl)"/>
      <circle cx="${cx}" cy="${cy}" r="6.5" fill="${dark ? '#fffaf0' : '#ffd8c2'}" opacity="${dark ? 0.9 : 0.82}"/>`;
  },

  // 03 Motion — accelerating stroboscopic rings & flow streamlines
  'TP-003'(p, dark) {
    const x0 = 26;
    const y0 = 152;
    const x1 = 204;
    const y1 = 86;
    const streams = rep(16, (i) => {
      const off = (i - 7.5) * 3.8;
      const op = (0.07 + 0.32 * (1 - Math.abs(i - 7.5) / 8)).toFixed(2);
      return `<path d="M-12 ${(y0 + 18 + off * 1.15).toFixed(1)} Q110 ${(y0 - 28 + off).toFixed(1)} 332 ${(y1 - 14 + off * 0.65).toFixed(1)}" opacity="${op}"/>`;
    });
    const echoes = rep(9, (i) => {
      const t = i / 9;
      const u = t * t * 0.88 + t * 0.12;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 8;
      const op = (0.1 + Math.pow(t, 1.4) * 0.68).toFixed(2);
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(19 + t * 7).toFixed(1)}" stroke-width="${(0.6 + t * 0.75).toFixed(2)}" opacity="${op}"/>`;
    });
    const arcs = `<path d="${arcPath(x1, y1, 37, -145, -40)}" stroke-width="0.7" opacity=".45"/><path d="${arcPath(x1, y1, 43, -125, -52)}" stroke-width="0.55" stroke-dasharray="1.5 3.5" opacity=".4"/>`;
    return `<circle cx="${x1}" cy="${y1}" r="54" fill="url(#core)" opacity="${dark ? 0.52 : 0.35}" filter="url(#gl)"/>
      <g fill="none" stroke="${p[3]}" stroke-width="0.65">${streams}</g>
      <g fill="none" stroke="url(#lg)">${echoes}${arcs}</g>
      <circle cx="${x1}" cy="${y1}" r="26" fill="url(#orb)"/>
      <circle cx="${x1}" cy="${y1}" r="26" fill="none" stroke="${p[2]}" stroke-width="0.85" opacity="${dark ? 0.75 : 0.45}"/>
      <circle cx="${x1 - 7}" cy="${y1 - 8}" r="7" fill="${dark ? '#f2fff8' : '#fff'}" opacity="${dark ? 0.45 : 0.5}" filter="url(#gl)"/>`;
  },

  // 04 Circuits — golden resonator wafer & 36 photonic flux buses
  'TP-004'(p, dark) {
    const cx = 148;
    const cy = 104;
    const buses = rep(4, (q) => {
      const rot = q * 90;
      const lines = [-28, -21, -14, -7, 0, 7, 14, 21, 28]
        .map((o, idx) => {
          const dist = idx % 2 === 0 ? 124 : 92;
          const bend = o * (1.85 + (idx % 3) * 0.22);
          const isUR = (q === 0 && o > 7) || (q === 1 && o < -7);
          const baseOp = isUR
            ? 0.26
            : idx === 4
              ? 0.9
              : 0.56 + (1 - Math.abs(o) / 34) * 0.24;
          const midY = -52 - Math.abs(o) * 0.38;
          const d = `M${o} -34 C${o} ${midY} ${(bend * 0.64).toFixed(1)} ${(midY - 22).toFixed(1)} ${bend.toFixed(1)} ${-dist}`;
          const node =
            idx % 2 === 0
              ? `<circle cx="${bend.toFixed(1)}" cy="${-dist}" r="${idx === 4 ? 2 : 1.3}" fill="${p[2]}" opacity="${Math.min(0.95, baseOp + 0.1).toFixed(2)}" stroke="none"/>`
              : '';
          return `<path d="${d}" opacity="${baseOp.toFixed(2)}" stroke-width="${idx === 4 ? 1 : 0.65}"/>${node}`;
        })
        .join('');
      return `<g transform="translate(${cx} ${cy}) rotate(${rot})">${lines}</g>`;
    });
    const wafer = rep(6, (i) => {
      const half = 34 - i * 4.5;
      const r = Math.max(2.5, 9 - i * 1.1);
      const op = (0.34 + i * 0.11).toFixed(2);
      return `<rect x="${cx - half}" y="${cy - half}" width="${half * 2}" height="${half * 2}" rx="${r}" opacity="${op}" stroke-width="${i === 0 ? 1.15 : 0.65}"/>`;
    });
    return `<circle cx="${cx}" cy="${cy}" r="76" fill="url(#core)" opacity="${dark ? 0.78 : 0.52}" filter="url(#gl)"/>
      <g mask="url(#mk)">
        <g fill="none" stroke="url(#lg)" opacity="${dark ? 0.34 : 0.16}" filter="url(#gl)">${buses}</g>
        <g fill="none" stroke="url(#lg)">${buses}</g>
      </g>
      <circle cx="${cx}" cy="${cy}" r="56" fill="none" stroke="${p[2]}" stroke-width="0.6" stroke-dasharray="1.4 4" opacity=".48"/>
      <circle cx="${cx}" cy="${cy}" r="76" fill="none" stroke="${p[3]}" stroke-width="0.48" opacity=".26"/>
      <circle cx="${cx - 72}" cy="${cy}" r="1.9" fill="${p[2]}" opacity=".85"/>
      <circle cx="${cx + 66}" cy="${cy}" r="1.5" fill="${p[2]}" opacity=".65"/>
      <circle cx="${cx}" cy="${cy + 70}" r="1.9" fill="${p[2]}" opacity=".85"/>
      <circle cx="${cx}" cy="${cy - 68}" r="1.5" fill="${p[2]}" opacity=".65"/>
      <rect x="${cx - 34}" y="${cy - 34}" width="68" height="68" rx="9" fill="${dark ? '#231506' : '#fff8e8'}" fill-opacity="${dark ? 0.78 : 0.65}" stroke="none"/>
      <g fill="none" stroke="url(#lg)" filter="url(#gl)" opacity="${dark ? 0.5 : 0.22}">${wafer}</g>
      <g fill="none" stroke="${p[2]}">${wafer}</g>
      <circle cx="${cx}" cy="${cy}" r="18" fill="url(#core)" opacity="${dark ? 0.92 : 0.7}" filter="url(#gl)"/>
      <circle cx="${cx}" cy="${cy}" r="9.5" fill="url(#orb)"/>
      <circle cx="${cx}" cy="${cy}" r="3.6" fill="#ffffff" opacity=".88" filter="url(#gl)"/>`;
  },

  // 05 Mechanics — skeletonized tourbillon meshing involute gears
  'TP-005'(p, dark) {
    const t1 = 28;
    const t2 = 16;
    const mod = 4.25;
    const r1 = (t1 * mod) / 2;
    const r2 = (t2 * mod) / 2;
    const cd = r1 + r2;
    const angle = (20 * Math.PI) / 180;
    const c1x = 104;
    const c1y = 102;
    const c2x = c1x + Math.cos(angle) * cd;
    const c2y = c1y + Math.sin(angle) * cd;
    const add = mod * 0.92;
    const ded = mod * 1.1;
    const deg = (angle * 180) / Math.PI;
    const g1Outer = fineGearPath(c1x, c1y, r1, t1, add, ded, deg);
    const g2Outer = fineGearPath(
      c2x,
      c2y,
      r2,
      t2,
      add,
      ded,
      deg + 180 + 180 / t2,
    );
    const makeSpokes = (cx, cy, ri, ro, count, offsetDeg = 0) =>
      rep(count, (i) => {
        const a = ((offsetDeg + i * (360 / count)) * Math.PI) / 180;
        const midA = a + 0.16;
        const xA = cx + Math.cos(a) * ri;
        const yA = cy + Math.sin(a) * ri;
        const xm = cx + Math.cos(midA) * ((ri + ro) * 0.5);
        const ym = cy + Math.sin(midA) * ((ri + ro) * 0.5);
        const xB = cx + Math.cos(a) * ro;
        const yB = cy + Math.sin(a) * ro;
        return `<path d="M${xA.toFixed(1)} ${yA.toFixed(1)} Q${xm.toFixed(1)} ${ym.toFixed(1)} ${xB.toFixed(1)} ${yB.toFixed(1)}"/>`;
      });
    const ticks = rep(48, (i) => {
      const a = (i * 7.5 * Math.PI) / 180;
      const len = i % 4 === 0 ? 4.8 : 2.2;
      const rIn = r1 - 10;
      return `<line x1="${(c1x + Math.cos(a) * rIn).toFixed(1)}" y1="${(c1y + Math.sin(a) * rIn).toFixed(1)}" x2="${(c1x + Math.cos(a) * (rIn - len)).toFixed(1)}" y2="${(c1y + Math.sin(a) * (rIn - len)).toFixed(1)}" opacity="${i % 4 === 0 ? 0.62 : 0.25}"/>`;
    });
    const mx = c1x + Math.cos(angle) * r1;
    const my = c1y + Math.sin(angle) * r1;
    return `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="58" fill="url(#core)" opacity="${dark ? 0.72 : 0.44}" filter="url(#gl)"/>
      <circle cx="${c1x}" cy="${c1y}" r="${(r1 - 12.5).toFixed(1)}" fill="${dark ? '#2b1224' : '#fff6fb'}" fill-opacity="${dark ? 0.34 : 0.42}"/>
      <circle cx="${c2x.toFixed(1)}" cy="${c2y.toFixed(1)}" r="${(r2 - 7).toFixed(1)}" fill="${dark ? '#2b1224' : '#fff6fb'}" fill-opacity="${dark ? 0.3 : 0.38}"/>
      <g fill="none" stroke="url(#lg)" stroke-width="2.6" opacity="${dark ? 0.32 : 0.14}" filter="url(#gl)">
        <path d="${g1Outer}"/><path d="${g2Outer}"/>
      </g>
      <g fill="${p[3]}" fill-opacity="${dark ? 0.09 : 0.1}" stroke="url(#lg)" stroke-width="${dark ? 1 : 1.05}" stroke-linejoin="round">
        <path d="${g1Outer}"/><path d="${g2Outer}"/>
      </g>
      <g fill="none" stroke="${p[2]}" stroke-width="0.68" opacity="${dark ? 0.72 : 0.62}">
        <circle cx="${c1x}" cy="${c1y}" r="${(r1 - 8).toFixed(1)}"/>
        <circle cx="${c1x}" cy="${c1y}" r="${(r1 - 17.5).toFixed(1)}" opacity=".55"/>
        <circle cx="${c1x}" cy="${c1y}" r="15.5"/>
        <circle cx="${c1x}" cy="${c1y}" r="8"/>
        ${ticks}
        ${makeSpokes(c1x, c1y, 15.5, r1 - 17.5, 6, -12)}
        <circle cx="${c2x.toFixed(1)}" cy="${c2y.toFixed(1)}" r="${(r2 - 7).toFixed(1)}"/>
        <circle cx="${c2x.toFixed(1)}" cy="${c2y.toFixed(1)}" r="10"/>
        ${makeSpokes(c2x, c2y, 10, r2 - 7, 5, 22)}
      </g>
      <g fill="none" stroke="${p[2]}" stroke-dasharray="1.6 3.4" opacity=".32">
        <circle cx="${c1x}" cy="${c1y}" r="${r1.toFixed(1)}" stroke-width="0.5"/>
        <circle cx="${c2x.toFixed(1)}" cy="${c2y.toFixed(1)}" r="${r2.toFixed(1)}" stroke-width="0.5"/>
      </g>
      <g fill="none" stroke="url(#lg)">
        <path d="${arcPath(c1x, c1y, r1 + 12.5, -170, -68)}" stroke-width="0.7" opacity=".46"/>
        <path d="${arcPath(c1x, c1y, r1 + 18, -152, -88)}" stroke-width="0.55" stroke-dasharray="1.5 3.8" opacity=".34"/>
        <path d="${arcPath(c2x, c2y, r2 + 10.5, 10, 126)}" stroke-width="0.7" opacity=".46"/>
        <path d="${arcPath(c2x, c2y, r2 + 15.5, 28, 104)}" stroke-width="0.5" stroke-dasharray="1.5 3.8" opacity=".32"/>
      </g>
      <circle cx="${c1x}" cy="${c1y}" r="4.8" fill="url(#orb)"/>
      <circle cx="${c2x.toFixed(1)}" cy="${c2y.toFixed(1)}" r="3.8" fill="url(#orb)"/>
      <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="3.4" fill="${dark ? '#fff4fa' : p[2]}" opacity=".95" filter="url(#gl)"/>`;
  },

  // 06 Digital Audio — precision spectral bars & harmonic sine envelope
  'TP-006'(p, dark) {
    const bars = rep(39, (i) => {
      const u = i / 38;
      const x = 18 + i * 7.25;
      const env = Math.pow(Math.sin(u * Math.PI), 1.15);
      const mod = 0.36 + 0.64 * Math.abs(Math.sin(u * Math.PI * 3.1 + 0.3));
      const h = Math.max(3.5, env * 58 * mod);
      const op = (0.24 + 0.72 * env).toFixed(2);
      const dot =
        i % 3 === 1 && env > 0.28
          ? `<circle cx="${(x + 1.18).toFixed(1)}" cy="${(108 - h - 5).toFixed(1)}" r="1.2" fill="${p[2]}" opacity="${Math.min(0.95, 0.35 + env * 0.6).toFixed(2)}"/>`
          : '';
      return `<rect x="${x.toFixed(1)}" y="${(108 - h).toFixed(1)}" width="2.35" height="${(h * 2).toFixed(1)}" rx="1.2" fill="url(#bar)" opacity="${op}"/>${dot}`;
    });
    const wave = rep(3, (k) => {
      const ph = k * 0.55;
      const pts = rep(48, (i) => {
        const u = i / 47;
        const env = Math.sin(u * Math.PI);
        const y =
          108 - Math.sin(u * Math.PI * 4 + ph) * 44 * env * (1 - k * 0.18);
        return `${i === 0 ? 'M' : 'L'}${(14 + u * 292).toFixed(1)} ${y.toFixed(1)}`;
      });
      return `<path d="${pts}" opacity="${(0.32 - k * 0.08).toFixed(2)}"/>`;
    });
    return `<ellipse cx="158" cy="108" rx="115" ry="46" fill="url(#core)" opacity="${dark ? 0.45 : 0.26}" filter="url(#gl)"/>
      <line x1="12" y1="108" x2="308" y2="108" stroke="${p[2]}" stroke-width="0.45" opacity=".22"/>
      <g fill="none" stroke="${p[2]}" stroke-width="0.65">${wave}</g>
      <g filter="url(#gl)" opacity="${dark ? 0.36 : 0.16}">${bars}</g>
      ${bars}`;
  },

  // 07 • A fan of parallel rays crossing at the image point.
  'TP-007'(p, dark) {
    const light = rep(23, (i) => {
      const v = (i - 11) / 11;
      const y = 107 + v * 55;
      return `<path d="M-4 ${y}H124L222 107L334 ${107 - v * 63}" opacity="${0.76 - Math.abs(v) * 0.4}"/>`;
    });
    const lens = rep(17, (i) => {
      const d = (i - 8) * 5.6;
      return `<path d="M124 33Q${124 + d} 107 124 181" opacity="${0.2 + Math.abs(i - 8) * 0.077}"/>`;
    });
    return `<ellipse cx="205" cy="107" rx="87" ry="43" fill="url(#core)" opacity=".54"/>
      <g mask="url(#mk)" fill="none" stroke="url(#lg)" stroke-width=".85">${light}</g>
      <g fill="none" stroke="${p[2]}" stroke-width="1.05">${lens}</g>
      <g fill="none" stroke="${p[3]}" opacity=".45" stroke-width=".72">
        <circle cx="222" cy="107" r="23"/><circle cx="222" cy="107" r="34" stroke-dasharray="1 4"/>
      </g>
      <circle cx="222" cy="107" r="10" fill="${p[2]}" filter="url(#gl)" opacity="${dark ? 0.83 : 0.45}"/>
      <circle cx="222" cy="107" r="3.7" fill="${p[2]}"/>`;
  },

  // 08 • Nested cloud contours above rising filaments.
  'TP-008'(p, dark) {
    const outline = 'M67 135C21 134 28 75 78 83C91 19 166 13 189 69C218 54 246 74 245 99C289 97 288 135 250 135Z';
    const cloud = rep(12, (i) => {
      const t = i / 11;
      return `<path d="${outline}" transform="translate(${32*t} ${30*t}) scale(${1-0.22*t} ${1-0.29*t})" opacity="${0.9-0.72*t}"/>`;
    });
    const wind = rep(20, (i) => {
      const t = i / 19;
      return `<path d="M${57+i*7} 208C${188+74*t} 161 ${54+81*t} 140 ${135+18*t} 73" opacity="${0.24+0.38*Math.sin(t*Math.PI)}"/>`;
    });
    return `<ellipse cx="146" cy="90" rx="111" ry="65" fill="url(#core)" opacity="${dark ? 0.56 : 0.36}"/>
      <path d="${outline}" fill="none" stroke="${p[3]}" stroke-width="5" filter="url(#gl)" opacity=".36"/>
      <g stroke="${p[2]}" fill="none" stroke-width=".86">${cloud}</g>
      <g stroke="url(#lg)" fill="none" stroke-width=".86" mask="url(#mk)">${wind}</g>
      ${rep(8, (i) => `<circle cx="${135+(i%3)*12-i*2}" cy="${62+i*9}" r="${1+i%3*0.65}" fill="url(#orb)"/>`)}`;
  },

  // 09 • Cubic crystal lattices at the edge of a brine pool.
  'TP-009'(p, dark) {
    const salt = (x, y, r, count) => {
      const face = (a, b, c, d) => rep(count, (i) => {
        const t = i / count;
        return `<path d="M${a*t} ${b*t}l${c} ${d}M${c*t} ${d*t}l${a} ${b}" opacity="${i ? 0.31 : 0.84}"/>`;
      });
      const h = r * 0.52;
      const v = 1.12 * r;
      return `<g transform="translate(${x} ${y})" stroke="${p[2]}" fill="none" stroke-width=".8">
        ${face(-r,-h,r,-h)}${face(-r,-h,0,v)}${face(r,-h,0,v)}
        <path d="M0 ${-2*h}l${r} ${h}v${v}l${-r} ${h}l${-r} ${-h}v${-v}Z" stroke-width="1.05"/>
        <circle r="2.6" fill="url(#orb)" stroke="none"/>
      </g>`;
    };
    return `<ellipse cx="138" cy="119" rx="105" ry="62" fill="url(#core)" opacity="${dark ? 0.53 : 0.32}" filter="url(#gl)"/>
      <g mask="url(#mk)" stroke="url(#lg)" fill="none" stroke-width=".8">
      ${rep(11, (i) => `<ellipse cx="150" cy="149" rx="${64+10*i}" ry="${11+2.4*i}" opacity="${0.57-i*0.04}"/>`)}
      </g>${salt(123, 98, 59, 10)}${salt(221, 118, 31, 6)}${salt(211, 56, 14, 3)}`;
  },

  // 10 • A sinuous channel, tributaries and widening banks.
  'TP-010'(p, dark) {
    const water = rep(29, (i) => {
      const t = (i - 14) / 14;
      const a = 94 + 19 * t;
      const b = 185 + 25 * t;
      const c = 103 + 32 * t;
      const d = 243 + 45 * t;
      const path = `M${a} -9C${a} 45 ${b} 24 ${b} 64S${c} 94 ${c} 126S${d} 157 ${d} 218`;
      return `<path d="${path}" opacity="${0.9 - 0.77 * Math.abs(t)}"/>`;
    });
    const branch = rep(11, (i) => {
      const path = `M-4 ${38 + i*3}C62 ${30 + i*4} 55 122 103 126M${202+i*4} 0Q${245+i*2} 82 156 89`;
      return `<path d="${path}" opacity="${0.24 + i * 0.032}"/>`;
    });
    return `<g mask="url(#mk)" fill="none">
      <g stroke="${p[3]}" filter="url(#gl)" opacity="${dark ? 0.48 : 0.19}">${water}</g>
      <g stroke="url(#lg)" stroke-width=".8">${branch}</g>
      <g stroke="${p[2]}" stroke-width=".74">${water}</g>
    </g>`;
  },

  // 11 • A stack of lunar limbs crossed by a tilted orbit.
  'TP-011'(p) {
    const limb = rep(27, (i) => {
      const t = i / 26;
      return `<path d="M34 -58C${-21-79*t} ${-44-38*t} ${-21-79*t} ${44+38*t} 34 58" opacity="${0.39+0.48*t}"/>`;
    });
    return `<circle cx="146" cy="105" r="84" fill="url(#core)" opacity=".48"/>
      <g transform="translate(146 105) rotate(-25)" fill="none" stroke-width=".84">
        <circle r="67" stroke="${p[3]}" opacity=".5"/>
        <g stroke="${p[2]}">${limb}</g>
        <path d="M34 -58C-100 -82 -100 82 34 58" stroke="${p[2]}" stroke-width="5" filter="url(#gl)" opacity=".48"/>
      </g>
      <g transform="rotate(-13 149 104)" stroke="${p[3]}" stroke-width=".74" fill="none">
        <ellipse cx="149" cy="104" rx="129" ry="32" opacity=".66"/>
        <ellipse cx="149" cy="104" rx="138" ry="38" opacity=".5" stroke-dasharray="1.4 4"/>
        <circle cx="258" cy="121" r="5.8" fill="url(#orb)"/>
      </g>
      <g fill="${p[2]}"><circle cx="175" cy="83" r="2.5"/><circle cx="193" cy="62" r="1.5"/><circle cx="57" cy="56" r="1.5"/></g>`;
  },

  // 12 • A dot plot with a smooth envelope and centre marker.
  'TP-012'(p, dark) {
    const h = (x) => 111 * Math.exp(-(((x - 145) / 65) ** 2));
    const dots = rep(31, (i) => {
      const x = 25 + i * 8;
      const n = 1 + Math.floor(h(x) / 8);
      return rep(n, (j) => `<circle cx="${x}" cy="${160-j*8}" r="${i === 15 ? 2.85 : 2.28}" fill="${i === 15 ? p[2] : p[3]}" opacity="${0.36+0.61*j/n}"/>`);
    });
    const curve = rep(81, (i) => {
      const x = 5 + 3.75*i;
      return `${i ? 'L' : 'M'}${x} ${(145-h(x)).toFixed(1)}`;
    });
    return `<ellipse cx="145" cy="108" rx="89" ry="76" fill="url(#core)" opacity=".46"/>
      <g mask="url(#mk)">${dots}
        <g fill="none" stroke="${p[2]}">
          <path d="${curve}" stroke-width="5" opacity="${dark ? 0.58 : 0.35}" filter="url(#gl)"/>
          <path d="${curve}" stroke-width="1.05"/>
          <path d="M12 169H306" stroke-width=".75" opacity=".54"/>
        </g>
      </g><circle cx="145" cy="34" r="4.3" fill="url(#orb)"/>`;
  },
  ...scenes03,
  ...scenes04,
};

function renderPoster(topicId, mode) {
  const dark = mode === 'dark';
  const p = PALETTES[topicId][mode];
  const image = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <defs>
      <radialGradient id="bg" cx="42%" cy="54%" r="68%">
        <stop stop-color="${p[1]}"/><stop offset="1" stop-color="${p[0]}"/>
      </radialGradient>
      <radialGradient id="core" cx="50%" cy="50%" r="50%">
        <stop stop-color="${p[2]}" stop-opacity="${dark ? 0.55 : 0.42}"/>
        <stop offset="0.45" stop-color="${p[3]}" stop-opacity="${dark ? 0.26 : 0.18}"/>
        <stop offset="1" stop-color="${p[3]}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="orb" cx="34%" cy="30%" r="72%">
        <stop stop-color="#ffffff"/>
        <stop offset="0.3" stop-color="${dark ? p[2] : p[4]}"/>
        <stop offset="0.74" stop-color="${p[3]}"/>
        <stop offset="1" stop-color="${dark ? p[4] : p[2]}"/>
      </radialGradient>
      <linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="200">
        <stop stop-color="${p[2]}"/><stop offset="0.55" stop-color="${p[3]}"/><stop offset="1" stop-color="${p[4]}"/>
      </linearGradient>
      <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="${p[2]}"/><stop offset="0.5" stop-color="${p[3]}"/><stop offset="1" stop-color="${p[4]}"/>
      </linearGradient>
      <radialGradient id="mg" cx="45%" cy="54%" r="58%">
        <stop stop-color="#ffffff" stop-opacity="1"/>
        <stop offset="0.62" stop-color="#ffffff" stop-opacity="0.92"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <mask id="mk"><rect width="320" height="200" fill="url(#mg)"/></mask>
      <pattern id="pt" width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="7" cy="7" r="0.5" fill="${p[5]}" opacity="${dark ? 0.13 : 0.16}"/>
      </pattern>
      <filter id="gl" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="5.5"/>
      </filter>
    </defs>
    <rect width="320" height="200" fill="url(#bg)"/>
    <rect width="320" height="200" fill="url(#pt)"/>
    ${scenes[topicId](p, dark)}
  </svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(image);
}

// A draft topic should cost no SVG rendering work until its cover is requested.
function posterSet(mode) {
  /** @type {Record<string, string>} */
  const result = {};
  for (const id of Object.keys(PALETTES)) {
    let uri;
    Object.defineProperty(result, id, {
      enumerable: true,
      get: () => (uri ??= renderPoster(id, mode)),
    });
  }
  return result;
}

export const posters = posterSet('dark');
export const postersLight = posterSet('light');
