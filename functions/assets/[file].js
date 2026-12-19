// Pages may ignore a single byte range and return the complete MP3.
// Keep native 206 responses intact. Each current clip is under 1.2 MB.
export async function onRequest({ request, next }) {
  const response = await next();
  if (
    !new URL(request.url).pathname.endsWith('.mp3') ||
    response.status !== 200 ||
    !response.headers.get('content-type')?.startsWith('audio/mpeg')
  ) return response;

  const headers = new Headers(response.headers);
  headers.set('Accept-Ranges', 'bytes');
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('range') || '');
  const validator = request.headers.get('if-range');
  if (
    request.method !== 'GET' || !range || (!range[1] && !range[2]) ||
    (validator && validator !== headers.get('etag') && validator !== headers.get('last-modified'))
  ) return new Response(response.body, { headers });

  const bytes = await response.arrayBuffer();
  const size = bytes.byteLength;
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': 'bytes */' + size, 'Cache-Control': 'no-store' },
    });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(new Uint8Array(bytes, start, end - start + 1), { status: 206, headers });
}
