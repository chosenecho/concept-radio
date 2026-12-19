import catalog from '../../content/catalog.json';
import recordings from '../../content/qwen.json';
export const tracksFor = (id: string) =>
  recordings[id as keyof typeof recordings] ?? [];
export { default as legacy } from '../../content/legacy.json';

const scripts = import.meta.glob<string>('../../content/scripts/CR-*.txt', {
  eager: true,
  query: '?raw',
  import: 'default',
});
export const terms = catalog.episodes.map(
  ({ id, termId, title, discipline, stageLengths }) => {
    const chars = Array.from(
      scripts['../../content/scripts/' + id + '.txt'].trim(),
    );
    let offset = 0;
    const stages = stageLengths.map((length) => {
      const spoken = chars.slice(offset, offset + length).join('');
      offset += length;
      return { spoken };
    });
    if (offset !== chars.length) throw new Error('稿件分段长度不符 ' + id);
    return { id: termId, term: title, discipline, stages };
  },
);

const groups: Record<string, number> = {
  工程与硬件: 1,
  数理与自然: 2,
  商业与法政: 3,
  人文与认知: 4,
};
export const topics = catalog.disciplines
  .map((topic) => ({
    id: topic.id,
    name: topic.name,
    group: groups[topic.category],
    entries: terms
      .filter((t) => t.discipline === topic.id)
      .map((t) => {
        const voices = tracksFor(t.id).map((track) => {
          let cursor = 0,
            last = 0;
          const lines = t.stages.flatMap((stage, i) => {
            const chars = Array.from(stage.spoken);
            return track.ends[i].map((end) => {
              const text = chars.splice(0, track.lengths[cursor++]).join('');
              const line = { text, start: last, end };
              last = end;
              return line;
            });
          });
          return {
            voice: track.voice,
            url: track.audioUrl,
            lines,
            duration: last,
          };
        });
        return { id: t.id, term: t.term, ...voices[0], voices };
      }),
  }))
  .filter((t) => t.entries.length);
