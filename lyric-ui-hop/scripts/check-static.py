import subprocess
import sys
import tempfile
from pathlib import Path
import numpy as np
from PIL import Image

SAMPLE_FPS = 4
STATIC_THRESHOLD_PCT = 0.8
MIN_DEAD_SEC = 2.0


def find_ffmpeg() -> str:
    root = Path(__file__).resolve().parent.parent.parent
    local = root / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"
    if local.exists():
        return str(local)
    return "ffmpeg"


def main():
    if len(sys.argv) < 2:
        print("Usage: python scripts/check-static.py <video.mp4>")
        sys.exit(1)

    mp4 = Path(sys.argv[1])
    if not mp4.exists():
        print(f"File not found: {mp4}")
        sys.exit(1)

    ff = find_ffmpeg()
    w, h = 180, 320

    with tempfile.TemporaryDirectory() as tmpdir:
        pattern = str(Path(tmpdir) / "f_%05d.jpg")
        cmd = [
            ff, "-v", "error", "-i", str(mp4),
            "-r", str(SAMPLE_FPS),
            "-vf", f"scale={w}:{h}",
            "-q:v", "5",
            pattern, "-y"
        ]
        subprocess.check_call(cmd)
        files = sorted(Path(tmpdir).glob("f_*.jpg"))
        if len(files) < 2:
            print("Not enough frames sampled.")
            sys.exit(1)

        frames = np.stack(
            [np.asarray(Image.open(f).convert("L"), dtype=np.float32) for f in files],
            axis=0,
        )

    n_frames = len(frames)
    diffs = np.mean(np.abs(frames[1:] - frames[:-1]), axis=(1, 2)) / 255.0 * 100.0

    dead_segments = []
    start_idx = None
    for i, d in enumerate(diffs):
        if d < STATIC_THRESHOLD_PCT:
            if start_idx is None:
                start_idx = i
        else:
            if start_idx is not None:
                dur = (i - start_idx) / SAMPLE_FPS
                if dur >= MIN_DEAD_SEC:
                    dead_segments.append(
                        (start_idx / SAMPLE_FPS, i / SAMPLE_FPS, dur, float(np.mean(diffs[start_idx:i])))
                    )
                start_idx = None

    if start_idx is not None:
        dur = (len(diffs) - start_idx) / SAMPLE_FPS
        if dur >= MIN_DEAD_SEC:
            dead_segments.append(
                (start_idx / SAMPLE_FPS, len(diffs) / SAMPLE_FPS, dur, float(np.mean(diffs[start_idx:])))
            )

    print(
        f"Sampled {n_frames} frames @ {SAMPLE_FPS} fps from {mp4.name} | "
        f"threshold < {STATIC_THRESHOLD_PCT}% for >= {MIN_DEAD_SEC}s | "
        f"median diff={float(np.median(diffs)):.2f}%"
    )
    if not dead_segments:
        print("STATIC CHECK: PASSED (0 dead segments >= 2.0s)")
        sys.exit(0)

    print(f"STATIC CHECK: FAILED ({len(dead_segments)} dead segments found)")
    print(f"{'Start (s)':>10} | {'End (s)':>10} | {'Duration':>10} | {'Avg Diff':>10}")
    print("-" * 50)
    for s, e, dur, avg in dead_segments:
        print(f"{s:10.2f} | {e:10.2f} | {dur:9.2f}s | {avg:9.3f}%")
    sys.exit(1)


if __name__ == "__main__":
    main()
