// Sunpetal Acres — hand-in program (Node 22, standard library only).
// The game is this repository's game/ folder: plain static files a desktop
// browser loads offline. This program copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there,
// the summary the judge reads, using the vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// rest refuse an entry the scorer would refuse (too many or too large
// screenshots; too many files or bytes under game/; a path over 1000 bytes).
// The program is deterministic: it copies files as-is and builds the dossier
// from those bytes alone — no timestamps, no randomness, no network — so two
// runs write byte-identical output.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(`(caps: text ${caps.text_max_bytes} B, screenshots ${caps.screenshots.max} x ${caps.screenshots.max_bytes} B, game ${caps.game_max_files} files / ${caps.game_max_bytes} B, path ${caps.game_path_max_bytes} B; index.html max ${INDEX_HTML_MAX_BYTES} B, dossier max ${DOSSIER_MAX_BYTES} B / ${DOSSIER_MAX_IMAGES} images)`);
  process.exitCode = 1;
}
