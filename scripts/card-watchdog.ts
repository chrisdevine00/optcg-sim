/**
 * `tsx scripts/card-watchdog.ts` (`card-watchdog.yml`, daily): opens one issue when the card jobs
 * have stopped working or a release is close and its cards are not ready, and closes it when all is
 * well. GitHub emails the owner about the issue. A scheduled Claude session sends no notice when it
 * fails, so this looks for its record instead (design 2026-12-24).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { automation, playsFully } from '../cards/src/coverage.ts';
import { releasesWithin, todayUtc, type Calendar, type Product } from '../cards/src/release.ts';
import type { Card, SetFile } from '../cards/src/schema.ts';
import { loadScriptIndex } from '../cards/scripts/diff.ts';

const SILENT_DAYS = 5;
const CLOSE_DAYS = 14;
export const LOG_TITLE = 'Card update log';
export const ALERT_TITLE = 'Card updates need attention';

export interface WatchInput {
  today: string;
  /** Day of the data job's last success; null when it has none. */
  lastDataRun: string | null;
  /** Day of the session's last record; null: never ran; undefined: not set up yet. */
  lastSessionRun: string | null | undefined;
  products: readonly Product[];
  cards: readonly Card[];
  scripted: ReadonlySet<string>;
  /** Cards left without a script on purpose (`cards/preview/deferred.json`). */
  deferred: ReadonlySet<string>;
}

const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** The same list but for the day counts, which change on their own. */
export const sameProblems = (a: string, b: string): boolean => {
  const still = (s: string) => s.replace(/in \d+ days|\(\d+ days ago\)/g, '').trim();
  return still(a) === still(b);
};

export function evaluate(input: WatchInput): string[] {
  const { today } = input;
  const out: string[] = [];
  const stale = (what: string, verb: string, day: string | null) => {
    if (day === null)
      out.push(`The ${what} has ${verb === 'ran' ? 'never run' : 'no successful run'}.`);
    else if (daysBetween(day, today) > SILENT_DAYS)
      out.push(`The ${what} last ${verb} on ${day} (${daysBetween(day, today)} days ago).`);
  };
  stale('card data job', 'succeeded', input.lastDataRun);
  if (input.lastSessionRun !== undefined)
    stale('card preview session', 'ran', input.lastSessionRun);

  for (const p of releasesWithin(input.products, today, CLOSE_DAYS)) {
    const mine = input.cards.filter((c) => c.set === p.code);
    const playable = mine.filter((c) => playsFully(automation(c, input.scripted))).length;
    const unfinished = mine.filter(
      (c) => !input.deferred.has(c.id) && !playsFully(automation(c, input.scripted)),
    ).length;
    const missing =
      p.expectedCards === undefined ? mine.length === 0 : mine.length < p.expectedCards;
    if (!missing && !unfinished) continue;
    const of = p.expectedCards === undefined ? '' : ` of ${p.expectedCards}`;
    out.push(
      `${p.code} in ${daysBetween(today, p.releaseDate)} days: ${mine.length}${of} in, ${playable} playable.`,
    );
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// The run itself: GitHub through `gh`.
// ---------------------------------------------------------------------------------------------

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = <T>(p: string): T => JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as T;
const gh = (...args: string[]) => execFileSync('gh', args, { encoding: 'utf8' });
const ghJson = <T>(...args: string[]) => JSON.parse(gh(...args)) as T;

function lastDataRun(): string | null {
  const runs = ghJson<{ databaseId: number; createdAt: string }[]>(
    ...['run', 'list', '--workflow', 'update.yml', '--branch', 'main'],
    ...['--limit', '20', '--json', 'databaseId,createdAt'],
  );
  for (const run of runs) {
    const { jobs } = ghJson<{ jobs: { name: string; conclusion: string }[] }>(
      ...['run', 'view', String(run.databaseId), '--json', 'jobs'],
    );
    if (jobs.some((j) => j.name === 'cards' && j.conclusion === 'success'))
      return run.createdAt.slice(0, 10);
  }
  return null;
}

const issueNumber = (title: string): number | undefined =>
  ghJson<{ number: number; title: string }[]>(
    ...['issue', 'list', '--state', 'open', '--limit', '100', '--json', 'number,title'],
  ).find((i) => i.title === title)?.number;

/** The session records a run as a comment by the owner on the log issue; anyone else's is ignored. */
function lastSessionRun(owner: string, repo: string): string | null | undefined {
  const log = issueNumber(LOG_TITLE);
  if (log === undefined) return undefined;
  const comments = ghJson<{ created_at: string; user: { login: string } }[][]>(
    ...['api', '--paginate', '--slurp', `repos/${repo}/issues/${log}/comments`],
  ).flat();
  return (
    comments
      .filter((c) => c.user.login === owner)
      .at(-1)
      ?.created_at.slice(0, 10) ?? null
  );
}

function main() {
  const repo = process.env.GITHUB_REPOSITORY!;
  const sets = join(ROOT, 'cards/data/sets');
  const deferred = 'cards/preview/deferred.json';
  const problems = evaluate({
    today: todayUtc(),
    lastDataRun: lastDataRun(),
    lastSessionRun: lastSessionRun(repo.split('/')[0]!, repo),
    products: read<Calendar>('cards/releases.json').products,
    cards: readdirSync(sets).flatMap((f) => read<SetFile>(`cards/data/sets/${f}`).cards),
    scripted: loadScriptIndex(join(ROOT, 'cards/effects')),
    deferred: new Set(
      existsSync(join(ROOT, deferred)) ? Object.keys(read<Record<string, string>>(deferred)) : [],
    ),
  });
  console.log(problems.join('\n') || 'All well.');

  const open = issueNumber(ALERT_TITLE);
  const body = `${problems.map((p) => `- ${p}`).join('\n')}\n\nSee docs/runbooks/card-preview.md.`;
  if (!problems.length) {
    if (open !== undefined) gh('issue', 'close', String(open), '--comment', 'All well again.');
  } else if (open === undefined) {
    gh('issue', 'create', '--title', ALERT_TITLE, '--body', body);
  } else {
    // A comment emails the owner; say something only when the list has changed.
    const before = ghJson<{ body: string }>('issue', 'view', String(open), '--json', 'body').body;
    if (!sameProblems(before, body)) {
      gh('issue', 'edit', String(open), '--body', body);
      gh('issue', 'comment', String(open), '--body', body);
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
