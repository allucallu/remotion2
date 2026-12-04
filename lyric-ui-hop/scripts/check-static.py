import subprocess
import sys
from pathlib import Path
import numpy as np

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
    # Downscale to 180x320 grayscale at 4 fps for fast exact pixel diffing
    w, h = 180, 320
    cmd = [
        ff, "-v", "error", "-i", str(mp4),
        "-vf", f"fps={SAMPLE_FPS},scale={w}:{h},format=gray",
        "-f", "rawvideo", "-"
    ]
    raw = subprocess.check_output(cmd)
    frame_size = w * h
    n_frames = len(raw) // frame_size
    if n_frames < 2:
        print("Not enough frames sampled.")
        sys.exit(1)

    frames = np.frombuffer(raw[: n_frames * frame_size], dtype=np.uint8).reshape(n_frames, h, w).astype(np.float32)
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
                    dead_segments.append((start_idx / SAMPLE_FPS, i / SAMPLE_FPS, dur, float(np.mean(diffs[start_idx:i]))))
                start_idx = None

    if start_idx is not None:
        dur = (len(diffs) - start_idx) / SAMPLE_FPS
        if dur >= MIN_DEAD_SEC:
            dead_segments.append((start_idx / SAMPLE_FPS, len(diffs) / SAMPLE_FPS, dur, float(np.mean(diffs[start_idx:]))))

    print(f"Sampled {n_frames} frames @ {SAMPLE_FPS} fps from {mp4.name} | threshold < {STATIC_THRESHOLD_PCT}% for >= {MIN_DEAD_SEC}s")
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
