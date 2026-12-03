import React from "react";
import { PAPER_RECT, RULE_SPACING } from "../core/constants";
import { seededRange } from "../core/rng";
import type { ThemeTokens } from "../core/theme";
import type { PaperTemplate } from "../core/types";

interface PaperProps {
  template: PaperTemplate;
  theme: ThemeTokens;
  pageId: string;
  ruleSpacing?: number;
  children?: React.ReactNode;
}

function buildTornTopClipPath(seed: string): string {
  const pts: string[] = ["0% 2.6%"];
  const steps = 28;
  for (let i = 1; i < steps; i++) {
    const x = (i / steps) * 100;
    const y = 1.2 + seededRange(`${seed}-tear-${i}`, 0, 1.8);
    pts.push(`${x.toFixed(1)}% ${y.toFixed(2)}%`);
  }
  pts.push("100% 2.4%", "100% 100%", "0% 100%");
  return `polygon(${pts.join(", ")})`;
}

/**
 * Layers 2, 3, 4: Page drop shadow, stacked pages beneath, and the active notebook sheet.
 */
export const Paper: React.FC<PaperProps> = ({
  template,
  theme,
  pageId,
  ruleSpacing = RULE_SPACING.verse,
  children,
}) => {
  const baseTilt = seededRange(`${pageId}-tilt`, -0.5, 0.5);
  const isSticky = template === "sticky";
  const isIndexCard = template === "index-card";
  const isKraft = template === "kraft";
  const isTornSpiral = template === "torn-spiral";
  const isDotGrid = template === "dotgrid";
  const isLined = template === "lined";

  const rect = isSticky
    ? { x: 190, y: 480, w: 700, h: 700 }
    : isIndexCard
      ? { x: 120, y: 540, w: 840, h: 520 }
      : PAPER_RECT;

  const tilt = isIndexCard ? -3 + baseTilt * 0.4 : isSticky ? -1.8 + baseTilt : baseTilt;

  const bgColor = isSticky
    ? theme.stickyBg
    : isKraft
      ? "#c7ab82"
      : theme.paper;

  const edgeColor = isSticky
    ? "#e4ce83"
    : isKraft
      ? "#b39468"
      : theme.paperEdge;

  const tornClip = isTornSpiral ? buildTornTopClipPath(pageId) : undefined;

  // Compute lined paper rule positions starting neatly around y=140 inside paper
  const firstRuleY = 148;
  const lineCount = Math.floor((rect.h - firstRuleY - 60) / ruleSpacing);

  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        transform: `rotate(${tilt}deg)`,
        transformOrigin: "center center",
      }}
    >
      {/* Layer 2 & 3: Stacked underlying notebook pages (visible edges for physical depth) */}
      {!isSticky && !isIndexCard && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: "translate(14px, 16px) rotate(0.9deg)",
              backgroundColor: theme.paperBack,
              borderRadius: 6,
              boxShadow: `0 22px 46px ${theme.shadow}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: "translate(7px, 8px) rotate(-0.5deg)",
              backgroundColor: theme.paperEdge,
              borderRadius: 6,
              boxShadow: `0 8px 18px ${theme.shadow}`,
            }}
          />
        </>
      )}

      {/* Layer 4: Active page surface */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: bgColor,
          borderRadius: isSticky ? 4 : 6,
          clipPath: tornClip,
          boxShadow: isSticky
            ? `0 20px 28px -8px ${theme.shadow}, 0 2px 5px rgba(0,0,0,0.22)`
            : `0 18px 40px ${theme.shadow}, 0 2px 4px rgba(0,0,0,0.25)`,
          overflow: "hidden",
        }}
      >
        {/* Subtle paper fiber + warm edge shading */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            backgroundImage: [
              `radial-gradient(ellipse at 25% 18%, rgba(255,255,255,0.28) 0%, transparent 55%)`,
              `linear-gradient(90deg, ${edgeColor}88 0px, transparent 10px, transparent calc(100% - 10px), ${edgeColor}88 100%)`,
              `linear-gradient(180deg, ${edgeColor}77 0px, transparent 10px, transparent calc(100% - 10px), ${edgeColor}99 100%)`,
              `repeating-linear-gradient(0deg, transparent 0px, transparent 5px, rgba(0,0,0,0.012) 6px)`,
            ].join(", "),
          }}
        />

        {/* Lined / Index-card horizontal rules */}
        {(isLined || isIndexCard) && (
          <svg
            width={rect.w}
            height={rect.h}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {Array.from({ length: lineCount }, (_, i) => {
              const y = firstRuleY + i * ruleSpacing;
              return (
                <line
                  key={i}
                  x1={0}
                  y1={y}
                  x2={rect.w}
                  y2={y}
                  stroke={theme.ruleLine}
                  strokeWidth={isIndexCard ? 1.5 : 2}
                />
              );
            })}
            {/* Vertical red margin line on lined paper */}
            {isLined && (
              <line
                x1={110}
                y1={0}
                x2={110}
                y2={rect.h}
                stroke={theme.marginLine}
                strokeWidth={2.5}
              />
            )}
          </svg>
        )}

        {/* Binder holes on lined paper */}
        {isLined && (
          <>
            {[240, 700, 1160].map((hy) => (
              <div
                key={hy}
                style={{
                  position: "absolute",
                  left: 34,
                  top: hy,
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  backgroundColor: theme.deskBase,
                  boxShadow: "inset 2px 3px 5px rgba(0,0,0,0.45)",
                }}
              />
            ))}
          </>
        )}

        {/* Dotgrid pattern */}
        {isDotGrid && (
          <div
            style={{
              position: "absolute",
              inset: 36,
              pointerEvents: "none",
              backgroundImage: `radial-gradient(circle, ${theme.ruleLine} 2.2px, transparent 2.4px)`,
              backgroundSize: `${RULE_SPACING.dotGrid}px ${RULE_SPACING.dotGrid}px`,
            }}
          />
        )}

        {/* Subtle ruled lines on torn-spiral too so chorus lyrics sit crisply */}
        {isTornSpiral && (
          <svg
            width={rect.w}
            height={rect.h}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {Array.from({ length: lineCount }, (_, i) => {
              const y = firstRuleY + i * ruleSpacing;
              return (
                <line
                  key={i}
                  x1={24}
                  y1={y}
                  x2={rect.w - 24}
                  y2={y}
                  stroke={theme.ruleLine}
                  strokeWidth={1.6}
                  strokeDasharray="6 6"
                  opacity={0.55}
                />
              );
            })}
          </svg>
        )}

        {/* Sticky note bottom-right corner curl */}
        {isSticky && (
          <div
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: 54,
              height: 54,
              background: `linear-gradient(135deg, transparent 48%, rgba(0,0,0,0.14) 50%, ${edgeColor} 54%)`,
            }}
          />
        )}

        {/* Page inner content (lyrics, highlights, doodles) */}
        {children}
      </div>

      {/* Black metal spiral rings along the top of torn-spiral pages */}
      {isTornSpiral && (
        <div
          style={{
            position: "absolute",
            top: -18,
            left: 38,
            right: 38,
            height: 44,
            display: "flex",
            justifyContent: "space-between",
            pointerEvents: "none",
          }}
        >
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} style={{ position: "relative", width: 20, height: 44 }}>
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 3,
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  backgroundColor: theme.deskBase,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 6,
                  width: 8,
                  height: 36,
                  borderRadius: 6,
                  background: "linear-gradient(90deg, #1b1d24, #4b5060, #12141a)",
                  boxShadow: "2px 3px 5px rgba(0,0,0,0.45)",
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
