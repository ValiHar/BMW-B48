import { mix, samples, type Point, type Shell } from './geometry.ts';
import { frontPoint, rearPoint } from './profile.ts';

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const hump = (n: number) => Math.exp(-n * n);
const axle = (z: number) => (z < -1346 ? -2692 : 0);
const shoulder = (z: number) =>
  z > -460 ? mix(950, 1050, (474 - z) / 934) : mix(1050, 1100, (-460 - z) / 2720);
const sill = (z: number) => 220 + 55 * ease((-z - 2000) / 1180);
// Raised creases at the belt and above the sill, hollow between the two.
// Both wheel housings roll into the ends of the same pressed surface.
function width(z: number, y: number) {
  const edge = ease((474 - z) / 388) * ease((z + 3180) / 385);
  const flare = hump((z - axle(z)) / 490);
  const d = shoulder(z) - y;
  const volume =
    12 +
    26 * hump((d - 94) / 110) -
    14 * hump((y - 544) / 84) +
    12 * hump((y - 420) / 65) -
    17 * ease((330 - y) / 100) +
    13 * flare;
  const end = Math.min(474 - z, z + 3180);
  const wrap = 0.32 * end * hump(end / 94) * ease(d / 60);
  return 872 + edge * ease(d / 105) * volume * 0.763 + wrap;
}

function wheelOpening(z: number) {
  const u = Math.abs(z - axle(z)) / 411;
  if (u >= 1) return sill(z);
  return 330 + 435 * (1 - u ** 2.45) ** (1 / 2.45);
}

function flank(s: Shell, sign: number) {
  const p = (z: number, y: number, lift = 0): Point => [sign * (width(z, y) + lift), y, z];
  // Split at the ends of each arch. Clustering the samples near each
  // tangent keeps the small gap between the tyre and the black return.
  const stations = [-3180, -3104, -2280, -412, 412, 474];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i],
      arch = i === 2 || i === 4;
    const at = (u: number) => mix(a, b, arch ? 0.5 - 0.5 * Math.cos(Math.PI * u) : u);
    const count = arch ? 72 : Math.max(4, Math.ceil((b - a) / 36));
    s.grid(
      'paint',
      count,
      23,
      (u, v) => {
        const z = at(u);
        return p(z, mix(wheelOpening(z), shoulder(z), v));
      },
      ([, y, z]) => [
        // Sample the continuous pressing across grid boundaries so no
        // vertical reflection breaks appear where an arch meets a door.
        sign,
        (width(z, y - 1) - width(z, y + 1)) / 2,
        (width(z - 1, y) - width(z + 1, y)) / 2,
      ],
    );
    if (!arch)
      s.grid('trim', count, 3, (u, v) => {
        const z = at(u);
        return p(z, sill(z) + v * 91, 5);
      });
  }
  for (const z of [-2692, 0]) {
    const f = (t: number, w: number): Point => {
      const a = t * Math.PI;
      const sine = Math.sin(a),
        cos = Math.cos(a);
      const dz = (411 + 43 * w) * Math.sign(cos) * Math.abs(cos) ** 0.815;
      const y = 330 + (435 + 44 * w) * Math.max(0, sine) ** 0.815;
      return p(z + dz, y, 8 + 5 * (1 - w));
    };
    s.grid('rubber', 60, 3, (u, v) => f(u, v));
    s.tube(
      'trim',
      samples(54, (t) => f(t, 1)),
      4,
    );
    s.grid('trim', 60, 1, (u, v) => {
      const [x, y, d] = f(u, 0);
      return [mix(x, sign * 660, v), y, d];
    });
    // Recessed liner between the tyre and the suspension. Leave the
    // bottom open and tuck the front and rear returns behind the lip.
    s.grid('rubber', 60, 1, (u, v) => {
      const [, y, d] = f(u, 0);
      return [sign * 660, mix(y, 242, v), d];
    });
    for (const direction of [-1, 1]) {
      s.grid('trim', 1, 1, (u, v) => {
        const d = z + direction * 411;
        return [sign * mix(width(d, 330) + 13, 660, u), mix(sill(d), 331, v), d];
      });
      s.grid('rubber', 2, 1, (u, v) => {
        const d = z + direction * (411 + 43 * u);
        return p(d, mix(sill(d), 331, v), 13 - 5 * u);
      });
    }
  }
  // Slim satin rocker inlay and diagonal kick at both ends.
  s.grid('alloy', 36, 2, (u, v) => {
    const z = mix(-452, -2237, u);
    return p(z, sill(z) + 18 + 37 * v + 25 * (ease((0.08 - u) / 0.08) + ease((u - 0.92) / 0.08)), 11);
  });
  for (const rear of [false, true]) {
    const z = rear ? -2210 : -1305;
    s.grid('trim', 10, 3, (u, v) => {
      const d = z + u * 216;
      return p(d, 944 + (rear ? 40 : 0) + (v - 0.5) * (8 + 30 * Math.sin(Math.PI * u) ** 0.45), 4);
    });
    s.tube(
      'paint',
      samples(10, (u) => p(z + 11 + 191 * u, 956 + (rear ? 40 : 0), 8 + 6 * Math.sin(Math.PI * u))),
      9,
    );
  }
  for (const path of [
    [
      [-556, 1056],
      [-513, 962],
      [-502, 777],
      [-511, 515],
      [-528, 318],
    ],
    [
      [-1602, 1072],
      [-1565, 977],
      [-1553, 722],
      [-1568, 501],
      [-1585, 320],
    ],
    [
      [-2447, 1086],
      [-2496, 986],
      [-2494, 907],
      [-2448, 805],
      [-2313, 628],
      [-2265, 487],
      [-2220, 331],
    ],
  ]) {
    const line: Point[] = [];
    for (let i = 1; i < path.length; i++) {
      const [z, y] = path[i - 1],
        [a, b] = path[i];
      line.push(...samples(8, (t) => p(mix(z, a, t), mix(y, b, t), 3)));
    }
    s.tube('seam', line, 3);
  }
  // Shoulder line carries the headlamp crease through the two doors.
  s.tube(
    'paint',
    samples(52, (t) => {
      const z = mix(450, -3120, t);
      return p(z, shoulder(z) - 78 + 13 * t, 2);
    }),
    4,
  );
  if (sign < 0) {
    const flap = samples(32, (t) => {
      const a = 2 * Math.PI * t;
      const corner = (x: number) => Math.sign(x) * Math.sqrt(Math.abs(x));
      return p(-2666 + 101 * corner(Math.cos(a)), 961 + 68 * corner(Math.sin(a)), 4);
    });
    s.tube('seam', flap, 3, true);
  }
}

export function body(s: Shell) {
  for (const sign of [-1, 1]) flank(s, sign);
  for (const front of [true, false]) {
    const end = front ? frontPoint : rearPoint;
    const bottom = front ? 220 : 275,
      top = front ? 950 : 1100;
    s.grid('paint', 90, 24, (u, v) => end(872 * (2 * u - 1), mix(bottom, top, v)));
    // Undertray turns back into the bumper valance.
    s.grid('trim', 90, 1, (u, v) => {
      const [x, y, z] = end(872 * (2 * u - 1), bottom);
      return [x, y + 12 * v, mix(z, front ? 470 : -3175, v)];
    });
  }
  // A ruled bonnet with two sculpted power lines and rolled shoulders.
  function bonnet(u: number, v: number): Point {
    const x = 872 * u;
    const z = mix(frontPoint(x, 950)[2], -460, v);
    const f = Math.abs(u),
      crease = hump((f - 0.65) / 0.055) * 17 - hump((f - 0.55) / 0.055) * 7;
    const y = mix(950, 1050, v) + (1 - f * f) * 34 * v + (1 - f ** 6) * (26 + crease) * Math.sin(Math.PI * v);
    return [x, y, z];
  }
  s.grid('paint', 80, 25, (u, v) => bonnet(2 * u - 1, v));
  for (const sign of [-1, 1]) {
    s.tube(
      'seam',
      samples(32, (t) => bonnet(sign * (0.79 + 0.1 * t), t)),
      3,
    );
  }
  s.tube(
    'seam',
    samples(64, (t) => bonnet((2 * t - 1) * 0.79, 0.018)),
    3.1,
  );
  // A shallow floor keeps the silhouette legible from below.
  s.grid('trim', 8, 20, (u, v) => {
    const z = mix(-444, -2248, v);
    return [(2 * u - 1) * width(z, sill(z)), sill(z) + 16 * Math.sin(u * Math.PI), z];
  });
}
