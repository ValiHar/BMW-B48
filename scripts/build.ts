import { build } from 'esbuild';
import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { meshIds } from '../src/catalog/index.ts';
import { materials } from '../src/model/materials.ts';

const require = createRequire(import.meta.url);
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const fast = process.argv.includes('--fast');
const preview = process.argv.includes('--preview');
const cache = 'assets/geometry.gz';
const signature = createHash('sha256')
  .update(JSON.stringify([meshIds, Object.keys(materials)]))
  .digest('hex');
let geometry;
if (fast) {
  if (read('assets/layout.txt', 'utf8').trim() !== signature)
    throw Error('Mesh or material order changed. Run npm run build first.');
  geometry = read(cache);
} else {
  const { encode } = await import('./geometry.ts');
  geometry = encode(preview);
  if (!preview) {
    mkdirSync('assets', { recursive: true });
    write(cache, geometry);
    write('assets/layout.txt', signature + '\n');
  }
}

const three = dirname(dirname(require.resolve('three')));
const montserrat = dirname(require.resolve('@fontsource-variable/montserrat'));
const bundle = (
  await build({
    entryPoints: ['src/viewer/app.ts'],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    minify: true,
    target: 'es2020',
    write: false,
    legalComments: 'none',
  })
).outputFiles[0].text;
const projectLicense = read('LICENSE', 'utf8').trim();
const licenses = [three, montserrat]
  .map((d) => read(join(d, 'LICENSE'), 'utf8'))
  .join('\n')
  .replaceAll('--', '- -');
const page = read('src/viewer/page.html', 'utf8')
  .replace('FAVICON_DATA', () => read('src/viewer/favicon.svg').toString('base64'))
  .replace('LOGO_DATA', () => read('src/viewer/logo.svg').toString('base64'))
  .replace('STYLE_DATA', () =>
    ['style', 'catalog', 'responsive', 'explorer']
      .map((name) => read(`src/viewer/${name}.css`, 'utf8'))
      .join('\n'),
  )
  .replace('FONT_DATA', () =>
    read(join(montserrat, 'files/montserrat-latin-wght-normal.woff2')).toString('base64'),
  )
  .replace('GEOMETRY_DATA', () => geometry.toString('base64'))
  .replace('SCRIPT_DATA', () => bundle.replaceAll('</script', '<\\/script'))
  .replace(
    '</head>',
    () =>
      '<!--\nOriginal project code and assets only. Third-party rights remain unaffected.\n' +
      projectLicense +
      '\n\n' +
      licenses +
      '\n-->\n</head>',
  );

const dest = preview ? '.cache/preview' : 'dist';
mkdirSync(dest, { recursive: true });
write(join(dest, 'index.html'), page);
console.log(dest + '/index.html', Buffer.byteLength(page), 'bytes');
