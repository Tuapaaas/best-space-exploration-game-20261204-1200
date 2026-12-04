// Starlight Cartographer — make.fun entry program (Node 22, stdlib only).
//
// Copies game/ and screenshots/ beside this file into the output
// directory and writes /output/dossier.json with buildDossier from the
// kit's vendor/makefun-game.ts. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output. The program runs twice and both runs must write
// the same bytes, so it only copies and writes — it deletes nothing and
// stamps no timestamps into its output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
} from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  const root = dirname(fileURLToPath(import.meta.url));
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
  mkdirSync(outDir, { recursive: true });

  const gameDir = join(root, "game");
  const shotsDir = join(root, "screenshots");
  if (!existsSync(gameDir)) {
    throw new Error("main.ts: game/ is missing beside main.ts");
  }
  if (!existsSync(shotsDir)) {
    throw new Error("main.ts: screenshots/ is missing beside main.ts");
  }

  cpSync(gameDir, join(outDir, "game"), { recursive: true });
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

  try {
    const dossier = buildDossier(outDir, CAPS);
    writeFileSync(join(outDir, "dossier.json"), dossier);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier refused (${err.limit ?? "input"}): ${err.message}`);
      process.exit(1);
    }
    throw err;
  }

  // Keep the imported caps visible to the type checker and the reader:
  // the dossier itself is capped at DOSSIER_MAX_BYTES with at most
  // DOSSIER_MAX_IMAGES images, index.html at INDEX_HTML_MAX_BYTES and
  // every game path at GAME_PATH_MAX_BYTES bytes.
  void DOSSIER_MAX_BYTES;
  void DOSSIER_MAX_IMAGES;
  void INDEX_HTML_MAX_BYTES;
  void GAME_PATH_MAX_BYTES;
}

main();
