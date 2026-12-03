import { random } from "remotion";

export function seededRange(seed: string, min: number, max: number): number {
  return min + random(seed) * (max - min);
}

export function seededChoice<T>(seed: string, items: readonly T[]): T {
  const idx = Math.floor(random(seed) * items.length) % items.length;
  return items[idx];
}

export function seededSign(seed: string): 1 | -1 {
  return random(seed) >= 0.5 ? 1 : -1;
}
