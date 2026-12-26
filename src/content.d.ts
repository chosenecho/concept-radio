declare module 'virtual:radio' {
  export const readingCount: number;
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
      darkCover?: string;
      alt: string;
      voices: Voice[];
    }
  >;
}
