// 场景共用的缓动 / tween（对照 GSAP 名字），全部纯函数、seek-safe
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const tw = (t: number, t0: number, d: number, e: (x: number) => number = (x) => x) => e(clamp01((t - t0) / d));
export const p1io = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
export const p2io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const p2o = (x: number) => 1 - Math.pow(1 - x, 3);
export const p3o = (x: number) => 1 - Math.pow(1 - x, 4);
export const p2i = (x: number) => x * x * x;
export const sineIO = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
export const back = (s = 1.7) => (x: number) => {
  const u = x - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};
