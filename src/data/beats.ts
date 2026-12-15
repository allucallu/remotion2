/**
 * Beat grid extracted from public/audio/musik.mp3 via librosa (44.1kHz):
 * - Tempo: 132.51 BPM (beatInterval ≈ 0.4528s, 1 bar ≈ 1.811s)
 * - First beat: 0.035s (librosa tracked beats up to 32.287s; extrapolated cleanly on exact grid to 40.0s)
 */
export const AUDIO_META = {
  bpm: 132.51,
  beatIntervalSec: 0.4528,
  barDurationSec: 1.8112,
  firstBeatSec: 0.035,
  durationSec: 40.0,
} as const;

// Measured librosa beat timestamps (0.035s..32.287s) + exact tempo continuation through 39.53s
const LIBROSA_BEATS_RAW: number[] = [
  0.035, 0.499, 0.964, 1.416, 1.858, 2.31, 2.775, 3.239, 3.692, 4.145,
  4.598, 5.05, 5.503, 5.956, 6.409, 6.862, 7.314, 7.767, 8.22, 8.673,
  9.125, 9.578, 10.031, 10.484, 10.937, 11.389, 11.842, 12.295, 12.748, 13.2,
  13.653, 14.106, 14.559, 15.012, 15.464, 15.917, 16.37, 16.823, 17.275, 17.728,
  18.181, 18.634, 19.087, 19.539, 19.992, 20.445, 20.898, 21.35, 21.803, 22.256,
  22.709, 23.162, 23.614, 24.067, 24.52, 24.973, 25.425, 25.878, 26.331, 26.784,
  27.237, 27.689, 28.235, 28.688, 29.141, 29.594, 30.047, 30.499, 30.964, 31.405,
  31.869, 32.287, 32.74, 33.193, 33.645, 34.098, 34.551, 35.004, 35.457, 35.909,
  36.362, 36.815, 37.268, 37.721, 38.173, 38.626, 39.079, 39.532,
];

export const BEATS_SEC: number[] = LIBROSA_BEATS_RAW;
export const STRONG_BEATS_SEC: number[] = LIBROSA_BEATS_RAW.filter(
  (_, i) => i % 2 === 0
);
export const DOWNBEATS_SEC: number[] = LIBROSA_BEATS_RAW.filter(
  (_, i) => i % 4 === 0
);

/**
 * Returns normalized 0..1 zoom punch impulse on strong beats (every 2 beats ≈ 0.90s)
 * Attack: 2 frames up, Decay: 6 frames down (per SKILL.md section 8/11)
 */
export function getBeatZoomPunch(globalFrame: number, fps: number): number {
  let maxImpulse = 0;
  for (let i = 0; i < STRONG_BEATS_SEC.length; i++) {
    const bf = Math.round(STRONG_BEATS_SEC[i] * fps);
    const dt = globalFrame - bf;
    if (dt >= 0 && dt <= 8) {
      const val = dt <= 2 ? dt / 2 : Math.max(0, 1 - (dt - 2) / 6);
      if (val > maxImpulse) maxImpulse = val;
    }
  }
  return maxImpulse;
}
