export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const FPS = 30;

// Active clip window from calon/Ali Gatie - It's You (00:05 - 01:35)
export const SONG_START_SECONDS = 5;
export const SONG_END_SECONDS = 95;
export const SONG_DURATION_SECONDS = SONG_END_SECONDS - SONG_START_SECONDS;
export const DURATION_IN_FRAMES = Math.round(SONG_DURATION_SECONDS * FPS);

// Short 15-second preview composition for rapid testing in Remotion Studio
export const TEST_DURATION_SECONDS = 15;
export const TEST_DURATION_IN_FRAMES = Math.round(TEST_DURATION_SECONDS * FPS);

// Song tempo (Ali Gatie - It's You is ~96 BPM)
export const BPM = 96;

// Static asset path inside public/
export const AUDIO_FILE = "song.mp3";

// Strict monochrome palette matching referensi.png
export const COLORS = {
  canvasBg: "#000000",
  frameBg: "#FFFFFF",
  ink: "#1A1A1A",
  inkMuted: "#4A4A4A",
  pressTint: "#E5E5E5",
  trackFill: "#1A1A1A",
  volumeTrackFill: "#D9D9D9",
  haloStroke: "#999999",
  haloFill: "#CCCCCC",
} as const;

// Clean, non-boiled UI geometry derived from referensi.png proportions (1080x1920)
export const PLAYER_LAYOUT = {
  outerMarginX: 32,
  outerMarginY: 48,
  outerRadius: 76,
  chassisInsetX: 28,
  chassisInsetY: 54,
  chassisRadius: 78,
  strokeWidth: 4,
  contentPaddingX: 64,
  contentPaddingTop: 68,
  screenHeight: 870,
  screenRadius: 34,
  // Generous vertical space below the screen so a seated character can dangle legs over the edge
  screenToProgressGap: 184,
  progressToControlsGap: 84,
  controlsToVolumeGap: 92,
} as const;

export const UI_FONT_FAMILY =
  '"SF Pro Rounded", "Helvetica Neue", "Segoe UI", Arial, sans-serif';
export const TIME_FONT_FAMILY =
  '"JetBrains Mono", "SF Mono", "Consolas", "Courier New", monospace';

// Hand-drawn line boil settings (applied to character & doodles, never to UI)
export const BOIL_CONFIG = {
  /** Hold each displacement seed for 4 frames */
  stepFrames: 4,
  /** Three deterministic turbulence seeds cycled cleanly */
  seeds: [2, 17, 43] as const,
  /** Displacement scale in px (target range: 3-5) */
  defaultScale: 4,
  /** Organic pencil-line wobble frequency */
  defaultBaseFrequency: 0.025,
  defaultNumOctaves: 2,
} as const;

// Hand-drawn doodle character settings (~35% of content screen height = ~305px)
export const CHARACTER_ANIMATION_FPS = 8;
export const CHARACTER_SHEET_DURATION_FRAMES = 180; // 6s loop for previewing idle & walk cycles
export const CHARACTER_STYLE = {
  /** Base rig standing height in SVG units (~35% of 870px screenHeight) */
  baseHeight: 300,
  outlineColor: "#1A1A1A",
  outlineWidth: 3.2,
  crosshairWidth: 2.6,
  fillColor: "#C8C8C8",
  haloColor: "#999999",
  haloStrokeWidth: 15,
  haloOpacity: 0.8,
} as const;
