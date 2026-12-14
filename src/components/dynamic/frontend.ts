import type { DisciplineDynamicMap } from './canvasUtils';

const BG = 'rgba(15,23,42,0.88)';

const bezier = (
  ctx: CanvasRenderingContext2D,
  pts: [number, number, number, number, number, number, number, number],
  stroke: string,
  width = 1.5,
  dash?: number[],
) => {
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
  if (dash) ctx.setLineDash([]);
};

export const frontendDynamic: DisciplineDynamicMap = {
  'fe-dom-render-pipeline': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick } = dc;
    const stages: [number, string, string][] = [
      [16, 'DOM+CSS', '解析树'],
      [84, 'Render', '渲染树'],
      [152, 'Layout', '几何布局'],
      [220, 'Paint', '栅格绘制'],
      [288, 'Composite', 'GPU合成'],
    ];
    stages.forEach(([x, title, sub], i) => {
      const hi =
        (phase === 0 && i <= 1) ||
        (phase === 1 && i >= 2) ||
        (phase === 2 && i === 4);
      const col = hi ? (i === 4 && phase === 2 ? emerald(0.95) : accent) : rgba(0.45);
      drawBox(x, 42, 56, 48, col, BG, 6);
      drawText(title, x + 28, 59, hi ? '#f8fafc' : muted(0.85), 8.5, 700);
      drawText(sub, x + 28, 76, hi ? col : muted(0.75), 8, 500);
      if (i < stages.length - 1) {
        drawArrow(x + 56, 66, x + 84, 66, rgba(0.55), 1.4);
      }
    });

    // Main flow dot
    const p = (t * 0.55) % 1;
    drawGlowDot(44 + p * 272, 66, 2.8, accent);

    // Bottom comparison: Reflow vs Composite-only
    drawBox(16, 108, 156, 44, phase === 1 ? rose(0.9) : rose(0.45), 'rgba(244,63,94,0.08)', 6);
    drawText('改 width / height → 重排重绘', 94, 123, rose(0.95), 8.5, 700);
    drawText('Layout → Paint → Composite 全重算', 94, 139, muted(0.9), 7.8, 500);

    drawBox(188, 108, 156, 44, phase === 2 ? emerald(0.95) : emerald(0.45), 'rgba(52,211,153,0.08)', 6);
    drawText('改 transform / opacity → 仅合成', 266, 123, emerald(0.95), 8.5, 700);
    drawText('跳过布局与绘制 · 稳跑 60fps', 266, 139, muted(0.9), 7.8, 500);

    // Bypass arc for transform
    bezier(ctx, [112, 42, 180, 14, 250, 14, 316, 42], phase === 2 ? emerald(0.9) : gold(0.45), phase === 2 ? 1.8 : 1.1, [4, 3]);
    const bp = (t * 0.9) % 1;
    const bx = 112 + bp * 204;
    const by = 42 - Math.sin(bp * Math.PI) * 24;
    drawGlowDot(bx, by, 2.5, phase === 2 ? emerald(1) : gold(0.9));
    drawText('GPU 合成直通', 214, 18, phase === 2 ? emerald(0.95) : muted(0.75), 8.2, 600);

    caption(
      pick(
        'HTML 与 CSS 解析合并为可见渲染树，开启像素生产流水线',
        '修改几何尺寸会触发重排与重绘，逐级拖慢整条渲染管线',
        '只改位移与透明度可直通 GPU 合成层，避开布局开销稳住帧率',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-css-layout-bfc': (dc) => {
    const { t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, bar, line, caption, pick } = dc;
    // Left: 4-layer box model
    drawText('四层盒模型', 88, 20, phase === 0 ? accent : muted(0.85), 9.5, 700);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    drawBox(18, 30, 140, 118, gold(0.55 + pulse * 0.3), 'rgba(251,191,36,0.08)', 8);
    drawText('Margin 外边距', 88, 41, gold(0.95), 8, 600);
    drawBox(32, 50, 112, 86, accent, 'rgba(6,182,212,0.12)', 6);
    drawText('Border 边框', 88, 60, accent, 8, 600);
    drawBox(46, 68, 84, 56, emerald(0.8), 'rgba(52,211,153,0.12)', 5);
    drawText('Padding 内边距', 88, 78, emerald(0.95), 7.8, 600);
    drawBox(60, 86, 56, 28, '#f8fafc', 'rgba(248,250,252,0.14)', 4);
    drawText('Content', 88, 100, '#f8fafc', 8.5, 700);

    // Right: BFC isolation & Flex/Grid
    drawText(phase === 2 ? 'Flex / Grid 现代布局' : 'BFC 隔离边距塌陷', 262, 20, phase >= 1 ? accent : muted(0.85), 9.5, 700);
    if (phase < 2) {
      const gap = phase === 1 ? 14 : 6 + Math.sin(t * 2) * 3;
      drawBox(184, 34, 156, 112, phase === 1 ? emerald(0.85) : rose(0.55), BG, 8);
      drawBox(200, 46, 124, 34, rgba(0.75), rgba(0.14), 5);
      drawText('卡片 A (mb: 20px)', 262, 63, '#f8fafc', 8.5, 600);
      const yB = 80 + gap;
      drawBox(200, yB, 124, 34, phase === 1 ? emerald(0.85) : rgba(0.75), phase === 1 ? 'rgba(52,211,153,0.14)' : rgba(0.14), 5);
      drawText(phase === 1 ? '独立 BFC 卡片 B' : '卡片 B (mt: 20px)', 262, yB + 17, '#f8fafc', 8.5, 600);
      line(200, 80 + gap / 2, 324, 80 + gap / 2, phase === 1 ? emerald(0.8) : rose(0.85), 1.2, [3, 3]);
      drawText(phase === 1 ? '边距不折叠 · 40px' : '外边距折叠 → 仅 20px', 262, 134, phase === 1 ? emerald(0.95) : rose(0.95), 8.2, 600);
    } else {
      drawBox(184, 34, 156, 112, emerald(0.85), BG, 8);
      // 2x3 Grid animation
      const cols = 3;
      const rows = 2;
      const activeIdx = Math.floor(t * 1.6) % (cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const gx = 196 + c * 46;
          const gy = 48 + r * 42;
          bar(gx, gy, 38, 32, idx === activeIdx ? emerald(0.55) : rgba(0.22), 5, idx === activeIdx ? emerald(0.95) : rgba(0.6));
          drawText(`${r + 1},${c + 1}`, gx + 19, gy + 16, '#f8fafc', 8.5, 600);
        }
      }
      drawText('border-box + 二维网格轨道', 262, 136, emerald(0.95), 8, 600);
    }

    caption(
      pick(
        '每个元素由内容、内边距、边框与外边距四层盒子嵌套构成',
        '独立 BFC 划出布局边界，阻断垂直外边距折叠与浮动溢出',
        '开启 border-box 并结合 Flex/Grid，告别浮动塌陷与错位换行',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-event-delegation': (dc) => {
    const { t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, circle, caption, pick } = dc;
    // Tree nodes
    drawBox(128, 18, 104, 24, rgba(0.7), BG, 6);
    drawText('Document 根节点', 180, 30, '#f8fafc', 8.5, 600);

    drawBox(112, 62, 136, 28, phase >= 1 ? emerald(0.95) : rgba(0.7), phase >= 1 ? 'rgba(52,211,153,0.14)' : BG, 6);
    drawText('UL 父容器 (单点委托监听)', 180, 76, phase >= 1 ? emerald(0.95) : '#f8fafc', 8.5, 700);

    const items = ['LI #1', 'LI #2', 'LI #3', 'LI #4 (动态)'];
    items.forEach((label, i) => {
      const x = 22 + i * 82;
      const isTarget = i === 1 || (phase === 2 && i === 3);
      drawBox(x, 118, 70, 30, isTarget ? gold(0.95) : rgba(0.5), isTarget ? 'rgba(251,191,36,0.14)' : BG, 6);
      drawText(label, x + 35, 133, isTarget ? gold(0.95) : muted(0.9), 8.2, isTarget ? 700 : 500);
      drawArrow(x + 35, 118, 180 + (i - 1.5) * 26, 90, isTarget ? (phase === 0 ? accent : emerald(0.85)) : muted(0.35), isTarget ? 1.6 : 1);
    });

    // Capture / Bubble arrows between Document and UL
    drawArrow(168, 42, 168, 62, phase === 0 ? accent : muted(0.4), phase === 0 ? 1.8 : 1.1);
    drawArrow(192, 62, 192, 42, phase >= 1 ? emerald(0.9) : muted(0.4), phase >= 1 ? 1.8 : 1.1);
    drawText('捕获 ↓', 142, 52, phase === 0 ? accent : muted(0.6), 7.8, 600);
    drawText('↑ 冒泡', 218, 52, phase >= 1 ? emerald(0.9) : muted(0.6), 7.8, 600);

    // Animated signal dot
    const p = (t * 0.9) % 1;
    if (phase === 0) {
      const sy = 30 + p * 100;
      const sx = 168 - p * 28;
      drawGlowDot(sx, sy, 3.2, accent);
    } else if (phase === 1) {
      const sy = 130 - p * 54;
      const sx = 139 + p * 28;
      drawGlowDot(sx, sy, 3.2, emerald(1));
    } else {
      const sy = 130 - p * 54;
      const sx = 303 - p * 84;
      drawGlowDot(sx, sy, 3.2, gold(1));
      circle(303, 133, 5 + ((t * 2) % 1) * 10, undefined, gold(0.6), 1.2);
    }

    caption(
      pick(
        '点击事件先自顶向下捕获到目标按钮，再沿节点树向上冒泡',
        '父容器挂一个监听器即可识别事件源，万级列表省去海量绑定',
        '后续动态插入的新卡片自动继承冒泡委托，无需反复绑定卸载',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-closure-prototype': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick } = dc;
    // Left half: Closure (Stack popped -> Heap stays)
    drawText('闭包：词法环境逃逸到堆', 88, 20, phase === 0 ? accent : muted(0.85), 9, 700);
    drawBox(16, 32, 66, 44, muted(0.45), 'rgba(148,163,184,0.06)', 6);
    drawText('外层栈帧', 49, 48, muted(0.75), 8.2, 600);
    drawText('已弹出销毁', 49, 63, rose(0.85), 7.8, 500);

    drawBox(98, 32, 68, 44, phase === 0 ? gold(0.95) : rgba(0.65), 'rgba(251,191,36,0.1)', 6);
    drawText('堆 · 闭包槽', 132, 48, gold(0.95), 8.2, 700);
    drawText(`count = ${Math.floor(t) % 9}`, 132, 63, '#f8fafc', 8.2, 600);

    drawBox(38, 102, 108, 42, phase === 2 ? rose(0.85) : accent, BG, 6);
    drawText('内层回调函数', 92, 118, '#f8fafc', 8.5, 700);
    drawText(phase === 2 ? '若未解绑 → 堆内存泄漏' : '持续持有 count 引用', 92, 134, phase === 2 ? rose(0.95) : accent, 7.8, 600);

    bezier(ctx, [118, 102, 134, 92, 134, 86, 132, 76], gold(0.9), 1.6);
    const p1 = (t * 0.9) % 1;
    drawGlowDot(118 + p1 * 14, 102 - p1 * 26, 2.5, gold(1));

    // Right half: Prototype Chain
    drawText('原型链：共享方法查找', 268, 20, phase === 1 ? emerald(0.95) : muted(0.85), 9, 700);
    const chain: [number, string, string][] = [
      [34, 'arr 实例', '自身无 map()'],
      [78, 'Array.prototype', '命中 map() ✓'],
      [122, 'Object.prototype → null', '链条末端'],
    ];
    chain.forEach(([y, title, sub], i) => {
      const hi = phase === 1 && i === 1;
      drawBox(194, y, 148, 30, hi ? emerald(0.95) : rgba(0.55), hi ? 'rgba(52,211,153,0.14)' : BG, 6);
      drawText(title, 268, y + 11, hi ? emerald(0.95) : '#f8fafc', 8.2, 700);
      drawText(sub, 268, y + 23, hi ? '#f8fafc' : muted(0.8), 7.6, 500);
      if (i < chain.length - 1) drawArrow(268, y + 30, 268, y + 44, rgba(0.65), 1.4);
    });
    const p2 = (t * 0.85) % 1;
    drawGlowDot(268, 49 + p2 * 44, 2.6, emerald(1));

    caption(
      pick(
        '外层函数执行完毕出栈，被内层引用的变量仍驻留堆中供闭包读取',
        '实例找不到属性时顺着原型指针向上委托，全量实例共享同一份方法',
        '闭包若被全局事件长期攥住不放，整片外层词法作用域将无法回收',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-virtual-dom-reconcile': (dc) => {
    const { t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, circle, line, caption, pick } = dc;
    const drawMiniTree = (cx: number, label: string, changed: boolean, col: string) => {
      drawText(label, cx, 22, col, 9, 700);
      const root: [number, number] = [cx, 44];
      const left: [number, number] = [cx - 28, 84];
      const right: [number, number] = [cx + 28, 84];
      const leaf1: [number, number] = [cx - 42, 124];
      const leaf2: [number, number] = [cx - 14, 124];
      const leaf3: [number, number] = [cx + 28, 124];
      line(root[0], root[1], left[0], left[1], muted(0.5), 1.3);
      line(root[0], root[1], right[0], right[1], muted(0.5), 1.3);
      line(left[0], left[1], leaf1[0], leaf1[1], muted(0.5), 1.3);
      line(left[0], left[1], leaf2[0], leaf2[1], muted(0.5), 1.3);
      line(right[0], right[1], leaf3[0], leaf3[1], muted(0.5), 1.3);
      [root, left, right, leaf1, leaf2].forEach(([nx, ny]) => circle(nx, ny, 9, BG, rgba(0.7), 1.4));
      circle(leaf3[0], leaf3[1], 10, changed ? 'rgba(251,191,36,0.22)' : BG, changed ? gold(0.95) : rgba(0.7), changed ? 2 : 1.4);
      drawText(changed ? '新' : '旧', leaf3[0], leaf3[1], changed ? gold(1) : muted(0.9), 8, 700);
    };

    drawMiniTree(68, '旧虚拟树', false, rgba(0.85));
    drawMiniTree(180, '新虚拟树', true, gold(0.95));

    // Diff scan line across same level
    const scanY = 44 + ((t * 0.6) % 1) * 86;
    line(22, scanY, 224, scanY, phase === 1 ? gold(0.85) : rgba(0.35), 1.2, [4, 3]);
    drawText('同层 + Key Diff', 124, 148, phase === 1 ? gold(0.95) : muted(0.85), 8.5, 700);

    // Patch arrow to Real DOM
    drawArrow(224, 124, 266, 124, phase === 2 ? emerald(0.95) : accent, 1.8);
    drawGlowDot(224 + ((t * 1.1) % 1) * 42, 124, 2.8, emerald(1));

    drawBox(270, 42, 74, 102, phase === 2 ? emerald(0.95) : rgba(0.6), BG, 8);
    drawText('真实 DOM', 307, 60, '#f8fafc', 9, 700);
    drawBox(280, 74, 54, 22, muted(0.4), 'rgba(148,163,184,0.08)', 4);
    drawText('保留不动', 307, 85, muted(0.85), 7.8, 500);
    drawBox(280, 106, 54, 26, phase === 2 ? emerald(0.95) : gold(0.8), 'rgba(52,211,153,0.16)', 4);
    drawText('精准 Patch', 307, 119, emerald(0.95), 8, 700);
    void rose;

    caption(
      pick(
        '状态变化先在内存中生成轻量虚拟树，不直接推倒重绘真实页面',
        '按同层级加唯一 Key 做启发式比对，把树差异计算压到线性耗时',
        '仅将最小改动补丁批量提交给真实 DOM，兼顾可维护性与性能下限',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-reactive-state': (dc) => {
    const { t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick } = dc;
    // Left: Reactive State Proxy
    drawBox(18, 44, 102, 92, phase === 1 ? gold(0.95) : accent, BG, 8);
    drawText('响应式状态 Proxy', 69, 60, accent, 8.8, 700);
    drawBox(28, 72, 82, 24, phase >= 1 ? gold(0.9) : rgba(0.5), 'rgba(251,191,36,0.12)', 5);
    drawText(`qty = ${1 + (Math.floor(t * 0.8) % 5)}`, 69, 84, '#f8fafc', 8.8, 700);
    drawBox(28, 102, 82, 24, muted(0.45), 'rgba(148,163,184,0.08)', 5);
    drawText('user = "Ada"', 69, 114, muted(0.85), 8.2, 500);

    // Center label
    drawText(phase === 0 ? 'Get · 收集依赖' : 'Set · 精准派发', 176, 30, phase === 0 ? accent : gold(0.95), 8.8, 700);

    // Right: Subscriber nodes
    const subs: [number, string, boolean][] = [
      [34, '总价计算 Effect', true],
      [78, '角标数字 Signal', true],
      [122, '无关侧边栏 (跳过)', false],
    ];
    subs.forEach(([y, label, linked], i) => {
      const active = linked && phase >= 1;
      drawBox(222, y, 120, 28, active ? emerald(0.95) : linked ? rgba(0.65) : muted(0.35), active ? 'rgba(52,211,153,0.14)' : BG, 6);
      drawText(label, 282, y + 14, active ? emerald(0.95) : linked ? '#f8fafc' : muted(0.6), 8.2, linked ? 600 : 500);
      if (linked) {
        if (phase === 0) {
          drawArrow(222, y + 14, 120, 84, accent, 1.5);
          const p = (t * 0.85 + i * 0.35) % 1;
          drawGlowDot(222 - p * 102, y + 14 + (84 - (y + 14)) * p, 2.5, accent);
        } else {
          drawArrow(120, 84, 222, y + 14, gold(0.9), 1.7);
          const p = (t * 1.0 + i * 0.35) % 1;
          drawGlowDot(120 + p * 102, 84 + (y + 14 - 84) * p, 2.7, emerald(1));
        }
      }
    });

    caption(
      pick(
        '渲染读取状态字段时，代理层自动记录依赖边并建立订阅图',
        '状态改写后顺着依赖图精准通知关联节点，不再手动同步视图',
        '细粒度信号直达受影响文本，无关组件完全跳过重算开销',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-microtask-frame': (dc) => {
    const { t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, bar, caption, pick } = dc;
    const boxes: [number, number, string, string, string][] = [
      [16, 74, '宏任务', 'Click / Timer', accent],
      [108, 92, '微任务队列', 'Promise.then (清空)', gold(0.95)],
      [218, 54, 'rAF', '动画帧', emerald(0.9)],
      [288, 56, 'Render', '屏幕重绘', emerald(0.95)],
    ];
    boxes.forEach(([x, w, title, sub, col], i) => {
      const hi = (phase === 0 && i <= 1) || (phase === 1 && i >= 2) || (phase === 2 && i === 1);
      drawBox(x, 34, w, 52, hi ? col : rgba(0.45), BG, 7);
      drawText(title, x + w / 2, 52, hi ? col : '#f8fafc', 9, 700);
      drawText(sub, x + w / 2, 70, muted(0.9), 7.6, 500);
      if (i < boxes.length - 1) {
        const nextX = boxes[i + 1][0];
        drawArrow(x + w, 60, nextX, 60, rgba(0.6), 1.5);
      }
    });

    const p = (t * 0.65) % 1;
    drawGlowDot(52 + p * 264, 60, 2.8, phase === 2 ? rose(1) : accent);

    // 16.6ms Frame Budget bar
    drawText('单帧预算：16.6 ms (60 Hz)', 180, 108, muted(0.95), 8.8, 700);
    drawBox(30, 120, 300, 26, rgba(0.55), BG, 6);
    if (phase < 2) {
      const used = 110 + Math.sin(t * 2.2) * 24;
      bar(34, 124, used, 18, accent, 4);
      bar(34 + used + 3, 124, 52, 18, gold(0.85), 4);
      bar(34 + used + 58, 124, 34, 18, emerald(0.85), 4);
      drawText('JS + 微任务 + 渲染 ≤ 16.6ms · 丝滑', 180, 133, '#070b14', 8, 700);
    } else {
      const fillW = 240 + ((t * 40) % 52);
      bar(34, 124, Math.min(292, fillW), 18, rose(0.85), 4);
      drawText('微任务死循环 / 长任务超时 → 渲染饿死掉帧', 180, 133, '#f8fafc', 8, 700);
    }

    caption(
      pick(
        '每执行完一个宏任务，引擎必须先把微任务队列全部清空',
        '屏幕刷新节拍触发 rAF 与绘制，将视觉变更对齐 16.6ms 帧周期',
        '长任务或无限微任务会堵死渲染出口，必须拆分任务让出主线程',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-bundler-treeshaking': (dc) => {
    const { t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, circle, line, caption, pick } = dc;
    // Entry node
    drawBox(16, 64, 66, 42, accent, BG, 7);
    drawText('main.ts', 49, 80, accent, 9, 700);
    drawText('应用入口', 49, 95, muted(0.85), 7.8, 500);

    // Module graph nodes (live vs dead)
    const mods: [number, number, string, boolean][] = [
      [134, 42, 'formatDate', true],
      [134, 86, 'debounce', true],
      [134, 130, 'unusedXml', false],
      [204, 62, 'uiButton', true],
      [204, 114, 'deadPolyfill', false],
    ];
    line(82, 85, 114, 42, emerald(0.8), 1.5);
    line(82, 85, 114, 86, emerald(0.8), 1.5);
    line(154, 42, 184, 62, emerald(0.8), 1.4);
    line(154, 86, 184, 62, emerald(0.8), 1.4);
    line(82, 85, 114, 130, rose(0.35), 1, [3, 3]);
    line(154, 130, 184, 114, rose(0.35), 1, [3, 3]);

    const shake = phase >= 1 ? Math.sin(t * 9) * 2.5 : 0;
    mods.forEach(([x, y, name, live]) => {
      const dx = live ? 0 : shake;
      const dy = !live && phase >= 1 ? ((t * 14) % 14) : 0;
      const col = live ? emerald(0.9) : phase >= 1 ? rose(0.45) : muted(0.6);
      circle(x + dx, y + dy, 16, BG, col, live ? 1.8 : 1.1);
      drawText(name, x + dx, y + dy, live ? '#f8fafc' : muted(0.65), 6.8, live ? 600 : 500);
    });

    // Output chunks
    drawArrow(224, 68, 256, 56, emerald(0.9), 1.6);
    drawArrow(224, 92, 256, 110, gold(0.9), 1.6);
    drawGlowDot(224 + ((t * 0.9) % 1) * 32, 68 - ((t * 0.9) % 1) * 12, 2.5, emerald(1));

    drawBox(258, 34, 86, 44, emerald(0.95), 'rgba(52,211,153,0.12)', 7);
    drawText('entry.js', 301, 51, emerald(0.95), 9, 700);
    drawText('仅留活跃代码', 301, 66, '#f8fafc', 7.8, 500);

    drawBox(258, 92, 86, 44, phase === 2 ? gold(0.95) : rgba(0.55), 'rgba(251,191,36,0.1)', 7);
    drawText('route.chunk', 301, 109, gold(0.95), 9, 700);
    drawText('路由按需懒加载', 301, 124, '#f8fafc', 7.8, 500);

    caption(
      pick(
        '打包器从入口静态扫描依赖图，理清全量模块引用链条',
        'Tree-Shaking 标记活跃导出，将未被引用的死代码从产物中摇落',
        '按路由拆包分割代码，首屏只下载当前所需片段大幅提速',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-ssr-hydration': (dc) => {
    const { t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, bar, caption, pick } = dc;
    // Left: Server
    drawBox(16, 36, 86, 98, phase === 0 ? accent : rgba(0.55), BG, 8);
    drawText('SSR 服务端', 59, 54, accent, 9.2, 700);
    drawText('拉取首屏数据', 59, 76, muted(0.9), 8, 500);
    drawText('直出 HTML', 59, 94, '#f8fafc', 8.5, 600);
    bar(28, 108, 62, 12, rgba(0.35), 4);
    drawText('FCP 极速', 59, 114, '#f8fafc', 7.5, 600);

    // Middle arrows: HTML stream + JS bundle
    drawArrow(102, 62, 174, 62, accent, 1.8);
    drawText('1. 完整 HTML', 138, 52, accent, 8, 600);
    drawGlowDot(102 + ((t * 1.1) % 1) * 72, 62, 2.8, accent);

    drawArrow(102, 108, 174, 108, phase >= 1 ? gold(0.95) : muted(0.45), 1.8);
    drawText('2. 客户端 JS', 138, 98, phase >= 1 ? gold(0.95) : muted(0.75), 8, 600);
    if (phase >= 1) drawGlowDot(102 + ((t * 0.8 + 0.4) % 1) * 72, 108, 2.8, gold(1));

    // Right: Browser Hydration state
    drawBox(178, 30, 166, 110, phase === 2 ? emerald(0.95) : rgba(0.65), BG, 8);
    drawText('浏览器页面视图', 261, 46, '#f8fafc', 9, 700);
    const hydrated = phase >= 1 ? Math.min(1, (t * 0.55) % 1.2) : 0;
    const rows: [number, string][] = [
      [58, '首屏标题与正文 (立即可见)'],
      [84, '商品筛选按钮 (水合绑定事件)'],
      [110, '购物车状态 (激活响应交互)'],
    ];
    rows.forEach(([y, label], i) => {
      const isLit = i === 0 || (phase >= 1 && hydrated > i * 0.35);
      const col = i === 0 ? accent : isLit ? emerald(0.95) : muted(0.45);
      drawBox(188, y, 146, 20, col, isLit ? 'rgba(52,211,153,0.12)' : 'rgba(148,163,184,0.06)', 4);
      drawText(label, 261, y + 10, isLit ? '#f8fafc' : muted(0.7), 7.8, isLit ? 600 : 500);
    });

    caption(
      pick(
        '服务端直出完整 HTML，用户告别漫长白屏瞬间看见内容',
        '客户端加载脚本遍历已有节点，逐个挂载事件完成水合激活',
        '水合空窗期内按钮看得见点不动，需用流式渲染与选择性水合提速',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-cors-same-origin': (dc) => {
    const { t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick } = dc;
    // Left Origin A
    drawBox(16, 40, 92, 92, accent, BG, 8);
    drawText('前端站点 A', 62, 58, accent, 9, 700);
    drawText('https://app.com', 62, 76, '#f8fafc', 7.8, 500);
    drawText('浏览器安全沙箱', 62, 102, muted(0.85), 7.8, 500);

    // Right Origin B
    drawBox(252, 40, 92, 92, phase === 2 ? emerald(0.95) : gold(0.85), BG, 8);
    drawText('目标接口 B', 298, 58, phase === 2 ? emerald(0.95) : gold(0.95), 9, 700);
    drawText('https://api.io', 298, 76, '#f8fafc', 7.8, 500);
    drawText(phase === 2 ? 'Allow-Origin ✓' : '异源服务器', 298, 102, phase === 2 ? emerald(0.95) : muted(0.85), 7.8, 600);

    // Center SOP Barrier
    const barrierCol = phase === 0 ? rose(0.95) : phase === 1 ? gold(0.9) : emerald(0.9);
    line(180, 26, 180, 142, barrierCol, 2, phase === 2 ? [4, 4] : undefined);
    drawBox(140, 16, 80, 20, barrierCol, BG, 10);
    drawText(phase === 0 ? '同源策略拦截' : phase === 1 ? 'OPTIONS 预检' : 'CORS 白名单放行', 180, 26, barrierCol, 7.6, 700);

    const p = (t * 0.9) % 1;
    if (phase === 0) {
      drawArrow(108, 72, 174, 72, rose(0.9), 1.7);
      drawGlowDot(108 + p * 66, 72, 2.8, rose(1));
      drawText('跨源响应被拒读 ✗', 180, 108, rose(0.95), 8.2, 700);
    } else if (phase === 1) {
      drawArrow(108, 66, 250, 66, gold(0.9), 1.6);
      drawArrow(250, 100, 108, 100, gold(0.9), 1.6);
      drawText('OPTIONS 询问许可', 180, 56, gold(0.95), 7.8, 600);
      drawText('204 返回允许头', 180, 112, gold(0.95), 7.8, 600);
      drawGlowDot(108 + p * 142, 66, 2.6, gold(1));
      drawGlowDot(250 - p * 142, 100, 2.6, gold(1));
    } else {
      drawArrow(108, 68, 250, 68, accent, 1.7);
      drawArrow(250, 102, 108, 102, emerald(0.95), 1.7);
      drawGlowDot(108 + p * 142, 68, 2.7, accent);
      drawGlowDot(250 - p * 142, 102, 2.7, emerald(1));
      drawText('安全返回 JSON 数据 ✓', 180, 118, emerald(0.95), 8, 700);
    }
    void rgba;

    caption(
      pick(
        '协议、域名或端口任一不同即异源，浏览器拦截脚本读取响应防窃密',
        '复杂跨域请求先发 OPTIONS 预检，向服务端确认方法与请求头许可',
        '跨域放行权在目标服务器响应头，而非前端单方面绕过限制',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-web-vitals': (dc) => {
    const { t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, bar, caption, pick } = dc;
    const metrics: [number, string, string, number, number, string][] = [
      [20, 'LCP 加载', '≤ 2.5s', 0.82, 0.34, phase === 0 ? accent : emerald(0.9)],
      [134, 'INP 响应', '≤ 200ms', 0.78, 0.28, phase === 1 ? gold(0.95) : emerald(0.9)],
      [248, 'CLS 稳定', '≤ 0.10', 0.74, 0.14, phase === 2 ? emerald(0.95) : accent],
    ];

    metrics.forEach(([x, title, target, badRatio, goodRatio, hiCol], i) => {
      const optimized = phase === 2 || (phase === 1 && i < 2);
      const ratio = (optimized ? goodRatio : badRatio) + Math.sin(t * 2 + i) * 0.03;
      const col = optimized ? emerald(0.95) : rose(0.9);
      drawBox(x, 26, 94, 118, phase === i ? hiCol : rgba(0.45), BG, 8);
      drawText(title, x + 47, 43, '#f8fafc', 9.2, 700);
      drawText(`达标 ${target}`, x + 47, 58, muted(0.85), 7.8, 500);

      // Vertical bar meter
      drawBox(x + 32, 70, 30, 50, rgba(0.35), 'rgba(148,163,184,0.1)', 4);
      const fillH = Math.max(4, Math.min(46, ratio * 46));
      bar(x + 34, 118 - fillH, 26, fillH, col, 3);
      drawText(optimized ? '优秀 ✓' : '偏高 !', x + 47, 133, col, 8.2, 700);
    });

    caption(
      pick(
        'LCP 紧盯首屏核心大图与主标题何时呈现，直接决定加载体感',
        'INP 度量点击到下一次绘制的交互延迟，精准暴露主线程卡顿',
        'CLS 守住布局稳定不跳动，三项指标必须靠线上真实用户数据验收',
      ),
      muted(0.95),
      174,
    );
  },

  'fe-micro-frontend-island': (dc) => {
    const { t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick } = dc;
    // Left: Micro-Frontends Shell + Sandboxes
    drawText('微前端 · 多团队独立交付', 92, 20, phase === 0 ? accent : muted(0.85), 8.8, 700);
    drawBox(16, 30, 152, 116, phase === 0 ? accent : rgba(0.5), BG, 8);
    drawText('主壳路由 Shell', 92, 44, '#f8fafc', 8.2, 600);
    const apps: [number, string, string][] = [
      [26, '计费子应用', accent],
      [76, '监控子应用', gold(0.9)],
      [126, '权限子应用', emerald(0.9)],
    ];
    apps.forEach(([x, label, col], i) => {
      const active = Math.floor(t * 1.1) % 3 === i;
      drawBox(x, 56, 34, 78, active ? col : rgba(0.45), active ? 'rgba(6,182,212,0.12)' : 'rgba(15,23,42,0.6)', 5);
      drawText(label.slice(0, 2), x + 17, 84, active ? col : '#f8fafc', 8.2, 700);
      drawText('沙箱', x + 17, 102, muted(0.85), 7.5, 500);
      if (active) drawGlowDot(x + 17, 64, 2.5, col);
    });

    // Right: Islands Architecture
    drawText('孤岛架构 · 局部按需水合', 268, 20, phase >= 1 ? emerald(0.95) : muted(0.85), 8.8, 700);
    drawBox(192, 30, 152, 116, phase >= 1 ? emerald(0.85) : rgba(0.5), 'rgba(148,163,184,0.06)', 8);
    drawText('零 JS 静态 HTML 海洋', 268, 46, muted(0.85), 8, 500);

    // Two glowing interactive islands
    const pulse = 0.55 + 0.45 * Math.sin(t * 3);
    drawBox(204, 62, 58, 42, emerald(pulse), 'rgba(52,211,153,0.16)', 7);
    drawText('搜索孤岛', 233, 78, emerald(0.95), 8.2, 700);
    drawText('独立水合', 233, 93, '#f8fafc', 7.4, 500);

    drawBox(274, 88, 58, 42, gold(pulse), 'rgba(251,191,36,0.16)', 7);
    drawText('购物车岛', 303, 104, gold(0.95), 8.2, 700);
    drawText('可见时加载', 303, 119, '#f8fafc', 7.4, 500);

    drawGlowDot(233, 62, 2.5, emerald(1));
    drawGlowDot(303, 88, 2.5, gold(1));

    caption(
      pick(
        '微前端按业务域拆分仓库与部署，配合沙箱让多团队并行发版',
        '孤岛架构默认输出零脚本静态页，仅对局部交互组件按需水合',
        '边界隔离换来解耦与极致首屏，但切忌在小团队盲目过度拆分',
      ),
      muted(0.95),
      174,
    );
  },
};
