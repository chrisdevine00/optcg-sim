/**
 * scripts/check-readings.mjs must not report a false "0 missing": twice (OP-01, then the held cards) a
 * batch with no entry was skipped in silence. It fails (exit 2) for an unknown --set, a cards/<batch>
 * branch with no entry, and a selected entry whose sources resolve to no file. Fixture trees under a
 * temp dir, read through the script's `--root` and `--branch` options.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const SCRIPT = fileURLToPath(new URL('../../scripts/check-readings.mjs', import.meta.url));
const OQ = `# Open questions

## Readings taken (every-card project)

| Set | Cards | Text | Reading taken | Alternative | Test |
| --- | --- | --- | --- | --- | --- |
| OP-08 | OP08-001 | "draw 1 card" | draws one card at once | later | engine/test/cards/OP08-001.test.ts |
`;
const NOTES = `# OP-08 group 1

## Readings taken (for OPEN-QUESTIONS)

| Set | Cards | Text | Reading taken | Alternative | Test |
| --- | --- | --- | --- | --- | --- |
| OP-08 | OP08-001 | "draw 1 card" | draws one card at once | later | engine/test/cards/OP08-001.test.ts |
`;
const AUDIT = `# OP-08 audit

## 4. Readings without an official ruling

None.

## 5. Data notes
`;

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

/** A docs/ tree with OPEN-QUESTIONS and the given research files. */
function tree(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'readings-'));
  dirs.push(root);
  mkdirSync(join(root, 'docs', 'research', 'm6b-audit'), { recursive: true });
  writeFileSync(join(root, 'docs', 'OPEN-QUESTIONS.md'), OQ);
  for (const [f, text] of Object.entries(files))
    writeFileSync(join(root, 'docs', 'research', f), text);
  return root;
}
const run = (root: string, ...args: string[]) => {
  const r = spawnSync('node', [SCRIPT, '--root', root, ...args], { encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};

describe('check-readings fails loudly instead of checking nothing', () => {
  it('control: a batch with its audit and notes is checked and passes', () => {
    const root = tree({ 'OP-08-scripting-g1.md': NOTES, 'm6b-audit/OP-08.md': AUDIT });
    const r = run(root, '--set', 'OP-08', '--branch', 'cards/OP-08');
    expect(r.out).toContain('== OP-08');
    expect(r.code).toBe(0);
  });

  it('an unknown --set is an error, not "0 missing"', () => {
    const root = tree({ 'OP-08-scripting-g1.md': NOTES, 'm6b-audit/OP-08.md': AUDIT });
    const r = run(root, '--set', 'no-such-batch', '--branch', 'main');
    expect(r.code).toBe(2);
    expect(r.out).toContain('no entry in SETS for --set no-such-batch');
  });

  it('a cards/<batch> branch with no entry is an error', () => {
    const root = tree({ 'OP-08-scripting-g1.md': NOTES, 'm6b-audit/OP-08.md': AUDIT });
    const r = run(root, '--branch', 'cards/OP-99');
    expect(r.code).toBe(2);
    expect(r.out).toContain('branch cards/OP-99 has no entry in SETS');
  });

  it('a selected entry with no audit file is an error', () => {
    const root = tree({ 'OP-08-scripting-g1.md': NOTES });
    const r = run(root, '--set', 'OP-08', '--branch', 'main');
    expect(r.code).toBe(2);
    expect(r.out).toContain('OP-08: no audit file');
  });

  it('a selected entry whose notes resolve to no file is an error', () => {
    const root = tree({ 'm6b-audit/OP-08.md': AUDIT });
    const r = run(root, '--set', 'OP-08', '--branch', 'main');
    expect(r.code).toBe(2);
    expect(r.out).toContain('OP-08: no scripting notes match');
  });

  it("the branch's own batch must be checked: its missing audit is an error even without --set", () => {
    const root = tree({ 'OP-08-scripting-g1.md': NOTES, 'm6b-audit/OP-08.md': AUDIT });
    const r = run(root, '--branch', 'cards/held');
    expect(r.code).toBe(2);
    expect(r.out).toContain('held: no audit file');
  });

  it('a run that checks no entry at all is an error', () => {
    const root = tree({});
    const r = run(root, '--branch', 'main');
    expect(r.code).toBe(2);
    expect(r.out).toContain('no entry was checked');
  });
});
