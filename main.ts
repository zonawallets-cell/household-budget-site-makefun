// HomeLedger entrypoint: copies app/ and screenshots/ into the output
// directory and writes dossier.json with the kit's dossier library.
// Runs on Node 22, standard library only, no network. The grader runs it
// twice; both runs must write the same bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });

// Clear any previous copy of the two trees first (subdirectories only —
// never the output directory itself, which may be a mount point).
for (const name of ['app', 'screenshots']) {
  const dst = join(outDir, name);
  if (existsSync(dst)) rmSync(dst, { recursive: true, force: true });
  cpSync(join(repoRoot, name), dst, { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('dossier.json written: ' + dossier.length + ' bytes');
