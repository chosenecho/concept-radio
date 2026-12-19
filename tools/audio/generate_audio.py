"""MiniMax title + body preview. Run with --dry-run for offline inspection."""
import argparse
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

if __package__:
    from .audio_catalog import FEMALE_DISCIPLINES, add_common_options, load_catalog, plan, preview, render, staged
else:
    from audio_catalog import FEMALE_DISCIPLINES, add_common_options, load_catalog, plan, preview, render, staged

API_URL = os.environ.get("MINIMAX_API_URL", "https://ai.hashsight.org/v1/t2a_v2")
MODEL = os.environ.get("MINIMAX_MODEL", "speech-2.8-hd")
MALE_VOICE = os.environ.get("MINIMAX_MALE_VOICE", "Chinese (Mandarin)_Radio_Host")
FEMALE_VOICE = os.environ.get("MINIMAX_FEMALE_VOICE", "Chinese (Mandarin)_Wise_Women")
SPEED = float(os.environ.get("MINIMAX_SPEED", "1.15"))


def pick_voice(discipline: str, mode: str) -> str:
    if mode == "male":
        return MALE_VOICE
    if mode == "female":
        return FEMALE_VOICE
    return FEMALE_VOICE if discipline in FEMALE_DISCIPLINES else MALE_VOICE


def settings(voice_id):
    return {
        "model": MODEL,
        "stream": False,
        "language_boost": "Chinese",
        "voice_setting": {
            "voice_id": voice_id,
            "speed": SPEED,
            "vol": 1.0,
            "pitch": 0,
        },
        "audio_setting": {
            "sample_rate": 32000,
            "bitrate": 128000,
            "format": "mp3",
            "channel": 1,
        },
        "pronunciation_dict": {
            "tone": [
                "表见/(biao3)(xian4)",
                "桁架/(heng2)(jia4)",
                "CAP/C A P",
            ]
        },
    }


def call_t2a(api_key: str, text: str, voice_id: str, label: str) -> tuple[bool, bytes | str, int]:
    payload = dict(settings(voice_id), text=text)
    last_err = None
    for attempt in range(5):
        try:
            req = urllib.request.Request(
                API_URL,
                data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                    "User-Agent": "curl/8.5.0",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))

            base_resp = body.get("base_resp", {})
            code = base_resp.get("status_code")
            if code == 1002:
                wait_s = 12 * (attempt + 1)
                print(f"  触发 RPM 限流 [{label}]，等待 {wait_s}s 后重试...", flush=True)
                time.sleep(wait_s)
                continue
            if code != 0:
                raise RuntimeError(f"MiniMax error: {base_resp}")

            audio_hex = body.get("data", {}).get("audio", "")
            if not audio_hex:
                raise RuntimeError("Empty audio payload")

            chars = int(body.get("extra_info", {}).get("usage_characters", len(text)))
            return True, bytes.fromhex(audio_hex), chars
        except urllib.error.HTTPError as http_err:
            err_body = http_err.read().decode("utf-8", errors="ignore")
            if http_err.code == 403:
                return False, f"额度或窗口受限 (HTTP 403) [{label}]: {err_body[:160]}", 0
            if http_err.code == 429:
                wait_s = 15 * (attempt + 1)
                print(f"  HTTP 429 [{label}]，等待 {wait_s}s 后重试...", flush=True)
                time.sleep(wait_s)
                continue
            last_err = f"HTTP {http_err.code}: {err_body[:160]}"
            time.sleep(3 * (attempt + 1))
        except Exception as exc:
            last_err = str(exc)
            time.sleep(3 * (attempt + 1))

    raise RuntimeError(f"合成失败 [{label}]: {last_err}")


def concat_mp3_with_gap(title_mp3: Path, body_mp3: Path, out_mp3: Path, gap_sec: float = 0.35) -> None:
    """Splice title MP3 + short silence gap + body MP3 cleanly via ffmpeg."""
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(title_mp3),
            "-f",
            "lavfi",
            "-t",
            str(gap_sec),
            "-i",
            "anullsrc=r=32000:cl=mono",
            "-i",
            str(body_mp3),
            "-filter_complex",
            "[0:a][1:a][2:a]concat=n=3:v=0:a=1[out]",
            "-map",
            "[out]",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    add_common_options(parser)
    parser.add_argument("--delay", type=float, default=1.0)
    parser.add_argument("--price-per-10k", type=float, help="每万请求字符的参考价格，以输入币种计")
    args = parser.parse_args()

    if args.delay < 0 or SPEED <= 0:
        parser.error("请求间隔必须非负，语速必须大于零")

    def make_spec(row):
        voice = pick_voice(row["discipline"], args.voice)
        return dict(engine="MiniMax", settings=settings(voice), titleMode="embedded", gapSec=0.35,
                    texts=[row["spokenTitle"] + "。", " <#0.45#> ".join(row["spoken"])])

    report = plan(load_catalog(), args, make_spec, args.price_per_10k)
    api_key = os.environ.get("MINIMAX_API_KEY", "").strip()
    if not api_key:
        report["blockers"].append("未设置 MINIMAX_API_KEY")
    if preview(report, args):
        return

    def synthesize(job, output):
        spec = job["spec"]
        voice = spec["settings"]["voice_setting"]["voice_id"]
        title, body = output.with_name("title.mp3"), output.with_name("body.mp3")
        for part, path, text in zip(("title", "body"), (title, body), spec["texts"]):
            ok, result, chars = call_t2a(api_key, text, voice, job["id"] + ":" + part)
            if not ok:
                raise SystemExit(result)
            path.write_bytes(result)
            print(job["id"], part, chars, "计费字符", flush=True)
            if args.delay > 0:
                time.sleep(args.delay * (0.5 if part == "title" else 1))
        concat_mp3_with_gap(title, body, output, spec["gapSec"])

    for job in report["jobs"]:
        render(job, synthesize)
        print("已暂存", staged(job), flush=True)


if __name__ == "__main__":
    main()
