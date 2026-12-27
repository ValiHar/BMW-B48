import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';

// Apple's compiler can also build a serial version without Homebrew.
export function bake(input: Buffer, vertices: number) {
  const compiler = process.env.CXX || 'c++';
  const flags = ['-std=c++17', '-O3'];
  if (process.platform === 'darwin' && !process.env.CXX) {
    const omp = ['/opt/homebrew/opt/libomp', '/usr/local/opt/libomp'].find(existsSync);
    if (omp)
      flags.push(
        '-Xpreprocessor',
        '-fopenmp',
        '-I' + omp + '/include',
        '-L' + omp + '/lib',
        '-Wl,-rpath,' + omp + '/lib',
        '-lomp',
      );
  } else if (process.env.OPENMP !== '0') flags.push('-fopenmp');
  mkdirSync('.cache', { recursive: true });
  execFileSync(compiler, [...flags, 'scripts/bake.cpp', '-o', '.cache/bake']);
  const ao = execFileSync('./.cache/bake', [], { input, maxBuffer: vertices + 1024 });
  if (ao.length !== vertices) throw Error('Incomplete ambient occlusion output');
  return ao;
}
