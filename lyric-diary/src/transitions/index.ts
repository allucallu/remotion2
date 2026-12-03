import React from "react";
import type { TransitionType } from "../core/types";
import { DeskPanTransition } from "./deskPan";
import {
  CrumpleTossTransition,
  InkBloomTransition,
  StickyNoteSlapTransition,
} from "./otherTransitions";
import { PageFlipTransition, type TransitionRenderProps } from "./pageFlip";
import { ScribbleWipeTransition } from "./scribbleWipe";
import { TearOffTransition } from "./tearOff";
import { WashiSwipeTransition } from "./washiSwipe";

const REGISTRY: Record<TransitionType, React.FC<TransitionRenderProps>> = {
  pageFlip: PageFlipTransition,
  tearOff: TearOffTransition,
  stickyNoteSlap: StickyNoteSlapTransition,
  crumpleToss: CrumpleTossTransition,
  washiSwipe: WashiSwipeTransition,
  deskPan: DeskPanTransition,
  polaroidDrop: StickyNoteSlapTransition,
  inkBloom: InkBloomTransition,
  scribbleWipe: ScribbleWipeTransition,
};

export const TransitionLayer: React.FC<
  TransitionRenderProps & { type: TransitionType }
> = ({ type, ...rest }) => {
  const Comp = REGISTRY[type] ?? PageFlipTransition;
  return React.createElement(Comp, rest);
};
