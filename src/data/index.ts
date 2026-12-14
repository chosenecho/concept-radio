import type { DisciplineId, DisciplineMeta, TermEntry } from '../types';
import { defineDisciplines } from './builder';
import { electricalTerms } from './electrical';
import { philosophyTerms } from './philosophy';
import { systemsTerms } from './systems';
import { economicsTerms } from './economics';
import { computingTerms } from './computing';
import { vibecodingTerms } from './vibecoding';
import { frontendTerms } from './frontend';
import { lawTerms } from './law';
import { psychologyTerms } from './psychology';
import { medicineTerms } from './medicine';
import { physicsTerms } from './physics';
import { mathTerms } from './math';
import { biologyTerms } from './biology';
import { chemistryTerms } from './chemistry';
import { mechanicsTerms } from './mechanics';
import { securityTerms } from './security';
import { sociologyTerms } from './sociology';
import { businessTerms } from './business';
import { designTerms } from './design';
import { geopoliticsTerms } from './geopolitics';

export const DISCIPLINE_CATEGORIES: DisciplineMeta['category'][] = [
  '工程与硬件',
  '数理与自然',
  '商业与法政',
  '人文与认知',
];

export const disciplines: DisciplineMeta[] = defineDisciplines([
  // === 6 科黄金 MVP 阵容排最前 ===
  ['electrical', '电工原理', '强电机制与控制逻辑', '工程与硬件', '#38bdf8', '从电压电流电阻出发，一路展开至交流相位、电磁变压器、保护防线与 PLC 闭环控制。'],
  ['philosophy', '哲学导论', '概念体系与思维框架', '人文与认知', '#a78bfa', '从本体论、认识论与理智直观出发，展开辩证法、符号学、存在主义、科学哲学与解构。'],
  ['systems', '系统控制论', '跨学科底层运动母语', '数理与自然', '#2dd4bf', '从存量流量、正负反馈出发，直击延迟振荡、涌现、相变、耗散结构、反脆弱与幂律网络。'],
  ['economics', '经济与金融', '激励博弈与信用周期', '商业与法政', '#fbbf24', '从机会成本与边际思维出发，穿透货币乘数、贴现估值、流动性陷阱、杠杆爆仓与明斯基时刻。'],
  ['psychology', '心理与博弈', '认知偏差与策略死局', '人文与认知', '#f472b6', '从双系统与确认偏误出发，展开损失厌恶、囚徒困境、纳什均衡、信息不对称与路径依赖。'],
  ['computing', '计算机与 AI', '数据流与智能算力骨架', '工程与硬件', '#60a5fa', '从逻辑门、栈堆、哈希缓存出发，一路贯通网络握手、分布式 CAP 到反向传播与 Transformer。'],
  ['vibecoding', 'Vibe Coding', 'AI 原生编程与 Agent 工程', '工程与硬件', '#00e5a0', '从氛围编程、上下文工程与规格驱动出发，直击 Agentic Loop、MCP、Skills、验证护栏与并行蜂群。'],
  ['frontend', '前端工程', '浏览器渲染、状态流与运行时', '工程与硬件', '#06b6d4', '从 DOM 渲染管线、盒模型与闭包原型出发，贯通虚拟 DOM、响应式追踪、微任务调度、SSR 水合、跨域与微前端。'],

  // === 其余 12 科全量扩展 ===
  ['physics', '现代物理', '时空拓扑与量子直觉', '数理与自然', '#818cf8', '从场与力线、对称守恒出发，直击熵增、相变、时空弯曲、量子叠加坍缩与测不准原理。'],
  ['math', '数学与拓扑', '空间变换与概率直觉', '数理与自然', '#38bdf8', '从导数梯度、向量正交、特征值出发，直觉吃透贝叶斯、厚尾、马尔可夫、拓扑同胚与流形。'],
  ['law', '法学逻辑', '权责切割与风险分配', '商业与法政', '#fb7185', '从法人面纱、要约物权出发，拆穿善意取得、表见代理、举证倒置、无罪推定与正当程序。'],
  ['medicine', '医学与生理', '人体生化反馈工程', '数理与自然', '#34d399', '从内环境稳态、动作电位、多巴胺回路出发，看懂免疫风暴、代偿失代偿、半衰期与循证医学。'],
  ['business', '商业与战略', '护城河与增长飞轮', '商业与法政', '#f59e0b', '从价值链与单位经济出发，吃透护城河、网络效应、双边市场冷启动、飞轮与颠覆式创新。'],
  ['mechanics', '机械与结构', '受力变形与流体传动', '工程与硬件', '#fb923c', '从应力应变、弯矩桁架出发，看懂齿轮扭矩、液压放大、共振疲劳、伯努利与卡诺效率。'],
  ['security', '密码与安全', '信任边界与攻防对抗', '工程与硬件', '#22d3ee', '从非对称加密、哈希雪崩、数字签名出发，拆穿中间人、注入攻击、零信任与零知识证明。'],
  ['chemistry', '化学与材料', '微观键合与宏观物性', '数理与自然', '#a3e635', '从电子云、化学键与氢键出发，打通催化活化能、吉布斯自由能、高分子交联与半导体掺杂。'],
  ['biology', '生物与进化', '生命算法与生态博弈', '数理与自然', '#4ade80', '从自然选择、中心法则与基因漂变出发，看透表观遗传、红皇后效应、生态位与群体免疫。'],
  ['sociology', '社会与组织', '群体结构与制度潜规则', '人文与认知', '#c084fc', '从科层铁笼、弱关系、拟剧论出发，拆解马太效应、康威定律、古德哈特定律与制度寻租。'],
  ['design', '美学与设计', '视听语法与交互直觉', '人文与认知', '#e879f9', '从格式塔完形、负空间与视觉层级出发，掌握可供性、防错设计、景深光影与蒙太奇剪辑。'],
  ['geopolitics', '地缘与历史', '空间博弈与大国周期', '商业与法政', '#f87171', '从海陆权、咽喉要道、均势外交出发，穿透安全困境、修昔底德陷阱、特里芬难题与帝国周期。'],
]);

export const allTerms: TermEntry[] = [
  ...electricalTerms,
  ...philosophyTerms,
  ...systemsTerms,
  ...economicsTerms,
  ...computingTerms,
  ...vibecodingTerms,
  ...frontendTerms,
  ...lawTerms,
  ...psychologyTerms,
  ...medicineTerms,
  ...physicsTerms,
  ...mathTerms,
  ...biologyTerms,
  ...chemistryTerms,
  ...mechanicsTerms,
  ...securityTerms,
  ...sociologyTerms,
  ...businessTerms,
  ...designTerms,
  ...geopoliticsTerms,
];

// === O(1) Pre-Indexed Lookups ===
const _disciplineById = new Map<DisciplineId, DisciplineMeta>();
for (let i = 0; i < disciplines.length; i++) {
  const meta = disciplines[i];
  _disciplineById.set(meta.id, meta);
}
export const disciplineByIdMap: ReadonlyMap<DisciplineId, DisciplineMeta> = _disciplineById;

const _termById = new Map<string, TermEntry>();
const _termsByDiscipline = new Map<DisciplineId, TermEntry[]>();
for (let i = 0; i < allTerms.length; i++) {
  const term = allTerms[i];
  _termById.set(term.id, term);
  let bucket = _termsByDiscipline.get(term.discipline);
  if (!bucket) {
    bucket = [];
    _termsByDiscipline.set(term.discipline, bucket);
  }
  bucket.push(term);
}

export const termByIdMap: ReadonlyMap<string, TermEntry> = _termById;
export const termsByDisciplineMap: ReadonlyMap<DisciplineId, readonly TermEntry[]> =
  _termsByDiscipline;

const EMPTY_TERMS: TermEntry[] = [];

export function getTermsByDiscipline(id: DisciplineId): TermEntry[] {
  return _termsByDiscipline.get(id) ?? EMPTY_TERMS;
}

export function getTermById(id: string): TermEntry | undefined {
  return _termById.get(id);
}

export function getDisciplineMeta(id: DisciplineId): DisciplineMeta | undefined {
  return _disciplineById.get(id);
}

// === Pre-Indexed Substring Search (Inverted Char/Bigram Index + Bounded Cache) ===
const searchBlobs: string[] = new Array(allTerms.length);
const charIndex = new Map<string, number[]>();
const bigramIndex = new Map<string, number[]>();

for (let i = 0; i < allTerms.length; i++) {
  const t = allTerms[i];
  const blob = `${t.term}\0${t.enTerm}\0${t.tagline}`.toLowerCase();
  searchBlobs[i] = blob;

  const seenChars = new Set<string>();
  const seenBigrams = new Set<string>();
  for (let k = 0; k < blob.length; k++) {
    const c = blob[k];
    if (c === '\0') continue;
    if (!seenChars.has(c)) {
      seenChars.add(c);
      let list = charIndex.get(c);
      if (!list) {
        list = [];
        charIndex.set(c, list);
      }
      list.push(i);
    }
    if (k + 1 < blob.length && blob[k + 1] !== '\0') {
      const bg = blob.slice(k, k + 2);
      if (!seenBigrams.has(bg)) {
        seenBigrams.add(bg);
        let list = bigramIndex.get(bg);
        if (!list) {
          list = [];
          bigramIndex.set(bg, list);
        }
        list.push(i);
      }
    }
  }
}

const SEARCH_CACHE_LIMIT = 128;
const searchCache = new Map<string, readonly TermEntry[]>();

function cacheSearchResult(key: string, value: readonly TermEntry[]): readonly TermEntry[] {
  if (searchCache.size >= SEARCH_CACHE_LIMIT) {
    const oldest = searchCache.keys().next().value;
    if (oldest !== undefined) searchCache.delete(oldest);
  }
  searchCache.set(key, value);
  return value;
}

export function searchTerms(query: string): readonly TermEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return allTerms;

  const cached = searchCache.get(q);
  if (cached) return cached;

  if (q.includes('\0')) return cacheSearchResult(q, EMPTY_TERMS);

  if (q.length === 1) {
    const indices = charIndex.get(q);
    if (!indices) return cacheSearchResult(q, EMPTY_TERMS);
    const out: TermEntry[] = new Array(indices.length);
    for (let i = 0; i < indices.length; i++) out[i] = allTerms[indices[i]];
    return cacheSearchResult(q, out);
  }

  let candidates = bigramIndex.get(q.slice(0, 2));
  if (!candidates) return cacheSearchResult(q, EMPTY_TERMS);

  if (q.length === 2) {
    const out: TermEntry[] = new Array(candidates.length);
    for (let i = 0; i < candidates.length; i++) out[i] = allTerms[candidates[i]];
    return cacheSearchResult(q, out);
  }

  // Pick the rarest bigram among start, middle, and end to minimize scans
  const endCandidates = bigramIndex.get(q.slice(q.length - 2));
  if (!endCandidates) return cacheSearchResult(q, EMPTY_TERMS);
  if (endCandidates.length < candidates.length) candidates = endCandidates;

  if (q.length >= 4) {
    const mid = q.length >> 1;
    const midCandidates = bigramIndex.get(q.slice(mid - 1, mid + 1));
    if (!midCandidates) return cacheSearchResult(q, EMPTY_TERMS);
    if (midCandidates.length < candidates.length) candidates = midCandidates;
  }

  const out: TermEntry[] = [];
  for (let i = 0; i < candidates.length; i++) {
    const idx = candidates[i];
    if (searchBlobs[idx].includes(q)) {
      out.push(allTerms[idx]);
    }
  }
  return cacheSearchResult(q, out);
}

// === O(M) Single-Pass Mastery Aggregators ===
export function countMasteredByDiscipline(
  masteredIds: readonly string[],
): ReadonlyMap<DisciplineId, number> {
  const counts = new Map<DisciplineId, number>();
  const seen = new Set<string>();
  for (let i = 0; i < masteredIds.length; i++) {
    const id = masteredIds[i];
    if (seen.has(id)) continue;
    seen.add(id);
    const term = _termById.get(id);
    if (term) {
      counts.set(term.discipline, (counts.get(term.discipline) ?? 0) + 1);
    }
  }
  return counts;
}

export function countMasteredByCategory(
  masteredIds: readonly string[],
): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  const seen = new Set<string>();
  for (let i = 0; i < masteredIds.length; i++) {
    const id = masteredIds[i];
    if (seen.has(id)) continue;
    seen.add(id);
    const term = _termById.get(id);
    if (term) {
      const meta = _disciplineById.get(term.discipline);
      if (meta) {
        counts.set(meta.category, (counts.get(meta.category) ?? 0) + 1);
      }
    }
  }
  return counts;
}
