export const SPR = {
  soft: { damping: 200 }, // smooth UI cards, camera
  snappy: { damping: 18, stiffness: 220, mass: 0.8 }, // quick settle, slight overshoot
  pop: { damping: 10, stiffness: 180, mass: 0.7 }, // stickers, pills, emoji (clear bounce)
  heavy: { damping: 14, stiffness: 120, mass: 1.2 }, // photo cards
  wobble: { damping: 6, stiffness: 140, mass: 0.9 }, // pendulum / bouncy signs
} as const;
