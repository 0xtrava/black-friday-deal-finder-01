// DealHawk — black-friday-deal-finder-01 entrypoint (Node 22, standard library only).
//
// What it does: copies this repository's app/ (the static deal-finder site) and
// screenshots/ (real renders of that site) into the output directory, then writes
// /output/dossier.json with make.fun's vendored dossier library, so the sealed
// scorer can check the site and the judge can read it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The run is deterministic: same files in, same bytes out, so the grader's two
// runs agree. Nothing is read from the network, from git history or from the
// environment beyond the output directory override above.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps the sealed scorer enforces on the handed-in site (see the competition's
// gate): at most 4 screenshots, each at most 256 KiB; app/ at most 993 files
// and directories and 16 MiB in all. The dossier text is capped at 160 KiB.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function fail(message) {
  throw new Error('DealHawk main.ts: ' + message);
}

function checkHandIn() {
  const appDir = join(repoRoot, 'app');
  const indexHtml = join(appDir, 'index.html');
  if (!existsSync(indexHtml) || !statSync(indexHtml).isFile()) {
    fail('app/index.html is missing — the site cannot be handed in.');
  }

  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing.');
  const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    fail('screenshots/ must hold 3 or 4 images, found ' + shots.length + '.');
  }
  for (const name of shots) {
    const path = join(shotsDir, name);
    if (!statSync(path).isFile()) fail('screenshots/' + name + ' is not a regular file.');
    if (!/\.(png|jpe?g)$/i.test(name)) fail('screenshots/' + name + ' is not a PNG or JPEG.');
    if (statSync(path).size > 262144) {
      fail('screenshots/' + name + ' is over the 256 KiB cap.');
    }
  }
}

function handIn() {
  checkHandIn();

  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

  // buildDossier reads only the files just copied, so the dossier it writes
  // is exactly the dossier the scorer rebuilds from the same files.
  const dossier = buildDossier(outputDir, DOSSIER_OPTIONS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);

  reportHandIn();
}

// Self-validation: read the dossier back and confirm it is a real,
// non-empty dossier for the files just handed in. A silent write of an
// empty or corrupt dossier would pass no gate, so fail loudly instead.
function reportHandIn() {
  const dossierPath = join(outputDir, 'dossier.json');
  const raw = readFileSync(dossierPath, 'utf8');
  if (raw.length === 0) fail('dossier.json was written empty.');
  const parsed = JSON.parse(raw);
  if (parsed.schema !== 'makefun/dossier/v1') {
    fail('dossier.json has an unexpected schema: ' + String(parsed.schema));
  }
  const appFiles = readdirSync(join(outputDir, 'app')).length;
  const shotFiles = readdirSync(join(outputDir, 'screenshots')).length;
  console.log(
    'DealHawk handed in: ' + appFiles + ' app files, ' + shotFiles +
    ' screenshots, dossier.json ' + raw.length + ' bytes.',
  );
}

handIn();
