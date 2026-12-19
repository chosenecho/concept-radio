import type { DisciplineId } from '../types';

export type HorizonThemeId =
  | 'emerald-nocturne'
  | 'aurora-slate'
  | 'glacier-violet'
  | 'keynote-solar'
  | 'wonder-horizon'
  | 'velvet-eclipse'
  | 'kyoto-dusk'
  | 'copper-mirage'
  | 'titanium-mist';

export type ThemePreference = 'auto' | HorizonThemeId;

export interface HorizonTheme {
  id: HorizonThemeId;
  code: string;
  name: string;
  enName: string;
  tagline: string;
  base: string;
  light: string;
  mid: string;
  deep: string;
}

export const THEME_STORAGE_KEY = 'concept-radio-horizon-theme-v1';

export const HORIZON_THEMES: readonly HorizonTheme[] = [
  {
    id: 'emerald-nocturne',
    code: '09/10',
    name: '翡翠夜曲',
    enName: 'Emerald Nocturne',
    tagline: '深松月露 · 孔雀青',
    base: '#060D0C',
    light: '#D4EAE0',
    mid: '#2E7D6B',
    deep: '#18364A',
  },
  {
    id: 'aurora-slate',
    code: '04/10',
    name: '极光青岩',
    enName: 'Aurora Slate',
    tagline: '极夜冰青 · 午夜蓝',
    base: '#060B10',
    light: '#BBE9F4',
    mid: '#2B8B84',
    deep: '#243D78',
  },
  {
    id: 'glacier-violet',
    code: '07/10',
    name: '冰川鸢尾',
    enName: 'Glacier Violet',
    tagline: '霜银薄雾 · 烟熏鸢尾',
    base: '#080912',
    light: '#DDE4F4',
    mid: '#7C6EB8',
    deep: '#2A436E',
  },
  {
    id: 'keynote-solar',
    code: '02/10',
    name: '曜金破晓',
    enName: 'Keynote Solar',
    tagline: '黑曜晨光 · 熔金琥珀',
    base: '#08080B',
    light: '#F4D5A6',
    mid: '#D6652E',
    deep: '#212D52',
  },
  {
    id: 'wonder-horizon',
    code: '01/10',
    name: '幻彩暮色',
    enName: 'Wonder Horizon',
    tagline: '丝绒夜幕 · 虹彩晚霞',
    base: '#0D0614',
    light: '#D7B7A6',
    mid: '#C64A9E',
    deep: '#4F6A7E',
  },
  {
    id: 'velvet-eclipse',
    code: '03/10',
    name: '丝绒日蚀',
    enName: 'Velvet Eclipse',
    tagline: '古董香槟 · 烟熏宝石红',
    base: '#0A070A',
    light: '#CFA06A',
    mid: '#9A2E4B',
    deep: '#3E254D',
  },
  {
    id: 'kyoto-dusk',
    code: '06/10',
    name: '京都暮霭',
    enName: 'Kyoto Dusk',
    tagline: '古寺暖灯 · 青瓷薄暮',
    base: '#0A0D0E',
    light: '#E8D5B8',
    mid: '#5B8A85',
    deep: '#273852',
  },
  {
    id: 'copper-mirage',
    code: '08/10',
    name: '幻铜暖沙',
    enName: 'Copper Mirage',
    tagline: '拉丝暖沙 · 炽铜余晖',
    base: '#0B0807',
    light: '#EDD4BA',
    mid: '#B5633A',
    deep: '#472B24',
  },
  {
    id: 'titanium-mist',
    code: '10/10',
    name: '液态钛雾',
    enName: 'Titanium Mist',
    tagline: '液态铂光 · 纯粹黑曜',
    base: '#07080A',
    light: '#E6E4DF',
    mid: '#8E8B86',
    deep: '#3A4654',
  },
] as const;

export const HORIZON_THEME_MAP: ReadonlyMap<HorizonThemeId, HorizonTheme> = new Map(
  HORIZON_THEMES.map((t) => [t.id, t])
);

export const DISCIPLINE_HORIZON_MAP: Readonly<Record<DisciplineId, HorizonThemeId>> = {
  // 翡翠夜曲 — 生命、系统与 AI 原生生态
  systems: 'emerald-nocturne',
  biology: 'emerald-nocturne',
  medicine: 'emerald-nocturne',
  vibecoding: 'emerald-nocturne',
  backend: 'emerald-nocturne',
  // 极光青岩 — 电力、前端与安全精密工程
  electrical: 'aurora-slate',
  frontend: 'aurora-slate',
  security: 'aurora-slate',
  // 冰川鸢尾 — 哲学与现代物理的深邃思辨
  philosophy: 'glacier-violet',
  physics: 'glacier-violet',
  algorithms: 'glacier-violet',
  // 曜金破晓 — 经济与商业的周期与价值
  economics: 'keynote-solar',
  business: 'keynote-solar',
  // 幻彩暮色 — 美学设计与心理博弈的感性光晕
  design: 'wonder-horizon',
  psychology: 'wonder-horizon',
  // 丝绒日蚀 — 法学与地缘历史的庄重剧场
  law: 'velvet-eclipse',
  geopolitics: 'velvet-eclipse',
  // 京都暮霭 — 社会组织与化学材料的温润矿彩
  sociology: 'kyoto-dusk',
  chemistry: 'kyoto-dusk',
  // 幻铜暖沙 — 机械结构的工业金属与热力
  mechanics: 'copper-mirage',
  swe: 'copper-mirage',
  // 液态钛雾 — 计算机与数学的极简理性
  computing: 'titanium-mist',
  'cs-systems': 'titanium-mist',
  math: 'titanium-mist',
};

export function parseThemePreference(raw: unknown): ThemePreference {
  if (raw === 'auto') return 'auto';
  if (typeof raw === 'string' && HORIZON_THEME_MAP.has(raw as HorizonThemeId)) {
    return raw as HorizonThemeId;
  }
  return 'auto';
}

export function resolveHorizonTheme(pref: ThemePreference, disciplineId: DisciplineId): HorizonTheme {
  const id = pref === 'auto' ? (DISCIPLINE_HORIZON_MAP[disciplineId] ?? 'emerald-nocturne') : pref;
  return HORIZON_THEME_MAP.get(id) ?? HORIZON_THEMES[0];
}
