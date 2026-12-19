declare module 'virtual:radio' {
  type Voice = {
    voice: string;
    url: string;
    duration: number;
    lines: { text: string; start: number; end: number }[];
  };
  export const groups: {
    id: string;
    name: string;
    category: string;
    entries: string[];
  }[];
  export const items: Record<
    string,
    {
      id: string;
      term: string;
      scriptSha256: string;
      cover: string;
      voices: Voice[];
    }
  >;
  export const scenes: Record<
    string,
    () => Promise<import('./illustrations/progress').Scene>
  >;
}
