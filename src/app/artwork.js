import { topics as library } from './catalog';
import { symbol } from './symbols';
import { posters, postersLight } from './posters';
const paths = {
  book: 'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  search: 'M10.5 3.5a7 7 0 1 0 .01 0M15.8 15.8l5 5',
  play: 'M7 4.5L19.5 12 7 19.5Z',
  pause: 'M6.5 5H10V19H6.5ZM14 5H17.5V19H14Z',
  next: 'M4.5 5.5L14.5 12 4.5 18.5ZM18.5 5.5V18.5',
  prev: 'M19.5 5.5L9.5 12 19.5 18.5ZM5.5 5.5V18.5',
  queue: 'M3.5 6H20.5M3.5 12H12.5M3.5 18H12.5M17 10.5L21 14.5 17 18.5',
  back: 'M15 4.5L7.5 12 15 19.5',
  down: 'M5 8.5L12 15.5 19 8.5',
  close: 'M6 6L18 18M18 6L6 18',
  wave: 'M3 10.5V13.5M7.5 6.5V17.5M12 3.5V20.5M16.5 7.5V16.5M21 10.5V13.5',
  heart: 'M12 20.5L3.6 12.2C-.6 6.8 5.2 1.2 12 7.2C18.8 1.2 24.6 6.8 20.4 12.2Z',
  sliders: 'M4 7h9m4 0h3M4 17h3m4 0h9M15 4.5v5M9 14.5v5',
  plus: 'M12 5v14M5 12h14',
  chevron: 'M9.5 6.5L15 12l-5.5 5.5',
};
export function icon(k, solid = false) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="' +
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
  const topic = library[i];
  return topicPoster(topic.id, cls, topic.entries[0].cover);
}
export function topicPoster(id, cls, fallback = '') {
  const dark = posters[id];
  const light = postersLight[id];
  if (dark && light) {
    return (
      `<img class="${cls} poster-dark" alt="" loading="lazy" src="${dark}">` +
      `<img class="${cls} poster-light" alt="" loading="lazy" src="${light}">`
    );
  }
  const src = dark ?? fallback;
  return `<img class="${cls}" alt="" loading="lazy" src="${src}">`;
}
