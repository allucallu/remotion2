export const FPS = 30;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

// Mandatory TikTok/Reels safe zone (PRD 2.1)
export const CONTENT_BOX = {
  x: 80,
  y: 240,
  w: 880,
  h: 1160,
} as const;

// Default notebook page geometry (PRD 8.2)
export const PAPER_RECT = {
  x: 60,
  y: 170,
  w: 960,
  h: 1400,
} as const;

// Text starts slightly before vocal for tight perceived sync (PRD 9.2)
export const LEAD_FRAMES = 3;
export const MIN_WORD_FRAMES = 4;

// Typography scale on 1080 width (PRD 6.4)
export const FONT_SIZES = {
  verse: 84,
  chorus: 100,
  minFontSize: 64,
  emphasisMul: 1.15,
  whisperMul: 0.75,
  shoutMul: 1.6,
  label: 40,
  signature: 46,
  handle: 28,
} as const;

export const RULE_SPACING = {
  verse: 100,
  chorus: 116,
  dotGrid: 40,
} as const;

// Camera safe bounds (PRD 10.2)
export const CAMERA_BOUNDS = {
  minZoom: 0.92,
  maxZoom: 1.4,
  minRot: -4,
  maxRot: 4,
} as const;

// Parallax layer multipliers (PRD 7)
export const PARALLAX = {
  desk: 0.9,
  farProps: 0.85,
  page: 1.0,
  stuckItems: 1.02,
  pen: 1.04,
  nearProps: 1.15,
} as const;
