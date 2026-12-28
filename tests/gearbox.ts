import assert from 'node:assert/strict';
import { Raycaster, Vector3, type Group, type Vector3Tuple } from 'three';
import { sumpHoles, bellDowels, ptoLugs } from '../src/model/vehicle/gearboxInterfaces.ts';

// Test the built triangles on both faces. A single centre ray would miss a
// casting that encroaches on a shaft or one edge of a screw shank.
export function checkGearbox(groups: Record<string, Group>) {
  function bore(ids: string[], from: number, to: number, y: number, z: number, radius: number, steps = 8) {
    for (let i = 0; i < steps; i++) {
      const a = (i * 2 * Math.PI) / steps;
      const yy = y + Math.cos(a) * radius,
        zz = z + Math.sin(a) * radius;
      for (const sign of [-1, 1]) {
        const v = new Vector3(sign > 0 ? from : to, yy, zz);
        const trace = new Raycaster(v, new Vector3(sign, 0, 0), 0, to - from);
        for (const id of ids) {
          const hit = trace.intersectObject(groups[id], true)[0];
          assert(
            !hit,
            id + ' blocks ' + [y, z, radius] + ' at ' + hit?.point.toArray().map((n) => n.toFixed(2)),
          );
        }
      }
    }
  }
  bore(['clutchBell'], 252.5, 264, 0, 0, 145, 72);
  bore(['clutchBell'], 264, 319.5, 0, 0, 141, 72);
  bore(['clutchBell'], 241, 267, -15, -164, 15.9, 24);
  for (const [y, z] of sumpHoles) bore(['clutchBell', 'sump'], 226, 246, y, z, 4);
  for (const [y, z] of bellDowels) bore(['clutchBell'], 234.7, 253, y, z, 7.2);
  for (const screw of groups.dctBolts12.children) {
    const { x, y, z } = screw.position;
    bore(['clutchBell'], 234.8, x, y, z, 6);
  }
  for (const [y, z] of ptoLugs) bore(['gearboxBody'], 260, 271, y - 87, z - 212, 5);
  bore(['gearboxBody'], 260, 272.5, -13, -212, 7.9);
  bore(['gearboxBody', 'gearboxDiff'], 260, 464, -87, -212, 16.9, 32);
  bore(['dctOutputSeal', 'dctInnerSeal'], 260, 464, -87, -212, 16.8, 24);
  bore(['dctOuterSeal'], 260, 269, -87, -212, 26.2, 24);
  bore(['gearboxDiff'], 409.8, 412.2, -87, -212, 19.5, 16);
  // A positive ray check guards against removing the part being tested.
  function seat(id: string, origin: Vector3Tuple, normal: Vector3Tuple, radius: number) {
    const hit = new Raycaster(new Vector3(...origin), new Vector3(...normal)).intersectObject(
      groups[id],
      true,
    )[0];
    assert(
      hit && Math.abs(hit.distance - radius) < 0.23,
      id + ' radius ' + hit?.distance + ' expected ' + radius,
    );
  }
  seat('gearboxDiff', [411, -87, -212], [0, 1, 0], 20.2);
  seat('dctOuterSeal', [264, -87, -212], [0, 1, 0], 26.5);
  seat('dctInnerSeal', [276, -87, -212], [0, 1, 0], 17);
  seat('dctOutputSeal', [460, -87, -212], [0, 1, 0], 17);
  for (const [y, z] of sumpHoles) seat('clutchBell', [241, y, z], [0, 0, 1], 4.5);
  for (const id of [
    'dct-harness-0',
    'dct-harness-1',
    'dct-harness-2',
    ...Array.from({ length: 5 }, (_, i) => 'dct-actuator-' + i),
  ]) {
    const socket = Object.values(groups)
      .find((g) => g.getObjectByName('socket:' + id))
      ?.getObjectByName('socket:' + id);
    const plug = Object.values(groups)
      .find((g) => g.getObjectByName('plug:' + id))
      ?.getObjectByName('plug:' + id);
    assert(socket && plug, id);
    assert(
      socket.matrixWorld.elements.every((n, i) => Math.abs(n - plug.matrixWorld.elements[i]) < 1e-6),
      id,
    );
  }
}
