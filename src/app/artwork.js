import { topics as library } from './catalog';
import { symbol } from './symbols';
import { posters } from './posters';
const paths = {
  search: 'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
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
  const topic = library[i];
  return symbol(topic.entries[j].id, topic.id, cls);
}
export function sceneStill(i, j) {
  return `<img class="scene-still" alt="" src="${library[i].entries[j].cover}">`;
}
export function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML.replaceAll('"', '&quot;');
}
export const button = (label, k, action, c = '') =>
  '<button class="' +
  c +
  '" aria-label="' +
  label +
  '" data-action="' +
  action +
  '">' +
  icon(k) +
  '</button>';
export function poster(i, cls = 'poster') {
  const src = posters[library[i].id] ?? library[i].entries[0].cover;
  return `<img class="${cls}" alt="" loading="lazy" src="${src}">`;
}
