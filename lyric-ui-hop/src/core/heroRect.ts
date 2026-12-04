import type { StageSpec } from "./stage";
import type { SceneKind } from "./types";

export interface HeroRect {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
}

/**
 * PRD-REV2 R4: Returns the primary visual hero bounding rect for each scene
 * so matchCutMorph can seamlessly morph an outgoing hero container into the incoming hero container.
 */
export function getHeroRect(scene: SceneKind, stage: StageSpec): HeroRect {
  const { W, safe } = stage;
  switch (scene) {
    case "PlayerNowPlaying": {
      const w = Math.round(W * 0.78);
      return {
        x: Math.round((W - w) / 2),
        y: safe.y - 20,
        w,
        h: Math.round(safe.h * 0.48),
        radius: 36,
      };
    }
    case "PosterCard": {
      const w = Math.round(W * 0.9);
      const h = Math.round(safe.h * 0.64);
      return {
        x: Math.round((W - w) / 2),
        y: Math.round(safe.y + (safe.h - h) * 0.42),
        w,
        h,
        radius: 24,
      };
    }
    case "AIPrompt": {
      const w = Math.round(W * 0.92);
      const h = Math.round(safe.h * 0.42);
      return {
        x: Math.round((W - w) / 2),
        y: Math.round(safe.y + safe.h * 0.44),
        w,
        h,
        radius: 36,
      };
    }
    case "SearchPage": {
      const w = Math.round(W * 0.92);
      return {
        x: Math.round((W - w) / 2),
        y: Math.round(safe.y + safe.h * 0.25),
        w,
        h: 170,
        radius: 64,
      };
    }
    case "FileManager":
      return {
        x: Math.round((W - 440) / 2),
        y: Math.round(safe.y + safe.h * 0.30),
        w: 440,
        h: 420,
        radius: 32,
      };
    case "Messages":
      return {
        x: Math.round(safe.x + safe.w * 0.12),
        y: Math.round(safe.y + safe.h * 0.48),
        w: Math.round(safe.w * 0.78),
        h: 220,
        radius: 56,
      };
    case "Interlude": {
      const w = Math.round(W * 0.9);
      return {
        x: Math.round((W - w) / 2),
        y: Math.round(safe.y + safe.h * 0.24),
        w,
        h: 420,
        radius: 36,
      };
    }
    case "LogoSting":
      return {
        x: Math.round((W - 220) / 2),
        y: Math.round(stage.H / 2 - 110),
        w: 220,
        h: 220,
        radius: 48,
      };
    case "ExtrudeStack":
    case "Extrude3D":
    case "KineticType":
    case "WordWall":
    case "PlayerLyrics":
    case "CleanType":
    default: {
      const w = Math.round(W * 0.86);
      const h = Math.round(safe.h * 0.56);
      return {
        x: Math.round((W - w) / 2),
        y: Math.round(safe.y + (safe.h - h) / 2),
        w,
        h,
        radius: 28,
      };
    }
  }
}
