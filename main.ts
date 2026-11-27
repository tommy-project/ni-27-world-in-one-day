// NI-27 entry program.
// Reads entry.png from beside this file, copies it to the output directory
// given by MAKEFUN_OUTPUT_DIR (default /output), then verifies the copy by
// comparing SHA-256 hashes. Exits 0 only when the copy is byte-identical.
// Node 22, standard library only. No network. No hardcoded hash.
// It never changes permissions on the output directory itself.
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function sha256(path) {
  const data = readFileSync(path);
  return createHash("sha256").update(data).digest("hex");
}

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const dest = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
const sourceHash = sha256(source);
copyFileSync(source, dest);
const destHash = sha256(dest);

if (sourceHash !== destHash) {
  console.error(`hash mismatch: source ${sourceHash} != copy ${destHash}`);
  process.exit(1);
}
console.log(`entry.png copied to ${dest} (sha256 ${destHash})`);
