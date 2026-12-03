import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_PATH = ROOT / "public" / "audio" / "song.mp3"
OUT_PATH = ROOT / "data" / "beats.json"

FALLBACK_BPM = 96.0
FALLBACK_DURATION = 214.41


def get_duration() -> float:
    ffprobe = ROOT.parent / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe"
    if ffprobe.exists():
        try:
            out = subprocess.check_output(
                [str(ffprobe), "-v", "error", "-show_entries", "format=duration",
                 "-of", "default=noprint_wrappers=1:nokey=1", str(AUDIO_PATH)],
                text=True,
            ).strip()
            return float(out)
        except Exception:
            pass
    return FALLBACK_DURATION


def main():
    duration = get_duration()
    try:
        import librosa
        import numpy as np

        y, sr = librosa.load(str(AUDIO_PATH), sr=22050)
        tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
        bpm = float(tempo[0]) if hasattr(tempo, "__len__") else float(tempo)
        beat_times = [round(float(t), 3) for t in librosa.frames_to_time(beat_frames, sr=sr)]
        downbeats = [beat_times[i] for i in range(0, len(beat_times), 4)]
        rms = librosa.feature.rms(y=y)[0]
        rms_max = float(np.max(rms)) if np.max(rms) > 0 else 1.0
        times = librosa.frames_to_time(range(len(rms)), sr=sr)
        energy = [
            {"t": round(float(times[i]), 2), "v": round(float(rms[i] / rms_max), 3)}
            for i in range(0, len(rms), 15)
        ]
        data = {
            "bpm": round(bpm, 2),
            "beats": beat_times,
            "downbeats": downbeats,
            "energy": energy,
            "source": "librosa",
            "duration": round(duration, 2),
        }
    except ImportError:
        # Fallback per PRD 5.4: synthetic beats from estimated BPM (Ali Gatie - It's You ~ 96 BPM)
        bpm = FALLBACK_BPM
        step = 60.0 / bpm
        beats = []
        t = 0.0
        while t <= duration:
            beats.append(round(t, 3))
            t += step
        downbeats = [beats[i] for i in range(0, len(beats), 4)]
        data = {
            "bpm": bpm,
            "beats": beats,
            "downbeats": downbeats,
            "source": "synthetic-fallback (librosa not installed)",
            "duration": round(duration, 2),
        }

    OUT_PATH.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Generated {OUT_PATH} | bpm={data['bpm']} | beats={len(data['beats'])} | downbeats={len(data['downbeats'])} | source={data['source']} | duration={data['duration']}s")


if __name__ == "__main__":
    main()
