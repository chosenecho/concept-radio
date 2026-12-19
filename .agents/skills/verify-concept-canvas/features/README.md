# 按用户看到的画面选择验证路径

先确认目标版本、节目 ID 和展示位置。项目根目录下的文件路径均从仓库根算起。

| 要验证的事 | 从哪里开始 |
| --- | --- |
| 画面能不能一眼看懂 | 先按[技能正文](../SKILL.md)做静音观察和转折检查 |
| 页面看不到图、动画没动、讲解错位 | [实际入口、渲染和同步](canvas-stage-rendering.md) |
| 搜索、切篇后画错内容或出现空白 | [切换与加载](discipline-switching.md) |
| 新增、修改 Canvas 绘制器或排查几何错误 | [Canvas 实现与自动检查](canvas-geometry-audit.md) |

## 隔离运行

- 独立原型直接打开其离线页面。验证应用时用本次任务独占的本地端口，避开用户已有的开发服务。保持使用原来的录音和目录，避免把不同版本的截图混在一起。
- 开发版从项目根运行 `npx vite --host 127.0.0.1 --port 5199 --strictPort --bypass-lock`。开发版的内置目录可能缺少目标节目。
- 核对已构建的内测节目组时，运行 `node tools/series/preview.mjs .vitest/radio-internal/run-实际编号 5199`。确认该目录包含 `input/catalog.json` 和 `site/`。预览只反映构建时的代码，改源文件后需用相同目录输入重建再测。
- 打开 `http://127.0.0.1:5199/`，核对页面标题和首篇。端口被占用时换空闲端口。也可以在测试脚本里使用 Vite 的 `preview` 和项目的 `tools/series/browser.mjs`，在 `finally` 中关闭自己创建的浏览器和服务。
- 需要保存项目验收材料时，在 `.verification/canvas-proof/` 下新建独立目录。保留入口截图、关键帧或动图、目标版本和实际结果。结束时只关闭本次启动的进程，保留其他任务的临时目录与证据。
