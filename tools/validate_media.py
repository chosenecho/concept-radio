"""Verify decoded assets independently of the metadata supplied by production."""

import argparse
import json
from math import isfinite
from pathlib import Path
import struct
import subprocess
import sys


def decode_mp3(path):
    # Match the aligner's decoded sample clock, not the MP3 container estimate.
    pcm = subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-xerror",
            "-f",
            "mp3",
            "-i",
            str(path),
            "-vn",
            "-ar",
            "16000",
            "-ac",
            "1",
            "-f",
            "s16le",
            "-",
        ],
        stdout=subprocess.PIPE,
        check=True,
    ).stdout
    if not pcm:
        raise ValueError(f"{path}: 空录音")
    return len(pcm) / 32000


def validate_timing(path, track):
    ends = [end for group in track["ends"] for end in group]
    if not ends or any(not isfinite(b) or b <= a for a, b in zip([0] + ends, ends)):
        raise ValueError(f"{path}: 句界未递增")
    duration = decode_mp3(path)
    if abs(duration - ends[-1]) > 0.08 or (len(ends) > 1 and ends[-2] >= duration):
        raise ValueError(
            f"{path}: 末句 {ends[-1]:.3f}s 与解码时长 {duration:.3f}s 不匹配"
        )
    return duration


def validate_cover(path):
    with path.open("rb") as f:
        header = f.read(24)
    if len(header) != 24 or header[:16] != b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR":
        raise ValueError(f"{path}: 不是 PNG")
    w, h = struct.unpack(">II", header[16:])
    if not w or not h or w * 5 != h * 8:
        raise ValueError(f"{path}: 封面应为 8:5，实际 {w}×{h}")
    subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-xerror",
            "-i",
            str(path),
            "-map",
            "0:v:0",
            "-frames:v",
            "1",
            "-abort_on",
            "empty_output",
            "-f",
            "null",
            "-",
        ],
        check=True,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--stdin", action="store_true", help="Use the exact build selection"
    )
    args = parser.parse_args()
    if args.stdin:
        entries = json.load(sys.stdin)
    else:
        src = """import {inventory} from './tools/content.mjs';
        console.log(JSON.stringify(inventory('content',true).rows.map(r=>({folder:r.folder,id:r.id}))));"""
        entries = json.loads(
            subprocess.check_output(["node", "--input-type=module", "-e", src])
        )
    for item in entries:
        folder = Path("content/concepts") / item["folder"]
        cover = folder / "illustration/cover.png"
        if args.stdin or cover.exists():
            validate_cover(cover)
        dark_cover = cover.with_name("cover-dark.png")
        if dark_cover.exists():
            validate_cover(dark_cover)
        for voice in ("male", "female"):
            path = folder / "audio" / (voice + ".mp3")
            if not args.stdin and not path.exists():
                continue
            track = json.loads(
                path.with_suffix(".json").read_text(encoding="utf-8-sig")
            )
            duration = validate_timing(path, track)
            if not 60 <= duration <= 120:
                print(f"提示 {item['id']} {voice} {duration:.1f}s，建议 1～2 分钟")
    print("媒体解码检查完成，检查目录数", len(entries))


if __name__ == "__main__":
    main()
