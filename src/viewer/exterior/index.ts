import { Shell } from './geometry.ts';
import { body } from './body.ts';
import { cabin } from './cabin.ts';
import { front } from './front.ts';
import { tail } from './tail.ts';
import { wheels } from './wheels.ts';

export function exteriorGeometry() {
  const shell = new Shell();
  body(shell);
  cabin(shell);
  front(shell);
  tail(shell);
  wheels(shell);
  return shell.geometry();
}
