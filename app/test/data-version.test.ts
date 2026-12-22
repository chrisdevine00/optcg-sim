import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfigFromFile } from 'vite';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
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

  it('is the same for a checkout with CRLF line endings', () => {
    const lf = {
      'cards/data/sets/OP-01.json': '{\n"cards":[]\n}\n',
      'cards/effects/OP-01/OP01-001.ts': 'const a = 1;\nexport default a;\n',
    };
    const crlf = Object.fromEntries(
      Object.entries(lf).map(([path, text]) => [path, text.replaceAll('\n', '\r\n')]),
    );
    expect(dataVersion(fixture(crlf))).toBe(dataVersion(fixture(lf)));
  });

  it('is what the root test run defines', () => {
    expect(__DATA_VERSION__).toBe(dataVersion());
  });

  it('is what Vite builds into the app', async () => {
    const loaded = await loadConfigFromFile(
      { command: 'build', mode: 'production' },
      join(root, 'app/vite.config.ts'),
    );
    expect(loaded?.config.define?.__DATA_VERSION__).toBe(JSON.stringify(dataVersion()));
  });

  it('is what the script the server runs prints', () => {
    const printed = execFileSync(
      join(root, 'node_modules/.bin/tsx'),
      ['../scripts/data-version.ts'],
      { cwd: join(root, 'server'), encoding: 'utf8' },
    );
    expect(printed).toBe(dataVersion() + '\n');
  });
});

/**
 * The server's package scripts run as npm would run them, with stand-ins for every command they
 * name. The PATH holds only the stand-ins and the system folders, so the real Wrangler cannot be
 * reached.
 */
let bin: string;
beforeAll(() => {
  bin = mkdtempSync(join(tmpdir(), 'data-version-bin-'));
  const stubs = {
    wrangler: 'echo "wrangler $*" >> "$CALLS"',
    tsx: 'echo "tsx $*" >> "$CALLS"\neval "$HELPER"',
    npm: ':',
  };
  for (const [command, body] of Object.entries(stubs)) {
    writeFileSync(join(bin, command), `#!/bin/sh\n${body}\n`);
    chmodSync(join(bin, command), 0o755);
  }
});
afterAll(() => rmSync(bin, { recursive: true, force: true }));

function runScript(name: 'deploy' | 'dev', helper: string) {
  const { scripts } = JSON.parse(readFileSync(join(root, 'server/package.json'), 'utf8')) as {
    scripts: Record<string, string>;
  };
  const calls = join(bin, 'calls');
  rmSync(calls, { force: true });
  const { status } = spawnSync('/bin/sh', ['-c', scripts[name]!], {
    cwd: join(root, 'server'),
    env: { PATH: `${bin}:/usr/bin:/bin`, CALLS: calls, HELPER: helper },
  });
  return {
    status,
    calls: existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n') : [],
  };
}

describe.each(['deploy', 'dev'] as const)('the server %s script', (name) => {
  const HELPER = 'tsx ../scripts/data-version.ts';

  it('hands Wrangler the stamp', () => {
    expect(runScript(name, 'echo 0123456789abcdef')).toEqual({
      status: 0,
      calls: [HELPER, `wrangler ${name} --var DATA_VERSION:0123456789abcdef`],
    });
  });

  it.each([
    ['fails', 'exit 1'],
    ['fails after printing', 'echo 0123456789abcdef; exit 1'],
    ['prints nothing', 'exit 0'],
  ])('stops before Wrangler when the helper %s', (_, helper) => {
    const run = runScript(name, helper);
    expect(run.status).not.toBe(0);
    expect(run.calls).toEqual([HELPER]);
  });
});
