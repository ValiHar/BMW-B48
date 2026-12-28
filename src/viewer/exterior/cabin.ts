import { mix, samples, type Point, type Shell } from './geometry.ts';
import { rearPoint } from './profile.ts';

// Belt, A- and D-pillars and roof share the very same boundary curves.
// The three side windows follow the rising sill and kink of photo P90465585.
function sill(z: number) {
  return mix(1050, 1100, (-460 - z) / 2720);
}
function edge(z: number) {
  const t = (-z - 1300) / 1570;
  return 1560 + 19 * Math.sin(Math.PI * t) - 25 * t - 30 * (1 - t) ** 9;
}
function side(z: number, y: number, sign: number, lift = 0): Point {
  const v = (y - sill(z)) / 505;
  return [sign * (872 - 128 * v - 82 * v * v + lift), y, z];
}
function corner(front: boolean, t: number) {
  return front
    ? mix(-460, -1300, t) + 86 * Math.sin(Math.PI * t)
    : mix(-3180, -2870, t) - 73 * Math.sin(Math.PI * t);
}
function roof(u: number, v: number): Point {
  const z = mix(-1300, -2870, v),
    y = edge(z);
  const x = side(z, y, 1)[0];
  return [x * u, y + 43 * (1 - u * u), z + (1 - u * u) * mix(49, -89, v)];
}
function screen(front: boolean, u: number, v: number): Point {
  const z = corner(front, v);
  const y = mix(front ? 1050 : 1100, edge(front ? -1300 : -2870), v) + (front ? 30 * (v - v ** 8) : 0);
  const x = side(z, y, 1)[0];
  const base = front ? 0 : rearPoint(u * 872, 1100)[2] + 3180;
  const cap = front ? 49 : -89;
  return [x * u, y + (1 - u * u) * mix(front ? 34 : 0, 43, v), z + mix(base, (1 - u * u) * cap, v)];
}
function glazing(s: Shell, sign: number) {
  const point = (z: number, y: number, lift = 4) => side(z, y, sign, lift);
  // A single continuous pane beneath the satin surround and black pillars.
  const stations = [
    [-565, 1069, 1071],
    [-602, 1070, 1105],
    [-827, 1084, 1288],
    [-1040, 1097, 1424],
    [-1160, 1104, 1473],
    [-1310, 1113, 1496],
    [-1510, 1124, 1523],
    [-1760, 1139, 1527],
    [-2110, 1156, 1522],
    [-2390, 1172, 1510],
    [-2578, 1185, 1497],
    [-2697, 1199, 1479],
    [-2779, 1212, 1447],
    [-2858, 1237, 1381],
    [-2922, 1269, 1325],
    [-2937, 1291, 1304],
  ];
  const section = (t: number) => {
    const a = stations[Math.floor(t)],
      b = stations[Math.min(stations.length - 1, Math.floor(t) + 1)];
    return a.map((n, i) => mix(n, b[i], t % 1));
  };
  const window = (t: number, v: number, offset: number) => {
    const [z, bottom, top] = section(t * (stations.length - 1));
    return point(z, mix(bottom, top, v), offset);
  };
  s.grid('glass', 60, 10, (u, v) => window(u, v, 6));
  const surround = [...samples(60, (u) => window(u, 0, 9)), ...samples(60, (u) => window(1 - u, 1, 9))];
  s.tube('trim', surround, 13, true);
  s.tube(
    'bright',
    surround.map(([x, y, z]) => [x + sign * 7, y, z]),
    7,
    true,
  );
  for (const [z, y, a, b, lean, width] of [
    [-1586, 1132, 1520, 115, -93, 140],
    [-2414, 1184, 1496, 172, 140, 126],
  ]) {
    s.grid('trim', 4, 13, (u, v) => point(z + lean * v + (u - 0.5) * mix(b, width, v), mix(y, a, v), 10));
    s.tube(
      'seam',
      samples(11, (t) => point(z + lean * t, mix(y, a, t), 12)),
      4,
    );
  }
  s.tube(
    'seam',
    samples(15, (t) => point(-1602 - 39 * t, mix(sill(-1602), 1128, t))),
    3,
  );
  s.tube(
    'seam',
    samples(15, (t) => point(-2447 + 26 * t, mix(sill(-2447), 1176, t))),
    3,
  );
  // Triangular mount, sculpted mirror cap, lens and slim repeater.
  s.face('trim', [point(-631, 1081, 12), point(-866, 1101, 12), point(-867, 1284, 11)]);
  s.tube(
    'trim',
    [
      [854 * sign, 1090, -777],
      [905 * sign, 1114, -770],
      [949 * sign, 1152, -780],
    ],
    23,
  );
  const mirror = (u: number, v: number): Point => {
    const a = 2 * Math.PI * u,
      r = Math.sqrt(1 - v * v * 0.99);
    return [
      sign * (952 + 94 * Math.cos(a) * r),
      1157 + 61 * Math.sin(a) * r,
      -817 + 138 * v + 8 * Math.cos(a) * r,
    ];
  };
  s.grid('alloy', 32, 10, mirror);
  s.face(
    'glass',
    samples(32, (u) => {
      const [x, y, z] = mirror(u, 0);
      return [x, y, z - 2];
    }).slice(0, -1),
  );
  s.tube(
    'trim',
    samples(32, (t) => mirror(t, 0)),
    6,
    true,
  );
  s.tube(
    'light',
    samples(16, (t) => [sign * (952 + 92 * Math.cos(1.95 * t)), 1148, -804 + 122 * Math.sin(1.95 * t)]),
    4,
  );
}

export function cabin(s: Shell) {
  for (const sign of [-1, 1]) {
    s.grid('paint', 64, 16, (u, v) => {
      const z = mix(corner(true, v), corner(false, v), u);
      return side(z, mix(sill(z), edge(mix(-1300, -2870, u)), v) + 30 * (1 - u) * (v - v ** 8), sign);
    });
    glazing(s, sign);
    const rail = (t: number, h: number): Point => {
      const [x, y, z] = roof(sign * 0.893, 0.04 + 0.91 * t);
      return [x, y + h * (0.32 + 0.68 * Math.sin(t * Math.PI) ** 0.38) + 10, z];
    };
    s.grid('trim', 44, 2, (u, v) => rail(u, 21 * v - 14));
    s.tube(
      'alloy',
      samples(40, (t) => rail(t, 20)),
      12,
    );
    s.tube(
      'seam',
      samples(48, (t) => roof(sign * 0.97, t)),
      3.6,
    );
  }
  for (const front of [true, false]) {
    s.grid('glass', 64, 18, (u, v) => screen(front, 2 * u - 1, v));
    for (const sign of [-1, 1]) {
      s.grid('paint', 6, 18, (u, v) => {
        const q = mix(front ? 0.945 : 0.82, front ? 0.954 : 0.865, v);
        const [x, y, z] = screen(front, sign * mix(q, 1, u), v);
        return [x, y + 3, z + (front ? 2 : -2)];
      });
      s.tube(
        'trim',
        samples(20, (t) => screen(front, sign * mix(front ? 0.945 : 0.82, front ? 0.954 : 0.865, t), t)),
        8,
      );
    }
    for (const h of [0, 1])
      s.tube(
        'trim',
        samples(64, (t) => screen(front, 2 * t - 1, h)),
        8,
      );
  }
  s.grid('paint', 36, 32, (u, v) => roof(2 * u - 1, v));
  // Panoramic roof, inset into its rubber frame.
  const pane = (u: number, v: number): Point => {
    const [x, y, z] = roof((2 * u - 1) * 0.745, 0.088 + 0.742 * v);
    return [x, y + 4, z];
  };
  s.grid('glass', 28, 20, pane);
  for (const t of [0, 0.49, 1])
    s.tube(
      'trim',
      samples(24, (u) => pane(u, t)),
      6,
    );
  for (const u of [0, 1])
    s.tube(
      'trim',
      samples(24, (v) => pane(u, v)),
      6,
    );
  // Roof extension and narrow high-mounted brake light over the rear glass.
  function spoiler(u: number, v: number): Point {
    const [x, y, z] = roof(u, 1);
    return [x * (1 + 0.04 * v), y + 9 - 39 * v, z - (195 - 23 * u * u) * v];
  }
  s.grid('paint', 32, 5, (u, v) => spoiler(2 * u - 1, v));
  s.grid('trim', 32, 1, (t, v) => {
    const [x, y, z] = spoiler(2 * t - 1, 1);
    return [x, y - 34 * v, z + 7 * v];
  });
  s.tube(
    'red',
    samples(18, (t) => {
      const [x, y, z] = spoiler(0.78 * t - 0.39, 1);
      return [x, y - 21, z + 2];
    }),
    7,
  );
  for (const sign of [-1, 1]) {
    s.grid('paint', 8, 2, (u, v) => {
      const [x, y, z] = spoiler(sign, u);
      return [x, y - v * 34, z + 7 * v];
    });
    s.face('paint', [
      [0, 1580, -2640],
      [sign * 31, 1580, -2822],
      [0, 1642, -2808],
    ]);
  }
  s.face('paint', [
    [0, 1642, -2808],
    [-31, 1580, -2822],
    [31, 1580, -2822],
  ]);
}
