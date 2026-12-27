import { topics as library } from './catalog';
import { symbol } from './symbols';
import { posters, postersLight } from './posters';
import brand from '../assets/brand/mark-inline.svg?raw';

const icons = import.meta.glob('../assets/ui/inline/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function icon(k, solid = false) {
  const name = k === 'heart' && solid ? 'saved' : k;
  const svg = name === 'brand' ? brand : icons[`../assets/ui/inline/${name}.svg`];
  return svg.replace('<svg ', '<svg aria-hidden="true" ');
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
