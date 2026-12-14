// Helpers for drawing in SVG path data, shared by all the line artwork.
//
// Coordinates: x runs right, y is height above the ground line. The helpers flip
// y, so every drawing stands on y = 0 and can be placed on a shared ground.

export const round = (n: number) => Math.round(n * 10) / 10;

export const box = (x: number, y: number, w: number, h: number) =>
  `M${round(x)} ${round(-y)}v${round(-h)}h${round(w)}v${round(h)}z`;
export const across = (x: number, y: number, length: number) =>
  `M${round(x)} ${round(-y)}h${round(length)}`;
export const up = (x: number, y: number, length: number) =>
  `M${round(x)} ${round(-y)}v${round(-length)}`;

export const repeat = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('');

/** Deterministic scatter, so the same windows are lit on every build. */
export const scattered = (a: number, b: number, share: number) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n) < share;
};

/** A palm standing at x, for scale along the ground line. */
export function palm(x: number, height: number): string {
  const lean = height * 0.06;
  const topX = round(x + lean);
  const reach = height * 0.36;
  const fronds = [
    [-1, 0.28],
    [-0.86, -0.3],
    [-0.45, -0.66],
    [0.05, -0.78],
    [0.52, -0.62],
    [0.9, -0.26],
    [1, 0.3],
  ]
    .map(([dx, dy]) => {
      const endX = round(dx * reach);
      const endY = round(dy * reach * 0.75);
      return `M${topX} ${-height}q${round(dx * reach * 0.45)} ${round(dy * reach * 0.5 - reach * 0.34)} ${endX} ${endY}`;
    })
    .join('');
  return `M${x - 2} 0q${round(lean * 0.2)} ${round(-height * 0.5)} ${round(lean + 1)} ${-height}M${x + 2.5} 0q${round(lean * 0.2)} ${round(-height * 0.5)} ${round(lean - 1.5)} ${-height}${fronds}`;
}
