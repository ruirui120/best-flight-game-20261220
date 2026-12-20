import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const limits: DossierCaps = {
  game_max_bytes: 48 * 1024 * 1024,
  game_max_files: 993,
  game_path_max_bytes: 1000,
  screenshots: { max_bytes: 256 * 1024, max: 4 },
  text_max_bytes: 160 * 1024,
};

// Keep the published contact sheet in sync with the four reproducible views.
function checkGallery() {
  const plan: { name: string; query: string }[] = JSON.parse(
    readFileSync(resolve(import.meta.dirname, 'shots.json'), 'utf8')
  );
  const pictures = readdirSync(resolve(import.meta.dirname, 'screenshots')).sort();
  if (pictures.length !== 4 || plan.length !== 4 ||
      plan.some((shot, i) => shot.name !== pictures[i] || !shot.name.endsWith('.jpg'))) {
    throw new Error('Expected the four JPEGs listed in shots.json, in cover-first order.');
  }
}

function packageFestival(destination: string) {
  checkGallery();
  mkdirSync(destination, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    const source = resolve(import.meta.dirname, folder);
    cpSync(source, resolve(destination, folder), { recursive: true });
  }
  const submission = buildDossier(destination, limits);
  writeFileSync(resolve(destination, 'dossier.json'), submission);
}

packageFestival(resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output'));
