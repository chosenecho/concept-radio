# 批量制音与单声线返修

[批量入口](../tools/batch_tts.py) 在同一进程里依次生成多篇 Ryan 和 Serena 原音。只有需要合成时才加载一次本地模型。它只在 `.local/production/<编号>/audio/<批次名>/` 留下原音、元数据和可供导入的双声线 MP3。正式录音、时间轴和验收记录由后续流程维护。

## 先预演，锁定稿件

在仓库根目录运行。先按[制音 SOP](../sop/audio.md) 核对授权范围和 `npm.cmd run content` 的已审状态。以下编号和模型目录仅为示例。预演只需 Python 标准库，无需 FFmpeg 或模型。工具本身只输出 JSON，下面的 PowerShell 命令另将结果保存在本地。

```powershell
$ids = 'CR-0037', 'CR-0038'
$model = 'C:/models/Qwen3-TTS-12Hz-1.7B-CustomVoice'
$take = 'take-01'
$manifest = '.local/take-01.json'
$plan = python -B -X utf8 tools/batch_tts.py --concept @ids --batch $take --model $model --dry-run
if ($LASTEXITCODE) { throw '清单预检失败' }
$plan | ConvertFrom-Json | Format-Table id, actions, scriptSha256
New-Item -ItemType Directory -Force .local | Out-Null
$plan | Set-Content -Encoding utf8 $manifest
```

清单为 UTF-8 JSON 数组，每项至少含 `id` 和 `scriptSha256`。也可用 `--manifest -` 读取标准输入。预演生成的完整清单还绑定模型目录名、批次名、返修声线、来源批次和复用文件摘要。执行时仍须传入同样的批次与返修参数。`actions` 每次按磁盘实际情况重算，改写该字段不能强制覆盖。

| 预演动作 | 本次要做的事 |
| --- | --- |
| `render` | 按已审正文重新合成这一条声线 |
| `resume` | 复用已校验的 1× 原音，继续完成本篇 |
| `copy` | 从指定旧批次复制保留声线 |
| `skip` | 两条原音和两条成片均与元数据匹配，本篇跳过 |

批次名以英文字母或数字开头，可含短横线和下划线。工具按编号和指定批次查找本地文件，不会自动选择其他批次或扫描正式成片。版本校验复用 [prepare_audio.py](../tools/prepare_audio.py) 的 `approved`，要求正文与 `review.script` 一致。编号重复、过期、未审、文件损坏或倍速不符时整批预检失败，加载模型前退出。预演不检查模型权重、设备、编码器可用性或听感。

## 执行与续作

试读并核对术语、数值和单位后，在具备 `qwen-tts`、`torch`、`soundfile` 和 FFmpeg 的制音环境执行。默认设备为 CPU，按实际设备设置 `--device`。模型与现有工具一样按本地目录名识别，换权重请另用新批次和可区分的目录名。

```powershell
python -B -X utf8 tools/batch_tts.py --manifest $manifest --batch $take --model $model --device cuda:0
```

每篇开工前重新核对稿件和目标。`take.json` 记录本篇任务。每条 WAV 和同名 JSON 先成对写入临时目录，再移入 `raw/`，中途留下的 `.pending-Ryan` 或 `.pending-Serena` 可继续移入。两条原音齐备后，调用现有编码工具从原速 WAV 保调加速到 1.3×。两条 MP3 均通过摘要和解码检查后，整个目录才移入 `tempo-1.3x/`，日志显示 `READY`。

出现错误时进程返回非零并停止。排除原因后用同一清单、同一批次重跑，已完成的篇目和声线不会重新合成。若只剩编码，可继续传原模型路径，不加载权重。同批次同篇只运行一个进程。若稿件换版、元数据冲突或文件缺失且无法恢复，保留现场，核对后另开批次并重新预演。

### 一次推理生成多条声线

`--batch-size` 限定一次模型调用最多合成多少条声线，取值 1～8，默认 1。使用支持列表输入的 Qwen3-TTS 0.1.1 时，两篇均需生成双声线可用 `4`。在上文 PowerShell 环境中，先用 `--dry-run` 确认四个动作均为 `render`，再从下列命令去掉 `--dry-run` 执行。

```powershell
python -B -u -X utf8 tools/batch_tts.py --concept CR-0037 CR-0038 --batch paired-01 --model $model --device cuda:0 --batch-size 4 --dry-run
```

四条输入依次为第一篇 Ryan、第一篇 Serena、第二篇 Ryan、第二篇 Serena。若已保存版本清单，沿用清单原批次名并给 `--manifest` 命令追加 `--batch-size 4` 即可。大于 1 时，同篇待生成的双声线成对提交，剩余名额不足两条就另起一组。返修或恢复只提交需要合成的声线，已有原音不会挤占名额。

每组先校验输出数量、采样率和非空波形，检查失败时整组不写原音。输出按模型返回顺序对应编号和声线，仍需校听确认内容与音色。每篇编码并复核成功后立即输出并刷新 `READY <编号> <批次路径>`，可按行开始回传该篇。已跳过的篇目不重复发送 `READY`。若显存不足，用同一清单和批次将参数降到 `2` 或 `1` 重跑。实际耗时和显存占用需在目标设备验证。

## 仅重录一条声线

下面只重录 CR-0037 的 Serena，保留 `take-01`。先看预演，再执行。若要为返修也固定清单，可按上节保存预演输出并用 `--manifest` 代替 `--concept`。

```powershell
$repair = '--concept', 'CR-0037', '--batch', 'take-02', '--from-batch', 'take-01', '--repair', 'Serena', '--model', $model
python -B -X utf8 tools/batch_tts.py @repair --dry-run
python -B -X utf8 tools/batch_tts.py @repair --device cuda:0
```

保留的 Ryan 必须有同稿、同模型的原音、成片和各自的元数据。旧批次全程只读。现有编码器会在临时目录处理两条原音，交付前将 Ryan 换回旧批次的原 MP3 和元数据并复核摘要，保证 WAV、MP3 字节不变。旧的对齐缓存不随返修复制。再次返修须换新目标批次。

## 导入与验收

`READY` 只表示本地制音完成，仍为**未校听**。按 [PDR 的音频制作与导入说明](../PDR.md#音频制作与导入) 使用对齐环境逐篇处理。以下第一条 Python 命令会更新正式 `audio/`，仅在获准录入且已核对、保留旧版后运行。`--check` 只读复核已生成的对齐缓存和已交付音轨。

```powershell
$batch = '.local/production/CR-0037/audio/take-02'
python -B -X utf8 tools/import_qwen.py --concept CR-0037 --batch $batch
python -B -X utf8 tools/import_qwen.py --concept CR-0037 --batch $batch --check
npm.cmd run check:media
npm.cmd test
```

逐句复核估算时间轴，播放器 1× 听完两版。核对错漏、断句、杂音和截尾，记录实际校听范围。技术检查无法覆盖这些判断。

开发回归可运行 `python -B -X utf8 -m unittest discover -s tests -p test_batch_tts.py -v`。测试使用临时目录、替身模型、合成 WAV 和预置时间轴，调用真实 FFmpeg 及现有导入工具。无需下载模型。
