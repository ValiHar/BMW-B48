import type { InductionTools } from './index.ts';

// Coolant and oil lines from 11_9088 and 11_9091. The terminal tabs,
// convoluted return and O-ring sections follow the illustrated parts.
// Intermediate bend radii and mounting angles are approximate.
export function turboPlumbing({ T, m, part, sub, pipe, ring, box, extrude, cyl, K, screw }: InductionTools) {
  const oil = part('turboOil'),
    water = part('turboWater');

  // The feed rises on the compressor side, clears the twin exhaust
  // passages and turns towards a separate pad on the head.
  pipe(
    oil,
    m.steel,
    [
      [-36, 238, K],
      [-36, 265, K],
      [-60, 289, -192],
      [-89, 290, -187],
      [-107, 289, -153],
      [-125, 283, -131],
      [-125, 283, -85],
    ],
    3.8,
  );
  pipe(
    oil,
    m.rubber,
    [
      [-92, 290, -184],
      [-107, 289, -153],
      [-120, 285, -138],
    ],
    5.6,
  );
  for (const [x, y, z] of [
    [-92, 290, -184],
    [-120, 285, -138],
  ]) {
    const ferrule = sub(oil, x, y, z);
    ferrule.rotation.y = -0.52;
    cyl(ferrule, m.light, 0, 0, 0, 6.6, 6, 'z', 18);
    ring(ferrule, m.steel, 0, 0, 0, 7, 6, 2, 'z', 18);
  }
  pipe(
    oil,
    m.dark,
    [
      [-36, 193, K],
      [-36, 165, K],
      [-27, 141, -164],
      [-24, 125, -105],
      [-24, 125, -76],
    ],
    8,
  );
  // Align each crest with the local tangent so the bellows can follow
  // the return bend in three dimensions.
  const path = new T.CatmullRomCurve3([
    new T.Vector3(-36, 186, K),
    new T.Vector3(-36, 165, K),
    new T.Vector3(-27, 141, -164),
    new T.Vector3(-24, 125, -105),
  ]);
  const up = new T.Vector3(0, 1, 0);
  for (let i = 0; i < 24; i++) {
    const u = i / 24,
      p = path.getPointAt(u);
    const crest = ring(oil, m.steel, p.x, p.y, p.z, 9.8, 7.6, 2.4, 'y', 18);
    crest.quaternion.setFromUnitVectors(up, path.getTangentAt(u));
  }

  pipe(
    water,
    m.steel,
    [
      [-38, 217, -162],
      [-42, 217, -131],
      [-74, 213, -119],
      [-93, 177, -103],
      [-93, 177, -75],
    ],
    5,
  );
  pipe(
    water,
    m.steel,
    [
      [-38, 217, -207],
      [-38, 187, -219],
      [-21, 158, -208],
      [2, 151, -161],
      [15, 164, -109],
      [48, 171, -93],
      [48, 171, -79],
    ],
    5,
  );
  pipe(
    water,
    m.rubber,
    [
      [-21, 158, -208],
      [2, 151, -161],
      [15, 164, -109],
    ],
    7,
  );
  pipe(
    water,
    m.rubber,
    [
      [-74, 213, -119],
      [-93, 177, -103],
      [-93, 177, -81],
    ],
    7,
  );
  for (const [x, y, z, angle] of [
    [-21, 158, -208, 0.27],
    [15, 164, -109, -0.36],
    [-74, 213, -119, 1.14],
    [-93, 177, -87, 0],
  ]) {
    const hose = sub(water, x, y, z, angle);
    cyl(hose, m.dark, 0, 0, 0, 7.6, 8, 'z', 18);
    for (const s of [-1, 1]) ring(hose, m.steel, 0, 0, s * 3, 8.2, 6.9, 1.7, 'z', 18);
  }

  // Four ISA screws and two pairs of different seals on the oil circuit.
  // Three coolant connections have separate retainers. The fourth fits
  // into the flexible elbow at the bearing body.
  const connections = [
    [oil, -36, 240, K, 0, 4.5, 1],
    [oil, -36, 194, K, Math.PI, 8, -1],
    [oil, -125, 283, -90, -Math.PI / 2, 4.5, -1],
    [oil, -24, 125, -78, -Math.PI / 2, 8, 1],
    [water, -93, 177, -78, -Math.PI / 2, 4.85, -1],
    [water, 48, 171, -81, -Math.PI / 2, 4.85, 1],
    [water, -38, 217, -161, Math.PI / 2, 4.85, 1],
  ] as const;
  for (const [owner, x, y, z, angle, r, sign] of connections) {
    const seat = sub(owner, x, y, z, angle);
    const arm = sign * (r + 10);
    const section = owner === oil ? 2 : 1.5;
    cyl(seat, m.steel, 0, 0, 0, r, 13, 'y', 18);
    ring(seat, m.rubber, 0, -4, 0, r + section, r - 0.25, section, 'y', 24);
    ring(seat, m.light, 0, 2, 0, r + 3, r, 5, 'y', 22);
    box(seat, m.light, arm * 0.5, 2, 0, Math.abs(arm), 4.8, 11, 1.2);
    ring(seat, m.steel, arm, 2, 0, 6, 3.2, 5, 'y', 18);
    screw(seat, [arm, 4.5, 0], [0, 1, 0], 6, 12);
  }
  ring(water, m.light, -38, 217, -207, 8, 4, 8, 'z', 18);
  const clip = sub(part('coolantClip'), -37, 192, -218);
  const band = new T.Shape();
  band.absarc(0, 0, 7.4, 0.51, 5.77, false);
  band.absarc(0, 0, 5.6, 5.77, 0.51, true);
  band.closePath();
  const spring = extrude(clip, m.rubber, band, 5, 0.3);
  spring.rotation.x = Math.PI / 2;
  spring.position.y = 2.5;
  box(clip, m.dark, 9, 0, 0, 10, 5, 3, 0.6);
  box(clip, m.black, 13, 0, 0, 3, 7, 8, 0.6);
}
