# Canvas 实现与自动检查

## 修改绘制器

- 学科绘制器位于 `src/components/dynamic/`，入口是 `src/components/DynamicIntuitionCanvas.tsx`。新增词条时核对数据中的 diagram 键、学科模块导出和入口注册，沿用项目的 `SceneDrawer` 与 `DrawContext`。检查 `tests/web/invariants.test.ts` 中的覆盖断言，数量以实际数据为准。
- 逻辑画布 360 × 190。复用 `canvasUtils.ts` 的几何、文字和配色工具。现有 Canvas 的 `phase` 对应 `core / flow / system`。保持主体位置稳定，按讲解推进视觉重点。需要图注时用一句短话，给底部留出空间。独立首屏插画不必照搬这套分段。
- `t` 是绘制器的动画时钟。离屏、后台、减少动态效果会影响计时。用它画局部动作，口播中的事件依赖真实播放位置或当前段落。检查初始帧和暂停画面。
- 坐标有限，矩形尺寸、圆弧和渐变半径非负。检查周期函数在极值处的尺寸。每次保存绘图状态都要配对恢复，不得出现负栈深或正的 `shadowBlur`。在真实渲染中另查重叠、裁切、文字对比度。

## 从项目根运行

~~~powershell
node .agents/skills/verify-concept-canvas/scripts/canvas-doctor.mjs
~~~

已有本次启动的本地预览时可加 `--url http://127.0.0.1:5199`。这只附加页面健康检查。检查退出码、JSON 中的 `ok` 和各项 `passed`，有失败时查看对应命令的完整输出。

工具运行 TypeScript 项目检查、动态绘制目录 lint、渲染覆盖及几何测试。需要定位某一类错误时单独运行对应命令。

~~~powershell
npx tsc -b
npx oxlint src/components/dynamic
npx vitest run tests/web/invariants.test.ts --exclude "**/.vitest/**" -t "Renderer Coverage Bijection Proofs|Canvas Geometry"
~~~

测试在多个阶段和时间点调用绘制器。即使全部通过，也需按[实际页面](canvas-stage-rendering.md)检查用户能否找到动图、看懂关键变化。
