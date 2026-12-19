import { createHash } from 'node:crypto';
import type { CatalogInput } from '../../../src/episodes/catalog';

export const audio = new URL('./tone.mp3', import.meta.url);
// 100-second synthetic 440 Hz sine, mono 8 kHz, 8 kbps. No human recording.
const sha256 = '15c4b95d477134294930f57ac27f03c8689abe886421682e0297d12bbf9ce434';
const cues = Array.from({ length: 10 }, (_, i) => ({
  id: 'oc-' + String(i + 1).padStart(2, '0'), paragraph: Math.floor(i / 2),
  text: '样本第' + (i + 1) + '句。', start: i * 10, end: (i + 1) * 10,
}));
const episodeId = 'opportunity-cost';
const revision = 'fixture-v1';
export const input: CatalogInput = {
  schema: 1, version: 'fixture-single', scope: 'fixture', alternates: [],
  series: { id: 'daily-choices', title: '测试单篇', subtitle: '测试', summary: '测试',
    steps: [{ episodeId, revision, bridgeReason: '起点' }] },
  episodes: [{
    episodeId, revision, termId: 'econ-opportunity-cost', termIds: ['econ-opportunity-cost'],
    title: '机会成本', duration: 100, sha256, cues, titleMode: 'none',
    scriptSha256: createHash('sha256').update(cues.map(c => c.text).join('')).digest('hex'),
    audioUrl: '/episodes/' + episodeId + '.' + sha256.slice(0, 16) + '.mp3',
    deconstruct: ['测试阅读'], sources: [{ title: '测试来源', url: 'https://example.org/' }],
    approval: 'approved', quality: 'checked',
  }],
};
