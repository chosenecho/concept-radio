import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Read-only local views. Do not expose .local, introduce catalogue references,
// or require the other production team's files to exist.
export function installPreview(server, root) {
  server.middlewares.use((req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const match = /^\/preview\/(audio|illustration)\/(CR-\d{4})\/?$/.exec(
      url.pathname,
    );
    if (!match) return next();
    const [, kind, id] = match;
    const base = join(root, 'concepts');
    const folders = readdirSync(base).filter((f) => f.startsWith(id + '-'));
    const folder = folders[0];
    res.setHeader('Cache-Control', 'no-store');
    if (folders.length !== 1) {
      res.statusCode = folders.length ? 409 : 404;
      res.setHeader('Content-Type', 'text/plain;charset=utf-8');
      res.end(folders.length ? '编号重复' : '找不到该概念目录');
      return;
    }
    const candidates = kind === 'audio' ? ['male.mp3', 'female.mp3'] : ['cover.png', 'cover-dark.png'];
    const altPath = join(base, folder, kind, 'alt.txt');
    const alt = kind === 'illustration' && existsSync(altPath)
      ? readFileSync(altPath, 'utf8').trim()
      : '';
    const files = Object.fromEntries(
      candidates
        .filter((f) => existsSync(join(base, folder, kind, f)))
        .map((f) => [
          f,
          '/content/concepts/' +
            encodeURIComponent(folder) +
            '/' +
            kind +
            '/' +
            f,
        ]),
    );
    const page = readFileSync(
      new URL('./preview.html', import.meta.url),
      'utf8',
    );
    res.setHeader('Content-Type', 'text/html;charset=utf-8');
    res.end(
      page.replace('__PREVIEW__', () =>
        JSON.stringify({ folder, kind, files, alt }).replaceAll('<', '\\u003c'),
      ),
    );
  });
}
