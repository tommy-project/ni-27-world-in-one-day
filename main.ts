// NI-27 entry program.
// Renders board.html to entry.png (1024x1024) using the local
// chrome-headless-shell binary. No network, no external packages.
// Output directory comes from MAKEFUN_OUTPUT_DIR (kit protocol).
// The program never chmods anything and never writes outside the
// output directory except for the rendered image inside it.

import { spawnSync } from "node:child_process";
import {
  accessSync,
  constants,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const WIDTH = 1024;
const HEIGHT = 1024;
const MAX_BYTES = 1024 * 1024;

const scriptDir = dirname(fileURLToPath(import.meta.url));
const boardPath = join(scriptDir, "board.html");

function isExecutable(p: string): boolean {
  try {
    accessSync(p, constants.X_OK);
    return statSync(p).isFile();
  } catch {
    return false;
  }
}

function findHeadlessShellInCache(base: string): string | null {
  try {
    const entries = readdirSync(base);
    const shells = entries
      .filter((e) => e.startsWith("chromium_headless_shell-"))
      .sort()
      .reverse();
    for (const dir of shells) {
      const cand = join(
        base,
        dir,
        "chrome-headless-shell-linux64",
        "chrome-headless-shell",
      );
      if (isExecutable(cand)) return cand;
    }
  } catch {
    // cache dir missing or unreadable: fall through to other candidates
  }
  return null;
}

function findInPath(names: string[]): string | null {
  const pathEnv = process.env.PATH ?? "";
  for (const dir of pathEnv.split(":")) {
    if (!dir) continue;
    for (const name of names) {
      const cand = join(dir, name);
      if (isExecutable(cand)) return cand;
    }
  }
  return null;
}

function locateChrome(): string | null {
  const envVars = [
    process.env.CHROME_HEADLESS_SHELL,
    process.env.CHROME_PATH,
    process.env.CHROMIUM_EXECUTABLE,
  ];
  for (const v of envVars) {
    if (v && isExecutable(v)) return v;
  }
  const browsersPath = process.env.PLAYWRIGHT_BROWSERS_PATH;
  if (browsersPath) {
    const found = findHeadlessShellInCache(browsersPath);
    if (found) return found;
  }
  const home = homedir();
  if (home) {
    const found = findHeadlessShellInCache(join(home, ".cache", "ms-playwright"));
    if (found) return found;
  }
  const roots = ["/home", "/root", "/usr/local", "/opt"];
  for (const root of roots) {
    try {
      for (const user of readdirSync(root)) {
        const found = findHeadlessShellInCache(
          join(root, user, ".cache", "ms-playwright"),
        );
        if (found) return found;
      }
    } catch {
      // unreadable root: skip
    }
    const found = findHeadlessShellInCache(join(root, ".cache", "ms-playwright"));
    if (found) return found;
  }
  return findInPath([
    "chrome-headless-shell",
    "chromium",
    "chromium-browser",
    "google-chrome",
    "google-chrome-stable",
  ]);
}

function pngDimensions(buf: Buffer): { w: number; h: number } | null {
  if (buf.length < 33) return null;
  if (buf.readUInt32BE(0) !== 0x89504e47) return null; // PNG magic
  if (buf.toString("ascii", 12, 16) !== "IHDR") return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

function main(): number {
  if (!existsSync(boardPath)) {
    console.error(`board.html not found at ${boardPath}`);
    return 1;
  }
  const outDir = resolve(
    process.env.MAKEFUN_OUTPUT_DIR ?? join(scriptDir, "output"),
  );
  mkdirSync(outDir, { recursive: true });
  const outPng = join(outDir, "entry.png");

  const chrome = locateChrome();
  if (!chrome) {
    console.error("chrome-headless-shell binary not found");
    return 1;
  }

  const args = [
    "--headless",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-extensions",
    "--disable-background-networking",
    "--no-first-run",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--window-size=${WIDTH},${HEIGHT}`,
    "--virtual-time-budget=5000",
    `--screenshot=${outPng}`,
    `file://${boardPath}`,
  ];
  const res = spawnSync(chrome, args, { timeout: 8000, encoding: "utf8" });
  if (res.error) {
    console.error(`failed to run chrome: ${String(res.error)}`);
    return 1;
  }
  if (res.status !== 0) {
    console.error(`chrome exited with ${String(res.status)}: ${res.stderr ?? ""}`);
    return 1;
  }
  if (!existsSync(outPng)) {
    console.error("chrome did not write entry.png");
    return 1;
  }
  const buf = readFileSync(outPng);
  const dims = pngDimensions(buf);
  if (!dims || dims.w !== WIDTH || dims.h !== HEIGHT) {
    console.error(
      `entry.png has wrong dimensions: ${dims ? `${dims.w}x${dims.h}` : "not a PNG"}`,
    );
    return 1;
  }
  if (buf.length > MAX_BYTES) {
    console.error(`entry.png is ${buf.length} bytes, over the 1 MiB limit`);
    return 1;
  }
  console.log(`wrote ${outPng} (${dims.w}x${dims.h}, ${buf.length} bytes)`);
  return 0;
}

process.exit(main());
