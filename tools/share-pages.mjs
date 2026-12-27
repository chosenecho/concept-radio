import { readFileSync, existsSync } from 'node:fs';

const base = 'https://radio.chosenecho.dpdns.org';
export function sharePages({ topics, entries }) {
  const names = JSON.parse(readFileSync('src/app/share-cards.json', 'utf8'));
  const published = new Set([...topics,...entries].map(item => item.id));
  const pages = [];
  for (const [id, name] of Object.entries(names)) {
    if (!/^(radio|TP-\d{3}|CR-\d{4})$/.test(id)) throw new Error('Invalid share ID');
    for (const theme of ['light','dark']) {
      if (!existsSync(`public/share/${theme}/${id}.png`)) throw new Error('Missing share image ' + id);
    }
    if (!published.has(id)) continue;
    const title = name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;') + ' · 概念电台';
    pages.push({
      fileName: `share/${id}/index.html`,
      source: `<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="icon" href="/favicon.ico?v=a2-2" sizes="16x16 32x32 48x48">
<link rel="icon" href="/favicon.svg?v=a2-2" type="image/svg+xml" sizes="any">
<link rel="icon" href="/favicon-16.png?v=a2-2" type="image/png" sizes="16x16">
<meta property="og:title" content="${title}">
<meta property="og:type" content="website">
<meta property="og:url" content="${base}/share/${id}/">
<meta property="og:image" content="${base}/share/light/${id}.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
</head><body><a href="/?listen=${id}">${title}</a>
<script>location.replace('/?listen=${id}')</script></body></html>`,
    });
  }
  return pages;
}
