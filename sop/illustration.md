# 动态插画 SOP

制作、重绘或评审概念动图时，使用项目技能 [`$concept-radio-illustration`](../.agents/skills/concept-radio-illustration/SKILL.md)。[设计指南与应用示例](../.agents/skills/concept-radio-illustration/references/design-guidelines.md)收录了八篇原文和针对常见画面问题的做法。[六个专题的配色与四篇试画](../docs/illustration-design-study.md)供构图时参考。

## 开工与设计

运行 `npm.cmd run content`，确认文稿已审。读本篇 `script.txt`、`sources.md` 和[选题表](../docs/topics.md)。文稿定稿后即可与音频并行制作。

本篇的 `cover.png` 供播放器静态回退。列表使用[独立小图标](icon.md)，专题使用[独立封面](../src/app/posters.js)。三者分开设计，禁止用动画截图代替小图标。

1. **选一个关系。** 找出关键句，写清谁变了、谁没变、观众可能看错什么。按 [ONS 的比较原则](https://service-manual.ons.gov.uk/data-visualisation/guidance/principles)选择参照。比较快慢就固定观察时长，比较大小就统一尺度和基线。画图表时按[坐标轴与网格线指南](https://service-manual.ons.gov.uk/data-visualisation/guidance/axes-and-gridlines)精简辅助线。
2. **先画结果帧。** 参照 [IBM 插画规范](https://www.ibm.com/design/language/illustration/overview/)，用[几何造型与留白](https://www.ibm.com/design/language/illustration/flat-style/design/)区分主体和背景，用[线宽与间距](https://www.ibm.com/design/language/illustration/line-style/design/)区分运动轨迹和参照线。缩到 320 像素宽的手机上，确认第一眼看到的就是关键对象。删掉抢眼的装饰，保留有助于理解的接触点、转向和单位。
   简约方向还要遵守[几何编辑插画规范](../docs/illustration-simple-style.md)。先用起始、转折、结果三帧检查物体和关系，再决定是否需要补充标注。未通过遮字辨识检查时，不得用文字或配色掩盖造型问题。
3. **画清动作。** 参照 [Apple 动效指南](https://developer.apple.com/design/human-interface-guidelines/motion)，让动作按因果顺序出现。保持真实的运动关系，标明慢放、放大和抽象示意。用 `beats` 对齐关键句，按当前进度直接绘制，确保拖回同一时刻能复现同一画面。

## 看样与交付

1. **静音看样。** 启动 `npm.cmd run review`，打开 `/preview/illustration/<编号>`。请独立看样员先遮住标题和字幕看完，再说出谁变了、谁没变。对照原稿和来源，逐帧检查转折前后、方向、比例、遮挡和复位。重绘时对照同一时刻的原版与试画，返修后复看。
2. **检查小屏和静态图。** 在 320 和 390 像素宽的视口按实际显示尺寸检查。按 [W3C 颜色使用](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)和[非文本对比度](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)指南，用位置、形状或长度补充颜色信息，检查必要图形与相邻颜色的对比度是否达到 3∶1。选一帧缩小后仍能看懂的画面做 8∶5 封面，在 `alt` 中写明关键变化。
3. **带声复核。** 录音就绪并编入专题后，从联调首页分别播放 Ryan 和 Serena。检查关键句、暂停、跨句拖动、变速、重播、切篇和减少动态时的封面回退。运行 `npm.cmd run check:media`，交付预览并说明未验证项。用户确认后按 [PDR](../PDR.md#6-内容生产与验收) 登记成品摘要。

试画和导出视频留在 `.local/production/<编号>/illustration/`。本篇 `illustration/` 只交付 [scene.mjs 和 cover.png](../PDR.md#5-内容和资源契约)。

独立预览读取单篇目录。只做试画时，在本地预览页挂载试画模块，保留已验收文件和摘要。

## 已定稿示例

- [频率](../content/concepts/CR-0001-频率/illustration/scene.mjs)　先看一次完整往复，再用等宽曲线比较同一时间内的两次和四次振动。
- [热传导](../content/concepts/CR-0002-热传导/illustration/scene.mjs)　先看沿棒温度计依次升高，再放大原子振动和电子双向传能。区分物质运动与净传热方向。
- [传动比](../content/concepts/CR-0003-传动比/illustration/scene.mjs)　让 20 齿和 60 齿的齿轮反向啮合，用指针和弧线标出一圈与三分之一圈。
