import React, { createContext, useContext } from "react";
import type { TransitionDir } from "./types";

export interface SceneMotionSpec {
  dirIn: TransitionDir;
  dirOut: TransitionDir;
  introFrames: number;
  outroFrames: number;
  totalFrames: number;
}

const DEFAULT_MOTION: SceneMotionSpec = {
  dirIn: "in",
  dirOut: "out",
  introFrames: 10,
  outroFrames: 8,
  totalFrames: 90,
};

const SceneMotionContext = createContext<SceneMotionSpec>(DEFAULT_MOTION);

export const SceneMotionProvider: React.FC<{
  value: SceneMotionSpec;
  children: React.ReactNode;
}> = ({ value, children }) =>
  React.createElement(SceneMotionContext.Provider, { value }, children);

export function useSceneMotion(): SceneMotionSpec {
  return useContext(SceneMotionContext);
}
