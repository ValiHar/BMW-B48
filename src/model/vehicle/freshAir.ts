import type { ClimateTools } from './climate.ts';
import { duct } from './duct.ts';
import { qualityPlug, switchPlug } from './airInterfaces.ts';

// 64_2844, 64_2839. The inlet collar matches the stamped opening in
// 41_3871. The short boot stops at the filter beside the electrical box.
function inlet(api: ClimateTools) {
  const { m, item, local, nut, frame, poly, hole, box, cyl, ring, face, across, shelf } = api;
  const intake = item('freshIntake');
  const grille = local(intake, -173, 255, -550);
  const flange = frame(189, 144, 14, 13);
  for (const x of [-82, 82])
    for (const y of [-65, 65]) {
      hole(flange, x, y, 3.8);
      cyl(grille, m.steel, x, y, 9, 3, 18, 'z', 12);
      nut('freshNuts', x - 173, y + 255, -544, 'z', 8, true);
    }
  face(grille, m.black, flange, 0, 6);
  face(grille, m.dark, frame(167, 122, 5, 12), 6, 19);
  const canopy = poly(
    [
      [-88, 4],
      [-87, 28],
      [-64, 53],
      [-29, 62],
      [26, 62],
      [73, 45],
      [89, 20],
      [89, 4],
    ],
    7,
  );
  shelf(grille, m.trimEdge, canopy, 47, 5, 1);
  shelf(grille, m.black, canopy, -55, 4, 1);
  for (const side of [-1, 1]) {
    box(grille, m.black, side * 79, -1, 18, 6, 104, 27, 2);
    box(grille, m.black, side * 71, -1, 38, 5, 102, 28, 2).rotation.y = -side * 0.56;
  }
  // Diagonal lattice in three planes under the projecting rain lip.
  for (const i of [-1, 0, 1]) {
    const field = local(grille, i * 43, -2, i ? 51 : 60);
    field.rotation.y = i * 0.4;
    for (const dx of [-22, 22]) box(field, m.dark, dx, 0, 0, 2.4, 102, 3, 1);
    for (const slope of [-1, 1])
      for (let y = -66; y <= 66; y += 8) {
        const lo = Math.max(-21, -49 - y),
          hi = Math.min(21, 49 - y);
        if (hi - lo < 1) continue;
        box(
          field,
          m.trimEdge,
          (slope * (hi + lo)) / 2,
          y + (hi + lo) / 2,
          slope * 0.5,
          (hi - lo) * Math.SQRT2,
          1.3,
          1.6,
        ).rotation.z = (slope * Math.PI) / 4;
      }
  }
  box(grille, m.black, 0, 30, 61, 23, 36, 13, 3);
  for (let i = 0; i < 3; i++) box(grille, m.dark, 0, 20 + i * 9, 70, 21, 3, 9);
  duct(
    api,
    intake,
    [
      [-173, 255, -553, 158, 115],
      [-173, 255, -564, 158, 115],
      [-204, 290, -599, 168, 115],
      [-204, 290, -607.5, 168, 115],
    ],
    'parallel',
  );
  const filter = item('pollenFilter', -204, 290, -626);
  filter.rotation.y = Math.PI / 2;
  across(filter, m.dark, frame(172, 119, 5, 7), 0, 30);
  for (const x of [-14, 14]) across(filter, m.trim, frame(174, 121, 6, 7), x, 3);
  for (let i = 0; i < 23; i++) {
    const y = -52 + i * 4.6;
    for (const side of [-1, 1])
      box(filter, m.light, 0, y + side * 1.15, 0, 26.8, 0.85, 161).rotation.z = side * 0.088;
  }
  ring(filter, m.black, -14, 0, 83, 4, 2, 5, 'z', 12);
}

// 64_2891. Two separate defrost keys, a mounting tab and a socket.
// Symbols use small reliefs so that the exported geometry needs no fonts.
function control({ m, item, local, box, face, frame, ring, cyl, pipe, socket }: ClimateTools) {
  const panel = item('airSwitch', switchPlug[0], switchPlug[1] + 6, switchPlug[2] - 60);
  // Bridge the control to the lower mounting edge of the central vents.
  for (const sign of [-1, 1]) {
    box(panel, m.trimEdge, sign * 34, 16, 32, 28, 5, 16, 2);
    box(panel, m.black, sign * 45, 29, 32, 6, 30, 16, 1);
  }
  box(panel, m.trim, 0, 0, 21, 39, 47, 48, 5);
  face(panel, m.black, frame(44, 52, 4, 6), -4, 9);
  for (const side of [-1, 1]) {
    const key = local(panel, 0, side * 10.8, -6);
    key.rotation.x = side * -0.09;
    box(key, m.dark, 0, 0, 0, 34, 21, 9, 2);
    box(key, m.white, 0, 6, -4.8, 9, 1, 1);
    pipe(
      key,
      m.white,
      [
        [-7, 1, -5],
        [-5, -5, -5],
        [5, -5, -5],
        [7, 1, -5],
        [0, side > 0 ? 3 : 1, -5],
        [-7, 1, -5],
      ],
      0.5,
    );
    for (const dx of [-3, 0, 3])
      pipe(
        key,
        m.white,
        [
          [dx, -4, -5],
          [dx - 1, -2, -5],
          [dx, 0, -5],
        ],
        0.44,
      );
    box(panel, m.black, 21 * side, 1, 17, 5, 29, 39, 2);
  }
  box(panel, m.black, 0, 25, 37, 18, 7, 23, 1);
  ring(panel, m.dark, 0, 26, 51, 9, 4, 6);
  box(panel, m.black, 0, -6, 50, 27, 16, 13, 2);
  box(panel, m.void, 0, -6, 57, 23, 12, 2, 1);
  for (let i = -2; i <= 2; i++) box(panel, m.brass, i * 4, -6, 58, 1.5, 2, 4);
  socket('hvacSwitch', panel, 0, -6, 60);
  // The connector exits parallel to the top of the fresh-air elbow.
  const sensor = item('airQuality', qualityPlug[0] - 26, qualityPlug[1] - 7, qualityPlug[2]);
  sensor.rotation.z = Math.PI / 2;
  box(sensor, m.trimEdge, -14, 0, 11, 8, 7, 24, 2);
  box(sensor, m.trimEdge, 0, 0, 0, 41, 20, 37, 3);
  box(sensor, m.black, 0, 5, 0, 43, 3, 39, 1);
  cyl(sensor, m.dark, -24, 0, 0, 10, 9, 'x', 18);
  for (const x of [-31, -27, -22]) ring(sensor, m.black, x, 0, 0, 11, 8, 2, 'x', 18);
  for (const y of [-4, 0, 4]) box(sensor, m.dark, -31, y, 0, 3, 1.4, 15);
  box(sensor, m.steel, 5, 0, 21, 16, 14, 6, 1);
  box(sensor, m.black, 7, -14, 0, 19, 17, 22, 3);
  box(sensor, m.void, 7, -23, 0, 15, 2, 16, 2);
  socket('hvacQuality', sensor, 7, -26, 0, Math.PI / 2);
  for (const z of [-5, 0, 5]) box(sensor, m.brass, 7, -24, z, 2, 4, 1);
}

export function freshAir(api: ClimateTools) {
  inlet(api);
  control(api);
}
