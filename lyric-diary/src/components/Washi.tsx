import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { E } from "../core/easing";

interface WashiProps {
  x: number;
  y: number;
  width?: number;
  height?: number;
  color: string;
  rotationDeg: number;
  startFrame: number;
  pattern?: "stripes" | "dots" | "grid";
}

/**
 * PRD 8.8: Patterned washi tape strip (220x56px, jagged ends, scaleX 0->1 over 8 frames).
 */
export const Washi: React.FC<WashiProps> = ({
  x,
  y,
  width = 210,
  height = 50,
  color,
  rotationDeg,
  startFrame,
  pattern = "stripes",
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });

  if (p <= 0) return null;

  const bgImage =
    pattern === "dots"
      ? "radial-gradient(rgba(255,255,255,0.35) 3px, transparent 3.5px)"
      : pattern === "grid"
        ? "repeating-linear-gradient(0deg, rgba(255,255,255,0.22) 0 2px, transparent 2px 14px), repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0 2px, transparent 2px 14px)"
        : "repeating-linear-gradient(45deg, rgba(255,255,255,0.25) 0px, rgba(255,255,255,0.25) 10px, transparent 10px, transparent 20px)";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        backgroundColor: color,
        backgroundImage: bgImage,
        backgroundSize: pattern === "dots" ? "16px 16px" : undefined,
        opacity: 0.88,
        transformOrigin: "left center",
        transform: `rotate(${rotationDeg.toFixed(1)}deg) scaleX(${p.toFixed(3)})`,
        clipPath:
          "polygon(2% 0%, 98% 0%, 100% 18%, 97% 36%, 100% 54%, 98% 76%, 100% 100%, 2% 100%, 0% 80%, 3% 56%, 0% 30%, 2% 12%)",
        boxShadow: "2px 4px 10px rgba(0,0,0,0.18)",
        pointerEvents: "none",
      }}
    />
  );
};
