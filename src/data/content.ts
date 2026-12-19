import type { DisciplineMeta } from '../types';
import type { EditorialSeries } from '../queue/types';
import type { LessonExtension } from '../lessons/types';

export const disciplines: DisciplineMeta[] = [
  {
    "id": "vibecoding",
    "name": "Vibe Coding 与智能体",
    "subtitle": "AI 工程与多代理协作",
    "category": "工程与硬件",
    "accent": "#6366f1",
    "description": "围绕提示词工程、上下文治理与多智能体协作的现代软件现场。"
  },
  {
    "id": "systems",
    "name": "系统与控制工程",
    "subtitle": "工程韧性与自动化反馈",
    "category": "工程与硬件",
    "accent": "#0ea5e9",
    "description": "从负反馈、滞后振荡到冗余容错，理解复杂系统如何保持稳定。"
  },
  {
    "id": "cs-systems",
    "name": "计算机系统底层",
    "subtitle": "操作系统与网络协议",
    "category": "工程与硬件",
    "accent": "#2563eb",
    "description": "拆解进程、缓存、协议与分布式通信的底层运行机制。"
  },
  {
    "id": "computing",
    "name": "大模型原理",
    "subtitle": "深度学习与生成式架构",
    "category": "工程与硬件",
    "accent": "#4f46e5",
    "description": "透视注意力机制、训练对齐与推理采样背后的核心原理。"
  },
  {
    "id": "algorithms",
    "name": "信息与算法思维",
    "subtitle": "信息论、微积分与计算",
    "category": "工程与硬件",
    "accent": "#0891b2",
    "description": "用熵、复杂度与优化视角看懂信息压缩与算法取舍。"
  },
  {
    "id": "security",
    "name": "密码与信息安全",
    "subtitle": "加密、签名与纵深防御",
    "category": "工程与硬件",
    "accent": "#dc2626",
    "description": "理解公私钥体系、零信任架构与攻防边界。"
  },
  {
    "id": "electrical",
    "name": "电磁与波动光学",
    "subtitle": "电路、电磁场与光波",
    "category": "工程与硬件",
    "accent": "#f59e0b",
    "description": "从电磁感应、交直流到干涉衍射与偏振光的物理脉络。"
  },
  {
    "id": "mechanics",
    "name": "力学与流体热力学",
    "subtitle": "经典力学、热与流动",
    "category": "数理与自然",
    "accent": "#ea580c",
    "description": "从牛顿运动、共振阻尼到熵增与流体边界层的直觉模型。"
  },
  {
    "id": "physics",
    "name": "现代物理与地球天文",
    "subtitle": "量子、相对论、气候与宇宙",
    "category": "数理与自然",
    "accent": "#7c3aed",
    "description": "横跨微观量子、宇宙演化与地球气候系统的底层规律。"
  },
  {
    "id": "math",
    "name": "数学与因果统计",
    "subtitle": "概率直觉与实证推断",
    "category": "数理与自然",
    "accent": "#0d9488",
    "description": "识破统计陷阱，建立概率更新与因果推断的日常思维尺。"
  },
  {
    "id": "chemistry",
    "name": "化学与材料世界",
    "subtitle": "分子结构与相变反应",
    "category": "数理与自然",
    "accent": "#059669",
    "description": "从化学键、催化平衡到高分子与半导体材料的结构特性。"
  },
  {
    "id": "biology",
    "name": "生命、神经与生态",
    "subtitle": "演化机制、大脑与食物网",
    "category": "数理与自然",
    "accent": "#16a34a",
    "description": "贯通自然选择、神经可塑性与生态系统能量循环。"
  },
  {
    "id": "medicine",
    "name": "医学与公共卫生",
    "subtitle": "循证试验与群体防护",
    "category": "数理与自然",
    "accent": "#e11d48",
    "description": "看懂双盲试验、免疫记忆、耐药筛选与筛查指标权衡。"
  },
  {
    "id": "economics",
    "name": "经济、金融与博弈",
    "subtitle": "激励机制与策略均衡",
    "category": "商业与法政",
    "accent": "#d97706",
    "description": "拆解市场定价、金融周期与博弈均衡背后的互动逻辑。"
  },
  {
    "id": "business",
    "name": "组织与管理学",
    "subtitle": "科层协作与创新演进",
    "category": "商业与法政",
    "accent": "#b45309",
    "description": "剖析晋升错配、委托代理、沟通半径与企业转型难题。"
  },
  {
    "id": "law",
    "name": "法学与制度逻辑",
    "subtitle": "权责边界与程序正义",
    "category": "商业与法政",
    "accent": "#475569",
    "description": "理解举证责任、契约善意与现代法治的程序底座。"
  },
  {
    "id": "philosophy",
    "name": "哲学与思想源流",
    "subtitle": "认识论、伦理与科学哲学",
    "category": "人文与认知",
    "accent": "#9333ea",
    "description": "从古希腊源头、近现代转向到伦理与科学方法论的核心追问。"
  },
  {
    "id": "psychology",
    "name": "心理与群体认知",
    "subtitle": "认知偏差与媒介传播",
    "category": "人文与认知",
    "accent": "#ec4899",
    "description": "辨识记忆错觉、情绪机制与群体传播中的隐形规律。"
  },
  {
    "id": "sociology",
    "name": "社会、语言与历史",
    "subtitle": "城市治理、符号与制度变迁",
    "category": "人文与认知",
    "accent": "#be185d",
    "description": "透过关系网络、叙事符号与历史方法读懂人类社会结构。"
  },
  {
    "id": "design",
    "name": "建筑、声学与影像",
    "subtitle": "空间设计、音乐与剪辑语法",
    "category": "人文与认知",
    "accent": "#0284c7",
    "description": "探索空间尺度、声波泛音与电影蒙太奇背后的感知工艺。"
  }
];

export const series: readonly EditorialSeries[] = [
  {
    "id": "topic-01",
    "title": "专题 1 · 哲学的转向与流派",
    "subtitle": "共 10 篇独立短篇口播",
    "summary": "观念论、经验论与唯理论、休谟问题：事实推不出应该、忒修斯之船、奥卡姆剃刀、现象学、存在主义、分析哲学、后现代哲学、实用主义",
    "estimatedMinutes": 10,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-014",
        "bridgeReason": "专题 1 第 1 集：观念论"
      },
      {
        "termId": "cr-015",
        "bridgeReason": "专题 1 第 2 集：经验论与唯理论"
      },
      {
        "termId": "cr-004",
        "bridgeReason": "专题 1 第 3 集：休谟问题：事实推不出应该"
      },
      {
        "termId": "cr-005",
        "bridgeReason": "专题 1 第 4 集：忒修斯之船"
      },
      {
        "termId": "cr-008",
        "bridgeReason": "专题 1 第 5 集：奥卡姆剃刀"
      },
      {
        "termId": "cr-016",
        "bridgeReason": "专题 1 第 6 集：现象学"
      },
      {
        "termId": "cr-017",
        "bridgeReason": "专题 1 第 7 集：存在主义"
      },
      {
        "termId": "cr-018",
        "bridgeReason": "专题 1 第 8 集：分析哲学"
      },
      {
        "termId": "cr-019",
        "bridgeReason": "专题 1 第 9 集：后现代哲学"
      },
      {
        "termId": "cr-020",
        "bridgeReason": "专题 1 第 10 集：实用主义"
      }
    ]
  },
  {
    "id": "topic-02",
    "title": "专题 2 · 经典力学与动力学",
    "subtitle": "共 7 篇独立短篇口播",
    "summary": "惯性与参考系、力与加速度、作用力与反作用力、动量守恒、功与机械能守恒、角动量与旋转稳定、阻尼与摩擦力",
    "estimatedMinutes": 7,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-021",
        "bridgeReason": "专题 2 第 1 集：惯性与参考系"
      },
      {
        "termId": "cr-022",
        "bridgeReason": "专题 2 第 2 集：力与加速度"
      },
      {
        "termId": "cr-023",
        "bridgeReason": "专题 2 第 3 集：作用力与反作用力"
      },
      {
        "termId": "cr-024",
        "bridgeReason": "专题 2 第 4 集：动量守恒"
      },
      {
        "termId": "cr-025",
        "bridgeReason": "专题 2 第 5 集：功与机械能守恒"
      },
      {
        "termId": "cr-026",
        "bridgeReason": "专题 2 第 6 集：角动量与旋转稳定"
      },
      {
        "termId": "cr-027",
        "bridgeReason": "专题 2 第 7 集：阻尼与摩擦力"
      }
    ]
  },
  {
    "id": "topic-03",
    "title": "专题 3 · 数学的直觉陷阱与工具",
    "subtitle": "共 7 篇独立短篇口播",
    "summary": "回归均值、基础比率忽视、贝叶斯更新、大数定律、指数增长与复利、正态分布与幂律分布、抽屉原理",
    "estimatedMinutes": 7,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-003",
        "bridgeReason": "专题 3 第 1 集：回归均值"
      },
      {
        "termId": "cr-028",
        "bridgeReason": "专题 3 第 2 集：基础比率忽视"
      },
      {
        "termId": "cr-029",
        "bridgeReason": "专题 3 第 3 集：贝叶斯更新"
      },
      {
        "termId": "cr-030",
        "bridgeReason": "专题 3 第 4 集：大数定律"
      },
      {
        "termId": "cr-031",
        "bridgeReason": "专题 3 第 5 集：指数增长与复利"
      },
      {
        "termId": "cr-032",
        "bridgeReason": "专题 3 第 6 集：正态分布与幂律分布"
      },
      {
        "termId": "cr-033",
        "bridgeReason": "专题 3 第 7 集：抽屉原理"
      }
    ]
  },
  {
    "id": "topic-04",
    "title": "专题 4 · Vibe Coding 与 AI 工程现场",
    "subtitle": "共 8 篇独立短篇口播",
    "summary": "氛围编程、上下文工程、上下文腐烂、智能体循环、提示词注入、规范驱动开发、工具协议与沙箱隔离、评估驱动开发",
    "estimatedMinutes": 8,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-009",
        "bridgeReason": "专题 4 第 1 集：氛围编程"
      },
      {
        "termId": "cr-010",
        "bridgeReason": "专题 4 第 2 集：上下文工程"
      },
      {
        "termId": "cr-011",
        "bridgeReason": "专题 4 第 3 集：上下文腐烂"
      },
      {
        "termId": "cr-012",
        "bridgeReason": "专题 4 第 4 集：智能体循环"
      },
      {
        "termId": "cr-013",
        "bridgeReason": "专题 4 第 5 集：提示词注入"
      },
      {
        "termId": "cr-034",
        "bridgeReason": "专题 4 第 6 集：规范驱动开发"
      },
      {
        "termId": "cr-035",
        "bridgeReason": "专题 4 第 7 集：工具协议与沙箱隔离"
      },
      {
        "termId": "cr-036",
        "bridgeReason": "专题 4 第 8 集：评估驱动开发"
      }
    ]
  },
  {
    "id": "topic-05",
    "title": "专题 5 · 工科与工程系统的韧性",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "瓶颈效应、冗余与容错、模块化与解耦、过载与熔断、安全系数、热惯性",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-037",
        "bridgeReason": "专题 5 第 1 集：瓶颈效应"
      },
      {
        "termId": "cr-038",
        "bridgeReason": "专题 5 第 2 集：冗余与容错"
      },
      {
        "termId": "cr-039",
        "bridgeReason": "专题 5 第 3 集：模块化与解耦"
      },
      {
        "termId": "cr-040",
        "bridgeReason": "专题 5 第 4 集：过载与熔断"
      },
      {
        "termId": "cr-041",
        "bridgeReason": "专题 5 第 5 集：安全系数"
      },
      {
        "termId": "cr-042",
        "bridgeReason": "专题 5 第 6 集：热惯性"
      }
    ]
  },
  {
    "id": "topic-06",
    "title": "专题 6 · 媒介与群体心理",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "沉默的螺旋、想象的共同体、议程设置、回音室与信息茧房、拟像与景观社会、象征资本",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-006",
        "bridgeReason": "专题 6 第 1 集：沉默的螺旋"
      },
      {
        "termId": "cr-007",
        "bridgeReason": "专题 6 第 2 集：想象的共同体"
      },
      {
        "termId": "cr-043",
        "bridgeReason": "专题 6 第 3 集：议程设置"
      },
      {
        "termId": "cr-044",
        "bridgeReason": "专题 6 第 4 集：回音室与信息茧房"
      },
      {
        "termId": "cr-045",
        "bridgeReason": "专题 6 第 5 集：拟像与景观社会"
      },
      {
        "termId": "cr-046",
        "bridgeReason": "专题 6 第 6 集：象征资本"
      }
    ]
  },
  {
    "id": "topic-07",
    "title": "专题 7 · 哲学细分：伦理学与政治哲学",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "功利主义、义务论与绝对律令、无知之幕、消极自由与积极自由、社会契约、德性伦理",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-047",
        "bridgeReason": "专题 7 第 1 集：功利主义"
      },
      {
        "termId": "cr-048",
        "bridgeReason": "专题 7 第 2 集：义务论与绝对律令"
      },
      {
        "termId": "cr-049",
        "bridgeReason": "专题 7 第 3 集：无知之幕"
      },
      {
        "termId": "cr-050",
        "bridgeReason": "专题 7 第 4 集：消极自由与积极自由"
      },
      {
        "termId": "cr-051",
        "bridgeReason": "专题 7 第 5 集：社会契约"
      },
      {
        "termId": "cr-052",
        "bridgeReason": "专题 7 第 6 集：德性伦理"
      }
    ]
  },
  {
    "id": "topic-08",
    "title": "专题 8 · 物理细分：热力学与流体力学",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "热力学第一定律、熵增与热力学第二定律、热机效率与卡诺极限、伯努利原理、层流与湍流、压强与浮力",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-053",
        "bridgeReason": "专题 8 第 1 集：热力学第一定律"
      },
      {
        "termId": "cr-054",
        "bridgeReason": "专题 8 第 2 集：熵增与热力学第二定律"
      },
      {
        "termId": "cr-055",
        "bridgeReason": "专题 8 第 3 集：热机效率与卡诺极限"
      },
      {
        "termId": "cr-056",
        "bridgeReason": "专题 8 第 4 集：伯努利原理"
      },
      {
        "termId": "cr-057",
        "bridgeReason": "专题 8 第 5 集：层流与湍流"
      },
      {
        "termId": "cr-058",
        "bridgeReason": "专题 8 第 6 集：压强与浮力"
      }
    ]
  },
  {
    "id": "topic-09",
    "title": "专题 9 · 计算机细分：系统底层与网络协议",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "缓存局部性、进程与线程、异步与事件循环、哈希与索引、可靠传输与重传机制、分布式一致性权衡",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-059",
        "bridgeReason": "专题 9 第 1 集：缓存局部性"
      },
      {
        "termId": "cr-060",
        "bridgeReason": "专题 9 第 2 集：进程与线程"
      },
      {
        "termId": "cr-061",
        "bridgeReason": "专题 9 第 3 集：异步与事件循环"
      },
      {
        "termId": "cr-062",
        "bridgeReason": "专题 9 第 4 集：哈希与索引"
      },
      {
        "termId": "cr-063",
        "bridgeReason": "专题 9 第 5 集：可靠传输与重传机制"
      },
      {
        "termId": "cr-064",
        "bridgeReason": "专题 9 第 6 集：分布式一致性权衡"
      }
    ]
  },
  {
    "id": "topic-10",
    "title": "专题 10 · 演化与生命科学",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "自然选择与适应、遗传漂变、协同演化、内稳态、表观遗传、生态位",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-065",
        "bridgeReason": "专题 10 第 1 集：自然选择与适应"
      },
      {
        "termId": "cr-066",
        "bridgeReason": "专题 10 第 2 集：遗传漂变"
      },
      {
        "termId": "cr-067",
        "bridgeReason": "专题 10 第 3 集：协同演化"
      },
      {
        "termId": "cr-068",
        "bridgeReason": "专题 10 第 4 集：内稳态"
      },
      {
        "termId": "cr-069",
        "bridgeReason": "专题 10 第 5 集：表观遗传"
      },
      {
        "termId": "cr-070",
        "bridgeReason": "专题 10 第 6 集：生态位"
      }
    ]
  },
  {
    "id": "topic-11",
    "title": "专题 11 · 法学与制度逻辑",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "举证责任、无罪推定、有限责任、善意取得、程序正义、比例原则",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-071",
        "bridgeReason": "专题 11 第 1 集：举证责任"
      },
      {
        "termId": "cr-072",
        "bridgeReason": "专题 11 第 2 集：无罪推定"
      },
      {
        "termId": "cr-073",
        "bridgeReason": "专题 11 第 3 集：有限责任"
      },
      {
        "termId": "cr-074",
        "bridgeReason": "专题 11 第 4 集：善意取得"
      },
      {
        "termId": "cr-075",
        "bridgeReason": "专题 11 第 5 集：程序正义"
      },
      {
        "termId": "cr-076",
        "bridgeReason": "专题 11 第 6 集：比例原则"
      }
    ]
  },
  {
    "id": "topic-12",
    "title": "专题 12 · 经济与金融机制",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "供需弹性、道德风险、流动性、财务杠杆、贴现与时间价值、货币乘数",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-077",
        "bridgeReason": "专题 12 第 1 集：供需弹性"
      },
      {
        "termId": "cr-078",
        "bridgeReason": "专题 12 第 2 集：道德风险"
      },
      {
        "termId": "cr-079",
        "bridgeReason": "专题 12 第 3 集：流动性"
      },
      {
        "termId": "cr-080",
        "bridgeReason": "专题 12 第 4 集：财务杠杆"
      },
      {
        "termId": "cr-081",
        "bridgeReason": "专题 12 第 5 集：贴现与时间价值"
      },
      {
        "termId": "cr-082",
        "bridgeReason": "专题 12 第 6 集：货币乘数"
      }
    ]
  },
  {
    "id": "topic-13",
    "title": "专题 13 · 物理再细分：电磁学与波动光学",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "电磁感应、直流电与交流电、波的干涉与衍射、光的折射与全反射、偏振光、阻抗与匹配",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-083",
        "bridgeReason": "专题 13 第 1 集：电磁感应"
      },
      {
        "termId": "cr-084",
        "bridgeReason": "专题 13 第 2 集：直流电与交流电"
      },
      {
        "termId": "cr-085",
        "bridgeReason": "专题 13 第 3 集：波的干涉与衍射"
      },
      {
        "termId": "cr-086",
        "bridgeReason": "专题 13 第 4 集：光的折射与全反射"
      },
      {
        "termId": "cr-087",
        "bridgeReason": "专题 13 第 5 集：偏振光"
      },
      {
        "termId": "cr-088",
        "bridgeReason": "专题 13 第 6 集：阻抗与匹配"
      }
    ]
  },
  {
    "id": "topic-14",
    "title": "专题 14 · AI 再细分：大模型底层原理",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "分词与词元、向量嵌入与语义空间、注意力机制、温度与采样、预训练、微调与对齐、检索增强生成",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-089",
        "bridgeReason": "专题 14 第 1 集：分词与词元"
      },
      {
        "termId": "cr-090",
        "bridgeReason": "专题 14 第 2 集：向量嵌入与语义空间"
      },
      {
        "termId": "cr-091",
        "bridgeReason": "专题 14 第 3 集：注意力机制"
      },
      {
        "termId": "cr-092",
        "bridgeReason": "专题 14 第 4 集：温度与采样"
      },
      {
        "termId": "cr-093",
        "bridgeReason": "专题 14 第 5 集：预训练、微调与对齐"
      },
      {
        "termId": "cr-094",
        "bridgeReason": "专题 14 第 6 集：检索增强生成"
      }
    ]
  },
  {
    "id": "topic-15",
    "title": "专题 15 · 哲学再细分：美学、科学哲学与古希腊源头",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "可证伪性、科学范式与范式转移、洞穴寓言、审美距离、崇高与优美、四因说与目的因",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-095",
        "bridgeReason": "专题 15 第 1 集：可证伪性"
      },
      {
        "termId": "cr-096",
        "bridgeReason": "专题 15 第 2 集：科学范式与范式转移"
      },
      {
        "termId": "cr-097",
        "bridgeReason": "专题 15 第 3 集：洞穴寓言"
      },
      {
        "termId": "cr-098",
        "bridgeReason": "专题 15 第 4 集：审美距离"
      },
      {
        "termId": "cr-099",
        "bridgeReason": "专题 15 第 5 集：崇高与优美"
      },
      {
        "termId": "cr-100",
        "bridgeReason": "专题 15 第 6 集：四因说与目的因"
      }
    ]
  },
  {
    "id": "topic-16",
    "title": "专题 16 · 博弈论与策略思维",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "囚徒困境、纳什均衡、可信承诺、信号传递、零和博弈与正和博弈、机制设计",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-101",
        "bridgeReason": "专题 16 第 1 集：囚徒困境"
      },
      {
        "termId": "cr-102",
        "bridgeReason": "专题 16 第 2 集：纳什均衡"
      },
      {
        "termId": "cr-103",
        "bridgeReason": "专题 16 第 3 集：可信承诺"
      },
      {
        "termId": "cr-104",
        "bridgeReason": "专题 16 第 4 集：信号传递"
      },
      {
        "termId": "cr-105",
        "bridgeReason": "专题 16 第 5 集：零和博弈与正和博弈"
      },
      {
        "termId": "cr-106",
        "bridgeReason": "专题 16 第 6 集：机制设计"
      }
    ]
  },
  {
    "id": "topic-17",
    "title": "专题 17 · 心理学与认知机制",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "基本归因错误、峰终定律、蔡格尼克效应、聚光灯效应、习得性无助、达克效应",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-107",
        "bridgeReason": "专题 17 第 1 集：基本归因错误"
      },
      {
        "termId": "cr-108",
        "bridgeReason": "专题 17 第 2 集：峰终定律"
      },
      {
        "termId": "cr-109",
        "bridgeReason": "专题 17 第 3 集：蔡格尼克效应"
      },
      {
        "termId": "cr-110",
        "bridgeReason": "专题 17 第 4 集：聚光灯效应"
      },
      {
        "termId": "cr-111",
        "bridgeReason": "专题 17 第 5 集：习得性无助"
      },
      {
        "termId": "cr-112",
        "bridgeReason": "专题 17 第 6 集：达克效应"
      }
    ]
  },
  {
    "id": "topic-18",
    "title": "专题 18 · 语言、符号与叙事",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "能指与所指、语境与言外之意、概念隐喻、互文性、不可靠叙述者、语言相对论",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-113",
        "bridgeReason": "专题 18 第 1 集：能指与所指"
      },
      {
        "termId": "cr-114",
        "bridgeReason": "专题 18 第 2 集：语境与言外之意"
      },
      {
        "termId": "cr-115",
        "bridgeReason": "专题 18 第 3 集：概念隐喻"
      },
      {
        "termId": "cr-116",
        "bridgeReason": "专题 18 第 4 集：互文性"
      },
      {
        "termId": "cr-117",
        "bridgeReason": "专题 18 第 5 集：不可靠叙述者"
      },
      {
        "termId": "cr-118",
        "bridgeReason": "专题 18 第 6 集：语言相对论"
      }
    ]
  },
  {
    "id": "topic-19",
    "title": "专题 19 · 物理第 4 层：量子力学与相对论",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "波粒二象性、能量量子化、不确定性原理、狭义相对论与时间膨胀、质能等价、广义相对论与时空弯曲",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-119",
        "bridgeReason": "专题 19 第 1 集：波粒二象性"
      },
      {
        "termId": "cr-120",
        "bridgeReason": "专题 19 第 2 集：能量量子化"
      },
      {
        "termId": "cr-121",
        "bridgeReason": "专题 19 第 3 集：不确定性原理"
      },
      {
        "termId": "cr-122",
        "bridgeReason": "专题 19 第 4 集：狭义相对论与时间膨胀"
      },
      {
        "termId": "cr-123",
        "bridgeReason": "专题 19 第 5 集：质能等价"
      },
      {
        "termId": "cr-124",
        "bridgeReason": "专题 19 第 6 集：广义相对论与时空弯曲"
      }
    ]
  },
  {
    "id": "topic-20",
    "title": "专题 20 · 数学第 2 层：信息论、微积分与算法思维",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "信息熵、信号与噪声、导数与瞬时变化率、积分与累积效应、时间复杂度、压缩与冗余",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-125",
        "bridgeReason": "专题 20 第 1 集：信息熵"
      },
      {
        "termId": "cr-126",
        "bridgeReason": "专题 20 第 2 集：信号与噪声"
      },
      {
        "termId": "cr-127",
        "bridgeReason": "专题 20 第 3 集：导数与瞬时变化率"
      },
      {
        "termId": "cr-128",
        "bridgeReason": "专题 20 第 4 集：积分与累积效应"
      },
      {
        "termId": "cr-129",
        "bridgeReason": "专题 20 第 5 集：时间复杂度"
      },
      {
        "termId": "cr-130",
        "bridgeReason": "专题 20 第 6 集：压缩与冗余"
      }
    ]
  },
  {
    "id": "topic-21",
    "title": "专题 21 · AI 第 4 层：多智能体协作与工程治理",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "多智能体分工、独立验证与反自证、护栏与回滚、幻觉与可验证性、记忆分层与遗忘、人机回路与交接边界",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-131",
        "bridgeReason": "专题 21 第 1 集：多智能体分工"
      },
      {
        "termId": "cr-132",
        "bridgeReason": "专题 21 第 2 集：独立验证与反自证"
      },
      {
        "termId": "cr-133",
        "bridgeReason": "专题 21 第 3 集：护栏与回滚"
      },
      {
        "termId": "cr-134",
        "bridgeReason": "专题 21 第 4 集：幻觉与可验证性"
      },
      {
        "termId": "cr-135",
        "bridgeReason": "专题 21 第 5 集：记忆分层与遗忘"
      },
      {
        "termId": "cr-136",
        "bridgeReason": "专题 21 第 6 集：人机回路与交接边界"
      }
    ]
  },
  {
    "id": "topic-22",
    "title": "专题 22 · 化学与材料世界",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "化学键与微观结构、催化剂、氧化与还原、酸碱与缓冲溶液、高分子与聚合物、材料疲劳与断裂",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-137",
        "bridgeReason": "专题 22 第 1 集：化学键与微观结构"
      },
      {
        "termId": "cr-138",
        "bridgeReason": "专题 22 第 2 集：催化剂"
      },
      {
        "termId": "cr-139",
        "bridgeReason": "专题 22 第 3 集：氧化与还原"
      },
      {
        "termId": "cr-140",
        "bridgeReason": "专题 22 第 4 集：酸碱与缓冲溶液"
      },
      {
        "termId": "cr-141",
        "bridgeReason": "专题 22 第 5 集：高分子与聚合物"
      },
      {
        "termId": "cr-142",
        "bridgeReason": "专题 22 第 6 集：材料疲劳与断裂"
      }
    ]
  },
  {
    "id": "topic-23",
    "title": "专题 23 · 建筑、空间与工业设计",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "形式追随功能、人因工程、防呆设计、拱结构与受力路径、留白与视觉层级、通用设计",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-143",
        "bridgeReason": "专题 23 第 1 集：形式追随功能"
      },
      {
        "termId": "cr-144",
        "bridgeReason": "专题 23 第 2 集：人因工程"
      },
      {
        "termId": "cr-145",
        "bridgeReason": "专题 23 第 3 集：防呆设计"
      },
      {
        "termId": "cr-146",
        "bridgeReason": "专题 23 第 4 集：拱结构与受力路径"
      },
      {
        "termId": "cr-147",
        "bridgeReason": "专题 23 第 5 集：留白与视觉层级"
      },
      {
        "termId": "cr-148",
        "bridgeReason": "专题 23 第 6 集：通用设计"
      }
    ]
  },
  {
    "id": "topic-24",
    "title": "专题 24 · 历史学方法与制度变迁",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "一手史料与二手史料、辉格史观、长时段视野、制度变迁与非正式规范、国家能力与税收基础、历史类比的限度",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-149",
        "bridgeReason": "专题 24 第 1 集：一手史料与二手史料"
      },
      {
        "termId": "cr-150",
        "bridgeReason": "专题 24 第 2 集：辉格史观"
      },
      {
        "termId": "cr-151",
        "bridgeReason": "专题 24 第 3 集：长时段视野"
      },
      {
        "termId": "cr-152",
        "bridgeReason": "专题 24 第 4 集：制度变迁与非正式规范"
      },
      {
        "termId": "cr-153",
        "bridgeReason": "专题 24 第 5 集：国家能力与税收基础"
      },
      {
        "termId": "cr-154",
        "bridgeReason": "专题 24 第 6 集：历史类比的限度"
      }
    ]
  },
  {
    "id": "topic-25",
    "title": "专题 25 · 密码学与信息安全",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "对称加密与非对称加密、数字签名与哈希校验、零信任架构、社会工程学攻击、差分隐私、最小权限与纵深防御",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-155",
        "bridgeReason": "专题 25 第 1 集：对称加密与非对称加密"
      },
      {
        "termId": "cr-156",
        "bridgeReason": "专题 25 第 2 集：数字签名与哈希校验"
      },
      {
        "termId": "cr-157",
        "bridgeReason": "专题 25 第 3 集：零信任架构"
      },
      {
        "termId": "cr-158",
        "bridgeReason": "专题 25 第 4 集：社会工程学攻击"
      },
      {
        "termId": "cr-159",
        "bridgeReason": "专题 25 第 5 集：差分隐私"
      },
      {
        "termId": "cr-160",
        "bridgeReason": "专题 25 第 6 集：最小权限与纵深防御"
      }
    ]
  },
  {
    "id": "topic-26",
    "title": "专题 26 · 神经科学与大脑运作",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "神经可塑性、突触传递与神经递质、工作记忆与长期记忆、昼夜节律与褪黑素、预测加工与知觉构建、奖赏预测误差",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-161",
        "bridgeReason": "专题 26 第 1 集：神经可塑性"
      },
      {
        "termId": "cr-162",
        "bridgeReason": "专题 26 第 2 集：突触传递与神经递质"
      },
      {
        "termId": "cr-163",
        "bridgeReason": "专题 26 第 3 集：工作记忆与长期记忆"
      },
      {
        "termId": "cr-164",
        "bridgeReason": "专题 26 第 4 集：昼夜节律与褪黑素"
      },
      {
        "termId": "cr-165",
        "bridgeReason": "专题 26 第 5 集：预测加工与知觉构建"
      },
      {
        "termId": "cr-166",
        "bridgeReason": "专题 26 第 6 集：奖赏预测误差"
      }
    ]
  },
  {
    "id": "topic-27",
    "title": "专题 27 · 组织与管理学",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "彼得原理、帕金森定律、委托代理问题、科层制与官僚失灵、邓巴数与沟通半径、创新者窘境",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-167",
        "bridgeReason": "专题 27 第 1 集：彼得原理"
      },
      {
        "termId": "cr-168",
        "bridgeReason": "专题 27 第 2 集：帕金森定律"
      },
      {
        "termId": "cr-169",
        "bridgeReason": "专题 27 第 3 集：委托代理问题"
      },
      {
        "termId": "cr-170",
        "bridgeReason": "专题 27 第 4 集：科层制与官僚失灵"
      },
      {
        "termId": "cr-171",
        "bridgeReason": "专题 27 第 5 集：邓巴数与沟通半径"
      },
      {
        "termId": "cr-172",
        "bridgeReason": "专题 27 第 6 集：创新者窘境"
      }
    ]
  },
  {
    "id": "topic-28",
    "title": "专题 28 · 医学与公共卫生",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "随机对照与双盲试验、安慰剂效应、免疫记忆与疫苗、抗生素耐药性、群体免疫、灵敏度与特异度",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-173",
        "bridgeReason": "专题 28 第 1 集：随机对照与双盲试验"
      },
      {
        "termId": "cr-174",
        "bridgeReason": "专题 28 第 2 集：安慰剂效应"
      },
      {
        "termId": "cr-175",
        "bridgeReason": "专题 28 第 3 集：免疫记忆与疫苗"
      },
      {
        "termId": "cr-176",
        "bridgeReason": "专题 28 第 4 集：抗生素耐药性"
      },
      {
        "termId": "cr-177",
        "bridgeReason": "专题 28 第 5 集：群体免疫"
      },
      {
        "termId": "cr-178",
        "bridgeReason": "专题 28 第 6 集：灵敏度与特异度"
      }
    ]
  },
  {
    "id": "topic-29",
    "title": "专题 29 · 地球科学与气候系统",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "温室效应、板块构造、科里奥利力与大气环流、碳循环与碳汇、米兰科维奇循环、气候临界点",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-179",
        "bridgeReason": "专题 29 第 1 集：温室效应"
      },
      {
        "termId": "cr-180",
        "bridgeReason": "专题 29 第 2 集：板块构造"
      },
      {
        "termId": "cr-181",
        "bridgeReason": "专题 29 第 3 集：科里奥利力与大气环流"
      },
      {
        "termId": "cr-182",
        "bridgeReason": "专题 29 第 4 集：碳循环与碳汇"
      },
      {
        "termId": "cr-183",
        "bridgeReason": "专题 29 第 5 集：米兰科维奇循环"
      },
      {
        "termId": "cr-184",
        "bridgeReason": "专题 29 第 6 集：气候临界点"
      }
    ]
  },
  {
    "id": "topic-30",
    "title": "专题 30 · 音乐、声学与节奏",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "基频与泛音、十二平均律与协和音程、声波衰减与混响、响度与分贝、节拍与切分音、主动降噪原理",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-185",
        "bridgeReason": "专题 30 第 1 集：基频与泛音"
      },
      {
        "termId": "cr-186",
        "bridgeReason": "专题 30 第 2 集：十二平均律与协和音程"
      },
      {
        "termId": "cr-187",
        "bridgeReason": "专题 30 第 3 集：声波衰减与混响"
      },
      {
        "termId": "cr-188",
        "bridgeReason": "专题 30 第 4 集：响度与分贝"
      },
      {
        "termId": "cr-189",
        "bridgeReason": "专题 30 第 5 集：节拍与切分音"
      },
      {
        "termId": "cr-190",
        "bridgeReason": "专题 30 第 6 集：主动降噪原理"
      }
    ]
  },
  {
    "id": "topic-31",
    "title": "专题 31 · 统计学与因果推断",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "相关不等于因果、抽样偏差与样本代表性、统计显著性与实际效果、多重比较与假阳性膨胀、自然实验与双重差分、伯克森悖论与碰撞偏差",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-191",
        "bridgeReason": "专题 31 第 1 集：相关不等于因果"
      },
      {
        "termId": "cr-192",
        "bridgeReason": "专题 31 第 2 集：抽样偏差与样本代表性"
      },
      {
        "termId": "cr-193",
        "bridgeReason": "专题 31 第 3 集：统计显著性与实际效果"
      },
      {
        "termId": "cr-194",
        "bridgeReason": "专题 31 第 4 集：多重比较与假阳性膨胀"
      },
      {
        "termId": "cr-195",
        "bridgeReason": "专题 31 第 5 集：自然实验与双重差分"
      },
      {
        "termId": "cr-196",
        "bridgeReason": "专题 31 第 6 集：伯克森悖论与碰撞偏差"
      }
    ]
  },
  {
    "id": "topic-32",
    "title": "专题 32 · 控制论与自动化系统",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "负反馈与稳态调节、开环控制与闭环控制、比例积分微分控制、滞后与系统振荡、鲁棒性与自适应控制、前馈控制",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-197",
        "bridgeReason": "专题 32 第 1 集：负反馈与稳态调节"
      },
      {
        "termId": "cr-198",
        "bridgeReason": "专题 32 第 2 集：开环控制与闭环控制"
      },
      {
        "termId": "cr-199",
        "bridgeReason": "专题 32 第 3 集：比例积分微分控制"
      },
      {
        "termId": "cr-200",
        "bridgeReason": "专题 32 第 4 集：滞后与系统振荡"
      },
      {
        "termId": "cr-201",
        "bridgeReason": "专题 32 第 5 集：鲁棒性与自适应控制"
      },
      {
        "termId": "cr-202",
        "bridgeReason": "专题 32 第 6 集：前馈控制"
      }
    ]
  },
  {
    "id": "topic-33",
    "title": "专题 33 · 社会学与城市治理",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "弱关系的力量、社会资本与信任网络、空间隔离与谢林模型、绅士化与社区更替、交通诱发需求、街道眼与社区安全",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-203",
        "bridgeReason": "专题 33 第 1 集：弱关系的力量"
      },
      {
        "termId": "cr-204",
        "bridgeReason": "专题 33 第 2 集：社会资本与信任网络"
      },
      {
        "termId": "cr-205",
        "bridgeReason": "专题 33 第 3 集：空间隔离与谢林模型"
      },
      {
        "termId": "cr-206",
        "bridgeReason": "专题 33 第 4 集：绅士化与社区更替"
      },
      {
        "termId": "cr-207",
        "bridgeReason": "专题 33 第 5 集：交通诱发需求"
      },
      {
        "termId": "cr-208",
        "bridgeReason": "专题 33 第 6 集：街道眼与社区安全"
      }
    ]
  },
  {
    "id": "topic-34",
    "title": "专题 34 · 天文学与宇宙演化",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "红移与宇宙膨胀、主序星与恒星核聚变、引力透镜效应、暗物质与星系旋转曲线、宇宙微波背景辐射、潮汐锁定",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-209",
        "bridgeReason": "专题 34 第 1 集：红移与宇宙膨胀"
      },
      {
        "termId": "cr-210",
        "bridgeReason": "专题 34 第 2 集：主序星与恒星核聚变"
      },
      {
        "termId": "cr-211",
        "bridgeReason": "专题 34 第 3 集：引力透镜效应"
      },
      {
        "termId": "cr-212",
        "bridgeReason": "专题 34 第 4 集：暗物质与星系旋转曲线"
      },
      {
        "termId": "cr-213",
        "bridgeReason": "专题 34 第 5 集：宇宙微波背景辐射"
      },
      {
        "termId": "cr-214",
        "bridgeReason": "专题 34 第 6 集：潮汐锁定"
      }
    ]
  },
  {
    "id": "topic-35",
    "title": "专题 35 · 生态学与农林系统",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "营养级与能量金字塔、关键种与营养级联、生态位与竞争排斥、生物放大作用、生态演替与顶极群落、轮作与土壤养分循环",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-215",
        "bridgeReason": "专题 35 第 1 集：营养级与能量金字塔"
      },
      {
        "termId": "cr-216",
        "bridgeReason": "专题 35 第 2 集：关键种与营养级联"
      },
      {
        "termId": "cr-217",
        "bridgeReason": "专题 35 第 3 集：生态位与竞争排斥"
      },
      {
        "termId": "cr-218",
        "bridgeReason": "专题 35 第 4 集：生物放大作用"
      },
      {
        "termId": "cr-219",
        "bridgeReason": "专题 35 第 5 集：生态演替与顶极群落"
      },
      {
        "termId": "cr-220",
        "bridgeReason": "专题 35 第 6 集：轮作与土壤养分循环"
      }
    ]
  },
  {
    "id": "topic-36",
    "title": "专题 36 · 戏剧、电影与剪辑语法",
    "subtitle": "共 6 篇独立短篇口播",
    "summary": "库里肖夫效应、越轴与一百八十度法则、蒙太奇与平行剪辑、景别与情绪距离、悬念与惊奇的区别、契诃夫之枪",
    "estimatedMinutes": 6,
    "audioProfile": "mixed-or-speech",
    "steps": [
      {
        "termId": "cr-221",
        "bridgeReason": "专题 36 第 1 集：库里肖夫效应"
      },
      {
        "termId": "cr-222",
        "bridgeReason": "专题 36 第 2 集：越轴与一百八十度法则"
      },
      {
        "termId": "cr-223",
        "bridgeReason": "专题 36 第 3 集：蒙太奇与平行剪辑"
      },
      {
        "termId": "cr-224",
        "bridgeReason": "专题 36 第 4 集：景别与情绪距离"
      },
      {
        "termId": "cr-225",
        "bridgeReason": "专题 36 第 5 集：悬念与惊奇的区别"
      },
      {
        "termId": "cr-226",
        "bridgeReason": "专题 36 第 6 集：契诃夫之枪"
      }
    ]
  }
];

export const extensions: readonly LessonExtension[] = [];
