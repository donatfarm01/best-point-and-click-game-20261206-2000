// Mira and the Midnight Bakery — entrypoint (Node 22, standard library only).
// Hands the game in: copies game/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json with the kit's vendored library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  mkdirSync(join(out, "screenshots"), { recursive: true });
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry:`);
  for (const line of findRefusals(out)) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}

// The grader reads /output as another user than the one this program runs as:
// every file must be readable by everyone and every folder traversable.
// This runs after dossier.json exists, so the dossier itself is included —
// a file written after the chmod pass would keep its creation mode (0660
// under this shell's umask) and fail the grader's read.
chmodTree(out);

// Walk a directory and set every folder to 0755 and every file to 0644.
function chmodTree(root: string): void {
  const stack = [root];
  while (stack.length > 0) {
    const dir = stack.pop()!;
    chmodSync(dir, 0o755);
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) chmodSync(path, 0o644);
    }
  }
}

// A plain-language list of what would keep this entry out of the gate, found
// by walking the copied tree the way buildDossier walks it. This only names
// problems; buildDossier itself is the authority.
function findRefusals(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, "game");
  if (!existsSync(gameDir) || !lstatSync(gameDir).isDirectory()) {
    found.push("dossier: game/ is missing or not a directory");
    return found;
  }
  let entries = 0;
  let bytes = 0;
  const stack = [""];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    const at = rel === "" ? gameDir : join(gameDir, rel);
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      const path = rel === "" ? entry.name : `${rel}/${entry.name}`;
      entries += 1;
      if (Buffer.byteLength(path) > GAME_PATH_MAX_BYTES) {
        found.push(`dossier cap: game/${path} is over ${GAME_PATH_MAX_BYTES} bytes long as a path`);
      }
      const st = lstatSync(join(gameDir, path));
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) {
        bytes += st.size;
        if (path === "index.html" && st.size > INDEX_HTML_MAX_BYTES) {
          found.push(`dossier cap: game/index.html is ${st.size} bytes (max ${INDEX_HTML_MAX_BYTES})`);
        }
      } else {
        found.push(`dossier: game/${path} is a symbolic link or special file`);
      }
    }
  }
  if (entries > 993) found.push(`dossier cap: game/ has ${entries} files and directories (max 993)`);
  if (bytes > 50331648) found.push(`dossier cap: game/'s files come to ${bytes} bytes (max 50331648)`);
  const shotsDir = join(dir, "screenshots");
  if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) {
    found.push("dossier: screenshots/ is missing or not a directory");
    return found;
  }
  const shots = readdirSync(shotsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort();
  if (shots.length === 0) found.push("dossier: screenshots/ holds no image");
  if (shots.length > DOSSIER_MAX_IMAGES) found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${DOSSIER_MAX_IMAGES})`);
  for (const name of shots) {
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > DOSSIER_MAX_BYTES) found.push(`dossier cap: screenshots/${name} is ${size} bytes (max ${DOSSIER_MAX_BYTES})`);
  }
  return found;
}
