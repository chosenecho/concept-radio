# 本地发布预检、归档与回退

从 0.1.1 起，Pages 上传须在该版本仓库根目录执行，确保一并编译 functions/assets 下的音频范围请求处理器。dist 归档只含静态文件，回退时需配套使用发布提交的 functions 目录。主域名 radio.chosenecho.dpdns.org 由 wrangler.jsonc 中的 concept-radio Worker 提供。先部署 concept-radio.pages.dev，再部署主域名，使用同一份归档。核验两处 MP3 的 206 响应和续听位置。

在仓库根目录运行。所有命令只操作本地文件。版本号用于标记一套构建产物，不会修改 package.json、打 Git 标签或部署站点。

## 预检

先按 [README](../README.md#验证) 完成测试，再检查候选产物。

~~~powershell
npm.cmd run release -- check
~~~

`check` 调用 `npm run build`，把正式构建输出到临时目录，完成后删除临时产物。已有 dist 和已归档版本保持原样。预检会核对 HTML 入口脚本、样式，并按每篇的 `coverSha256`、`darkCoverSha256`（如有）和双音轨摘要查找对应的 PNG 与 MP3，并拒绝在同一个已缓存的 /assets/ 路径下更换文件内容。

对比基线是上次成功归档或回退的本地版本，记录在 `.local/releases/current`。普通 build 会覆盖 dist，但不会改动基线。第一次没有基线时，报告中 baseline 为 null，所有可见编号按新增列出。此时请另行核对预期节目单和实际线上版本。

| 报告字段 | 复核项目 |
| --- | --- |
| entries、topics | 正式可见的去重篇数和专题数 |
| changes 下的 added、removed | 新增或消失的 CR 和 TP 编号。尤其留意待重新验收的旧节目，以及失去最后一篇节目的专题 |
| entries.changed | 标题、成品摘要 revision、音频摘要 audio 的变化。voices 列出录音文件有变的 Ryan 或 Serena |
| topics.changed | 变更前后的标题、分类和成员顺序。同一节目从某专题移出后仍在其他专题可见时，检查这里 |
| commit、dirty | 构建时的 Git 提交和工作区是否有未提交改动。dirty 为 true 时仅凭该提交无法保证复现 |

预检和归档均默认阻止空库或任何已消失的节目、专题。发现遗漏时先用 `npm.cmd run content` 查验收状态和专题引用。仅在有意移除且已核对完整列表时，才给命令追加确认参数。

~~~powershell
# 首次演练空库
npm.cmd run release -- check --allow-empty

# 计划下架一篇及一个专题，仍有其他节目
npm.cmd run release -- check --allow-remove=CR-0001,TP-001
~~~

移除编号必须与报告完全一致，顺序不限。非空库变为空库时，必须同时确认空库和所有消失的编号。专题内调整成员顺序、成品更新和换声列入报告，由发布人核对。

## 归档和复核

以下版本号仅为示例。归档会重新构建并复查差异。如有已确认的移除或空库，在 archive 命令末尾再次提供相应参数。

~~~powershell
npm.cmd run release -- archive 0.1.0
npm.cmd run release -- verify 0.1.0
npm.cmd run preview
~~~

版本号以数字或 v 加数字开头，例如 0.1.0、v1、20261219-01。已归档的版本不能覆盖。

- `.local/releases/0.1.0/dist/` 保存整套产物。里面的 `release.json` 记录版本、UTC 构建时间、Git 信息、节目和专题数，以及同批 `catalog.json` 的 SHA-256。
- 同级的 `report.json` 保存此次差异及每个文件的 SHA-256。`verify` 对照它核查归档中新增、缺失和内容变化的文件，核对版本与目录摘要。该校验用于发现损坏，不证明审批身份。
- 归档校验通过后，工具复制并再次校验产物，切换根目录 dist 和本地基线。原有 dist 保留在终端显示的 `.local/releases/restore-*/previous/`，按需留存。完整副本需要额外磁盘空间。

不要并行运行构建、归档和回退。预览前确认 dist/release.json 的版本。按[架构文档](architecture.md#6-发布故障与回退建议)复测首页、两种声音、字幕定位、图解和本地续听。实际部署标识、缓存、范围请求及旧资源可访问性仍需在目标环境单独核实。

## 回退

选择已经验收的版本，停止正在使用 dist 的进程，执行以下命令。

~~~powershell
npm.cmd run release -- rollback 0.1.0
npm.cmd run preview
~~~

回退不重新构建。工具核查归档和恢复副本后，保留现有 dist，再切换到目标版本。校验失败时保持原有 dist 与基线。若切换期间进程被强行中断，先核对 current、dist/release.json 和保留目录，再对可信版本重新执行 rollback。回退后复测旧版对新版个人记录的读取，不清空浏览器数据。
