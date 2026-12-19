# VoxCPM2 制作流程

## 已确认声音

- 用户于 2026-12-18 确认新的博客朗读声线为男声 Qwen3-TTS `Ryan`、女声 `Serena`。确认样音位于 `.vitest/pause/semantic-v1/qwen3-preview/new-voices-neutral/CR-003-Ryan.wav` 和 `.vitest/pause/semantic-v1/qwen3-preview/serena-again/CR-014-Serena.wav`。用户明确认可 Serena 的平实版样音。对应实际模型为 `Qwen3-TTS-12Hz-1.7B-CustomVoice`。不要记录成 25Hz，公开 25Hz 版是 Base。此项是声线选择确认，不代表已授权替换或批量重制现有 448 条成品。
- VoxCPM2 2.0.3，男声 `lingkai`，女声 `lingxiaorou`。每篇优先整篇单次生成，避免逐句生成引起音色和语气跳变。长稿出现后半段音色漂移时，不能直接把独立生成的语义段拼起来作为修复，因为参考音色重置会造成段间人声不一致。应先进行小批高质量 A/B。可测试 VoxCPM2 的文本和音频提示续接，每块使用对应原稿连续文本，下一块传入上一块的完整音频和匹配文本，并保留同一 voice reference。验证确实奏效前，不批量替换。所有方式都应保留原始整篇生成作对照，用真实长度输出、播放器试听和段间比较作判断。运行前核验参考音源、模型及使用许可。
- 用户确认的基准是 `.vitest/vox/CR-003/1fdfda22ad882af9/CR-003.mp3` 男声和 `.vitest/vox/CR-014/84668d64fdfda386/CR-014.mp3` 女声，样音后处理在 `.vitest/pause/original-local-v1/`。临时目录可能被清理，若不存在应从实际可用的同版素材及记录恢复，不盲目替换声线。
- 参数见 `tools/audio/vox_worker.py`，参考音频摘要及逐篇合成、响度处理、时间轴方法见 `tools/audio/vox_batch.py`。原音生成阶段既有的高通、响度和限幅属于获认可样音的生成流程。成片返修不再整轨加滤波。

## 生成与处理

1. 从 `content/scripts/index.json` 及对应正文核对稿号、正文、句数和 SHA-256，冻结本批清单。保留每版的声线名、参考音频摘要、模型版本、合成参数、源文件摘要和作业编号。
2. 检查算力机状态、游戏和队列。任务串行，游戏优先。作业提交后游戏不会自动抢占 GPU，需持续关注。先核对已有作业和 ticket，恢复时不重复提交。不得停止其他人的任务。`pc.py` 的使用方法见 `C:/WorkSpace/pc/README.md`。
3. 使用 `tools/audio/vox_batch.py` 的整篇生成和时间对齐流程，分别用两种声音，沿用原 seed 和参数。检查本地 `local-tts/align-venv` 和模型缓存。`--all` 按学科分配一种声音，本身不会生成男女两版，应显式规划两版。若样音已存在且内容、声线、参数、摘要一致，直接复用。
4. 使用 `tools/audio/vox_pause_edit.py` 的 `process(source_mp3, output_root)`。该处理查找句界附近低电平空隙，保留两端各 70 毫秒，在空隙内部淡化残留并增加 0.12 秒静音。只修改局部，未找到足够空隙就跳过该句界并记录。它不识别具体“哈”声，效果需听音确认。
5. 分别保存 MP3、无损处理参考、正文、JSON 元数据和原音。已有 `.vitest/pause/approved-batch-v1` 是上一批单声线内部成片，`approved-batch-opposite-v1` 是补充声线的工作目录。临时目录不应作为长期唯一存储。
6. 完整批次以 `python -B -X utf8 tools/audio/verify_vox_batch.py <批次目录>` 复核正文、源和输出摘要、解码时长、静音、时间轴及未处理区间的 PCM 一致性。该工具要求目录含 `frozen-plan.json`、每篇对应的 MP3、WAV 和 JSON，并写入 `verification.json`。MP3 重编码会改变采样值，一致性针对编码前无损参考。校验不能证明未漏字或没有“哈”声。
7. 两版均完成后按项目实际数据模型录入，音频与各自独立的 cues 一起绑定。检查每篇有两版、可播放且切换后时间轴匹配。对每种声线保留用户确认、听感待验等真实状态，不虚构审核结论。

## 异常处理

查看在途任务、日志和记录再重试。资源不足先恢复环境再复用已合成源文件。队列被其他任务占用时等待，不停止该任务。无安全句界时不扩大到正文内部强行处理，记录待听位置并完成其他句界。必要时根据实际听感局部返修，保留原版，不重复全篇合成。

## 异地续跑和录入

离开局域网时，用 `python -X utf8 C:/WorkSpace/pc/pc.py --away status` 和同一入口的 jobs 查看原队列。PowerShell 设置 $env:VOX_PC_AWAY='1' 后再运行合成脚本。先核对状态和作业编号，已有队列正常时等待原任务完成。

长稿漂移排查：VoxCPM2 自回归每一步会把上一音频特征作为下一步 diffusion 条件。VoxCPM2.generate 支持 reference_wav_path 单独作参考，也支持 prompt_text 与 prompt_wav_path 配对续接。续接音频与文本必须逐字对应，且使用之前的完整连续块，不能截短音频却传全文。新块仍独立生成，接缝存在跳变风险，必须试听。听感确认前，新试音只留在临时目录，不改产品默认录音。

两个批次都通过校验后，运行 python -B -X utf8 tools/audio/import_vox.py。脚本按稿号核对两版正文、声线、摘要和分句，复制原成片到 public/audio，更新 manifest-v2.json 和 src/data/vox.json。第一批为各篇默认声线。播放器「更多播放选项」可以切换本篇声线，从对应句首开始。运行 npm.cmd run test:web 和 npm.cmd run build 后，在本地页面验证播放、切换和刷新续听。
