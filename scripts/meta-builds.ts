/**
 * Writes what each meta list is built for (`build`: "Standard", "Removal tech", "Queen package") into
 * the meta file and the pinned copy the tests use, from the card data (cards/src/builds.ts).
 *
 *   npm run meta:builds            write both files
 *   npm run meta:builds -- --check exit 1 if either file's labels are out of date
 *
 * meta:update labels its own candidate, so this is only for the pinned copy and for a change to the
 * naming rule itself.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, getFileInfo, resolveConfig } from 'prettier';
import { labelBuilds, type MetaFile } from '../cards/scripts/meta.ts';
import { readSnapshot } from '../cards/scripts/update.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const META_FILES = [
  'docs/research/meta-lists.json',
  'ai/test/fixtures/meta-lists.pinned.json',
];

async function main() {
  const check = process.argv.includes('--check');
  const snapshot = readSnapshot(join(ROOT, 'cards/data'));
  if (!snapshot) throw new Error('no card snapshot in cards/data');
  let stale = 0;
  for (const rel of META_FILES) {
    const file = join(ROOT, rel);
    const before = readFileSync(file, 'utf8');
    const was = JSON.parse(before) as MetaFile;
    const now = labelBuilds(structuredClone(was), (id) => snapshot.get(id));
    if (JSON.stringify(now) === JSON.stringify(was)) continue;
    // The pinned copy is formatted by Prettier; the research file (under docs/) is not.
    const { ignored } = await getFileInfo(file, { ignorePath: join(ROOT, '.prettierignore') });
    const raw = JSON.stringify(now, null, 2) + '\n';
    const after = ignored
      ? raw
      : await format(raw, { ...(await resolveConfig(file)), filepath: file });
    stale++;
    if (check) console.error(`${rel}: the build labels are out of date (npm run meta:builds)`);
    else {
      writeFileSync(file, after);
      console.log(`${rel}: build labels written`);
    }
  }
  if (check && stale > 0) process.exit(1);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
