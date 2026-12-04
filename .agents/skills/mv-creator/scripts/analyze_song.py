"""
Song Audio + Lyric Mood Analyzer (Phase 7A).
Inputs: audio file (.mp3/.wav) + normalized lyrics JSON (or lirik.txt).
Output: song_profile.json (BPM, beats, downbeats, onsets, 30Hz energy/bass/flux,
structural sections, detected mood, estimated genre, sentiment, emotional keywords, drop peaks).
"""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional

import librosa
import numpy as np


def resolve_ffmpeg() -> str:
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


def load_audio_mono(audio_path: Path, sr: int = 22050, start: float = 0.0, duration: Optional[float] = None):
    ffmpeg = resolve_ffmpeg()
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        wav_path = Path(tf.name)
    try:
        cmd = [ffmpeg, "-y", "-v", "error"]
        if start > 0:
            cmd += ["-ss", str(start)]
        cmd += ["-i", str(audio_path)]
        if duration is not None:
            cmd += ["-t", str(duration)]
        cmd += ["-ac", "1", "-ar", str(sr), str(wav_path)]
        subprocess.run(cmd, check=True)
        y, sr_loaded = librosa.load(str(wav_path), sr=sr, mono=True)
        return y, sr_loaded
    finally:
        if wav_path.exists():
            wav_path.unlink()


SENTIMENT_LEXICON = {
    "melancholic_rnb": ["break", "broken", "heart", "tear", "apart", "delicate", "hurt", "hurting", "scared", "cry", "alone", "rain", "miss", "pain", "luka", "hujan", "kecewa", "patah", "rindu", "sendiri", "menangis"],
    "romantic_pop": ["baby", "kiss", "forever", "hold", "sweet", "smile", "cinta", "jatuh", "sayang", "merayu", "peluk", "favorite", "sunshine"],
    "hype_dark": ["fire", "burn", "fast", "run", "night", "kill", "rage", "king", "drop", "bass", "bounce", "wild", "crazy", "gila", "api", "hancur", "bangkit", "gas", "lit", "fresh", "voltage", "neon"],
    "ethereal_indie": ["dream", "sky", "moon", "fly", "plane", "city", "cloud", "awake", "star", "light", "drift", "mimpi", "langit", "bulan", "awan", "cahaya"],
}


def analyze_lyrics_sentiment(lyrics_text: str) -> Dict[str, Any]:
    tokens = [t.strip(".,!?;:\"'()").lower() for t in lyrics_text.split()]
    scores = {}
    hits: Dict[str, List[str]] = {}
    for bucket, kws in SENTIMENT_LEXICON.items():
        kw_set = set(kws)
        matched = [t for t in tokens if t in kw_set]
        scores[bucket] = len(matched)
        hits[bucket] = sorted(list(set(matched)))[:10]
    top_bucket = max(scores.items(), key=lambda kv: kv[1])[0] if any(scores.values()) else "ethereal_indie"
    return {
        "dominant_theme": top_bucket,
        "theme_scores": scores,
        "emotional_keywords": sorted(list(set(sum(hits.values(), []))))[:16],
    }


def classify_mood_and_genre(bpm: float, mean_energy: float, energy_std: float, mean_bass: float, centroid_hz: float, theme: str) -> Dict[str, Any]:
    # Multi-signal deterministic classification so contrasting songs NEVER collapse into one mood
    if bpm >= 126 and mean_energy >= 0.56:
        if theme == "romantic_pop" and centroid_hz > 2000:
            mood, genre, archetype = "upbeat_romantic_pop", "Pop / Dance-Pop", "editorial_poster_pop"
        else:
            mood, genre, archetype = "hype_aggressive_electronic", "Electronic / Trap / High-BPM", "hyper_kinetic_neon"
    elif bpm >= 118 and mean_bass >= 0.45 and theme == "hype_dark":
        mood, genre, archetype = "hype_aggressive_electronic", "Hip-Hop / Dark Electronic", "hyper_kinetic_neon"
    elif theme == "melancholic_rnb" and bpm < 118:
        mood, genre, archetype = "emotional_heartbreak_rnb", "R&B / Emotional Pop Ballad", "velvet_ethereal_cinema"
    elif theme == "ethereal_indie" and bpm < 118:
        mood, genre, archetype = "cinematic_ethereal_indie", "Dream-Pop / Indie Alternative", "surreal_polaroid_editorial"
    elif theme == "romantic_pop":
        mood, genre, archetype = "warm_romantic_indie", "Indie-Pop / Acoustic Romance", "scrapbook_editorial"
    elif mean_energy < 0.42:
        mood, genre, archetype = "melancholic_intimate", "Ballad / Lo-Fi", "sad_tech_rain"
    else:
        mood, genre, archetype = "modern_moody_alt", "Alt-Pop / Modern R&B", "polarity_fisheye_modern"

    energy_tier = 1 if mean_energy < 0.32 else 2 if mean_energy < 0.46 else 3 if mean_energy < 0.58 else 4 if mean_energy < 0.72 else 5
    if bpm >= 130:
        energy_tier = min(5, max(energy_tier, 4))

    return {
        "mood": mood,
        "genre_estimate": genre,
        "recommended_archetype": archetype,
        "energy_tier": energy_tier,
        "dynamic_range": "high" if energy_std > 0.16 else "medium" if energy_std > 0.09 else "steady",
    }


def analyze_song(
    audio_path: Path,
    lyrics_json_path: Optional[Path] = None,
    lirik_txt_path: Optional[Path] = None,
    start: float = 0.0,
    duration: Optional[float] = None,
    fps: int = 30,
) -> Dict[str, Any]:
    y, sr = load_audio_mono(audio_path, sr=22050, start=start, duration=duration)
    dur_sec = float(len(y) / sr)

    # Beat tracking + onset strength
    hop = 512
    onset_env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    tempo, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr, hop_length=hop)
    bpm = float(np.atleast_1d(tempo)[0])
    beats_sec = [round(float(t), 3) for t in librosa.frames_to_time(beat_frames, sr=sr, hop_length=hop)]
    downbeats_sec = [beats_sec[i] for i in range(0, len(beats_sec), 4)]
    onset_frames = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr, hop_length=hop, backtrack=False)
    onsets_sec = [round(float(t), 3) for t in librosa.frames_to_time(onset_frames, sr=sr, hop_length=hop)]

    # Spectral & 30Hz curves (energy, bass, flux)
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
    rms = librosa.feature.rms(S=S)[0]
    bass_mask = freqs <= 180.0
    bass = np.mean(S[bass_mask, :], axis=0) if np.any(bass_mask) else rms
    centroid = librosa.feature.spectral_centroid(S=S, sr=sr)[0]
    times_stft = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)

    def resample_30hz(arr: np.ndarray) -> List[float]:
        n_frames = max(1, int(round(dur_sec * fps)))
        target_t = np.linspace(0.0, dur_sec, n_frames, endpoint=False)
        interp = np.interp(target_t, times_stft, arr)
        p95 = float(np.percentile(interp, 96)) if len(interp) else 1.0
        norm = np.clip(interp / max(1e-6, p95), 0.0, 1.0)
        # Light smoothing
        kernel = np.array([0.2, 0.6, 0.2])
        sm = np.convolve(norm, kernel, mode="same")
        return [round(float(v), 3) for v in sm]

    energy_30 = resample_30hz(rms)
    bass_30 = resample_30hz(bass)
    flux_30 = resample_30hz(onset_env[:len(times_stft)] if len(onset_env) >= len(times_stft) else np.pad(onset_env, (0, len(times_stft) - len(onset_env))))

    mean_energy = round(float(np.mean(energy_30)), 3)
    energy_std = round(float(np.std(energy_30)), 3)
    mean_bass = round(float(np.mean(bass_30)), 3)
    mean_centroid = round(float(np.mean(centroid)), 1)

    # Structural sections (4-second or 8-beat windows labeled by relative energy & lyric presence)
    first_lyric_sec = 0.0
    lyrics_text = ""
    if lyrics_json_path and lyrics_json_path.exists():
        ld = json.loads(lyrics_json_path.read_text(encoding="utf-8"))
        first_lyric_sec = float(ld.get("first_lyric_sec") or 0.0)
        lyrics_text = " ".join(ln["text"] for ln in ld.get("lines", []))
    elif lirik_txt_path and lirik_txt_path.exists():
        lyrics_text = lirik_txt_path.read_text(encoding="utf-8-sig")

    sections: List[Dict[str, Any]] = []
    if first_lyric_sec >= 1.5:
        intro_frames = energy_30[:max(1, int(first_lyric_sec * fps))]
        sections.append({
            "role": "intro",
            "start": 0.0,
            "end": round(first_lyric_sec, 3),
            "mean_energy": round(float(np.mean(intro_frames)), 3),
            "mean_bass": round(float(np.mean(bass_30[:len(intro_frames)])), 3),
        })

    # Divide remaining song into ~6-8s structural blocks aligned to nearest downbeat
    cursor = first_lyric_sec if first_lyric_sec >= 1.5 else 0.0
    block_len = max(5.0, min(9.0, (dur_sec - cursor) / max(2, int(round((dur_sec - cursor) / 7.5)))))
    raw_blocks = []
    while cursor < dur_sec - 0.5:
        target_end = min(dur_sec, cursor + block_len)
        # Snap to nearest downbeat within ±1.2s if not at end
        if target_end < dur_sec - 1.5 and downbeats_sec:
            nearest_db = min(downbeats_sec, key=lambda db: abs(db - target_end))
            if abs(nearest_db - target_end) <= 1.2 and nearest_db > cursor + 2.5:
                target_end = nearest_db
        s_i = int(cursor * fps)
        e_i = max(s_i + 1, min(len(energy_30), int(target_end * fps)))
        me = float(np.mean(energy_30[s_i:e_i]))
        mb = float(np.mean(bass_30[s_i:e_i]))
        raw_blocks.append({"start": round(cursor, 3), "end": round(target_end, 3), "mean_energy": round(me, 3), "mean_bass": round(mb, 3)})
        cursor = target_end

    if raw_blocks:
        energies = [b["mean_energy"] for b in raw_blocks]
        hi_thresh = float(np.percentile(energies, 68))
        lo_thresh = float(np.percentile(energies, 32))
        for i, b in enumerate(raw_blocks):
            if i == len(raw_blocks) - 1 and b["mean_energy"] <= lo_thresh and len(raw_blocks) >= 3:
                role = "outro"
            elif b["mean_energy"] >= hi_thresh:
                role = "drop" if (bpm >= 124 and b["mean_bass"] >= 0.55) else "chorus"
            elif i > 0 and i < len(raw_blocks) - 1 and raw_blocks[i + 1]["mean_energy"] >= hi_thresh:
                role = "pre_chorus"
            elif i > 0 and b["mean_energy"] <= lo_thresh:
                role = "bridge"
            else:
                role = "verse"
            b["role"] = role
            sections.append(b)

    # Detect peak drop / climax moments (top energy jumps)
    peaks = []
    win = int(fps * 1.5)
    for f in range(win, len(energy_30) - win, int(fps * 0.5)):
        delta = float(np.mean(energy_30[f:f + win]) - np.mean(energy_30[f - win:f]))
        if delta > 0.14 and energy_30[f] > 0.65:
            t_sec = round(f / fps, 2)
            if not peaks or t_sec - peaks[-1]["time_sec"] > 4.0:
                peaks.append({"time_sec": t_sec, "energy": energy_30[f], "energy_jump": round(delta, 3)})

    sentiment = analyze_lyrics_sentiment(lyrics_text)
    classification = classify_mood_and_genre(bpm, mean_energy, energy_std, mean_bass, mean_centroid, sentiment["dominant_theme"])

    return {
        "source_audio": str(audio_path.name),
        "clip_start_sec": start,
        "duration_sec": round(dur_sec, 3),
        "fps": fps,
        "bpm": round(bpm, 2),
        "beat_count": len(beats_sec),
        "beats_sec": beats_sec,
        "downbeats_sec": downbeats_sec,
        "onsets_sec": onsets_sec,
        "audio_stats": {
            "mean_energy": mean_energy,
            "energy_std": energy_std,
            "mean_bass": mean_bass,
            "mean_spectral_centroid_hz": mean_centroid,
        },
        "classification": classification,
        "lyrics_sentiment": sentiment,
        "sections": sections,
        "peak_climax_moments": peaks,
        "curves_30hz": {
            "energy": energy_30,
            "bass": bass_30,
            "flux": flux_30,
        },
    }


def main():
    ap = argparse.ArgumentParser(description="Analyze song audio & lyrics into song_profile.json")
    ap.add_argument("--audio", required=True)
    ap.add_argument("--lyrics-json", default=None)
    ap.add_argument("--lirik", default=None)
    ap.add_argument("--start", type=float, default=0.0)
    ap.add_argument("--duration", type=float, default=None)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    prof = analyze_song(
        Path(args.audio),
        Path(args.lyrics_json) if args.lyrics_json else None,
        Path(args.lirik) if args.lirik else None,
        start=args.start,
        duration=args.duration,
        fps=args.fps,
    )
    out_p = Path(args.out)
    out_p.parent.mkdir(parents=True, exist_ok=True)
    out_p.write_text(json.dumps(prof, indent=2, ensure_ascii=False), encoding="utf-8")
    c = prof["classification"]
    print(f"Analyzed {prof['source_audio']} ({prof['duration_sec']}s): BPM={prof['bpm']}, mood={c['mood']}, archetype={c['recommended_archetype']}, energy_tier={c['energy_tier']} -> {out_p}")


if __name__ == "__main__":
    main()
