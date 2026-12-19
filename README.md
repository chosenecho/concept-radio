# 概念电台

面向日常收听的跨学科概念短讲。每篇概念的稿件、音频与插画放在一起，专题按编号引用。

先读 [项目设计文档](PDR.md)，版本变化见 [CHANGELOG](CHANGELOG.md)。当前只维护 Web，开发主线为 main。

开发规范　[前端设计与交互](docs/frontend.md) · [后端架构与内容交付](docs/architecture.md)

制作规范　[概念写作](sop/concept.md) · [音频制作](sop/audio.md) · [动态插画](sop/illustration.md)

## 本地运行

已验证 Windows、Node.js 24 和 npm 11。在项目根目录执行以下命令。

~~~powershell
npm.cmd ci
npm.cmd run dev
~~~

打开终端给出的地址，空库时首页显示“暂无节目”。

用 `npm.cmd run content` 盘点进度。用 `npm.cmd run review` 联调待验收成品。默认开发和构建只展示已验收且编入专题的内容。

## 从哪里开始修改

| 任务 | 位置 |
| --- | --- |
| 页面、搜索、收藏与歌单 | [应用](src/app/) |
| 音频、队列、字幕与手势 | [播放器](src/player/) |
| 用户数据迁移 | [本地存储](src/app/storage.js) |
| 配色与布局 | [样式](src/styles/) |
| 编辑稿件和目录 | [概念](content/concepts/) · [专题](content/topics/) |
| 维护录音和字幕 | 单篇 audio 目录与 [导入工具](tools/import_qwen.py) |
| 维护图解 | 单篇 illustration 目录与 [动画渲染模块](src/illustrations/) |

## 验证

~~~powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
~~~

preview 只在本地提供已构建的 dist。按 Ctrl+C 停止。音频工具的单元测试需要 Python 3.12。浏览器回归需要 Python Playwright 和 Chromium，并在构建成功后执行。

~~~powershell
python -B -X utf8 -m unittest discover -s tests
python -B -X utf8 tests/browser.py
~~~

临时预览、生产批次、截图和报告放在 .local 下。发布前核对 PDR 第八节，目前没有自动上线命令。
