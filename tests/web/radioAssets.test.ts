import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import catalog from '../../src/radio-catalog.json';
import { tracksFor } from '../../src/data/recordings';
import { conceptScenes } from '../../src/components/conceptScenes';
import manifest from '../../public/audio/manifest-v2.json';

it('binds the mobile catalog to reviewed scripts, images and exact audio bytes', () => {
  const files: string[] = [];
  const missingScenes: string[] = [];
  for (const term of catalog.allTerms) {
    const script = readFileSync('content/scripts/episodes/' + term.id.toUpperCase() + '.txt', 'utf8').trim();
    expect(term.stages.map(stage => stage.spoken).join(''), term.id).toBe(script);
    expect(readFileSync('public/stills/' + term.id + '.png').subarray(1, 4).toString()).toBe('PNG');
    if (!conceptScenes(term.id).length) missingScenes.push(term.id);
    for (const track of tracksFor(term.id)) {
      files.push(track.audioUrl);
      const bytes = readFileSync('public' + track.audioUrl);
      expect(createHash('sha256').update(bytes).digest('hex'), track.audioUrl).toBe(track.sha256);
    }
  }
  expect(files.sort()).toEqual([...manifest.files].sort());
  expect(missingScenes).toEqual([]);
});
