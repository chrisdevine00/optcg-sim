/**
 * Every-card project: checks that each reading logged in a set's scripting notes is also in
 * docs/OPEN-QUESTIONS.md § "Readings taken (every-card project)". The owner walks that list at the end,
 * so it has to be complete.
 *
 *   node scripts/check-readings.mjs              report per set (exit 1 when a reading is missing)
 *   node scripts/check-readings.mjs --set OP-05  one set only (repeatable)
 *   node scripts/check-readings.mjs --verbose    also list every matched reading
 *
 * Sources read (per set):
 *   1. "table"  the "Readings taken (for OPEN-QUESTIONS)" table of each docs/research/<SET>-scripting-g*.md
 *               (ST-10 to ST-14: ST-10-14-scripting-g*.md; block 2 promos: P2-scripting-g*.md)
 *   2. "audit"  the bullets of "4. Readings without an official ruling" in docs/research/m6b-audit/<SET>.md
 *   3. "wave"   the "Readings taken" section of docs/research/m6b-wave-<set>.md (bullets, or a prose line
 *               naming the cards; a bullet without a card id is listed as "unkeyed" for a manual look)
 *
 * Matching: a source reading matches an OPEN-QUESTIONS row of the same set when they share a card id AND
 * the content words of the reading are found in the row's text at or above MATCH. Between NEAR and MATCH
 * the card is logged but the wording differs: a "near-miss", reported separately for a person to judge.
 * Below NEAR, or with no row for the card, the reading is "missing".
 * Fails loudly (exit 2): an unknown --set, a cards/<batch> branch with no entry, a selected entry with no
 * audit file or no scripting notes, or a run that checked no entry. Plain Node, no dependencies.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let RESEARCH = join(ROOT, 'docs', 'research');
let OQ_FILE = join(ROOT, 'docs', 'OPEN-QUESTIONS.md');
const OQ_HEADING = '## Readings taken (every-card project)';

/** Share of the reading's content words found in the row at or above which it is the same reading. */
const MATCH = 0.45;
/** Below MATCH and at or above NEAR: same card, different wording. */
const NEAR = 0.2;

const SETS = [
  {
    set: 'P-rest',
    batch: 'P-rest',
    setNames: ['P', 'OP-14'],
    notes: /^P-rest-scripting-g\d+\.md$/,
    audit: 'P-rest.md',
    wave: 'm6b-wave-prest.md',
  },
  {
    set: 'held',
    batch: 'held',
    setNames: [
      'OP-09',
      'OP-10',
      'OP-11',
      'OP-12',
      'OP-13',
      'OP-14',
      'OP-15',
      'PRB-02',
      'EB-03',
      'EB-04',
      'EB-05',
      'ST-15',
    ],
    notes: /^held-scripting-g[A-Z]\.md$/,
    audit: 'held.md',
    wave: 'm6b-wave-held.md',
  },
  {
    set: 'OP-08',
    notes: /^OP-08-scripting-g\d+\.md$/,
    audit: 'OP-08.md',
    wave: 'm6b-wave-op08.md',
  },
  {
    set: 'OP-07',
    notes: /^OP-07-scripting-g\d+\.md$/,
    audit: 'OP-07.md',
    wave: 'm6b-wave-op07.md',
  },
  {
    set: 'OP-06',
    notes: /^OP-06-scripting-g\d+\.md$/,
    audit: 'OP-06.md',
    wave: 'm6b-wave-op06.md',
  },
  {
    set: 'OP-05',
    notes: /^OP-05-scripting-g\d+\.md$/,
    audit: 'OP-05.md',
    wave: 'm6b-wave-op05.md',
  },
  {
    set: 'OP-04',
    notes: /^OP-04-scripting-g\d+\.md$/,
    audit: 'OP-04.md',
    wave: 'm6b-wave-op04.md',
  },
  {
    set: 'OP-03',
    notes: /^OP-03-scripting-g\d+\.md$/,
    audit: 'OP-03.md',
    wave: 'm6b-wave-op03.md',
  },
  {
    set: 'OP-01',
    notes: /^OP-01-scripting-g\d+\.md$/,
    audit: 'OP-01.md',
    wave: 'm6b-wave-op01.md',
  },
  {
    set: 'ST-01..09 and promos block 1',
    batch: 'ST-01-09',
    setNames: [
      'ST-01',
      'ST-02',
      'ST-03',
      'ST-04',
      'ST-05',
      'ST-06',
      'ST-07',
      'ST-08',
      'ST-09',
      'P',
    ],
    notes: /^ST-01-09-scripting-g\d+\.md$/,
    audit: 'ST-01-09.md',
    wave: 'm6b-wave-st0109.md',
  },
  {
    set: 'OP-02',
    notes: /^OP-02-scripting-g\d+\.md$/,
    audit: 'OP-02.md',
    wave: 'm6b-wave-op02.md',
  },
  {
    set: 'EB-01',
    notes: /^EB-01-scripting-g\d+\.md$/,
    audit: 'EB-01.md',
    wave: 'm6b-wave-eb01.md',
  },
  {
    set: 'ST-10..14',
    batch: 'ST-10-14',
    setNames: ['ST-10', 'ST-11', 'ST-12', 'ST-13', 'ST-14'],
    notes: /^ST-10-14-scripting-g\d+\.md$/,
    audit: 'ST-10-14.md',
    wave: 'm6b-wave-st13.md',
  },
  {
    set: 'Promos block 2',
    batch: 'P2',
    setNames: ['P'],
    notes: /^P2-scripting-g\d+\.md$/,
    audit: 'promos-block2.md',
    wave: null,
  },
];

/**
 * Readings in a note that were later ruled or dropped on purpose, so OPEN-QUESTIONS rightly lacks them.
 * Keyed `file|card id`; a source is excluded when all its ids are listed. Say why in the comment.
 */
const EXCLUDED = new Map([
  // docs/reviews/m6b-P2.md R2: a ruled clause (QA-OP01 OP01-077, QA-OP17 Q23: one end for all five), not a reading.
  ['P2-scripting-g2.md|P-068', 'ruled (m6b-P2 R2)'],
  ['P2-scripting-g2.md|P-074', 'ruled (m6b-P2 R2)'],
  ['m6b-audit/promos-block2.md|P-068', 'ruled (m6b-P2 R2)'],
  ['m6b-audit/promos-block2.md|P-074', 'ruled (m6b-P2 R2)'],
  // OP12-020 Zoro (held R11): settled by QA-OP12 Q23 and Q25 (the effect cannot be activated without a
  // battle with an opponent's Character; a battle counts from the Damage Step), not a reading.
  ['m6b-audit/held.md|OP12-020', 'ruled (QA-OP12 Q23, Q25)'],
  ['held-scripting-gB.md|OP12-020', 'ruled (QA-OP12 Q23, Q25)'],
  ['m6b-wave-held.md|OP12-020', 'ruled (QA-OP12 Q23, Q25)'],
]);

const FULL_ID = '(?:(?:OP|EB|ST|PRB|PEB)\\d{2}-\\d{3}|P-\\d{3})';

const STOP = new Set(
  (
    'the a an and or of to in on at by for from with is are be as it its this that these those then than ' +
    'when if not no only any each one more same also but they their there which who what into out up ' +
    'you your yours card cards reading alternative'
  ).split(' '),
);

/** Card ids in a text; a bare "-102" after a full id ("OP06-043, -102") borrows its prefix. */
export function idsOf(text) {
  const ids = new Set();
  let prefix = null;
  for (const m of text.matchAll(new RegExp(`${FULL_ID}|(?<![\\w-])-\\d{3}\\b`, 'g'))) {
    if (m[0].startsWith('-')) {
      if (prefix) ids.add(`${prefix}${m[0]}`);
    } else {
      ids.add(m[0]);
      prefix = m[0].slice(0, -4);
    }
  }
  return ids;
}

/** Content words of a text: lower case, no markdown, punctuation or card ids. */
export function words(text) {
  return new Set(
    text
      .replace(new RegExp(FULL_ID, 'g'), ' ')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .split(' ')
      .filter((w) => w.length >= 3 && !STOP.has(w)),
  );
}

/** Splits a markdown table row into trimmed cells; `\|` is a literal bar. */
function cellsOf(line) {
  const body = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return body.split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, '|').trim());
}

/** The lines of the "## ..." section whose heading matches `re`, up to the next "## ". */
function section(text, re) {
  const out = [];
  let on = false;
  for (const line of text.split('\n')) {
    if (/^##\s/.test(line)) {
      if (on) break;
      on = re.test(line);
      continue;
    }
    if (on) out.push(line);
  }
  return out;
}

const isHeaderRow = (line) => /^\|\s*(Set\b|-)/.test(line);

/** The rows of OPEN-QUESTIONS § Readings taken. */
export function parseOpenQuestions(text) {
  const start = text.indexOf(OQ_HEADING);
  if (start < 0) throw new Error(`${OQ_HEADING} not found in ${OQ_FILE}`);
  const rest = text.slice(start + OQ_HEADING.length);
  const end = rest.search(/\n## /);
  const rows = [];
  for (const line of (end < 0 ? rest : rest.slice(0, end)).split('\n')) {
    if (!line.startsWith('|') || isHeaderRow(line)) continue;
    const c = cellsOf(line);
    if (c.length < 5) continue;
    const full = c.join(' ');
    rows.push({ set: c[0], card: c[1], ids: idsOf(c[1]), words: words(full) });
  }
  return rows;
}

/** Source 1: the table rows of a scripting note. */
export function parseTable(file, text) {
  const out = [];
  for (const line of section(text, /Readings taken/i)) {
    if (!line.startsWith('|') || isHeaderRow(line)) continue;
    const c = cellsOf(line);
    if (c.length < 5) continue;
    out.push({
      kind: 'table',
      file,
      ids: idsOf(c[1]),
      label: `${c[1]}: ${c[2].slice(0, 70)}`,
      text: `${c[3]} ${c[4]}`,
    });
  }
  return out;
}

/** The bullets of a section ("- " line plus its continuation lines). */
function bullets(lines) {
  const out = [];
  for (const line of lines) {
    if (line.startsWith('- ')) out.push(line.slice(2));
    else if (out.length && /^\s+\S/.test(line)) out[out.length - 1] += ` ${line.trim()}`;
  }
  return out;
}

/** Source 2: the audit's "Readings without an official ruling" bullets. */
export function parseAudit(file, text) {
  return bullets(section(text, /Readings without an official ruling/i)).map((b) => {
    const lead = b.match(/^\*\*(.+?)\*\*/);
    const heading = lead ? lead[1] : b;
    // The ids are named before the quoted clause; a heading that opens with the clause names them after it.
    const ids = idsOf(heading.split('"')[0]);
    if (ids.size === 0) idsOf(heading).forEach((id) => ids.add(id));
    const rn = lead ? (lead[1].match(/^R\d+/) || [''])[0] : '';
    return {
      kind: 'audit',
      file,
      ids,
      label: `${rn} ${[...ids].join(', ') || b.slice(0, 50)}`.trim(),
      text: b,
    };
  });
}

/** Source 3: "Readings taken" in an engine-wave note: bullets, or a prose line naming the cards. */
export function parseWave(file, text) {
  const out = [];
  const lines = section(text, /^##\s+Readings taken/i);
  for (const b of bullets(lines)) {
    const lead = b.match(/^\*\*(.+?)\*\*/);
    const ids = idsOf(lead ? lead[1] : b.split('.')[0]);
    out.push({
      kind: 'wave',
      file,
      ids,
      label: lead ? lead[1] : b.slice(0, 50),
      text: b,
      unkeyed: ids.size === 0,
    });
  }
  // Prose ("Logged in OPEN-QUESTIONS: X (R5), Y ..."): each card it names must have a row.
  const prose = lines.filter((l) => l.trim() && !l.startsWith('- ') && !/^\s+\S/.test(l)).join(' ');
  for (const id of idsOf(prose)) {
    if (!out.some((r) => r.ids.has(id))) {
      out.push({
        kind: 'wave-id',
        file,
        ids: new Set([id]),
        label: `${id} (named in the wave note)`,
        text: '',
      });
    }
  }
  return out;
}

/** Scores a source reading against the rows that share one of its card ids. */
export function classify(src, rows) {
  const candidates = rows.filter((r) => [...src.ids].some((id) => r.ids.has(id)));
  if (candidates.length === 0) return { status: 'missing', score: 0, row: null };
  const w = words(src.text);
  if (src.kind === 'wave-id' || w.size === 0)
    return { status: 'matched', score: 1, row: candidates[0] };
  let best = { score: -1, row: null };
  for (const r of candidates) {
    let hit = 0;
    for (const x of w) if (r.words.has(x)) hit++;
    if (hit / w.size > best.score) best = { score: hit / w.size, row: r };
  }
  const status = best.score >= MATCH ? 'matched' : best.score >= NEAR ? 'near' : 'missing';
  return { status, ...best };
}

const pct = (x) => `${Math.round(x * 100)}%`;

function main() {
  const args = process.argv.slice(2);
  const verbose = args.includes('--verbose');
  const only = args.flatMap((a, i) =>
    a === '--set' && args[i + 1] ? [args[i + 1].toLowerCase()] : [],
  );
  // Test hooks: `--root <dir>` reads docs/ under another tree, `--branch <name>` stands for the git branch.
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const root = opt('--root') ?? ROOT;
  RESEARCH = join(root, 'docs', 'research');
  OQ_FILE = join(root, 'docs', 'OPEN-QUESTIONS.md');
  const branch = opt('--branch') ?? currentBranch(root);
  const rows = parseOpenQuestions(readFileSync(OQ_FILE, 'utf8'));
  const files = readdirSync(RESEARCH);
  const total = { missing: 0, near: 0, unkeyed: 0 };

  // A false "0 missing" twice (OP-01, then held) came from a batch with no entry being skipped in
  // silence. Now: an unknown --set, or a cards/<batch> branch with no entry, is an error, and so is
  // a selected entry whose sources resolve to no file.
  const batchOf = (def) => (def.batch ?? def.set).toLowerCase();
  const failures = [];
  let selected = SETS;
  if (only.length) {
    selected = SETS.filter((def) =>
      only.some((o) => def.set.toLowerCase().startsWith(o) || batchOf(def) === o),
    );
    if (!selected.length) failures.push(`no entry in SETS for --set ${only.join(', ')}`);
  }
  const onBatch = /^cards\/(.+)$/.exec(branch ?? '')?.[1]?.toLowerCase();
  if (onBatch && !SETS.some((def) => batchOf(def) === onBatch))
    failures.push(`branch ${branch} has no entry in SETS (add one with batch: '${onBatch}')`);
  /** Entries that must be checked: named by --set, or the batch of this branch. */
  const required = (def) => only.length > 0 || batchOf(def) === onBatch;
  let checked = 0;

  for (const def of selected) {
    const setRows = rows.filter((r) => (def.setNames ?? [def.set]).includes(r.set));
    const sources = [];
    const notes = files.filter((x) => def.notes.test(x)).sort();
    for (const f of notes) {
      sources.push(...parseTable(f, readFileSync(join(RESEARCH, f), 'utf8')));
    }
    const audit = join('m6b-audit', def.audit);
    if (!existsSync(join(RESEARCH, audit))) {
      // A set not started on this branch has no audit yet: nothing to check, unless it was asked for.
      if (required(def)) failures.push(`${def.set}: no audit file docs/research/${audit}`);
      continue;
    }
    if (!notes.length)
      failures.push(`${def.set}: no scripting notes match ${def.notes} in docs/research`);
    checked++;
    sources.push(...parseAudit(audit, readFileSync(join(RESEARCH, audit), 'utf8')));
    if (def.wave && existsSync(join(RESEARCH, def.wave)))
      sources.push(...parseWave(def.wave, readFileSync(join(RESEARCH, def.wave), 'utf8')));

    const count = { table: [0, 0], audit: [0, 0], wave: [0, 0] };
    const missing = [];
    const near = [];
    const unkeyed = [];
    const matched = [];
    const excluded = [];
    for (const s of sources) {
      if (s.ids.size && [...s.ids].every((id) => EXCLUDED.has(`${s.file}|${id}`))) {
        excluded.push(s);
        continue;
      }
      if (s.unkeyed) {
        unkeyed.push(s);
        continue;
      }
      const k = s.kind === 'wave-id' ? 'wave' : s.kind;
      count[k][0]++;
      const r = classify(s, setRows);
      if (r.status === 'missing') {
        count[k][1]++;
        missing.push({ s, r });
      } else (r.status === 'near' ? near : matched).push({ s, r });
    }
    const c = count;
    console.log(`\n== ${def.set}: ${setRows.length} rows in OPEN-QUESTIONS`);
    console.log(
      `   readings logged: table ${c.table[0]} (missing ${c.table[1]}), audit ${c.audit[0]} (missing ${c.audit[1]}), wave ${c.wave[0]} (missing ${c.wave[1]})`,
    );
    for (const { s, r } of missing) {
      console.log(
        `   MISSING [${s.kind}] ${s.file}: ${s.label}${r.row ? ` (best ${pct(r.score)})` : ''}`,
      );
    }
    for (const { s, r } of near) {
      console.log(
        `   near-miss [${s.kind}] ${s.file}: ${s.label} (${pct(r.score)} in row "${r.row.card}")`,
      );
    }
    for (const s of unkeyed)
      console.log(`   unkeyed [${s.kind}] ${s.file}: ${s.label} (no card id: check by hand)`);
    for (const s of excluded)
      console.log(
        `   excluded [${s.kind}] ${s.file}: ${s.label} (${EXCLUDED.get(`${s.file}|${[...s.ids][0]}`)})`,
      );
    if (verbose)
      for (const { s, r } of matched) console.log(`   ok [${s.kind}] ${s.label} (${pct(r.score)})`);
    total.missing += missing.length;
    total.near += near.length;
    total.unkeyed += unkeyed.length;
  }
  if (!checked) failures.push('no entry was checked');
  for (const f of failures) console.error(`ERROR: ${f}`);
  console.log(`\nmissing ${total.missing}, near-misses ${total.near}, unkeyed ${total.unkeyed}`);
  process.exitCode = failures.length ? 2 : total.missing > 0 ? 1 : 0;
}

/** The git branch of `root`, or undefined outside a work tree. */
function currentBranch(root) {
  try {
    return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return undefined;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
