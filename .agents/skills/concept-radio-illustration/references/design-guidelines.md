# 动态插画设计参考

每组先列原文要点，再给出概念电台的应用方法。画布尺寸、示例线宽和专题配色来自本项目，按实际显示效果取舍。

## 画面拥挤，或第一眼看错了地方

| 原文 | 设计要点 | 在本项目里怎么用 |
| --- | --- | --- |
| [IBM Design Language · Illustration overview](https://www.ibm.com/design/language/illustration/overview/) | 插画围绕一个明确的意思组织，控制细节与视觉重量 | 把画面缩小，问最先看见的是琴弦中点还是固定它的螺丝。优先简化抢眼的非关键部件 |
| [IBM · Flat style](https://www.ibm.com/design/language/illustration/flat-style/design/) | 用基本几何形、色块和明确的间距组织轮廓与叠放 | 先画锅口、锅底、水面和热源。缩小后把手仍可辨，就无需再加多层金属反光 |
| [IBM · Line style](https://www.ibm.com/design/language/illustration/line-style/design/) | 让不同线宽有明确分工，给相邻线条留足空间 | 在 640 × 400 画布上可从主线 6、辅助线 2 至 3 个画布单位试起。若手机上波形和网格混成一片，先减网格。齿距等物理量按模型绘制 |

## 动画在动，过程却很难跟上

[Apple Human Interface Guidelines · Motion](https://developer.apple.com/design/human-interface-guidelines/motion) 强调动效要帮助理解、符合预期，并让无法观看运动的人也能获得关键信息。

在图解中把因果顺序画出来。锅底点火后出现局部升温，暖水从中央上升，再沿两侧回流。用静止的锅壁和水面作为参照。暂停后检查流向，若只能看到两个圆环，就加强轨迹上的方向标记。减少动态效果时用结果帧、替代文字和讲解保留关键信息。

## 两组量看起来差不多，或容易得出相反结论

- [英国国家统计局 ONS · Principles](https://service-manual.ons.gov.uk/data-visualisation/guidance/principles) 建议直接展示最有助于理解结论的比较。讲频率，给两根弦同样长的观察时间。讲振幅，固定频率和纵向比例。只改变正在解释的因素。
- [ONS · Axes and gridlines](https://service-manual.ons.gov.uk/data-visualisation/guidance/axes-and-gridlines) 说明尺度如何影响判断，小屏需要更少的辅助线。讲采样率，把两行波形的起止位置对齐，共用一段时长标记。右端是下一周期起点，避免重复计数。

## 手机上辨不清，或只能靠颜色猜

- [W3C WCAG 2.2 · 1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) 要求信息有颜色以外的视觉线索。把画面转为灰度作辅助检查。若新旧采样点无法区分，可以用圆点和菱形。若冷热水混在一起，可以用轨迹位置和流向辅助判断。
- [W3C WCAG 2.2 · 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) 对理解内容所必需的图形部分，一般要求与相邻颜色的对比度至少达到 3∶1。检查指针与轮面、采样点与波形、箭头与流带相接处。渐变要看最难辨认的位置。纯装饰纹理无需同等强调。细线缩小后仍要实看，灰度观察不能代替对比度测量。
