import type { Finish, Point, Shell } from './geometry.ts';

type Section = [depth: number, radius: number];
const turn = Math.PI * 2;

// Coordinates in the body frame. The half-track changes by 0.5 mm at
// the rear. Both wheel centres coincide with the existing axle shafts.
export function wheels(s: Shell) {
  for (const side of [-1, 1]) {
    wheel(s, side, 796, 0);
    wheel(s, side, 796.5, -2692);
  }
}

function wheel(s: Shell, side: number, halfTrack: number, axle: number) {
  // Depth increases towards the outside face on both sides. The tangent
  // offset lets a spoke widen at its root independently of its length.
  function point(depth: number, radius: number, angle: number, tangent = 0): Point {
    const c = Math.cos(angle),
      t = Math.sin(angle);
    return [
      side * (halfTrack + depth),
      353 + radius * c - tangent * t,
      axle + side * (radius * t + tangent * c),
    ];
  }
  function lathe(finish: Finish, section: Section[], steps = 64) {
    const count = section.length - 1;
    s.grid(finish, steps, count, (u, v) => {
      const [x, r] = section[Math.round(v * count)];
      return point(x, r, turn * u);
    });
  }

  // Rounded bead and shoulders of the low-profile tyre. Recess each
  // channel into the tread to keep it visible in a grazing view.
  const shoulder: Section[] = [
    [-100, 261],
    [-105, 274],
    [-112.5, 299],
    [-111, 323],
    [-106, 339],
    [-95, 348],
    [-80, 352],
    [-63, 353],
  ];
  lathe('rubber', shoulder);
  lathe(
    'rubber',
    shoulder
      .slice()
      .reverse()
      .map(([x, r]) => [-x, r]),
  );
  for (const x of [-58, 0, 58]) {
    lathe('seam', [
      [x - 5, 353],
      [x, 346],
      [x + 5, 353],
    ]);
  }
  lathe('rubber', [
    [-53, 353],
    [-5, 353],
  ]);
  lathe('rubber', [
    [5, 353],
    [53, 353],
  ]);

  // Inner barrel, machined lip and the recessed centre cap.
  lathe('trim', [
    [-100, 261],
    [-100, 241],
    [77, 241],
    [94, 246],
  ]);
  lathe('alloy', [
    [100, 261],
    [107, 258],
    [107, 249],
    [94, 246],
  ]);
  lathe(
    'trim',
    [
      [22, 72],
      [53, 79],
      [66, 75],
      [67, 31],
    ],
    40,
  );
  lathe(
    'alloy',
    [
      [67, 31],
      [71, 29],
      [71, 25],
    ],
    32,
  );
  s.face(
    'trim',
    Array.from({ length: 24 }, (_, i) => point(71, 25, (turn * i) / 24)),
  );

  // Five narrow Y pairs alternate with five broader, slotted blades,
  // as in BMW's side profile of the xDrive23i (P90465585).
  // A dark casting under each machined face gives the forks depth.
  function blade(angle: number, root: number, width: number, rake: number) {
    const start = 64 + (root - 56) * 0.45;
    const outline = (drop: number, extra: number): Point[] => [
      point(start - drop, root, angle, -width - extra),
      point(104 - drop, 249, angle, rake - 7 - extra),
      point(104 - drop, 249, angle, rake + 7 + extra),
      point(start - drop, root, angle, width + extra),
    ];
    const face = outline(0, 0),
      bevel = outline(5, 5),
      back = outline(32, 7);
    s.face('alloy', face);
    s.face('trim', [...back].reverse());
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      s.face('trim', [face[j], face[i], bevel[i], bevel[j]]);
      s.face('trim', [bevel[j], bevel[i], back[i], back[j]]);
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = (turn * (i + 0.5)) / 5;
    for (const direction of [-1, 1]) {
      blade(a + direction * 0.146, 66, 8, 7 * direction);
      blade(a + turn / 10 + direction * 0.068, 94, 5, 2 * direction);
    }
    // The triangular root links the outer fork to the hub.
    const b = a + turn / 10;
    s.face('trim', [
      point(56, 68, b, -22),
      point(78, 113, b, -12),
      point(78, 113, b, 12),
      point(56, 68, b, 22),
    ]);
    // Recessed lug seats on the five-hole 112 mm pitch circle.
    const bolt = (depth: number, r: number, sides: number) =>
      Array.from({ length: sides }, (_, j) =>
        point(depth, 56 + Math.cos((turn * j) / sides) * r, b, Math.sin((turn * j) / sides) * r),
      );
    s.face('seam', bolt(68, 14, 12));
    const base = bolt(68, 9, 6),
      top = bolt(74, 9, 6);
    s.face('alloy', top);
    for (let j = 0; j < 6; j++) {
      const next = (j + 1) % 6;
      s.face('trim', [base[j], base[next], top[next], top[j]]);
    }
  }
}
