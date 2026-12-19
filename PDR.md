# 概念电台项目设计与开发文档（PDR）

更新于 2026-12-19 · 适用于本地 main 的单入口 Web 工程。变更记录见 [CHANGELOG](CHANGELOG.md)。

页面、操作和验收场景见 [前端设计与交互规范](docs/frontend.md)。数据流、发布与扩展方案见 [后端架构与内容交付](docs/architecture.md)。两份文档分别标明现行行为和后续建议。

当前主线已清空旧内容。空库显示“暂无节目”，不读取或覆盖旧用户记录。下文的播放功能和交付要求适用于重新入库后。

## 1. 产品与交付边界

用户在通勤、散步或家务中打开一个主题，连续听几篇短讲。每篇先说明一个概念，再用一个具体例子讲清楚。用户可以关掉画面理解主线，也可以停下来查字幕、看图解、收藏主题或整理歌单。中断后，用户应能回到先前的内容和位置。

产品验收要分别观察能否独立听懂、能否用另一个例子解释、是否愿意继续听。记录需要回听的位置及原因。开发者自测、受邀听众反馈和自动化结果分开记录。自动化能核对资源和行为，听感与理解程度仍需真人判断。

| 范围 | 当前依据 | 维护约定 |
| --- | --- | --- |
| 移动 Web | 根目录 index.html 加载的电台 | 默认开发和验收对象 |
| 内容 | content/concepts、content/topics | 原稿、前台目录及双音色时间轴按 ID 关联 |
| 运行资源 | 单篇目录的 audio、illustration | 每篇两份录音、一幅静态图、一个正式动画模块 |
| 工具与验收 | tools、tests | 音频生产、资源契约和浏览器回归 |

当前只维护 Web。历史 React 客户端、Android 试验、旧原型、旧批次工具与备选动画可从 e7c6edc 追溯。没有确定其他客户端的发布计划、固定内容上限或收费模式。

## 2. 如何判断正在改哪一版

在仓库根目录的 main 继续开发。入口为 index.html。其他工作树可能停在旧版本。开始前检查当前路径、分支和待提交改动。

~~~powershell
git status -sb
git worktree list
git log -1 --oneline
git rev-list --left-right --count HEAD...origin/main
~~~

最后两个数字分别表示本地独有和远程跟踪分支独有的提交数。需要核对远程时先 fetch，再看差异。已有未提交成果先分组保存，逐项检查同名动画、数据表和二进制文件，避免整目录覆盖。

[线上站点](https://radio.chosenecho.dpdns.org/) 仍需根据部署记录确认版本。本地构建使用同源的带摘要资源。开发目录与部署环境分别验收。

## 3. 用户操作与状态

| 用户动作 | 当前行为 | 回归时重点检查 |
| --- | --- | --- |
| 找节目 | 首页按专题的分类筛选。搜索匹配主题名和概念名 | 切换分类、清空搜索、无结果和返回列表 |
| 开始播放 | 点单篇或从主题、歌单全部播放。底栏保留当前节目 | 播放顺序来自本次选择，收起播放器后声音持续 |
| 看图或读稿 | 播放器在图解与全文之间切换，可点句跳转，滚动后可回到当前句 | 触摸横滑、鼠标操作、纵向阅读和进度拖动互不抢占 |
| 调整播放 | 支持倍速、列表循环、单个循环和顺序播放。切换 Serena 或 Ryan 时按原进度比例换算位置 | 换声后时长、字幕、音频源同步，末篇行为匹配当前模式 |
| 管理个人内容 | “我的”提供继续收听、最近收听、收藏主题和自建歌单 | 刷新、重复添加、空歌单、取消收藏及最近记录上限 50 |
| 遇到异常 | 音频加载失败时提供重试，动画加载失败时保留静态图 | 断网重试、减少动态效果、系统明暗切换和窄屏布局 |

[本地存储模块](src/app/storage.js) 将进度、收藏、歌单及当时的专题和概念编号顺序保存在 concept-radio-v3。重排后按专题 ID 和概念 ID 恢复位置。已移除的引用会从当前列表移除，迁移前保留一次本地备份。联调使用独立的 concept-radio-review。旧库 v2 记录原样保留，新库不继承旧编号的播放记录。

## 4. 目录结构

一篇概念只存一份。以下是路径示意，建稿时才创建对应目录，按需添加文件。

~~~text
content/
  concepts/
    CR-0001-概念名/
      concept.json
      script.txt
      audio/
        male.mp3
        male.json
        female.mp3
        female.json
      illustration/
        scene.mjs
        cover.png
  topics/
    TP-001-专题名.json
~~~

概念按四位编号递增，从 CR-0001 开始。改名同步改目录名和 title，保留编号。专题用三位编号排序，按 concepts 数组顺序播放。同一概念可加入多个专题，每个专题只引用一次。调整专题只改对应 JSON。

草稿备选、原音、对齐缓存、试画和截图分别放到 .local/production/<概念编号>/ 下的 writing、audio、illustration。临时文件不提交。共享绘图代码放在 src/illustrations/core。public 只放站点通用静态文件。

## 5. 内容和资源契约

概念的 concept.json 和专题文件分别采用以下格式。示意名称需替换为实际名称。

~~~json
{"id":"CR-0001","title":"概念名","review":{}}
~~~

~~~json
{"id":"TP-001","title":"专题名","category":"分类名","concepts":["CR-0001"]}
~~~

- script.txt 是唯一口播正文。UTF-8，每个非空行一句。稿件摘要使用统一 LF 换行、去除首尾空白后的正文。
- male 对应 Ryan，female 对应 Serena。每份音轨 JSON 保存 voice、scriptSha256、MP3 的 sha256、逐句码点数 lengths 和分组句末秒数 ends，末句结束于音频末尾。
- scene.mjs 导出 alt、beats 和 draw(ctx, progress)。画布为 640 × 400，进度从 0 到 1。beats 用从零开始的句序和动画进度配对，无同步点用空数组。cover.png 用于列表和静态回退。
- [内容扫描工具](tools/content.mjs) 自动生成播放器数据和动画入口。构建产物 dist/catalog.json 仅供核对，禁止手工维护。

## 6. 内容生产与验收

1. 按 [概念写作](sop/concept.md) 交稿。用户确认后，AI 运行 `npm.cmd run content -- CR-0001`，把返回的 script 摘要写入 concept.json 的 review.script。
2. [音频](sop/audio.md) 和 [动态插画](sop/illustration.md) 并行制作，各自只改本篇对应子目录。音频批次放在 .local/production/CR-0001/audio。其 tempo-1.3x 下放 CR-0001-Ryan.mp3、CR-0001-Serena.mp3 和各自同名 JSON，记录 mp3Sha256、scriptSha256 和 model。运行以下命令导入，再加 --check 核对。重新制音时清掉对应的 player-alignment 旧缓存。

~~~powershell
python -B -X utf8 tools/import_qwen.py --concept CR-0001 --batch .local/production/CR-0001/audio
~~~

3. 编入专题后，执行 `npm.cmd run review` 联调已审稿且素材齐全的节目。估算句界必须逐句复核，修正后将对应音轨和缓存的 timingQuality 从 estimated-review-required 改为 manually-reviewed。用户确认成品后，AI 再运行单篇盘点，将 final 摘要写入 review.final。改稿会使原审稿和录音失效，更换素材需重新验收。

## 7. 验证与已知限制

运行 `npm.cmd run content` 查看各篇进度、异常、专题归属和下一个编号。未编入专题的概念保留在库中。默认开发和构建只展示已验收且编入专题的节目，空专题自动隐藏。

按 [README](README.md#验证) 执行单测、构建和浏览器检查。文件摘要只能判断版本是否匹配。画面语义、校听和音画同步仍需实际验收。

## 8. 版本、发布与回退

main 保存可继续开发的集成版本。功能和原型可用短期分支与独立工作树，交付时明确合并提交与验收范围。临时音频、缓存、截图和观察记录留在本地。修改产品行为、数据格式、生产方式或发布流程时同步更新本文件，版本变化记入 CHANGELOG。

当前 package.json 仍为 0.0.0，无正式版本标签。下一次经确认发布时再定版本号、记录提交、构建清单摘要和部署标识，并为实际发布的提交打标签。内容变化可通过稿件 ID、音色和 SHA-256 单独追踪。版本号、catalogVersion 和音频摘要分别服务于发布、用户数据迁移和资源识别。

当前只提供本地构建和预览命令。旧 deploy 命令依赖已移除的内测目录，不能复现线上 Worker 和 Pages 的两步发布，已随旧流程移除。下一次发布前核对 [Wrangler 配置](wrangler.jsonc)、Pages 实际生产源及音频路由。确认构建产物范围，验证首页、脚本、音频范围请求、字幕和缓存，再按授权发布。

回退前记录当前部署和清单。恢复上一个已验证的前端产物及对应资源路径，保留旧摘要文件供缓存中的页面使用。检查新版写入的本地数据能否被旧版读取，避免通过清空用户记录解决迁移问题。最后复测首页、两种声音、续听及字幕。
