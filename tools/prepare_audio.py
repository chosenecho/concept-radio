"""Render an approved script to retained WAVs, or encode a verified WAV batch."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SPEAKERS = ("Ryan", "Serena")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def save(path, obj):
    path.write_text(
        json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )


def approved(key):
    if not re.fullmatch(r"CR-[0-9]{4}", key):
        raise ValueError("概念编号错误")
    (folder,) = (ROOT / "content/concepts").glob(key + "-*")
    meta = json.loads((folder / "concept.json").read_text(encoding="utf-8-sig"))
    script = (folder / "script.txt").read_text(encoding="utf-8-sig").strip()
    sha = hashlib.sha256(script.encode()).hexdigest()
    if not script or meta["id"] != key or sha != meta.get("review", {}).get("script"):
        raise ValueError("须先确认当前稿件版本")
    return folder, script, sha


def render(model_path, device, script, sha, key, output):
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    import soundfile
    import torch
    from qwen_tts import Qwen3TTSModel

    model = Qwen3TTSModel.from_pretrained(
        str(model_path.resolve(strict=True)),
        device_map=device,
        dtype=torch.float32 if device == "cpu" else torch.bfloat16,
    )
    for speaker in SPEAKERS:
        waves, rate = model.generate_custom_voice(
            text=script,
            language="Chinese",
            speaker=speaker,
            instruct="用平实、自然的普通话讲解，停顿清晰。",
        )
        path = output / f"{key}-{speaker}.wav"
        soundfile.write(str(path), waves[0], rate)
        save(
            path.with_suffix(".json"),
            dict(
                model=model_path.name,
                voice=speaker,
                scriptSha256=sha,
                wavSha256=digest(path),
                tempoFactor=1,
            ),
        )


def prepare(key, batch, model_path=None, device="cpu"):
    _, script, sha = approved(key)
    raw = batch / "raw"
    output = batch / "tempo-1.3x"
    if output.exists() or (model_path and raw.exists()):
        raise FileExistsError("目标已存在，请使用新的批次目录以保留原音和历史版本")
    batch.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=batch) as work:
        stage = Path(work)
        if model_path:
            generated = stage / "raw"
            generated.mkdir()
            render(model_path, device, script, sha, key, generated)
            generated.rename(raw)
        encoded = stage / "encoded"
        encoded.mkdir()
        for speaker in SPEAKERS:
            source = raw / f"{key}-{speaker}.wav"
            meta = json.loads(
                source.with_suffix(".json").read_text(encoding="utf-8-sig")
            )
            if (
                not meta["model"]
                or meta["voice"] != speaker
                or meta["tempoFactor"] != 1
                or meta["scriptSha256"] != sha
                or meta["wavSha256"] != digest(source)
            ):
                raise ValueError(f"{source} 原音、稿件或倍速不匹配")
            target = encoded / (source.stem + ".mp3")
            subprocess.run(
                [
                    "ffmpeg",
                    "-nostdin",
                    "-v",
                    "error",
                    "-xerror",
                    "-i",
                    str(source),
                    "-map_metadata",
                    "-1",
                    "-vn",
                    "-af",
                    "atempo=1.3",
                    "-c:a",
                    "libmp3lame",
                    "-b:a",
                    "128k",
                    str(target),
                ],
                check=True,
            )
            save(
                target.with_suffix(".json"),
                {**meta, "tempoFactor": 1.3, "mp3Sha256": digest(target)},
            )
        encoded.rename(output)
    print(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--concept", required=True)
    parser.add_argument("--batch", type=Path, required=True)
    parser.add_argument(
        "--model",
        type=Path,
        help="Local Qwen3 CustomVoice directory. Omit for existing raw WAVs.",
    )
    parser.add_argument("--device", default="cpu")
    opts = parser.parse_args()
    prepare(opts.concept, opts.batch, opts.model, opts.device)
