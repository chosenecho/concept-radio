import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import re

from align_audio_qwen import load_aligner, map_items_to_sentences

if not __debug__:
    raise RuntimeError("Run with assertions enabled for batch validation.")
ROOT = Path(__file__).resolve().parents[1]

parser = argparse.ArgumentParser(description="Validate or import one approved script")
parser.add_argument("--batch", type=Path, required=True)
parser.add_argument(
    "--check",
    action="store_true",
    help="Verify the existing cached alignments without writing",
)
parser.add_argument("--concept", required=True)
args = parser.parse_args()
BASE = args.batch.resolve()
key = args.concept
if not re.fullmatch(r"CR-[0-9]{4}", key):
    parser.error("Invalid concept ID")
(folder,) = (ROOT / "content/concepts").glob(key + "-*")
meta = json.loads((folder / "concept.json").read_text(encoding="utf-8-sig"))
script = (folder / "script.txt").read_text(encoding="utf-8-sig").strip()
fingerprint = hashlib.sha256(script.encode()).hexdigest()
assert script and meta["id"] == key and meta["review"]["script"] == fingerprint
sentences = [[line.strip() for line in script.splitlines() if line.strip()]]
cache = BASE / "player-alignment"
if not args.check:
    cache.mkdir(exist_ok=True)


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


aligner = None
tracks = []
for spk in ("Ryan", "Serena"):
    src = BASE / "tempo-1.3x" / f"{key}-{spk}.mp3"
    digest = sha(src)
    m = json.loads(src.with_suffix(".json").read_text(encoding="utf8"))
    assert digest == m["mp3Sha256"] and m["scriptSha256"] == fingerprint
    cp = cache / f"{key}-{spk}.json"
    if cp.exists():
        track = json.loads(cp.read_text(encoding="utf8"))
        assert track["sha256"] == digest
    else:
        if args.check:
            raise FileNotFoundError(cp)
        import numpy as np

        if aligner is None:
            aligner = load_aligner("cpu")
        b = subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-xerror",
                "-i",
                str(src),
                "-ar",
                "16000",
                "-ac",
                "1",
                "-f",
                "f32le",
                "-",
            ],
            capture_output=True,
            check=True,
        ).stdout
        x = np.frombuffer(b, "<f4").copy()
        duration = len(x) / 16000
        result = aligner.align(audio=(x, 16000), text=script, language="Chinese")
        from types import SimpleNamespace

        def mapped(result, scale=1):
            items = []
            for t in result[0]:
                assert t.end_time * scale <= duration + 0.32 * scale, (
                    key,
                    spk,
                    t.end_time * scale,
                    duration,
                )
                items.append(
                    SimpleNamespace(
                        text=t.text,
                        start_time=min(t.start_time * scale, duration),
                        end_time=min(t.end_time * scale, duration),
                    )
                )
            return map_items_to_sentences(items, sentences, "", duration)[1]

        timingQuality = "forced-aligned"
        try:
            groups = mapped(result)
        except (ValueError, AssertionError):
            # Retry long or degenerate alignment on a shorter time-scaled copy.
            raw = subprocess.run(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-i",
                    str(src),
                    "-af",
                    "atempo=2",
                    "-ar",
                    "16000",
                    "-ac",
                    "1",
                    "-f",
                    "f32le",
                    "-",
                ],
                capture_output=True,
                check=True,
            ).stdout
            retry = aligner.align(
                audio=(np.frombuffer(raw, "<f4").copy(), 16000),
                text=script,
                language="Chinese",
            )
            try:
                groups = mapped(retry, 2)
            except (ValueError, AssertionError):
                # Do not present a failed forced alignment as verified sentence timing.
                timingQuality = "estimated-review-required"
                weights = [len(s) for g in sentences for s in g]
                total = sum(weights)
                cursor = 0
                groups = []
                for g in sentences:
                    group = []
                    for sentence in g:
                        start = cursor / total * duration
                        cursor += len(sentence)
                        group.append([start, cursor / total * duration])
                    groups.append(group)
                print("ESTIMATED_TIMING", key, spk, flush=True)
        spans = [s for g in groups for s in g]
        bounds = (
            [0]
            + [round((a[1] + b[0]) / 2, 4) for a, b in zip(spans, spans[1:])]
            + [duration]
        )
        assert all(a < b for a, b in zip(bounds, bounds[1:]))
        ends = []
        i = 0
        for g in sentences:
            ends.append(bounds[i + 1 : i + len(g) + 1])
            i += len(g)
        track = dict(
            voice=spk,
            gender="male" if spk == "Ryan" else "female",
            sha256=digest,
            ends=ends,
            lengths=[len(s) for g in sentences for s in g],
            model=m["model"],
            tempoFactor=1.3,
            scriptSha256=fingerprint,
            alignment="Qwen3-ForcedAligner-0.6B",
            timingQuality=timingQuality,
        )
        cp.write_text(json.dumps(track, ensure_ascii=False, indent=2), encoding="utf8")
    assert track["voice"] == spk and track["scriptSha256"] == fingerprint
    assert track["lengths"] == [
        len(sentence) for group in sentences for sentence in group
    ]
    assert list(map(len, track["ends"])) == list(map(len, sentences))
    tracks.append((src, track))
for src, track in tracks:
    dst = folder / "audio" / ("male.mp3" if track["voice"] == "Ryan" else "female.mp3")
    data = dst.with_suffix(".json")
    if args.check:
        assert (
            sha(dst) == track["sha256"]
            and json.loads(data.read_text(encoding="utf8")) == track
        )
    else:
        dst.parent.mkdir(exist_ok=True)
        shutil.copyfile(src, dst)
        data.write_text(
            json.dumps(track, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
        )
print("Verified" if args.check else "Imported", key)
