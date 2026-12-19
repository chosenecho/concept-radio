// Separate SVG documents let the six topic prints reuse gradients without
// sharing element IDs with the player or with other instances on the page.
const repeat = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i)).join('');
const round = Math.round;

function sound() {
  return `<g fill="none" stroke="url(#light)" stroke-width="1.6">
    ${repeat(30, (i) => {
      const t = i / 29;
      return `<path d="M-15 ${103 + 28 * t} C55 ${100 - 90 * t} 68 ${-104 + 310 * t} 155 ${98 + 17 * t} S250 ${-64 + 315 * t} 339 ${93 - 20 * t}" opacity="${0.5 + 0.5 * Math.sin(t * Math.PI)}"/>`;
    })}
  </g>`;
}

function heat() {
  return `<circle cx="160" cy="99" r="63" fill="url(#light)"/>
    <g stroke="#ffbc89" stroke-width="1.5" fill="none" opacity=".33">
    ${repeat(5, (i) => `<circle cx="160" cy="99" r="${72 + 10 * i}"/>`)}</g>
    <path d="M-4 124 Q62 78 153 122 T324 112V204H-4Z" fill="#601f2f"/>
    <g fill="none" stroke="url(#light)" stroke-width="3">
    ${repeat(13, (i) => `<path d="M-4 ${124 + i * 8} Q${62 + i * 5} ${78 + i * 4} 153 ${122 + i * 7} T324 ${112 + i * 6}" opacity="${1 - i * 0.06}"/>`)}
    </g>`;
}

function motion() {
  return `<defs>
    <radialGradient id="ball" cx=".28" cy=".2" r=".8">
      <stop stop-color="#f8ffde"/><stop offset=".5" stop-color="#9affb9"/><stop offset="1" stop-color="#30b18d"/>
    </radialGradient></defs>
    <g transform="rotate(-24 160 100)">
    ${repeat(12, (i) => `<path d="M-20 ${52 + i * 9} H${215 - 3 * (i % 4) * 18}" stroke="#73edb1" stroke-width="1.5" opacity="${i % 3 === 0 ? 0.47 : 0.18}"/>`)}
    ${repeat(9, (i) => `<circle cx="${round(27 + 7 * i + 2.1 * i * i)}" cy="100" r="36" fill="#0e5245" stroke="#acffba" stroke-width="2.4" opacity="${(i + 1) / 10}"/>`)}
    <circle cx="217" cy="100" r="36" fill="url(#ball)"/></g>`;
}

function circuit() {
  return `<g transform="translate(160 100)" fill="none" stroke="url(#light)" stroke-width="3" stroke-linejoin="round">
    ${repeat(
      4,
      (i) => `<g transform="rotate(${90 * i})" stroke="#ffcf63">
      <path d="M-30-45V-76L-120-166M-15-45V-64L-32-81M0-45V-170M15-45V-82L42-109M30-45V-60L96-126V-160"/>
      <circle cx="-32" cy="-81" r="4"/><circle cx="42" cy="-109" r="4"/>
      <path opacity=".4" d="M-45-61L-111-127M-65-63L-127-125M-81-63L-160-142"/>
    </g>`,
    )}
    <rect x="-46" y="-46" width="92" height="92" rx="15" stroke="#ffe4a2" stroke-width="4"/>
    <rect x="-36" y="-36" width="72" height="72" rx="9" stroke="#ffcb60" opacity=".55"/>
    <path d="M6 -27 -19 5H-3L-7 27 19 -6H3Z" fill="url(#light)" stroke="none"/></g>`;
}

function gears() {
  const gear = (x, y, angle, n) => {
    const r = n * 4.5;
    const points = repeat(
      n,
      (i) =>
        [
          [-0.5, -10],
          [-0.26, -10],
          [-0.16, 8],
          [0.16, 8],
          [0.26, -10],
        ]
          .map(([a, h]) => {
            const t = (2 * Math.PI * (i + a)) / n;
            return [
              round((r + h) * Math.cos(t)),
              round((r + h) * Math.sin(t)),
            ].join(',');
          })
          .join(' ') + ' ',
    );
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      <polygon points="${points}" fill="url(#light)"/>
      <circle r="${r - 21}" fill="#431d42"/>
      <circle r="${r - 29}" stroke="#ffa2cf" stroke-width="2" fill="none" opacity=".7"/>
      ${repeat(6, (i) => `<path transform="rotate(${60 * i})" stroke="#f28fbc" stroke-width="10" d="M0 0V${21 - r}"/>`)}
      <circle r="${r * 0.32}" fill="url(#light)"/><circle r="${r * 0.16}" fill="#431d42"/>
    </g>`;
  };
  return `<g transform="rotate(-24 160 100)">${gear(83, 100, 0, 20)}${gear(236, 100, 180 / 14, 14)}</g>`;
}

function digital() {
  return `<g fill="url(#light)">
    ${repeat(37, (i) => {
      const n = round(
        1 +
          8 * Math.sin(i * 0.31) ** 2 * Math.sin(i * 0.12 + 0.1) ** 2 +
          3 * Math.cos(i * 0.53) ** 2,
      );
      return `<rect x="${14 + i * 8}" y="${104 - n * 8}" width="5" height="${16 * n - 8}" rx="2.5"/>`;
    })}
    </g>
    <path d="M0 100H320" stroke="#cafff7" stroke-dasharray="1 7" opacity=".6"/>`;
}

function print(draw, base, glow, high, low) {
  const image = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <defs>
      <radialGradient id="bg" r=".65"><stop stop-color="${glow}"/><stop offset="1" stop-color="${base}"/></radialGradient>
      <linearGradient id="light" x2="0" y2="1"><stop stop-color="${high}"/><stop offset="1" stop-color="${low}"/></linearGradient>
      <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r=".95" fill="${high}" opacity=".24"/></pattern>
    </defs>
    <rect width="320" height="200" fill="url(#bg)"/><rect width="320" height="200" fill="url(#dots)"/>${draw()}
  </svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(image);
}

export const posters = {
  'TP-001': print(sound, '#241944', '#573b9d', '#f5eaff', '#a08aff'),
  'TP-002': print(heat, '#471924', '#d24930', '#ffefaa', '#ff714c'),
  'TP-003': print(motion, '#092e29', '#16644f', '#ccffca', '#68daa1'),
  'TP-004': print(circuit, '#38230f', '#93511a', '#fff2b4', '#ffb531'),
  'TP-005': print(gears, '#32172e', '#732e61', '#ffd1dc', '#dd5e9d'),
  'TP-006': print(digital, '#0c2a31', '#14635f', '#ccfff5', '#2bdcc1'),
};
