import type { DisciplineId, DisciplineMeta, TermEntry } from '../types';
import { electricalTerms } from './electrical';
import { philosophyTerms } from './philosophy';
import { systemsTerms } from './systems';
import { economicsTerms } from './economics';
import { computingTerms } from './computing';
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
import { vibecodingTerms } from './vibecoding';

export const DISCIPLINE_CATEGORIES: DisciplineMeta['category'][] = [
  '工程与硬件',
  '数理与自然',
  '商业与法政',
  '人文与认知',
];

export const disciplines: DisciplineMeta[] = [
  // === 6 科黄金 MVP 阵容排最前 ===
  {
    id: 'electrical',
    name: '电工原理',
    subtitle: '强电机制与控制逻辑',
    category: '工程与硬件',
    accent: '#38bdf8',
    description: '从电压电流电阻出发，一路展开至交流相位、电磁变压器、保护防线与 PLC 闭环控制。',
  },
  {
    id: 'philosophy',
    name: '哲学导论',
    subtitle: '概念体系与思维框架',
    category: '人文与认知',
    accent: '#a78bfa',
    description: '从本体论、认识论与理智直观出发，展开辩证法、符号学、存在主义、科学哲学与解构。',
  },
  {
    id: 'systems',
    name: '系统控制论',
    subtitle: '跨学科底层运动母语',
    category: '数理与自然',
    accent: '#2dd4bf',
    description: '从存量流量、正负反馈出发，直击延迟振荡、涌现、相变、耗散结构、反脆弱与幂律网络。',
  },
  {
    id: 'economics',
    name: '经济与金融',
    subtitle: '激励博弈与信用周期',
    category: '商业与法政',
    accent: '#fbbf24',
    description: '从机会成本与边际思维出发，穿透货币乘数、贴现估值、流动性陷阱、杠杆爆仓与明斯基时刻。',
  },
  {
    id: 'psychology',
    name: '心理与博弈',
    subtitle: '认知偏差与策略死局',
    category: '人文与认知',
    accent: '#f472b6',
    description: '从双系统与确认偏误出发，展开损失厌恶、囚徒困境、纳什均衡、信息不对称与路径依赖。',
  },
  {
    id: 'computing',
    name: '计算机与 AI',
    subtitle: '数据流与智能算力骨架',
    category: '工程与硬件',
    accent: '#60a5fa',
    description: '从逻辑门、栈堆、哈希缓存出发，一路贯通网络握手、分布式 CAP 到反向传播与 Transformer。',
  },
  {
    id: 'vibecoding',
    name: 'Vibe Coding',
    subtitle: 'AI 原生编程与 Agent 工程',
    category: '工程与硬件',
    accent: '#00e5a0',
    description: '从氛围编程、上下文工程与规格驱动出发，直击 Agentic Loop、MCP、Skills、验证护栏与并行蜂群。',
  },

  // === 其余 12 科全量扩展 ===
  {
    id: 'physics',
    name: '现代物理',
    subtitle: '时空拓扑与量子直觉',
    category: '数理与自然',
    accent: '#818cf8',
    description: '从场与力线、对称守恒出发，直击熵增、相变、时空弯曲、量子叠加坍缩与测不准原理。',
  },
  {
    id: 'math',
    name: '数学与拓扑',
    subtitle: '空间变换与概率直觉',
    category: '数理与自然',
    accent: '#38bdf8',
    description: '从导数梯度、向量正交、特征值出发，直觉吃透贝叶斯、厚尾、马尔可夫、拓扑同胚与流形。',
  },
  {
    id: 'law',
    name: '法学逻辑',
    subtitle: '权责切割与风险分配',
    category: '商业与法政',
    accent: '#fb7185',
    description: '从法人面纱、要约物权出发，拆穿善意取得、表见代理、举证倒置、无罪推定与正当程序。',
  },
  {
    id: 'medicine',
    name: '医学与生理',
    subtitle: '人体生化反馈工程',
    category: '数理与自然',
    accent: '#34d399',
    description: '从内环境稳态、动作电位、多巴胺回路出发，看懂免疫风暴、代偿失代偿、半衰期与循证医学。',
  },
  {
    id: 'business',
    name: '商业与战略',
    subtitle: '护城河与增长飞轮',
    category: '商业与法政',
    accent: '#f59e0b',
    description: '从价值链与单位经济出发，吃透护城河、网络效应、双边市场冷启动、飞轮与颠覆式创新。',
  },
  {
    id: 'mechanics',
    name: '机械与结构',
    subtitle: '受力变形与流体传动',
    category: '工程与硬件',
    accent: '#fb923c',
    description: '从应力应变、弯矩桁架出发，看懂齿轮扭矩、液压放大、共振疲劳、伯努利与卡诺效率。',
  },
  {
    id: 'security',
    name: '密码与安全',
    subtitle: '信任边界与攻防对抗',
    category: '工程与硬件',
    accent: '#22d3ee',
    description: '从非对称加密、哈希雪崩、数字签名出发，拆穿中间人、注入攻击、零信任与零知识证明。',
  },
  {
    id: 'chemistry',
    name: '化学与材料',
    subtitle: '微观键合与宏观物性',
    category: '数理与自然',
    accent: '#a3e635',
    description: '从电子云、化学键与氢键出发，打通催化活化能、吉布斯自由能、高分子交联与半导体掺杂。',
  },
  {
    id: 'biology',
    name: '生物与进化',
    subtitle: '生命算法与生态博弈',
    category: '数理与自然',
    accent: '#4ade80',
    description: '从自然选择、中心法则与基因漂变出发，看透表观遗传、红皇后效应、生态位与群体免疫。',
  },
  {
    id: 'sociology',
    name: '社会与组织',
    subtitle: '群体结构与制度潜规则',
    category: '人文与认知',
    accent: '#c084fc',
    description: '从科层铁笼、弱关系、拟剧论出发，拆解马太效应、康威定律、古德哈特定律与制度寻租。',
  },
  {
    id: 'design',
    name: '美学与设计',
    subtitle: '视听语法与交互直觉',
    category: '人文与认知',
    accent: '#e879f9',
    description: '从格式塔完形、负空间与视觉层级出发，掌握可供性、防错设计、景深光影与蒙太奇剪辑。',
  },
  {
    id: 'geopolitics',
    name: '地缘与历史',
    subtitle: '空间博弈与大国周期',
    category: '商业与法政',
    accent: '#f87171',
    description: '从海陆权、咽喉要道、均势外交出发，穿透安全困境、修昔底德陷阱、特里芬难题与帝国周期。',
  },
];

export const allTerms: TermEntry[] = [
  ...electricalTerms,
  ...philosophyTerms,
  ...systemsTerms,
  ...economicsTerms,
  ...computingTerms,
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
  ...vibecodingTerms,
];

export function getTermsByDiscipline(id: DisciplineId): TermEntry[] {
  return allTerms.filter((t) => t.discipline === id);
}

export function getTermById(id: string): TermEntry | undefined {
  return allTerms.find((t) => t.id === id);
}
