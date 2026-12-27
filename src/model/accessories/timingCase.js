export function timingCase({
  part,
  m,
  box,
  cyl,
  ring,
  bolt,
  socket,
  tau,
  s,
  c,
  cas,
  yz,
  shape,
  bore,
  rib,
  circ,
}) {
  // 11_9047. Lower aluminium fan of ribs, seal, sensor, upper chain tunnel.
  let outline = [
    [-66, -137],
    [-15, -137],
    [35, -135],
    [65, -118],
    [96, -89],
    [116, -75],
    [224, -71],
    [224, 71],
    [115, 75],
    [92, 93],
    [55, 129],
    [23, 138],
    [-66, 138],
  ];
  let lower = shape(outline);
  bore(lower, 0, 0, 52.4);
  yz(cas, m.al, 235, 5, lower, 0.8);
  ring(cas, m.al, 235.1, 0, 0, 57.5, 52, 9, 'x', 64);
  ring(part('crankSeal'), m.rubber, 235, 0, 0, 52, 45, 9, 'x', 64);
  ring(part('crankSeal'), m.dark, 239, 0, 0, 50, 48, 1.8, 'x', 64);
  for (let i = 1; i < outline.length; i++) {
    let a = outline[i - 1],
      b = outline[i];
    rib(cas, m.al, 214.5, a, b, 37, 5, 1);
    rib(cas, m.light, 238, a, b, 3, 7, 1);
  }
  for (let sign of [-1, 1]) {
    for (let [y, z] of [
      [-49, 133],
      [-9, 133],
      [27, 127],
      [60, 114],
      [94, 82],
      [109, 45],
      [166, 62],
      [207, 66],
    ]) {
      let a = Math.atan2(sign * z, y);
      rib(cas, m.al, 238, [57 * c(a), 57 * s(a)], [y, sign * z], 3.7, 3.9);
      cyl(cas, m.al, 233, y, sign * z, 7.5, 11, 'x', 20);
      bolt(cas, 240, y, sign * z, 'x', 4.9);
    }
    rib(cas, m.steel, 239, [115, sign * 72], [115, 0], 2.6, 4);
  }
  const trigger = shape(
    Array.from({ length: 64 }, (_, i) => [57 * c((i * tau) / 64), 57 * s((i * tau) / 64)]),
  );
  bore(trigger, 0, 0, 24);
  circ(8, (a) => bore(trigger, 36 * c(a), 36 * s(a), 6.2));
  yz(part('triggerWheel'), m.iron, 251.2, 1.4, trigger);
  ring(part('triggerWheel'), m.dark, 250, 0, 0, 57.5, 55, 4, 'x', 64);
  const crankSensor = part('crankSensor');
  cyl(crankSensor, m.dark, 229, 25, 98, 6, 81, 'z', 16);
  box(crankSensor, m.black, 229, 25, 114, 14, 12, 50, 2);
  box(crankSensor, m.black, 229, 26, 147, 19, 16, 23, 3);
  box(crankSensor, m.void, 229, 26, 159, 14, 10, 2, 1);
  socket('crank', crankSensor, 229, 26, 159);
  box(crankSensor, m.black, 229, 14, 133, 14, 29, 7, 2);
  bolt(crankSensor, 229, 4, 138, 'z', 4);
  const tunnel = part('caseTop');
  const uv = [
    [225, -78],
    [272, -86],
    [330, -96],
    [372, -96],
    [396, -76],
    [396, 76],
    [372, 96],
    [330, 96],
    [272, 86],
    [225, 78],
  ];
  let upper = shape(uv);
  for (let z of [-44, 44]) bore(upper, 350, z, 14);
  yz(tunnel, m.al, 237.8, 7.8, upper, 0.6);
  for (let i = 1; i < uv.length; i++) rib(tunnel, m.al, 215.5, uv[i - 1], uv[i], 37, 4);
  for (let z of [-44, 44]) ring(tunnel, m.steel, 241, 350, z, 24, 14, 3, 'x');
  for (let sign of [-1, 1]) {
    for (let [y, z] of [
      [236, 65],
      [287, 71],
      [350, 85],
      [384, 66],
    ]) {
      bolt(tunnel, 244, y, z * sign, 'x', 5.3);
      rib(tunnel, m.light, 242, [y, z * sign], [319, sign * 40], 2.4, 4.2);
    }
  }
}
