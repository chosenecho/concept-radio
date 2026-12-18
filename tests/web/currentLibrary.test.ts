import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { allTerms, getTermById, searchTerms } from '../../src/data';
import { series } from '../../src/data/content';
import { conceptScenes } from '../../src/components/conceptScenes';
import { illustrationFor } from '../../src/listen-art';
import { getTermAudioAvailability } from '../../src/playback/audioAvailability';

const catalog = JSON.parse(readFileSync('content/scripts/index.json', 'utf8'));

it('ships the reviewed texts in topic order and keeps the whole library searchable', () => {
  expect(allTerms).toHaveLength(catalog.totalEpisodes);
  expect(series).toHaveLength(catalog.totalTopics);
  expect(series.map(s => s.steps.map(step => step.termId.toUpperCase())))
    .toEqual(catalog.topics.map(topic => topic.episodeIds));
  for (const entry of catalog.episodes) {
    const term = getTermById(entry.termId)!;
    expect(term.term).toBe(entry.title);
    expect(term.stages.map(stage => stage.spoken).join('')).toBe(entry.text);
    expect(readFileSync('content/scripts/episodes/' + term.enTerm + '.txt', 'utf8').trim()).toBe(entry.text);
    expect(searchTerms(term.enTerm)).toContain(term);
  }
});

it('loads concept artwork alongside recorded audio', async () => {
  expect(conceptScenes('cr-102')).toContain('nash-equilibrium');
  expect(conceptScenes('cr-080')).toContain('leverage-liquidation');
  expect(getTermAudioAvailability(getTermById('cr-003')!)).toBe('recorded');
  for (const term of allTerms) {
    for (const id of conceptScenes(term.id)) {
      const scene = await illustrationFor(id)!();
      expect(typeof scene.draw, id).toBe('function');
      expect(scene.alt, id).toBeTruthy();
    }
  }
});

