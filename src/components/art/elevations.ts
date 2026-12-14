// Front elevations for the five real estate asset classes, drawn as SVG path data.
// They are generic building types, not depictions of real properties.
//
// Coordinates: x runs right, y is height above the ground line. The helpers flip
// y, so every drawing stands on y = 0 and can be placed on a shared ground.

import type { AssetClass } from '../../content/real-estate';

export interface Elevation {
  width: number;
  height: number;
  /** Closed shapes. Filled to hide whatever stands behind, and stroked. */
  mass: string;
  /** Finer open linework. */
  detail: string;
  /** Windows with the lights on. */
  lit: string;
}

const round = (n: number) => Math.round(n * 10) / 10;

const box = (x: number, y: number, w: number, h: number) =>
  `M${round(x)} ${round(-y)}v${round(-h)}h${round(w)}v${round(h)}z`;
const across = (x: number, y: number, length: number) =>
  `M${round(x)} ${round(-y)}h${round(length)}`;
const up = (x: number, y: number, length: number) =>
  `M${round(x)} ${round(-y)}v${round(-length)}`;

const repeat = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('');

/** Deterministic scatter, so the same windows are lit on every build. */
const scattered = (a: number, b: number, share: number) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n) < share;
};

/** A low villa: stone spine wall, cantilevered upper floor, deep roof slabs. */
function residential(): Elevation {
  const mass = [
    box(0, 0, 72, 14),
    box(312, 0, 58, 14),
    box(72, 0, 226, 50),
    box(92, 56, 190, 46),
    box(40, 50, 296, 6),
    box(70, 102, 240, 6),
    box(198, 0, 28, 124),
  ].join('');

  const detail = [
    // Timber screen on the upper floor.
    repeat(20, (i) => up(98 + i * 5, 56, 46)),
    // Upper glazing.
    repeat(3, (i) => up(240 + i * 14, 56, 46)),
    across(226, 90, 56),
    // Ground floor sliding glass.
    repeat(5, (i) => up(93 + i * 21, 0, 50)),
    across(72, 41, 126),
    // Stone coursing.
    repeat(14, (i) => across(198, 8 + i * 8, 28)),
    // Front door and side wall.
    box(240, 0, 18, 38),
    up(270, 0, 50),
    up(284, 0, 50),
    // Slim posts under the terrace.
    up(46, 14, 36),
    up(330, 14, 36),
  ].join('');

  const lit = [box(94, 1, 19, 39), box(115, 1, 19, 39), box(136, 1, 19, 39), box(227, 57, 12, 32), box(241, 57, 12, 32)].join('');

  return { width: 370, height: 124, mass, detail, lit };
}

/** An arcaded street block with a raised centre parapet. */
function retail(): Elevation {
  const bays = 5;
  const bay = 66;
  const inset = 10;
  const span = bay - inset * 2;
  const arch = (i: number) => {
    const x = 8 + i * bay + inset;
    const r = span / 2;
    return `M${x} 0v-42a${r} ${r} 0 0 1 ${span} 0v42z`;
  };

  const mass = [
    box(0, 0, 346, 94),
    box(112, 101, 122, 20),
    box(-5, 94, 356, 7),
    box(106, 121, 134, 5),
    repeat(bays, arch),
  ].join('');

  const detail = [
    across(0, 80, 346),
    across(0, 84, 346),
    across(124, 111, 98),
    repeat(bays, (i) => {
      const x = 8 + i * bay + inset;
      const r = span / 2;
      const cx = x + r;
      return [
        across(x, 42, span),
        up(cx, 0, 42),
        // Fanlight ribs.
        `M${cx} -42v${-r}M${cx} -42l${round(-r * 0.71)} ${round(-r * 0.71)}M${cx} -42l${round(r * 0.71)} ${round(-r * 0.71)}`,
        across(x, 8, span),
      ].join('');
    }),
    // Pilasters between the arches.
    repeat(bays + 1, (i) => up(5 + i * bay, 0, 80) + up(11 + i * bay, 0, 80)),
  ].join('');

  const lit = repeat(bays, (i) => {
    const x = 8 + i * bay + inset;
    return box(x + 1.5, 9, span / 2 - 3, 31.5) + box(x + span / 2 + 1.5, 9, span / 2 - 3, 31.5);
  });

  return { width: 346, height: 126, mass, detail, lit };
}

/** Twelve storeys with balconies that step from side to side. */
function multifamily(): Elevation {
  const floors = 12;
  const storey = 28;
  const base = 30;
  const bays = 3;
  const bay = 66;
  const top = base + floors * storey;
  const mass: string[] = [box(0, 0, 204, top), box(-4, top, 212, 6), box(62, top + 6, 80, 22)];
  const detail: string[] = [];
  const lit: string[] = [];

  for (let floor = 0; floor < floors; floor++) {
    const y = base + floor * storey;
    detail.push(across(0, y, 204));
    for (let b = 0; b < bays; b++) {
      const x = 3 + b * bay;
      detail.push(box(x + 10, y + 5, 46, 18), up(x + 25, y + 5, 18), up(x + 41, y + 5, 18));
      const hasBalcony = (floor + b) % 2 === 0;
      if (!hasBalcony && scattered(floor + 3, b + 1, 0.45)) lit.push(box(x + 26, y + 6, 14, 16));
      if (hasBalcony) {
        // Balcony slab and balustrade, drawn over the window.
        mass.push(box(x + 3, y, 60, 11));
        detail.push(repeat(14, (i) => up(x + 7 + i * 4, y + 2, 9)), across(x + 3, y + 2, 60));
      }
    }
  }

  // Entrance level.
  detail.push(repeat(10, (i) => up(12 + i * 20, 0, 24)), across(0, 24, 204));
  lit.push(box(73, 1, 18, 22), box(93, 1, 18, 22), box(113, 1, 18, 22));
  // Rooftop pergola.
  detail.push(repeat(9, (i) => up(66 + i * 9, top + 6, 22)));

  return { width: 204, height: top + 28, mass: mass.join(''), detail: detail.join(''), lit: lit.join('') };
}

/** A stepped hotel: rounded wings, shading ledges and a tall central fin. */
function hospitality(): Elevation {
  const floors = 13;
  const storey = 25;
  const base = 46;
  const top = base + floors * storey;
  const r = 20;
  const wings = `M0 0v${-(top - r)}a${r} ${r} 0 0 1 ${r} ${-r}h160a${r} ${r} 0 0 1 ${r} ${r}v${top - r}z`;

  const mass = [
    wings,
    box(34, top, 132, 44),
    box(56, top + 44, 88, 26),
    `M80 0v${-(top + 96)}a20 20 0 0 1 40 0v${top + 96}z`,
    box(14, 30, 172, 7),
  ].join('');

  const detail: string[] = [
    // Fluting on the central fin.
    up(90, 37, top + 70),
    up(100, 37, top + 78),
    up(110, 37, top + 70),
    // Entrance canopy columns and doors.
    repeat(6, (i) => up(22 + i * 31.2, 0, 30)),
    across(34, top + 36, 46),
    across(120, top + 36, 46),
    across(34, top + 22, 46),
    across(120, top + 22, 46),
  ];
  const lit: string[] = [box(82, 1, 17, 28), box(101, 1, 17, 28)];

  for (let floor = 0; floor < floors; floor++) {
    const y = base + floor * storey;
    for (const [side, x] of [6, 126].entries()) {
      // Paired lines read as a projecting ledge above each ribbon window.
      detail.push(across(x - 4, y + 18, 72), across(x - 4, y + 20.5, 72));
      for (let w = 0; w < 3; w++) {
        const wx = x + 3 + w * 21;
        detail.push(box(wx, y + 3, 17, 13));
        if (scattered(floor + 11, side * 3 + w, 0.22)) lit.push(box(wx + 1, y + 4, 15, 11));
      }
    }
  }

  return { width: 200, height: top + 116, mass, detail: detail.join(''), lit: lit.join('') };
}

/** A slender curtain-wall tower on a glazed podium. */
function office(): Elevation {
  const width = 168;
  const floors = 38;
  const storey = 14;
  const base = 52;
  const top = base + floors * storey;
  const module = 12;

  const mass = [
    box(0, 0, width, top),
    box(18, top, width - 36, 26),
    box(-20, 0, width + 40, 44),
    box(-26, 44, width + 52, 6),
  ].join('');

  const detail: string[] = [
    repeat(13, (i) => up(module * (i + 1), 50, top - 50)),
    repeat(floors, (i) => across(0, base + i * storey, width)),
    repeat(11, (i) => up(18 + module * (i + 1), top, 26)),
    // Podium glazing.
    repeat(9, (i) => up(-20 + i * 26, 0, 44)),
    across(-20, 32, width + 40),
    // Mast.
    up(width / 2, top + 26, 54),
  ];

  const lit: string[] = [box(59, 1, 24, 30), box(85, 1, 24, 30)];
  for (let floor = 0; floor < floors; floor++) {
    for (let m = 0; m < 14; m++) {
      if (scattered(floor + 1, m + 5, 0.07)) {
        lit.push(box(m * module + 1, base + floor * storey + 1, module - 2, storey - 2));
      }
    }
  }

  return { width, height: top + 80, mass, detail: detail.join(''), lit: lit.join('') };
}

export const elevations: Record<AssetClass, Elevation> = {
  residential: residential(),
  office: office(),
  retail: retail(),
  multifamily: multifamily(),
  hospitality: hospitality(),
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
