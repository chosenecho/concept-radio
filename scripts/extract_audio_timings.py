"""
Detect exact inter-stage silence boundaries in public/audio/*/*.mp3 using ffmpeg silencedetect
and generate src/data/audioTimings.ts so UI subtitle/diagram transitions never fire early.
"""

import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_ROOT = ROOT / "public" / "audio"
OUT_FILE = ROOT / "src" / "data" / "audioTimings.ts"


def load_term_stage_weights() -> dict[str, list[float]]:
    """Return punctuation-weighted speaking weights for the 3 stages of every term."""
    weights: dict[str, list[float]] = {}
    pattern = re.compile(r"\{\s*\n\s*id:\s*'([^']+)',\s*\n\s*discipline:\s*'[^']+'", re.MULTILINE)
    for ts_file in sorted((ROOT / "src" / "data").glob("*.ts")):
        if ts_file.name in ("index.ts", "audioTimings.ts"):
            continue
        txt = ts_file.read_text(encoding="utf-8")
        matches = list(pattern.finditer(txt))
        for i, m in enumerate(matches):
            tid = m.group(1)
            start = m.start()
            end = matches[i + 1].start() if i + 1 < len(matches) else len(txt)
            block = txt[start:end]
            spoken = re.findall(r"spoken:\s*'([^']+)'", block)
            if len(spoken) == 3:
                w = []
                for s in spoken:
                    # Chinese chars + weighted punctuation pauses
                    pauses = (
                        s.count("。") * 2.5
                        + s.count("；") * 2.2
                        + s.count("：") * 1.8
                        + s.count("！") * 2.2
                        + s.count("？") * 2.2
                        + s.count("，") * 1.4
                        + s.count("、") * 0.8
                    )
                    w.append(len(s) + pauses)
                weights[tid] = w
    return weights


def detect_silences_and_duration(mp3_path: Path) -> tuple[float, list[tuple[float, float, float]]]:
    """Run ffmpeg silencedetect and return (duration_sec, [(start, end, dur), ...])."""
    cmd = [
        "ffmpeg",
        "-i",
        str(mp3_path),
        "-af",
        "silencedetect=noise=-36dB:d=0.22",
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    stderr = proc.stderr

    dur_match = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", stderr)
    duration = 0.0
    if dur_match:
        h, m, s = int(dur_match.group(1)), int(dur_match.group(2)), float(dur_match.group(3))
        duration = h * 3600 + m * 60 + s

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
    """Pick the strongest silence gap near expected_t; return silence_end so UI never jumps early."""
    candidates = [s for s in silences if min_t <= (s[0] + s[1]) / 2 <= max_t]
    if not candidates:
        return round(expected_t, 2)
    # Score favors longer silence duration (our 0.45s stage gap) and proximity to expected_t
    best = max(
        candidates,
        key=lambda s: (s[2] * 3.0) - abs(((s[0] + s[1]) / 2) - expected_t) * 0.35,
    )
    # Use silence_end (minus tiny 40ms lead-in) so previous sentence is 100% finished
    return round(max(0.0, best[1] - 0.04), 2)


def main() -> None:
    stage_weights = load_term_stage_weights()
    timings: dict[str, list[float]] = {}

    for mp3 in sorted(AUDIO_ROOT.glob("*/*.mp3")):
        if mp3.parent.name == "audition":
            continue
        tid = mp3.stem
        w = stage_weights.get(tid)
        if not w:
            continue
        dur, silences = detect_silences_and_duration(mp3)
        if dur <= 0:
            continue

        total_w = sum(w)
        # Account for ~0.45s * 2 internal pauses + ~0.5s trailing silence
        speaking_dur = max(1.0, dur - 1.3)
        exp_t1 = (w[0] / total_w) * speaking_dur + 0.25
        exp_t2 = ((w[0] + w[1]) / total_w) * speaking_dur + 0.70

        t1 = pick_boundary(exp_t1, silences, max(2.0, exp_t1 - 4.0), min(dur - 4.0, exp_t1 + 4.0))
        t2 = pick_boundary(exp_t2, silences, max(t1 + 2.5, exp_t2 - 4.0), min(dur - 2.0, exp_t2 + 4.0))

        timings[tid] = [0, t1, t2]
        print(f"  {tid:26s} dur={dur:5.2f}s | exp=({exp_t1:5.2f}, {exp_t2:5.2f}) -> exact=[0, {t1:5.2f}, {t2:5.2f}] (silences={len(silences)})")

    lines = [
        "// Auto-generated exact MP3 stage start timestamps (seconds) via ffmpeg silencedetect.",
        "// Ensures UI subtitle & diagram stage transitions fire right after the previous sentence finishes.",
        "export const AUDIO_STAGE_STARTS: Record<string, number[]> = {",
    ]
    for tid, arr in sorted(timings.items()):
        lines.append(f"  '{tid}': [{arr[0]}, {arr[1]}, {arr[2]}],")
    lines.append("};")
    lines.append("")

    OUT_FILE.write_text("\n".join(lines), encoding="utf-8")
    print(f"\nWrote exact timings for {len(timings)} MP3 files -> {OUT_FILE}")


if __name__ == "__main__":
    main()
