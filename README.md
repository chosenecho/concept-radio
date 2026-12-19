# 概念电台

概念电台为有初中基础的普通成年人提供理工科短讲。每篇讲清一个可核实的概念，关掉屏幕也能听懂。

[第一期选题规划](docs/topics.md) 收录 6 个专题、36 个概念，均已通过成品验收。每个概念有独立小图标，专题使用专属封面，播放器提供双声线音频和同步动画。

先读 [项目设计文档](PDR.md)，版本变化见 [CHANGELOG](CHANGELOG.md)。当前只维护 Web，开发主线为 main。

开发规范　[前端设计与交互](docs/frontend.md) · [后端架构与内容交付](docs/architecture.md) · [本地版本与回退](docs/release.md)

制作规范　[概念写作](sop/concept.md) · [概念小图标](sop/icon.md) · [音频制作](sop/audio.md) · [动态插画](sop/illustration.md)

## 本地运行

已验证 Windows、Node.js 24 和 npm 11。在项目根目录执行以下命令。

~~~powershell
npm.cmd ci
npm.cmd run dev
~~~

打开终端给出的地址，空库时首页显示“暂无节目”。

用 `npm.cmd run content` 盘点进度。用 `npm.cmd run review` 联调待验收成品。默认开发和构建只展示已验收且编入专题的内容。

在 review 给出的本地地址后追加以下路径，按实际编号替换。独立预览只读单篇目录，不要求另一组素材已经完成。

| 路径 | 用途 |
| --- | --- |
| `/preview/audio/CR-0001` | 任一已有音轨单独试听，播放另一条时自动暂停前一条 |
| `/preview/illustration/CR-0001` | 动画播放、暂停、按进度检查、下载当前帧、查看已有封面 |
| `/` | 已审稿且素材齐全、已编入专题的节目联调 |

## 从哪里开始修改

| 任务 | 位置 |
| --- | --- |
| 页面、搜索、收藏与歌单 | [应用](src/app/) |
| 音频、队列、字幕与手势 | [播放器](src/player/) |
| 用户数据迁移 | [本地存储](src/app/storage.js) |
| 配色与布局 | [样式](src/styles/) |
| 编辑稿件和目录 | [概念](content/concepts/) · [专题](content/topics/) |
| 维护概念小图标和专题封面 | [按 CR 编号绘制图标](src/app/symbols.js) · [按 TP 编号绘制封面](src/app/posters.js) |
| 维护录音和字幕 | 单篇 audio 目录与 [导入工具](tools/import_qwen.py) |
| 维护图解 | 单篇 illustration 目录与 [动画渲染模块](src/illustrations/) |

## 验证

~~~powershell
npm.cmd run check:media
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
~~~

preview 只在本地提供已构建的 dist。按 Ctrl+C 停止。音频工具的单元测试需要 Python 3.12。浏览器回归需要 Python Playwright 和 Chromium，并在构建成功后执行。

~~~powershell
python -B -X utf8 -m unittest discover -s tests
npm.cmd run test:browser
~~~

非空构建和媒体测试需要 Python 3.12 和 PATH 中的 FFmpeg。test:browser 先检查 dist，再对临时副本生成的合成音与占位图做非空回归，退出时清理副本。生产批次、归档和报告留在 .local。空库可用 `npm.cmd run release -- check --allow-empty` 做本地预检。发布前核对 PDR 第八节，目前没有自动上线命令。
