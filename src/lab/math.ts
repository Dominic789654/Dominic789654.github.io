export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
