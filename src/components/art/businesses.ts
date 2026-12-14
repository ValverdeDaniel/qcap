// Front elevations for the kinds of business Q Capital invests in, drawn like
// the real estate elevations. Generic buildings, not real companies.

import { across, box, repeat, round, scattered, up } from './draw';
import type { Elevation } from './elevations';

export type Business = 'insurance' | 'clinic' | 'hospital';

/** A medical cross centred on (x, y), drawn as one closed shape. */
const cross = (x: number, y: number, size: number) => {
  const arm = size / 2;
  const half = size / 6;
  return `M${round(x - half)} ${round(-(y + arm))}h${round(half * 2)}v${round(arm - half)}h${round(arm - half)}v${round(half * 2)}h${round(-(arm - half))}v${round(arm - half)}h${round(-half * 2)}v${round(-(arm - half))}h${round(-(arm - half))}v${round(-half * 2)}h${round(arm - half)}z`;
};

/** An umbrella, the traditional sign of an insurer, standing on (x, y). */
const umbrella = (x: number, y: number, r: number) => {
  const top = y + r * 1.25;
  const scallop = (r * 2) / 3;
  const canopy = `M${round(x - r)} ${round(-top)}a${r} ${r} 0 0 1 ${round(r * 2)} 0${repeat(3, () => `a${round(scallop / 2)} ${round(scallop / 2.4)} 0 0 0 ${round(-scallop)} 0`)}z`;
  const handle = `M${x} ${round(-top)}v${round(r * 0.95)}a${round(r * 0.22)} ${round(r * 0.22)} 0 0 1 ${round(-r * 0.44)} 0`;
  return canopy + handle;
};

/** A two-storey agency: shopfront, awning, a sign with an umbrella, offices above. */
function insurance(): Elevation {
  const width = 196;
  const mass = [
    box(0, 0, width, 120),
    box(-5, 120, width + 10, 7),
    // Awning over the shopfront.
    `M4 -50h188l-9 -12h-170z`,
    box(18, 66, 160, 22),
    umbrella(36, 70, 8),
  ].join('');

  const detail = [
    // Shopfront windows and door.
    box(10, 6, 62, 38),
    box(124, 6, 62, 38),
    up(41, 6, 38),
    up(155, 6, 38),
    box(84, 0, 28, 44),
    up(98, 0, 44),
    // Awning stripes.
    repeat(15, (i) => `M${16 + i * 12} -50l${i < 7 ? -2 : i > 7 ? 2 : 0} -12`),
    // Lettering on the sign.
    across(56, 80, 104),
    across(56, 73, 72),
    // Offices upstairs.
    repeat(3, (i) => box(18 + i * 58, 94, 44, 20) + up(40 + i * 58, 94, 20)),
    across(0, 92, width),
  ].join('');

  const lit = [box(11, 7, 29, 36), box(42, 7, 29, 36), box(125, 7, 29, 36), box(156, 7, 29, 36), box(77, 95, 20, 18)].join('');

  return { width, height: 127, mass, detail, lit };
}

/** A low medical clinic: glazed waiting room, solid treatment wing, entrance canopy. */
function clinic(): Elevation {
  const mass = [
    box(0, 0, 128, 104),
    box(-6, 104, 140, 6),
    box(128, 0, 112, 80),
    box(124, 80, 122, 5),
    box(132, 34, 104, 5),
    box(52, 72, 34, 34),
  ].join('');

  const detail = [
    // Curtain wall.
    repeat(9, (i) => up(13 + i * 13, 0, 66)),
    across(0, 34, 128),
    across(0, 66, 128),
    // Vertical fins on the treatment wing.
    repeat(12, (i) => up(136 + i * 8.5, 44, 32)),
    // Doors and canopy posts.
    box(164, 0, 38, 32),
    up(183, 0, 32),
    up(232, 0, 34),
  ].join('');

  const lit = [cross(69, 89, 24), box(1, 35, 11, 30), box(27, 35, 11, 30), box(53, 35, 11, 30), box(92, 35, 11, 30), box(165, 1, 17, 30), box(184, 1, 17, 30)].join('');

  return { width: 246, height: 110, mass, detail, lit };
}

/** A hospital tower over a wide base, with a helipad on the roof. */
function hospital(): Elevation {
  const floors = 10;
  const storey = 24;
  const base = 64;
  const towerX = 40;
  const towerWidth = 190;
  const top = base + floors * storey;

  const mass = [
    box(-22, 0, 362, base),
    box(-28, base, 374, 5),
    box(towerX, base, towerWidth, top - base),
    box(towerX + 230 - 40, 0, 110, 160),
    box(towerX + 186, 160, 118, 5),
    box(towerX + 20, top, towerWidth - 40, 22),
    // Helipad deck and windsock mast.
    box(towerX + 4, top + 22, towerWidth - 8, 4),
    `M${towerX + 168} ${-(top + 26)}v-30l18 4l-18 5`,
    // Entrance canopy.
    box(70, 42, 130, 6),
    // Cross on the crown.
    box(towerX + towerWidth / 2 - 15, top - 2, 30, 30),
  ].join('');

  const detail: string[] = [
    // Railings on the helipad.
    repeat(16, (i) => up(towerX + 10 + i * 11.6, top + 26, 6)),
    across(towerX + 4, top + 32, towerWidth - 8),
    // Entrance doors and canopy posts.
    up(76, 0, 42),
    up(194, 0, 42),
    box(112, 0, 46, 36),
    up(135, 0, 36),
    // Windows along the base.
    repeat(4, (i) => box(-12 + i * 20, 14, 14, 26)),
    repeat(6, (i) => box(212 + i * 20, 14, 14, 26)),
  ];
  const lit: string[] = [box(113, 1, 21, 34), box(136, 1, 21, 34)];

  // Ribbon windows: the tower, then the lower wing.
  const pane = (towerWidth - 20) / 13;
  for (let floor = 0; floor < floors; floor++) {
    const y = base + floor * storey;
    detail.push(box(towerX + 10, y + 6, towerWidth - 20, 12), repeat(12, (i) => up(towerX + 10 + (i + 1) * pane, y + 6, 12)));
    for (let p = 0; p < 13; p++) {
      if (scattered(floor + 4, p + 9, 0.2)) lit.push(box(towerX + 11 + p * pane, y + 7, pane - 2, 10));
    }
  }
  for (let floor = 0; floor < 4; floor++) {
    const y = base + floor * storey;
    detail.push(box(towerX + 200, y + 6, 92, 12), repeat(6, (i) => up(towerX + 200 + (i + 1) * 13.1, y + 6, 12)));
    for (let pane = 0; pane < 7; pane++) {
      if (scattered(floor + 21, pane + 3, 0.22)) lit.push(box(towerX + 201 + pane * 13.1, y + 7, 11.1, 10));
    }
  }
  lit.push(cross(towerX + towerWidth / 2, top + 13, 22));

  return { width: 340, height: top + 62, mass, detail: detail.join(''), lit: lit.join('') };
}

export const businesses: Record<Business, Elevation> = {
  insurance: insurance(),
  clinic: clinic(),
  hospital: hospital(),
};
