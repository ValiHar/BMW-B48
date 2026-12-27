// Wrap the unmodified source build so all temporary files stay in the extracted folder.
import {mkdirSync, copyFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root = fileURLToPath(new URL('.',import.meta.url));
if (process.argv.includes('--fast') && !existsSync(join(root,'geometry.gz'))) {
  throw new Error('Die Datei geometry.gz fehlt. Führe zuerst npm run build aus.');
}
process.chdir(join(root,'src'));
await import('./src/build.mjs');
mkdirSync(join(root,'dist'),{recursive:true});
copyFileSync(join(root,'src','dist','index.html'),join(root,'dist','index.html'));
console.log('Die Website liegt unter dist/index.html.');
