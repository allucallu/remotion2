import React from "react";

export interface MotionTileProps {
  width: number;
  height: number;
  children: React.ReactNode;
  transform?: string;
  enabled?: boolean;
  clipViewport?: boolean;
}

const TILE_OFFSETS: Array<{
  dx: number;
  dy: number;
  flipX: boolean;
  flipY: boolean;
}> = [
  { dx: -1, dy: -1, flipX: true, flipY: true },
  { dx: 0, dy: -1, flipX: false, flipY: true },
  { dx: 1, dy: -1, flipX: true, flipY: true },
  { dx: -1, dy: 0, flipX: true, flipY: false },
  { dx: 0, dy: 0, flipX: false, flipY: false },
  { dx: 1, dy: 0, flipX: true, flipY: false },
  { dx: -1, dy: 1, flipX: true, flipY: true },
  { dx: 0, dy: 1, flipX: false, flipY: true },
  { dx: 1, dy: 1, flipX: true, flipY: true },
];

/**
 * 3x3 Mirrored MotionTile wrapper.
 * Reflects adjacent edges around any photo or full-bleed surface before shake,
 * tilt, or whip-pan transforms so black void strips can never leak into frame.
 */
export const MotionTile: React.FC<MotionTileProps> = ({
  width,
  height,
  children,
  transform,
  enabled = true,
  clipViewport = true,
}) => {
  if (!enabled) {
    return (
      <div
        style={{
          position: "relative",
          width,
          height,
          overflow: clipViewport ? "hidden" : "visible",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform,
            transformOrigin: "50% 50%",
          }}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: clipViewport ? "hidden" : "visible",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          width,
          height,
          transform,
          transformOrigin: "50% 50%",
          willChange: "transform",
        }}
      >
        {TILE_OFFSETS.map((tile) => {
          const sx = tile.flipX ? -1 : 1;
          const sy = tile.flipY ? -1 : 1;
          return (
            <div
              key={`${tile.dx}_${tile.dy}`}
              style={{
                position: "absolute",
                left: tile.dx * width,
                top: tile.dy * height,
                width,
                height,
                transform:
                  sx !== 1 || sy !== 1 ? `scale(${sx}, ${sy})` : undefined,
                transformOrigin: "50% 50%",
                overflow: "hidden",
                pointerEvents: "none",
              }}
            >
              {children}
            </div>
          );
        })}
      </div>
    </div>
  );
};
