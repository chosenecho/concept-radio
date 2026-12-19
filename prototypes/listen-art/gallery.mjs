// node prototypes/listen-art/gallery.mjs  →  standalone, offline HTML under .vitest
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const ids = ['swing', 'ice', 'gym'];
const renderers = ids.map(id => {
  const source = file('../../src/listen-art/originals/draw/' + id + '.mjs');
  if (!source.includes('export function draw(') || /<\/script/i.test(source)) {
    throw Error('Expected standalone Canvas renderer in ' + id);
  }
  return '(() => {\n' + source.replace('export function draw(', 'function draw(') + '\nreturn draw;\n})()';
});
const page = file('page.html')
  .replace('<!--brand-->', () => file('../../public/listen.svg'))
  .replace('/*renderers*/', () => renderers.join(',\n'));
const root = fileURLToPath(new URL('../../.vitest/listen-art/', import.meta.url));
mkdirSync(root, { recursive: true });
const out = mkdtempSync(join(root, 'first-'));
writeFileSync(join(out, 'index.html'), page);
console.log(out);
