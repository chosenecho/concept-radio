"""Plan or render approved Qwen3 scripts to local, resumable two-voice batches."""

import argparse
from contextlib import redirect_stdout
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile

if __package__:
    from . import prepare_audio as audio
    from .validate_media import decode_mp3
else:
    import prepare_audio as audio
    from validate_media import decode_mp3


MODEL = "Qwen3-TTS-12Hz-1.7B-CustomVoice"
ENCODED = "tempo-1.3x"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def batch_dir(key, name):
    return audio.ROOT / ".local/production" / key / "audio" / name


def checked_pair(path, meta_path, expected, digest_key):
    meta = read_json(meta_path)
    if (
        not isinstance(meta, dict)
        or isinstance(meta.get("tempoFactor"), bool)
        or any(meta.get(k) != v for k, v in expected.items())
        or not path.stat().st_size
        or meta.get(digest_key) != audio.digest(path)
    ):
        raise ValueError(f"{path} 文件摘要、模型、稿件、声线或倍速不匹配")
    return meta


def raw_files(batch, key, voice):
    # A crash between the two moves can leave one file in each directory.
    for ext in ("wav", "json"):
        name = f"{key}-{voice}.{ext}"
        final = batch / "raw" / name
        pending = batch / (".pending-" + voice) / name
        if pending.exists() and final.exists():
            raise ValueError(f"{final} 与临时文件冲突")
        yield pending if pending.exists() else final


def verify_voice(batch, spec, voice, encoded, optional=False):
    key = spec["id"]
    wav, meta = raw_files(batch, key, voice)
    if optional and not wav.exists() and not meta.exists():
        return None
    expected = dict(model=spec["model"], scriptSha256=spec["scriptSha256"], voice=voice)
    raw = checked_pair(wav, meta, dict(expected, tempoFactor=1), "wavSha256")
    hashes = {"wavSha256": raw["wavSha256"]}
    if encoded:
        mp3 = batch / ENCODED / f"{key}-{voice}.mp3"
        info = checked_pair(
            mp3,
            mp3.with_suffix(".json"),
            dict(expected, **hashes, tempoFactor=1.3),
            "mp3Sha256",
        )
        hashes["mp3Sha256"] = info["mp3Sha256"]
    return hashes


def plan_one(row, opts):
    key = row["id"]
    _, _, sha = audio.approved(key)
    if (opts.manifest is not None or "scriptSha256" in row) and row.get(
        "scriptSha256"
    ) != sha:
        raise ValueError("清单与当前审稿摘要不匹配")
    spec = dict(
        id=key,
        scriptSha256=sha,
        model=opts.model.name if opts.model else MODEL,
        batch=opts.batch,
        repair=opts.repair,
        fromBatch=opts.from_batch,
    )
    batch = batch_dir(key, opts.batch)
    marker = batch / "take.json"
    if opts.repair:
        other = next(v for v in audio.SPEAKERS if v != opts.repair)
        source = batch_dir(key, opts.from_batch)
        if source.resolve() == batch.resolve():
            raise ValueError("返修须另开批次")
        spec["reuse"] = {other: verify_voice(source, spec, other, True)}
    if any(row[k] != v for k, v in spec.items() if k in row):
        raise ValueError("清单中的批次、模型或返修来源发生变化")
    if marker.exists():
        if read_json(marker) != spec:
            raise ValueError(f"{marker} 与任务不符，请另开批次")
    elif opts.repair and batch.exists() and any(batch.iterdir()):
        raise ValueError("返修目标批次已被占用")
    encoded = (batch / ENCODED).exists()
    if not encoded and (batch / "player-alignment").exists():
        raise ValueError("批次残留对齐缓存，请另开批次")
    actions = {}
    for voice in audio.SPEAKERS:
        found = verify_voice(batch, spec, voice, encoded, optional=not encoded)
        reuse = spec.get("reuse", {}).get(voice)
        if found and reuse and any(found[k] != reuse[k] for k in found):
            raise ValueError(f"{voice} 与返修来源不符")
        if found:
            actions[voice] = "skip" if encoded else "resume"
        else:
            actions[voice] = "copy" if reuse else "render"
    return dict(spec, actions=actions)


def plan(opts):
    if opts.manifest is not None:
        rows = (
            json.load(sys.stdin)
            if opts.manifest == "-"
            else read_json(Path(opts.manifest))
        )
    else:
        rows = [{"id": key} for key in opts.concept]
    if not isinstance(rows, list) or not rows:
        raise ValueError("清单须为非空 JSON 数组")
    jobs = {}
    for row in rows:
        if not isinstance(row, dict) or not isinstance(row.get("id"), str):
            raise ValueError("清单每项须包含概念编号 id")
        key = row["id"]
        if key in jobs:
            raise ValueError(f"{key} 重复编号")
        try:
            jobs[key] = plan_one(row, opts)
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
            raise ValueError(f"{key} 预检失败：{exc}") from exc
    return list(jobs.values())


def load_renderer(model_path, device):
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    import torch
    from qwen_tts import Qwen3TTSModel

    model = Qwen3TTSModel.from_pretrained(
        str(model_path.resolve(strict=True)),
        device_map=device,
        dtype=torch.float32 if device == "cpu" else torch.bfloat16,
    )

    def render(requests):
        # Build every input column in the same order, then bind results to IDs
        # before touching any take. Qwen returns waveforms in input order.
        keys = [(job["id"], voice) for job, voice in requests]
        count = len(keys)
        inputs = dict(
            text=[check_script(job) for job, _ in requests],
            speaker=[voice for _, voice in requests],
            language=["Chinese"] * count,
            instruct=["用平实、自然的普通话讲解，停顿清晰。"] * count,
        )
        if count == 1:
            inputs = {name: values[0] for name, values in inputs.items()}
        waves, rate = model.generate_custom_voice(**inputs)
        if not isinstance(waves, (list, tuple)) or len(waves) != count:
            raise ValueError(f"模型应返回 {count} 条声线，输出数量不符")
        if not isinstance(rate, int) or isinstance(rate, bool) or rate <= 0:
            raise ValueError("模型采样率无效")
        outputs = {}
        for key, waveform in zip(keys, waves):
            if waveform is None or not len(waveform):
                raise ValueError(f"{key} 模型输出为空")
            outputs[key] = (waveform, rate)
        return outputs

    return render


def check_script(spec):
    _, script, sha = audio.approved(spec["id"])
    if sha != spec["scriptSha256"]:
        raise ValueError("制音期间稿件版本发生变化")
    return script


def retain_voice(batch, spec, voice, action, output):
    key = spec["id"]
    pending = batch / (".pending-" + voice)
    if action != "resume":
        with tempfile.TemporaryDirectory(dir=batch) as work:
            stage = Path(work) / "voice"
            stage.mkdir()
            wav = stage / f"{key}-{voice}.wav"
            if action == "copy":
                source = batch_dir(key, spec["fromBatch"]) / "raw"
                for path in (wav, wav.with_suffix(".json")):
                    shutil.copyfile(source / path.name, path)
            else:
                import soundfile

                soundfile.write(str(wav), *output)
                audio.save(
                    wav.with_suffix(".json"),
                    dict(
                        model=spec["model"],
                        voice=voice,
                        scriptSha256=spec["scriptSha256"],
                        wavSha256=audio.digest(wav),
                        tempoFactor=1,
                    ),
                )
            stage.rename(pending)
    found = verify_voice(batch, spec, voice, False)
    if action == "copy" and found["wavSha256"] != spec["reuse"][voice]["wavSha256"]:
        raise ValueError("返修来源的原音已变化")
    raw = batch / "raw"
    raw.mkdir(exist_ok=True)
    for path in raw_files(batch, key, voice):
        if path.parent == pending:
            path.rename(raw / path.name)
    if pending.exists():
        pending.rmdir()


def encode(batch, spec):
    key = spec["id"]
    check_script(spec)
    with tempfile.TemporaryDirectory(dir=batch) as work:
        stage = Path(work)
        shutil.copytree(batch / "raw", stage / "raw")
        # Use the single-script encoder unchanged. For repairs keep the exact
        # previous MP3 even if this host's FFmpeg produces different bytes.
        with redirect_stdout(None):  # prepare prints its temporary destination.
            audio.prepare(key, stage)
        for voice in audio.SPEAKERS:
            reuse = spec.get("reuse", {}).get(voice)
            if reuse:
                source = batch_dir(key, spec["fromBatch"]) / ENCODED
                for ext in ("mp3", "json"):
                    name = f"{key}-{voice}.{ext}"
                    shutil.copyfile(source / name, stage / ENCODED / name)
            found = verify_voice(stage, spec, voice, True)
            if reuse and found != reuse:
                raise ValueError("返修来源的成片已变化")
            decode_mp3(stage / ENCODED / f"{key}-{voice}.mp3")
        check_script(spec)
        (stage / ENCODED).rename(batch / ENCODED)


def inference_groups(jobs, limit):
    """Keep both voices of a script together whenever multi-input is enabled."""
    group = []
    used = 0
    for job in jobs:
        needed = list(job["actions"].values()).count("render")
        if group and (not needed or used + needed > limit):
            yield group
            group, used = [], 0
        if not needed or limit == 1:
            yield [job]
        else:
            group.append(job)
            used += needed
    if group:
        yield group


def process_group(group, opts, render):
    requests = [
        (job, voice)
        for job in group
        for voice, action in job["actions"].items()
        if action == "render"
    ]
    # The default path checkpoints the first voice before invoking the second.
    outputs = render(requests) if opts.batch_size > 1 and requests else {}
    for job in group:
        spec = job.copy()
        actions = spec.pop("actions")
        key = spec["id"]
        batch = batch_dir(key, spec["batch"])
        # Recheck after inference and before publishing each individual take.
        if plan_one(job, opts) != job:
            raise ValueError(f"{key} 预检后批次状态变化，请重新预演")
        if "skip" in actions.values():
            continue
        batch.mkdir(parents=True, exist_ok=True)
        marker = batch / "take.json"
        if not marker.exists():
            with marker.open("x", encoding="utf8") as stream:
                json.dump(spec, stream, ensure_ascii=False, indent=2)
        for voice, action in actions.items():
            output = None
            if action == "render":
                if opts.batch_size == 1:
                    outputs = render([(job, voice)])
                    check_script(spec)
                output = outputs.pop((key, voice))
            retain_voice(batch, spec, voice, action, output)
        encode(batch, spec)
        print(f"READY {key} {batch}", flush=True)


def run(jobs, opts):
    render = None
    needs_encoding = any("skip" not in job["actions"].values() for job in jobs)
    if needs_encoding and not shutil.which("ffmpeg"):
        raise ValueError("编码需要 FFmpeg，请先核对 PATH")
    if any("render" in job["actions"].values() for job in jobs):
        if not opts.model or not opts.model.is_dir():
            raise ValueError("需要指定本地 --model 目录")
        render = load_renderer(opts.model, opts.device)
    i = 0
    for group in inference_groups(jobs, opts.batch_size):
        for job in group:
            i += 1
            print(f"[{i}/{len(jobs)}] {job['id']} {job['actions']}", flush=True)
        try:
            process_group(group, opts, render)
        except Exception as exc:
            keys = ", ".join(job["id"] for job in group)
            raise RuntimeError(f"{keys} 制音失败：{exc}") from exc


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--concept", nargs="+", metavar="ID")
    source.add_argument(
        "--manifest", help="JSON list of id + scriptSha256, or - for stdin"
    )
    parser.add_argument(
        "--batch", required=True, help="Take name under each concept's audio directory"
    )
    parser.add_argument("--model", type=Path, help="Local Qwen3 CustomVoice directory")
    parser.add_argument("--device", default="cpu")
    parser.add_argument(
        "--batch-size",
        type=int,
        choices=range(1, 9),
        default=1,
        help="Max voice inputs per Qwen call (default 1, use 4 for two scripts)",
    )
    parser.add_argument("--repair", choices=audio.SPEAKERS)
    parser.add_argument("--from-batch", help="Original take for a single-voice repair")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print reusable JSON without writing or loading TTS",
    )
    opts = parser.parse_args(argv)
    if (opts.repair is None) != (opts.from_batch is None):
        parser.error("--repair 和 --from-batch 须同时指定")
    for name in (opts.batch, opts.from_batch):
        if name is not None and not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", name):
            parser.error("批次名须以字母或数字开头，仅用英文字母、数字、短横线、下划线")
    try:
        jobs = plan(opts)
        if opts.dry_run:
            print(json.dumps(jobs, ensure_ascii=False, indent=2))
        else:
            run(jobs, opts)
    except (ValueError, OSError, ImportError, RuntimeError) as exc:
        parser.exit(1, f"{exc}\n")


if __name__ == "__main__":
    main()
