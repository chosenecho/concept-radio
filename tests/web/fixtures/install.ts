import { vi } from 'vitest';

// Only replace the data sources. Leave indexing, lookup, validation and playback intact.
vi.mock('../../../src/data/content', () => import('./library'));
vi.mock('../../../src/data/terms', () => import('./library'));
vi.mock('../../../src/data/audioTimings', () => import('./library'));

vi.mock('../../../src/data/recording-titles.json', async () => {
  const { recorded } = await import('./library');
  return { default: Object.fromEntries(recorded.map(t => [t.id, 'embedded'])) };
});
