import { groups, items } from 'virtual:radio';

export const categories = [...new Set(groups.map((g) => g.category))];
export const topics = groups.map((g) => ({
  id: g.id,
  name: g.name,
  group: categories.indexOf(g.category) + 1,
  entries: g.entries.map((id) => ({ ...items[id], ...items[id].voices[0] })),
}));
