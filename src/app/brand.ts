export const BRAND = {
  name: '概念电台',
  shortName: '概念电台',
  pageTitle: '概念电台 · 跨学科有声概念',
  album: '概念电台',
  tagline: '把陌生概念听成常识',
  description: '从生活里的小事出发，用一段声音讲清一个概念。',
  themeColorLight: '#F7F5F0',
  themeColorDark: '#060D0C',
  audioManifestPath: '/audio/manifest-v2.json',
  legacyAudioManifestPath: '/audio/manifest.json',
} as const;

export type BrandConfig = typeof BRAND;
