import type { Locator } from "playwright";

/**
 * Random delay between min and max milliseconds.
 * Use between actions to avoid fixed-time bot patterns.
 */
export async function randomDelay(minMs: number, maxMs: number): Promise<void> {
  const ms = minMs + Math.random() * (maxMs - minMs);
  await new Promise((r) => setTimeout(r, ms));
}

/**
 * Variable-speed typing: random delay per character, slightly slower for numbers/special chars.
 * Uses pressSequentially with a custom delay range for more human-like rhythm.
 */
export async function typeWithVariableSpeed(
  locator: Locator,
  text: string,
  options?: { baseDelayMin?: number; baseDelayMax?: number }
): Promise<void> {
  const baseMin = options?.baseDelayMin ?? 40;
  const baseMax = options?.baseDelayMax ?? 120;
  await locator.click();
  await locator.clear();
  for (const char of text) {
    await locator.pressSequentially(char, {
      delay: baseMin + Math.random() * (baseMax - baseMin),
    });
  }
}

/**
 * Hover over the element then click after a short random delay.
 * Reduces bot detection from immediate clicks.
 */
export async function hoverBeforeClick(locator: Locator): Promise<void> {
  await locator.hover();
  await randomDelay(50, 150);
  await locator.click();
}

/**
 * Short "reading" pause before a major section (e.g. 0.3–0.8s).
 */
export async function readingPause(): Promise<void> {
  await randomDelay(300, 800);
}
