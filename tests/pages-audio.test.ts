import { expect, it } from 'vitest';
import { onRequest } from '../functions/assets/[file].js';

function serve(range: string, status = 200, validator = '') {
  return onRequest({
    request: new Request('https://example.org/assets/clip.mp3', {
      headers: { range, 'if-range': validator },
    }),
    next: async () => new Response('0123456789', {
      status, headers: { 'Content-Type': 'audio/mpeg', ETag: '"v1"' },
    }),
  });
}
it.each([
  ['2-4', '234', '2-4'], ['6-', '6789', '6-9'], ['-3', '789', '7-9'],
  ['8-200', '89', '8-9'], ['0-', '0123456789', '0-9'],
])('serves MP3 bytes %s', async (range, expected, actual) => {
  const r = await serve('bytes=' + range);
  expect(r.status).toBe(206);
  expect(r.headers.get('Content-Range')).toBe('bytes ' + actual + '/10');
  expect(r.headers.get('Content-Length')).toBe(String(expected.length));
  expect(await r.text()).toBe(expected);
});
it('rejects unavailable ranges and respects native responses and validators', async () => {
  expect((await serve('bytes=10-')).status).toBe(416);
  expect((await serve('bytes=-0')).status).toBe(416);
  expect((await serve('')).headers.get('Accept-Ranges')).toBe('bytes');
  expect(await (await serve('bytes=2-4', 206)).text()).toBe('0123456789');
  expect((await serve('bytes=2-4', 200, '"old"')).status).toBe(200);
});
