import React, { createContext, useContext } from "react";
import type { StageFormat } from "./types";

export interface SafeBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface StageSpec {
  readonly format: StageFormat;
  readonly W: number;
  readonly H: number;
  readonly safe: SafeBox;
}

export const STAGES: Record<StageFormat, StageSpec> = {
  "9:16": { format: "9:16", W: 1080, H: 1920, safe: { x: 80, y: 240, w: 880, h: 1160 } },
  "1:1": { format: "1:1", W: 1080, H: 1080, safe: { x: 70, y: 70, w: 940, h: 940 } },
  "4:5": { format: "4:5", W: 1080, H: 1350, safe: { x: 80, y: 150, w: 920, h: 900 } },
};

const StageContext = createContext<StageSpec>(STAGES["9:16"]);

export const StageProvider: React.FC<{
  format: StageFormat;
  children: React.ReactNode;
}> = ({ format, children }) =>
  React.createElement(StageContext.Provider, { value: STAGES[format] ?? STAGES["9:16"] }, children);

export function useStage(): StageSpec {
  return useContext(StageContext);
}
