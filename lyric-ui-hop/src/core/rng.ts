import { random } from "remotion";

export function seededRange(seed: string, min: number, max: number): number {
  return min + random(seed) * (max - min);
}

export function seededChoice<T>(seed: string, items: readonly T[]): T {
  return items[Math.floor(random(seed) * items.length) % items.length];
}
