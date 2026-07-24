import { OverflowError } from "./OverflowError";

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/u;

export function measureTextWidth(text: string): number {
  return Array.from(text).reduce((sum, char) => sum + (HANGUL.test(char) ? 2 : 1), 0);
}

export function assertTextWidth(
  component: string,
  field: string,
  text: string | undefined,
  max: number
): void {
  if (!text) return;
  const got = measureTextWidth(text);
  if (got > max) throw new OverflowError({ component, field, got, max });
}

export function assertCount(
  component: string,
  field: string,
  got: number,
  min: number,
  max: number
): void {
  if (got < min || got > max) {
    throw new OverflowError({ component, field, got, min, max });
  }
}

export function assertTextList(
  component: string,
  field: string,
  texts: Array<string | undefined>,
  max: number
): void {
  texts.forEach((text, index) => assertTextWidth(component, `${field}[${index}]`, text, max));
}
