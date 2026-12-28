import { mix, type Finish, type Point, type Shell } from './geometry.ts';

type Station = [outboard: number, lower: number, upper: number];

// Map lens, grille and trim edges to the bumper. The wrap near the
// corners needs more samples than the nearly flat centre of the car.
export function panelOn(s: Shell, point: (x: number, y: number, lift: number) => Point) {
  return (material: Finish, lift: number, stations: Station[]) => {
    // Adjacent strips share the same sampling along their curved seam.
    const height = Math.max(...stations.map(([, bottom, top]) => top - bottom));
    const rows = Math.max(1, Math.ceil(height / 35));
    for (let i = 1; i < stations.length; i++) {
      const [x0, lo0, hi0] = stations[i - 1];
      const [x1, lo1, hi1] = stations[i];
      const step = x1 > 795 ? 8 : x1 > 660 ? 18 : 35;
      const columns = Math.max(1, Math.ceil((x1 - x0) / step));
      s.grid(material, columns, rows, (u, v) =>
        point(mix(x0, x1, u), mix(mix(lo0, lo1, u), mix(hi0, hi1, u), v), lift),
      );
    }
  };
}
