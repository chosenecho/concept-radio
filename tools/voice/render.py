"""Rebuild M1 demo MP3s and matching sentence positions locally on Windows.

Run with Python 3.10+, pwsh, Microsoft Huihui Desktop and ffmpeg on PATH.
No voice service, network or GPU is used. The TS narration is the source of truth.
"""

import argparse
from array import array
import json
from pathlib import Path
import re
import subprocess
import tempfile
import wave


ROOT = Path(__file__).resolve().parents[2]
INDEX = ROOT / "prototypes/m1/src/content/index.ts"
OUTPUT = ROOT / "public/m1-audio"
RATE = 22050
SENTENCE_GAP = 0.38
SAPI = r"""
$ErrorActionPreference = 'Stop'
$voice = New-Object -ComObject SAPI.SpVoice
$huihui = $voice.GetVoices() | Where-Object {
    $_.GetDescription() -like 'Microsoft Huihui Desktop*'
} | Select-Object -First 1
if (-not $huihui) { throw 'Install Microsoft Huihui Desktop before rendering.' }
$voice.Voice = $huihui
$voice.Rate = 2
$lines = Get-Content -Raw -Encoding UTF8 -LiteralPath 'cues.json' | ConvertFrom-Json
foreach ($line in $lines) {
    $stream = New-Object -ComObject SAPI.SpFileStream
    $stream.Format.Type = 22
    $stream.Open((Join-Path $PWD $line.file), 3, $false)
    try {
        $voice.AudioOutputStream = $stream
        [void]$voice.Speak($line.text, 16)
    } finally {
        $stream.Close()
    }
}
"""
TRACK = re.compile(r"    id: '([a-z]+)',.*?\n    \],", re.S)
CUE = re.compile(r"start: [\d.]+, phase: '(\w+)', text: '([^']+)'")


def trim(path: Path) -> bytes:
    """Remove SAPI's variable inter-sentence padding, keeping tiny edge margins."""
    with wave.open(str(path)) as wav:
        if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) != (RATE, 1, 2):
            raise ValueError(f"Unexpected PCM format in {path}")
        samples = array("h", wav.readframes(wav.getnframes()))
    first = next(i for i, v in enumerate(samples) if abs(v) > 60)
    last = len(samples) - next(i for i, v in enumerate(reversed(samples)) if abs(v) > 60)
    return samples[max(0, first - RATE // 30):last + RATE // 20].tobytes()


def render_track(track: re.Match, folder: Path) -> str:
    name = track[1]
    pcm = bytearray()
    starts = []
    cues = CUE.findall(track[0])
    for i in range(len(cues)):
        starts.append(round(len(pcm) / (2 * RATE), 3))
        pcm.extend(trim(folder / f"{name}-{i}.wav"))
        gap = SENTENCE_GAP
        if i == len(cues) - 1:
            gap = 0.9
        pcm.extend(bytes(round(RATE * gap) * 2))

    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1",
         "-i", "-", "-c:a", "libmp3lame", "-b:a", "80k", str(folder / f"{name}.mp3")],
        input=pcm, check=True,
    )
    duration = round(len(pcm) / (2 * RATE), 3)
    print(f"{name}: {len(cues)} cues, {duration} seconds")
    times = iter(starts)
    body = re.sub(r"duration: [\d.]+", f"duration: {duration}", track[0])
    return re.sub(r"start: [\d.]+", lambda _: f"start: {next(times):g}", body)


def check_audio(track: re.Match, folder: Path) -> None:
    """Check decoded audio, including timing and gaps between sentences."""
    filename = folder / f"{track[1]}.mp3"
    raw = subprocess.check_output(
        ["ffmpeg", "-loglevel", "error", "-i", str(filename), "-f", "s16le",
         "-ar", str(RATE), "-ac", "1", "-"]
    )
    data = array("h", raw)
    duration = float(re.search(r"duration: ([\d.]+)", track[0])[1])
    if abs(len(data) / RATE - duration) > 0.002:
        raise ValueError(f"Duration mismatch in {filename.name}")
    starts = [float(s) for s in re.findall(r"start: ([\d.]+)", track[0])]
    phases = [phase for phase, _ in CUE.findall(track[0])]
    if starts[0] != 0 or any(s >= t for s, t in zip(starts, starts[1:] + [duration])):
        raise ValueError(f"Invalid cue boundaries in {filename.name}")
    if list(dict.fromkeys(phases)) != ["intro", "explain", "result", "outro"]:
        raise ValueError(f"Invalid narration phases in {filename.name}")
    if any(re.search(r"[？?]|猜一猜|想一想", text) for _, text in CUE.findall(track[0])):
        raise ValueError(f"Unexpected question in {filename.name}")
    for s in starts:
        attack = data[round(s * RATE):round((s + 0.25) * RATE)]
        if max(map(abs, attack)) < 300:
            raise ValueError(f"Silent cue in {filename.name} at {s}s")
    for start in starts[1:]:
        tail = data[round((start - 1.1) * RATE):round(start * RATE)]
        if max(map(abs, tail)) < 300:
            raise ValueError(f"Long silent interval before {start}s in {filename.name}")
    print(f"{filename.name}: PASS, {len(starts)} cues, {duration}s, continuous narration")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify existing MP3s without writing.")
    args = parser.parse_args()
    source = INDEX.read_text(encoding="utf-8")
    tracks = list(TRACK.finditer(source))
    if [t[1] for t in tracks] != ["ohm", "cost", "nature"]:
        raise ValueError("Check the lesson IDs and the index.ts format.")
    lines = []
    for track in tracks:
        cues = CUE.findall(track[0])
        if len(cues) != track[0].count("start:") or not cues:
            raise ValueError(f"Check cue formatting for {track[1]}")
        for i, (_, text) in enumerate(cues):
            lines.append({"file": f"{track[1]}-{i}.wav", "text": text})
    if args.check:
        for track in tracks:
            check_audio(track, OUTPUT)
        return
    with tempfile.TemporaryDirectory() as stage:
        folder = Path(stage)
        (folder / "cues.json").write_text(json.dumps(lines, ensure_ascii=False), encoding="utf-8")
        subprocess.run(["pwsh", "-NonInteractive", "-Command", SAPI], cwd=folder, check=True)
        updated = TRACK.sub(lambda t: render_track(t, folder), source)
        for track in TRACK.finditer(updated):
            check_audio(track, folder)
        OUTPUT.mkdir(parents=True, exist_ok=True)
        for file in folder.glob("*.mp3"):
            (OUTPUT / file.name).write_bytes(file.read_bytes())
        INDEX.write_text(updated, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
