# 概念电台

概念电台面向通勤、散步和做家务时想听懂一个现象的人。打开主题或搜索概念即可收听，也可以查看同步图解与逐句字幕。

开发前先读 [PDR](PDR.md)，版本变化见 [CHANGELOG](CHANGELOG.md)。本地 main 已合并远程 430e4da，当前整理尚未发布。

## 开始开发

在仓库根目录用 PowerShell 运行。已验证 Node.js 24 和 npm 11。首次检出包含约数百 MB 的录音，正常构建不需要 TTS 模型或云端凭据。

~~~powershell
npm.cmd ci
npm.cmd run dev
~~~

打开终端给出的地址，首页应列出 20 个主题。选择主题，点击全部播放，确认能听到声音并看到图解。正式入口为 [index.html](index.html) 和 [src/radio.ts](src/radio.ts)。修改播放器前先看 [交互脚本](public/mobile-radio-extension.js) 和 [渲染脚本](public/radio-app.js)。

~~~powershell
npm.cmd test
npm.cmd run build
npm.cmd run lint
~~~

构建输出在 dist/。在本机预览可运行以下命令，再打开 [本地首页](http://127.0.0.1:4173/)。

~~~powershell
python -m http.server 4173 --bind 127.0.0.1 --directory dist
~~~

发布涉及独立的音频源、Worker 和 Pages。当前本地 deploy 脚本不能复现线上发布流程，详见 PDR 的发布章节。
