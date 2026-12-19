# 动态插画 SOP

运行 `npm.cmd run content`，确认文稿已审。读本篇 `script.txt`、`sources.md` 和[选题表](../docs/topics.md)。文稿定稿后即可与音频并行制作。

本篇的 `cover.png` 供播放器静态回退。列表使用[独立小图标](icon.md)，专题使用[独立封面](../src/app/posters.js)。三者分开设计，禁止用动画截图代替小图标。

1. **选一个关系。** 用一句话说清观众要看见什么变化。比较快慢就固定观察时长，解释传递就让参照物留在原位，展示机械运动就让接触点和转向可见。
2. **画清动作。** 先按 320 像素宽的手机检查构图。用位置、轨迹或长度表现差异，少放字。慢放、放大和抽象模型要标明。用 `beats` 对齐关键句，按当前进度直接绘制，确保拖回同一时刻能复现同一画面。
3. **静音看样。** 启动 `npm.cmd run review`，打开 `/preview/illustration/<编号>`。请独立看样员先遮住标题和字幕看完，再说出谁变了、谁没变。对照原稿和来源，逐帧检查转折前后、方向、比例、遮挡和复位。返修后复看。选一帧缩小后仍能看懂的画面做 8∶5 封面。
4. **带声复核。** 录音就绪并编入专题后，从联调首页分别播放 Ryan 和 Serena。检查关键句、暂停、跨句拖动、变速、重播、切篇和减少动态时的封面回退。运行 `npm.cmd run check:media`，交付预览并说明未验证项。用户确认后按 [PDR](../PDR.md#6-内容生产与验收) 登记成品摘要。

试画和导出视频留在 `.local/production/<编号>/illustration/`。本篇 `illustration/` 只交付 [scene.mjs 和 cover.png](../PDR.md#5-内容和资源契约)。

## 已定稿示例

- [频率](../content/concepts/CR-0001-频率/illustration/scene.mjs)　先看一次完整往复，再用等宽曲线比较同一时间内的两次和四次振动。
- [热传导](../content/concepts/CR-0002-热传导/illustration/scene.mjs)　先看沿棒温度计依次升高，再放大原子振动和电子双向传能。区分物质运动与净传热方向。
- [传动比](../content/concepts/CR-0003-传动比/illustration/scene.mjs)　让 20 齿和 60 齿的齿轮反向啮合，用指针和弧线标出一圈与三分之一圈。
