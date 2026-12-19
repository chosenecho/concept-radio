export type SentenceSpan = readonly [start: number, end: number];
export const AUDIO_STAGE_STARTS: Record<string, number[]> = {};
export const AUDIO_SENTENCE_TIMINGS: Record<string, readonly (readonly SentenceSpan[])[]> = {};
