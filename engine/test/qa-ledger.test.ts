/**
 * The Q&A audit (DECISIONS 2026-12-06): every ruling in Bandai's per-set Q&A PDFs is listed in
 * `docs/research/qa-audit/<file>.json` with a verdict. This keeps the ledger honest:
 * - no ruling is left unchecked;
 * - a ruling on a card that now has a script is checked (scripting a card brings its rulings due);
 * - every cited test exists, and an engine gap's test is an expected failure (`it.fails`).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../../', import.meta.url);
const dir = new URL('docs/research/qa-audit/', root);
const VERDICTS = ['tested', 'fixed', 'engine-gap', 'not-applicable', 'not-scripted'] as const;

interface Row {
  n: number;
  card?: string;
  topic?: string;
  verdict: (typeof VERDICTS)[number] | 'todo';
  about?: string;
  test?: string;
  note?: string;
}
interface Ledger {
  source: string;
  checked: string | null;
  rulings: Row[];
}

const ledgers = readdirSync(dir)
  .filter((f) => /^qa_.*\.json$/.test(f))
  .map((f) => ({ file: f, doc: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Ledger }));

/** Every scripted card id (one script file per card). */
const scripted = new Set<string>();
for (const set of readdirSync(new URL('cards/effects/', root), { withFileTypes: true }))
  if (set.isDirectory())
    for (const f of readdirSync(new URL(`cards/effects/${set.name}/`, root)))
      if (f.endsWith('.ts')) scripted.add(f.slice(0, -3));

const sources = new Map<string, string>();
const testText = (path: string): string | null => {
  if (!sources.has(path)) {
    const url = new URL(path, root);
    // Quotes escaped in the source read as the name reads.
    sources.set(path, existsSync(url) ? readFileSync(url, 'utf8').replace(/\\(['"`])/g, '$1') : '');
  }
  return sources.get(path) || null;
};

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Find an `it` by its name in a test file's source. A name may come from a template in a loop
 * (`Q${q}: ...` for "Q42: ..."), and "Q2/Q3: ..." names one test for two rows. Returns whether
 * it is an expected failure (`it.fails`).
 */
export function findTest(text: string, name: string): { fails: boolean } | null {
  const at = text.indexOf(name);
  if (at >= 0) return { fails: /it\.fails\(\s*['"`]?$/.test(text.slice(Math.max(0, at - 30), at)) };
  const q = /^Q\d+(?:\/Q\d+)?: ([\s\S]*)$/.exec(name);
  if (!q) return null;
  const m = new RegExp(`it(\\.fails)?\\(\\s*\`Q\\$\\{[^}]+\\}: ${escape(q[1]!)}`).exec(text);
  return m ? { fails: !!m[1] } : null;
}

describe('Q&A audit ledger', () => {
  it('covers the Q&A files', () => {
    expect(ledgers.length).toBeGreaterThanOrEqual(48);
  });

  it('reads a test name written with escaped quotes or from a template', () => {
    expect(findTest('it(\'Q1: "a" b\'', 'Q1: "a" b')).toEqual({ fails: false });
    expect(findTest('it.fails(`Q${q}: x y`', 'Q42: x y')).toEqual({ fails: true });
    expect(findTest("it('other'", 'Q1: x')).toBeNull();
  });

  for (const { file, doc } of ledgers)
    it(`${file}: every ruling has a verdict and its test exists`, () => {
      const problems: string[] = [];
      expect(doc.source).toMatch(/^https:\/\/en\.onepiece-cardgame\.com\/pdf\/qa_/);
      if (!doc.checked) problems.push('not marked checked');
      for (const r of doc.rulings) {
        const at = `Q${r.n}${r.card ? ` ${r.card}` : ''}`;
        if (!VERDICTS.includes(r.verdict as never)) problems.push(`${at}: verdict ${r.verdict}`);
        if (r.verdict === 'not-scripted') {
          if (r.card && scripted.has(r.card))
            problems.push(`${at}: the card is scripted now; check this ruling`);
          continue;
        }
        if (!r.about) problems.push(`${at}: no paraphrase`);
        if (r.verdict === 'not-applicable') {
          if (!r.note) problems.push(`${at}: not-applicable needs a reason`);
          continue;
        }
        if (!r.test) {
          problems.push(`${at}: no test`);
          continue;
        }
        // One test, or several joined by "; " (each `path > name`).
        for (const one of r.test.split(/;\s*(?=[\w/.-]+\.test\.tsx? > )/)) {
          const [path, name] = one.split(' > ');
          const text = path ? testText(path) : null;
          if (!text || !name) {
            problems.push(`${at}: test file ${path} not found`);
            continue;
          }
          const found = findTest(text, name.trim());
          if (!found) problems.push(`${at}: no test named "${name}" in ${path}`);
          else if (r.verdict === 'engine-gap' && !found.fails)
            problems.push(`${at}: an engine gap's test must be it.fails`);
        }
      }
      expect(problems).toEqual([]);
    });
});
