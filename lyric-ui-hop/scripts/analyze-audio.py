import json
import subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
AUDIO_PATH = ROOT / "public" / "audio" / "song.mp3"
OUT_PATH = ROOT / "data" / "beats.json"
FPS = 30


def smooth(arr: np.ndarray, win: int = 5) -> np.ndarray:
    kernel = np.ones(win) / win
    return np.convolve(arr, kernel, mode="same")


def normalize(arr: np.ndarray) -> np.ndarray:
    lo = float(np.percentile(arr, 5))
    hi = float(np.percentile(arr, 98))
    if hi - lo < 1e-6:
        return np.zeros_like(arr)
    return np.clip((arr - lo) / (hi - lo), 0.0, 1.0)


def main():
    import librosa

    y, sr = librosa.load(str(AUDIO_PATH), sr=22050)
    duration = float(librosa.get_duration(y=y, sr=sr))
    total_frames = max(FPS, int(round(duration * FPS)))

    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    bpm = float(tempo[0]) if hasattr(tempo, "__len__") else float(tempo)
    beat_times = [round(float(t), 3) for t in librosa.frames_to_time(beat_frames, sr=sr)]
    downbeats = [beat_times[i] for i in range(0, len(beat_times), 4)]

    # Compute 30 Hz per-frame energy (RMS) and bass (<150 Hz band energy)
    hop = max(1, int(round(sr / FPS)))
    rms = librosa.feature.rms(y=y, hop_length=hop)[0]

    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
    bass_mask = (freqs >= 25) & (freqs <= 150)
    bass_raw = np.mean(S[bass_mask, :], axis=0) if np.any(bass_mask) else rms.copy()

    # Resample strictly to total_frames length, smooth, normalize 0..1
    x_old = np.linspace(0, 1, len(rms))
    x_new = np.linspace(0, 1, total_frames)
    energy_30 = normalize(smooth(np.interp(x_new, x_old, rms), 5))
    bass_30 = normalize(smooth(np.interp(x_new, np.linspace(0, 1, len(bass_raw)), bass_raw), 4))

    data = {
        "bpm": round(bpm, 2),
        "fps": FPS,
        "duration": round(duration, 2),
        "beats": beat_times,
        "downbeats": downbeats,
        "energy": [round(float(v), 3) for v in energy_30],
        "bass": [round(float(v), 3) for v in bass_30],
        "source": "librosa-30hz",
    }

    OUT_PATH.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(
        f"Updated {OUT_PATH}: bpm={data['bpm']}, beats={len(beat_times)}, "
        f"downbeats={len(downbeats)}, energy={len(data['energy'])}f, bass={len(data['bass'])}f, dur={data['duration']}s"
    )


if __name__ == "__main__":
    main()
