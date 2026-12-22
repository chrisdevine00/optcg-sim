import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfigFromFile } from 'vite';
import { afterEach, describe, expect, it } from 'vitest';
import { dataVersion } from '../../scripts/data-version.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** A small stand-in repository: the two places `dataVersion` reads. */
function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'data-version-'));
  made.push(dir);
  mkdirSync(join(dir, 'cards/data/sets'), { recursive: true });
  mkdirSync(join(dir, 'cards/effects/OP-01'), { recursive: true });
  for (const [path, text] of Object.entries(files)) writeFileSync(join(dir, path), text);
  return dir;
}
const made: string[] = [];
afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const BASE = {
  'cards/data/sets/OP-01.json': '{"cards":[]}',
  'cards/effects/OP-01/OP01-001.ts': 'export default 1;',
};

describe('the data version', () => {
  it('is 16 hex digits and the same on every call', () => {
    expect(dataVersion()).toMatch(/^[0-9a-f]{16}$/);
    expect(dataVersion()).toBe(dataVersion());
  });

  it('changes with a set file or a script: its text, its name or a new one', () => {
    const before = dataVersion(fixture(BASE));
    expect(dataVersion(fixture(BASE))).toBe(before);
    const changed: Record<string, string>[] = [
      { ...BASE, 'cards/data/sets/OP-01.json': '{"cards":[1]}' },
      { ...BASE, 'cards/effects/OP-01/OP01-001.ts': 'export default 2;' },
      { ...BASE, 'cards/effects/OP-01/OP01-002.ts': '' },
      { ...BASE, 'cards/data/sets/OP-02.json': '' },
      {
        'cards/data/sets/OP-01.json': BASE['cards/data/sets/OP-01.json'],
        'cards/effects/OP-01/OP01-009.ts': BASE['cards/effects/OP-01/OP01-001.ts'],
      },
    ];
    for (const files of changed)
      expect(dataVersion(fixture(files)), Object.keys(files).join()).not.toBe(before);
  });

  it('ignores files that are not card data or effect scripts', () => {
    const more = {
      ...BASE,
      'cards/data/manifest.json': '{}',
      'cards/data/sets/notes.md': 'x',
      'cards/effects/OP-01/notes.md': 'x',
    };
    expect(dataVersion(fixture(more))).toBe(dataVersion(fixture(BASE)));
  });

  it('is what Vite builds into the app', async () => {
    const loaded = await loadConfigFromFile(
      { command: 'build', mode: 'production' },
      join(root, 'app/vite.config.ts'),
    );
    expect(loaded?.config.define?.__DATA_VERSION__).toBe(JSON.stringify(dataVersion()));
  });

  it('is what the deploy script hands the server', () => {
    const { scripts } = JSON.parse(readFileSync(join(root, 'server/package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(scripts.deploy).toBe(
      'wrangler deploy --var DATA_VERSION:$(tsx ../scripts/data-version.ts)',
    );
    const printed = execFileSync(
      join(root, 'node_modules/.bin/tsx'),
      ['../scripts/data-version.ts'],
      { cwd: join(root, 'server'), encoding: 'utf8' },
    );
    expect(printed).toBe(dataVersion() + '\n');
  });
});
