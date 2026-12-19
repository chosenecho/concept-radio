"""Compare the emulator's digital output against ordered, independent 24 kHz masters."""
from pathlib import Path
import statistics
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests/device"))
from audit_output import RATE, db, match, np, require

BLOCK = RATE // 10
FLOOR_DB = -52


def score(source, pcm, expected, first):
    # A stream can open several seconds before speech. Once located, follow
    # the local delay. A wide search on every block can reuse a similar vowel.
    best = None
    for radius in ([6 * RATE] if first else [RATE // 50, RATE // 3]):
        if expected - radius + len(source) > len(pcm):
            continue
        pos, corr, gain = match(source, pcm, expected, radius)
        # A weak distant resemblance is insufficient to displace a valid
        # nearby candidate. Use the same strong correlation as the track median.
        if corr >= .70 and -50 <= gain <= -3 and (best is None or corr >= .95):
            best = pos, corr, gain
            # A nearby similar vowel can clear the minimum even though the
            # exact word moved. Check the full search radius on weak hits.
            if corr >= .95:
                break
    return best


def check(failures, condition, message):
    """A failed threshold stays failed even if we recover alignment later."""
    if not condition:
        if failures is None:
            raise ValueError(message)
        failures.append(message)


def compare(references, pcm, failures=None):
    """Return per-chapter measurements and anchors (media sample, PCM sample).

    references yields (episode ID, float PCM). Supply a list to retain failures.
    Every non-quiet block is tested, including the final partial block.
    """
    tracks, anchors = [], []
    cursor, delay = 0, 0
    for key, audio in references:
        good, missed, jumps, positions = [], [], [], []
        quiet = consecutive = longest = 0
        require(len(audio) >= BLOCK, "Short reference: " + key)
        for offset in range(0, len(audio) - BLOCK + 1, BLOCK):
            right = offset + BLOCK
            if len(audio) - right < BLOCK:
                right = len(audio)
            block = audio[offset:right]
            if db(np.mean(block * block)) < FLOOR_DB:
                quiet += 1
                continue
            index = cursor + offset
            hit = score(block, pcm, index + delay, not anchors)
            if not hit and consecutive >= 4 and consecutive % 5 == 0:
                # Diagnostic resync only after already failing the gap limit.
                candidate = score(block, pcm, index + delay, True)
                if candidate and candidate[1] >= .95:
                    hit = candidate
            if hit and anchors and hit[0] <= anchors[-1][1]:
                hit = None
            if not hit:
                consecutive += 1
                longest = max(longest, consecutive)
                missed.append(round(offset / RATE, 3))
                if consecutive == 4:
                    check(failures, False, f"{key} from {missed[-4]}s: >3 unmatched audible windows")
                continue
            consecutive = 0
            pos, corr, gain = hit
            change = (pos - index - delay) * 1000 / RATE
            if anchors and abs(change) >= 10:
                jumps.append(dict(atSec=round(offset / RATE, 3), changeMs=round(change, 3)))
                check(failures, abs(change) <= 220, f"{key} at {offset / RATE}s: delay jump {change:.1f} ms")
            delay = pos - index
            anchors.append((index, pos))
            good.append((corr, gain))
            positions.append((offset, right, pos))

        audible = len(good) + len(missed)
        require(audible, f"{key}: silent reference")
        check(failures, len(good) >= .97 * audible,
                f"{key}: matched {len(good)}/{audible} audible windows")
        correlations, gains = zip(*good) if good else ([0.], [0.])
        median = statistics.median(correlations)
        level = statistics.median(gains)
        check(failures, median >= .95, f"{key}: median correlation {median:.3f}")
        outliers = []
        for (left, right, pos), (corr, gain) in zip(positions, good, strict=True):
            if abs(gain - level) > 6:
                segment = pcm[pos:pos + right - left].astype("f8") / 32768
                outliers.append(dict(atSec=left/RATE, durationSec=(right-left)/RATE, corr=corr,
                                     deviationDb=gain-level, pcmRmsDb=db(np.mean(segment**2)),
                                     sourceRmsDb=db(np.mean(audio[left:right]**2))))
        check(failures, not outliers, f"{key}: inconsistent output level")
        tracks.append(dict(episode=key, seconds=len(audio)/RATE, quiet=quiet, audible=audible,
                           matched=len(good), missedSec=missed, longestMissRun=longest,
                           medianCorr=median, minCorr=min(correlations), medianGainDb=level,
                           delayChanges=jumps, gainOutliers=outliers))
        cursor += len(audio)
    require(tracks, "Empty queue")
    levels = [t["medianGainDb"] for t in tracks if t["matched"]]
    check(failures, levels and max(levels) - min(levels) <= 3, "Missing or inconsistent chapter gain")
    return tracks, np.asarray(anchors, dtype="i8").reshape(-1, 2)
