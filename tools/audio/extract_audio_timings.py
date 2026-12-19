"""Estimate stage starts for manual review. JSON on stdout, no production writes."""
import argparse
import json
import re
import subprocess
from pathlib import Path

if __package__:
    from .audio_catalog import load_catalog
else:
    from audio_catalog import load_catalog

PUBLIC = Path(__file__).resolve().parents[2] / "public"


def speaking_weight(text: str) -> float:
    pauses = {"。": 2.5, "；": 2.2, "：": 1.8, "！": 2.2, "？": 2.2, "，": 1.4, "、": 0.8}
    return len(text) + sum(text.count(mark) * extra for mark, extra in pauses.items())


def detect_silences_and_duration(mp3_path: Path) -> tuple[float, list[tuple[float, float, float]]]:
    """Run ffmpeg silencedetect and return (duration_sec, [(start, end, dur), ...])."""
    cmd = [
        "ffmpeg",
        "-xerror",
        "-i",
        str(mp3_path),
        "-af",
        "silencedetect=noise=-36dB:d=0.22",
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore", check=True)
    stderr = proc.stderr

    dur_match = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", stderr)
    duration = 0.0
    if dur_match:
        h, m, s = int(dur_match.group(1)), int(dur_match.group(2)), float(dur_match.group(3))
        duration = h * 3600 + m * 60 + s

    if duration <= 0:
        raise ValueError(f"{mp3_path}: missing duration")

    starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", stderr)]
    ends_durs = [
        (float(e), float(d))
        for e, d in re.findall(r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", stderr)
    ]

    silences: list[tuple[float, float, float]] = []
    for idx, (end_t, s_dur) in enumerate(ends_durs):
        start_t = starts[idx] if idx < len(starts) else max(0.0, end_t - s_dur)
        # Ignore leading/trailing file silence
        if start_t > 1.2 and end_t < duration - 0.8:
            silences.append((start_t, end_t, s_dur))
    return duration, silences


def pick_boundary(
    expected_t: float,
    silences: list[tuple[float, float, float]],
    min_t: float,
    max_t: float,
) -> float:
    """Prefer long gaps near an estimated boundary."""
    candidates = [s for s in silences if min_t <= s[1] - 0.04 <= max_t]
    if not candidates:
        return round(expected_t, 2)
    # Score favors longer silence duration (our 0.45s stage gap) and proximity to expected_t
    best = max(
        candidates,
        key=lambda s: (s[2] * 3.0) - abs(((s[0] + s[1]) / 2) - expected_t) * 0.35,
    )
    return round(max(0.0, best[1] - 0.04), 2)


def estimate_starts(term: dict, duration: float, silences: list) -> list[float]:
    weights = [speaking_weight(stage) for stage in term["spoken"]]
    if not weights or min(weights) <= 0 or duration <= 0:
        raise ValueError(f"{term['id']}: invalid stages or duration")
    if term["titleMode"] == "embedded":
        weights[0] += speaking_weight(term["spokenTitle"] + "。")
    elif term["titleMode"] != "none":
        raise ValueError(f"{term['id']}: unknown title mode")

    starts = [0.0]
    total = sum(weights)
    for index in range(1, len(weights)):
        expected = duration * sum(weights[:index]) / total
        # Search only within half of each adjacent stage to avoid reusing a gap.
        low = expected - min(4.0, duration * weights[index - 1] / total / 2)
        high = expected + min(4.0, duration * weights[index] / total / 2)
        start = pick_boundary(expected, silences, low, high)
        if not starts[-1] < start < duration:
            raise ValueError(f"{term['id']}: ambiguous stage boundary")
        starts.append(start)
    return starts


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--term", help="Estimate one recording")
    parser.add_argument("--dry-run", "--json", action="store_true", help="Check inputs without running ffmpeg")
    args = parser.parse_args()
    terms = load_catalog()
    tracks = []
    for term in terms:
        if args.term and args.term != term["id"]:
            continue
        path = PUBLIC / term["audioUrl"].lstrip("/")
        if not path.is_file():
            continue
        track = {"id": term["id"], "titleMode": term["titleMode"]}
        if not args.dry_run:
            duration, silences = detect_silences_and_duration(path)
            track["estimatedStageStarts"] = estimate_starts(term, duration, silences)
        tracks.append(track)
    if not tracks:
        parser.error("no matching recordings")
    print(json.dumps({
        "kind": "preflight" if args.dry_run else "stage-estimate",
        "catalogCount": len(terms), "tracks": tracks,
        **({"ids": [term["id"] for term in terms]} if args.dry_run else {}),
    }, allow_nan=False))


if __name__ == "__main__":
    main()
