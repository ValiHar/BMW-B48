import type { Group } from 'three';
import type { BaseTools } from '../model.ts';

// The connector origin is the mating face. Local +Z points out of the socket.
// Keep it on the receiving part so nested rotations also move its plug.
export function createConnectors({ T, box, cyl, m }: BaseTools) {
  const sockets = new Map<string, Group>();
  function socket(id: string, parent: Group, x: number, y: number, z: number, pitch = 0, yaw = 0) {
    if (sockets.has(id)) throw Error('Duplicate socket ' + id);
    const face = new T.Group();
    face.name = 'socket:' + id;
    face.position.set(x, y, z);
    face.rotation.set(pitch, yaw, 0, 'YXZ');
    parent.add(face);
    sockets.set(id, face);
  }
  function mate(loom: Group, id: string, width = 15, length = 12) {
    const face = sockets.get(id);
    if (!face) throw Error('Missing socket ' + id);
    sockets.delete(id);
    const plug = new T.Group();
    plug.name = 'plug:' + id;
    face.getWorldPosition(plug.position);
    face.getWorldQuaternion(plug.quaternion);
    loom.add(plug);
    box(plug, m.black, 0, 0, length / 2, width, 10, length, 1.3);
    box(plug, m.rubber, 0, 0, 1.6, width + 1, 11, 3, 0.8);
    box(plug, m.dark, 0, 5, length / 2, width * 0.55, 2.4, length * 0.8, 0.5);
    box(plug, m.orange, 0, 6, length * 0.35, width * 0.38, 1.4, 2, 0.4);
    for (let j = 0; j < 3; j++)
      cyl(plug, j === 1 ? m.black : m.rubber, 0, 0, length + j * 1.6, 4.2 - j * 0.35, 1.8, 'z', 12);
    return plug.localToWorld(new T.Vector3(0, 0, length + 3.6)).toArray();
  }
  function checkConnections() {
    if (sockets.size) throw Error('Unconnected sockets: ' + [...sockets.keys()].join(', '));
  }
  return { socket, mate, checkConnections };
}
