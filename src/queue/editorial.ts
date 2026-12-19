import { series as EDITORIAL_SERIES } from '../data/content';
import { allTerms } from '../data';
import { approvedSeries, getEpisode } from '../episodes';
import type { EditorialSeries, QueueSourceId } from './types';

export const DEFAULT_EDITORIAL_SERIES_ID = EDITORIAL_SERIES[0]?.id ?? approvedSeries.id;
export const DEFAULT_QUEUE_SOURCE_ID: QueueSourceId =
  !EDITORIAL_SERIES.length && !approvedSeries.steps.length && allTerms.length
    ? `disc:${allTerms[0].discipline}` : `series:${DEFAULT_EDITORIAL_SERIES_ID}`;

export { EDITORIAL_SERIES };

// This preview ends with the last approved episode. It does not join the
// automatic rotation of legacy series.
export const LISTENING_SERIES: EditorialSeries = {
  ...approvedSeries,
  estimatedMinutes: Math.ceil(approvedSeries.steps.reduce(
    (seconds, step) => seconds + getEpisode(step.episodeId)!.duration, 0,
  ) / 60),
  audioProfile: 'all-recorded',
};
const _editorialSeriesById = new Map<string, EditorialSeries>([[LISTENING_SERIES.id, LISTENING_SERIES]]);
for (let i = 0; i < EDITORIAL_SERIES.length; i++) {
  const series = EDITORIAL_SERIES[i];
  if (_editorialSeriesById.has(series.id)) throw new Error('Duplicate series ID: ' + series.id);
  _editorialSeriesById.set(series.id, series);
}

export const editorialSeriesByIdMap: ReadonlyMap<string, EditorialSeries> = _editorialSeriesById;

export function getEditorialSeries(id: string): EditorialSeries | undefined {
  return _editorialSeriesById.get(id);
}

export function getNextEditorialSeries(
  currentId: string,
  preferRecordedOnly = false,
): EditorialSeries | undefined {
  const total = EDITORIAL_SERIES.length;
  if (total === 0) return undefined;

  const currentIndex = EDITORIAL_SERIES.findIndex((s) => s.id === currentId);
  if (currentIndex === -1) {
    for (let i = 0; i < total; i++) {
      const candidate = EDITORIAL_SERIES[i];
      if (!preferRecordedOnly || candidate.audioProfile === 'all-recorded') {
        return candidate;
      }
    }
    return undefined;
  }

  for (let offset = 1; offset < total; offset++) {
    const candidate = EDITORIAL_SERIES[(currentIndex + offset) % total];
    if (!preferRecordedOnly || candidate.audioProfile === 'all-recorded') {
      return candidate;
    }
  }
  return undefined;
}
