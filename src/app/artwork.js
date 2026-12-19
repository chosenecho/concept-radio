import { topics as library } from '../catalog';
const paths = {
  play: 'M7 4L20 12 7 20Z',
  pause: 'M6 5H10V19H6ZM14 5H18V19H14Z',
  next: 'M4 5L15 12 4 19ZM18 5V19',
  prev: 'M20 5L9 12 20 19ZM6 5V19',
  queue: 'M3 5H21M3 12H13M3 19H13M17 10L22 15 17 20Z',
  back: 'M15 4L7 12 15 20',
  down: 'M4 8L12 16 20 8',
  close: 'M5 5L19 19M19 5L5 19',
  wave: 'M3 10V14M8 6V18M13 3V21M18 7V17M22 11V13',
  heart: 'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
};
export function icon(k, solid = false) {
  return (
    '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="' +
    (solid || ['play', 'pause', 'prev', 'next'].includes(k)
      ? 'currentColor'
      : 'none') +
    '"><path d="' +
    paths[k] +
    '"/></svg>'
  );
}
export function conceptArt(i, j, cls = 'concept-thumb') {
  return (
    '<img class="' +
    cls +
    '" alt="" loading="lazy" src="/stills/' +
    library[i].entries[j].id +
    '.png">'
  );
}
export function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}
const covers = {
  vibecoding: '012',
  systems: '037',
  'cs-systems': '062',
  computing: '091',
  algorithms: '128',
  security: '155',
  electrical: '086',
  mechanics: '024',
  physics: '124',
  math: '032',
  chemistry: '137',
  biology: '065',
  medicine: '177',
  economics: '080',
  business: '172',
  law: '071',
  philosophy: '005',
  psychology: '044',
  sociology: '113',
  design: '146',
};
export function poster(i, cls = 'poster') {
  return (
    '<img loading="lazy" class="' +
    cls +
    '" src="/stills/cr-' +
    covers[library[i].id] +
    '.png" alt="">'
  );
}
