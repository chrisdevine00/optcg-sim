/**
 * The data half of the build stamp (friend play): one value for the card data and effect scripts a
 * build holds. The app gets it from Vite's define (`__DATA_VERSION__`, app/vite.config.ts) and the
 * server from the deploy script (`--var DATA_VERSION:...`, server/package.json), so the two can tell
 * whether they were built from the same cards. Run directly, it prints the value.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('..', import.meta.url));

/** The files under `root/dir` that end in `ext`, as sorted `/` paths from `root`. */
function filesUnder(root: string, dir: string, ext: string, deep: boolean): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return deep ? filesUnder(root, path, ext, deep) : [];
    return entry.name.endsWith(ext) ? [path] : [];
  });
}

/**
 * The first 16 hex digits of a SHA-256 over every set file's and effect script's path and text,
 * with CRLF read as LF so a Windows checkout agrees with the others.
 */
export function dataVersion(root: string = REPO): string {
  const files = [
    ...filesUnder(root, 'cards/data/sets', '.json', false),
    ...filesUnder(root, 'cards/effects', '.ts', true),
  ].sort();
  const hash = createHash('sha256');
  for (const path of files) {
    const text = readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n');
    // The length keeps one file's text from running into the next file's path.
    hash.update(`${path}\0${Buffer.byteLength(text)}\0`).update(text);
  }
  return hash.digest('hex').slice(0, 16);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  console.log(dataVersion());
