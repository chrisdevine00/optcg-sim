/**
 * `npm run cards:update [-- --refresh] [-- --dry-run] [-- --allow-script-changes] [-- --printings]`
 *
 * Fetches optcgapi.com bulk endpoints (cached in .cache/cards/), and the Limitless card pages of a
 * product optcgapi lacks (ADR 0015; a card optcgapi has always comes from optcgapi, and its Limitless
 * page differences are reported), normalizes every defect class, applies
 * cards/overrides/, computes block and legality from cards/format/standard.json, validates every record,
 * writes cards/data/, and prints a diff against the previous snapshot. Fails on: an ambiguous or
 * unmatched type split, a card with no usable row, a stale override, an invalid record, or changed text
 * on a card that has an effect script.
 *
 * `--printings` takes new cards and new printings only: a card we have keeps its text, stats and
 * legality as they are, unless an override has verified it since the snapshot. For a day when upstream's
 * printings are wanted and its texts are not (December 2026: 296 texts had lost their line breaks).
 */
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isReleased, todayUtc, type Calendar, type Product } from '../src/release.ts';
import type { Block, Card, Manifest, SetFile, SetSummary } from '../src/schema.ts';
import { blockOf, extraLegality, standardLegality, type StandardFormat } from '../src/format.ts';
import { validateCard } from '../src/validate.ts';
import { assemble, cardIdOf, type Issue, type SourcedRow } from './build.ts';
import { compareWithLimitless } from './limitless.ts';
import { addPrints, mergeArtworks, type LimitlessPrint } from './limitless-prints.ts';
import { rowProblems } from './normalize.ts';
import { diffSnapshots, formatDiff, loadScriptIndex } from './diff.ts';
import {
  applyArtOverrides,
  applyOverride,
  loadOverrides,
  withoutArtOverrides,
  type Override,
} from './overrides.ts';
import { guard, sameManifest, unflattened, type Guarded } from './guard.ts';
import { applyPreviews, dateCards, dropPlaceholder, loadPreviews } from './preview.ts';
import {
  API_BASE,
  LIMITLESS_BASE,
  loadLimitless,
  limitlessProducts,
  loadLimitlessCards,
  loadPrints,
  loadSources,
  type LimitlessSource,
} from './sources.ts';
import { TypeVocabulary } from './types-vocab.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CARDS = join(ROOT, 'cards');
const DATA = join(CARDS, 'data');

export function readSnapshot(dataDir: string): Map<string, Card> | null {
  const dir = join(dataDir, 'sets');
  if (!existsSync(dir)) return null;
  const out = new Map<string, Card>();
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const s = JSON.parse(readFileSync(join(dir, f), 'utf8')) as SetFile;
    for (const c of s.cards) out.set(c.id, c);
  }
  return out;
}

const KIND: Record<string, SetSummary['kind']> = {
  OP: 'booster',
  ST: 'starter',
  EB: 'extra',
  PRB: 'premium',
  PEB: 'extra',
  P: 'promo',
};

/** Sort key so OP-17 is newer than OP-09, and boosters order before starters. */
export function setOrder(code: string): number {
  const m = /^([A-Z]+)-?(\d*)$/.exec(code)!;
  const kinds = ['OP', 'EB', 'PEB', 'PRB', 'ST', 'P'];
  return kinds.indexOf(m[1]!) * 1000 + Number(m[2] || 0);
}

export interface PipelineResult {
  cards: Map<string, Card>;
  fatals: string[];
  warnings: string[];
  summary: Record<string, number>;
  setNames: Map<string, string>;
  products: Product[];
  /** Sources that could not be read (guarded runs). */
  down: string[];
  fetched: string[];
  printingCount: number;
  fmt: StandardFormat;
  vocab: TypeVocabulary;
  issues: Issue[];
  /** Per Limitless product: cards read from Limitless, and cards optcgapi now has (with differences). */
  limitless: LimitlessReport[];
  /** Every English printing Limitless lists, by card number. */
  prints: Map<string, LimitlessPrint[]>;
  /** cards/overrides/, for the image overrides `withPrintings` applies. */
  overrides: Map<string, Override>;
}

export interface LimitlessReport {
  code: string;
  fromLimitless: string[];
  /** Cards optcgapi has: their Limitless differences after overrides (empty list: they agree). */
  inOptcgapi: { id: string; differences: string[] }[];
}

/**
 * ADR 0015: a product optcgapi lacks comes from Limitless, card by card. A card optcgapi has in a set
 * or starter row is never taken from Limitless (its page is kept for the difference report); a promo
 * row alone does not count, since promos reprint cards before their booster is in optcgapi.
 */
export function mergeLimitless(
  rows: readonly SourcedRow[],
  limitless: readonly Pick<LimitlessSource, 'cards'>[],
): { inOptcgapi: Set<string>; added: SourcedRow[] } {
  const inOptcgapi = new Set(rows.filter((r) => r.file !== 'promos').map(cardIdOf));
  const added = limitless.flatMap((p) =>
    p.cards
      .filter((c) => !inOptcgapi.has(c.id))
      .map((c) => ({ ...c.row, file: 'limitless' as const, fetchedAt: c.fetchedAt })),
  );
  return { inOptcgapi, added };
}

/** A block as a Limitless page prints it ("5", "X"); null when it prints none we know. */
export function blockValue(s: string | null): Block | null {
  if (s === 'X') return 'X';
  const n = Number(s);
  return s && Number.isInteger(n) && n >= 1 && n <= 9 ? (n as Block) : null;
}

/** Everything except writing: fetch or read the cache, normalize, override, format, validate. */
export async function pipeline(opts: {
  refresh: boolean;
  log: (s: string) => void;
  skipOverrides?: Set<string>;
  /** The scheduled job: a source that is down is a warning, not the end of the run. */
  tolerant?: boolean;
}): Promise<PipelineResult> {
  const { log } = opts;
  const down: string[] = [];
  const attempt = async <T>(what: string, load: () => Promise<T>, empty: T): Promise<T> => {
    try {
      return await load();
    } catch (e) {
      if (!opts.tolerant) throw e;
      down.push(`${what}: ${e instanceof Error ? e.message : String(e)}`);
      log(`SOURCE DOWN: ${down.at(-1)!}`);
      return empty;
    }
  };
  const sources = await loadSources({
    cacheDir: join(ROOT, '.cache/cards'),
    seedDir: join(ROOT, '.cache/track-b/raw'),
    refresh: opts.refresh,
    log,
    tolerant: opts.tolerant,
    onDown: (d) => down.push(d),
  });
  const rows: SourcedRow[] = sources.flatMap((s) =>
    s.rows.map((r) => ({ ...r, file: s.file, fetchedAt: s.fetchedAt })),
  );
  log(`${rows.length} upstream rows from ${sources.map((s) => s.url).join(', ')}`);

  const cache = { cacheDir: join(ROOT, '.cache/cards'), refresh: opts.refresh, log };
  const { products } = JSON.parse(readFileSync(join(CARDS, 'releases.json'), 'utf8')) as Calendar;
  const limitless: LimitlessSource[] = [];
  for (const one of limitlessProducts(products))
    limitless.push(
      ...(await attempt(one.code, () => loadLimitless({ ...cache, products: [one] }), [])),
    );
  const prints = await attempt('printings', () => loadPrints(cache), new Map());
  // Promo cards no optcgapi file has at all: their own Limitless pages.
  const known = new Set([
    ...rows.map(cardIdOf),
    ...limitless.flatMap((p) => p.cards.map((c) => c.id)),
  ]);
  const promos = [...prints.keys()].filter((id) => id.startsWith('P-') && !known.has(id)).sort();
  const promoSource = (ids: string[]) =>
    attempt<LimitlessSource>('promos', () => loadLimitlessCards(cache, ids), {
      code: 'P',
      setUrl: `${LIMITLESS_BASE}/cards/promos`,
      cards: [],
    });
  if (promos.length) limitless.push(await promoSource(promos));
  // A promo has no product to give it a block; the card's own page prints it.
  const promoPages = await promoSource(
    [...prints.keys()].filter((id) => id.startsWith('P-')).sort(),
  );
  const promoBlocks = new Map(promoPages.cards.map((c) => [c.id, blockValue(c.page.block)]));
  const { inOptcgapi, added } = mergeLimitless(rows, limitless);
  rows.push(...added);
  for (const p of limitless) {
    const taken = p.cards.filter((c) => !inOptcgapi.has(c.id)).length;
    log(
      `${p.code}: ${taken} of ${p.cards.length} cards from ${p.setUrl}` +
        (taken < p.cards.length ? ` (${p.cards.length - taken} now in optcgapi)` : ''),
    );
  }

  // Vocabulary from rows whose columns are not shifted.
  const vocab = new TypeVocabulary(
    rows
      .filter((r) => rowProblems(r).length === 0)
      .map((r) => r.sub_types ?? '')
      .filter(Boolean),
  );
  const asm = assemble(rows, vocab);
  const fmt = JSON.parse(
    readFileSync(join(CARDS, 'format/standard.json'), 'utf8'),
  ) as StandardFormat;
  const overrides = loadOverrides(join(CARDS, 'overrides'));

  const fatals: string[] = [];
  const warnings: string[] = down.map((d) => `source down: ${d}`);
  const overrideCount: Record<string, number> = {};
  const count = (k: string) => (overrideCount[k] = (overrideCount[k] ?? 0) + 1);
  for (const [id, o] of overrides) {
    if (opts.skipOverrides?.has(id)) continue;
    const card = asm.cards.get(id);
    if (!card) {
      fatals.push(`${id}: override for a card upstream no longer has`);
      continue;
    }
    const r = applyOverride(card, o);
    for (const w of r.warnings) warnings.push(`${id}: override: ${w}`);
    for (const f of r.fatals) fatals.push(`${id}: override: ${f}`);
    for (const f of r.supplies) count(`override: ${f}`);
    for (const p of o.textPatches ?? []) count(`override: ${p.field} patch`);
    if (o.keywords) count('override: printed keywords');
    if (o.verified) count('override: verified');
    // Clear assembly fatals that the override answers.
    for (const issue of asm.issues) {
      if (
        issue.id === id &&
        issue.level === 'fatal' &&
        issue.fields?.every((f) => r.supplies.has(f))
      ) {
        issue.level = 'warn';
        issue.msg += ' (answered by override)';
      }
    }
  }
  const records = loadPreviews(join(CARDS, 'preview'));
  const previews = applyPreviews(asm.cards, records, products);
  for (const d of previews.differences) warnings.push(`preview: ${d}`);
  // A record holds the whole card, so a source row that cannot be read no longer matters.
  for (const issue of asm.issues)
    if (issue.level === 'fatal' && records.has(issue.id)) {
      issue.level = 'warn';
      issue.msg += ' (answered by preview record)';
    }
  for (const i of asm.issues)
    (i.level === 'fatal' ? fatals : warnings).push(`${i.id}: ${i.kind}: ${i.msg}`);

  // Block and legality from the hand-kept format file.
  for (const card of asm.cards.values()) {
    card.block = blockOf(card.id, fmt, card.block) ?? promoBlocks.get(card.id) ?? null;
    card.legality = {
      standard: standardLegality(card.id, card.block, fmt),
      extra: extraLegality(card.id, fmt),
    };
  }
  for (const c of asm.cards.values()) fatals.push(...validateCard(c).map((p) => `invalid: ${p}`));
  const limitlessReport: LimitlessReport[] = limitless.map((p) => ({
    code: p.code,
    fromLimitless: p.cards.filter((c) => !inOptcgapi.has(c.id)).map((c) => c.id),
    inOptcgapi: p.cards
      .filter((c) => inOptcgapi.has(c.id) && asm.cards.has(c.id))
      .map((c) => ({ id: c.id, differences: compareWithLimitless(asm.cards.get(c.id)!, c.page) })),
  }));
  return {
    cards: asm.cards,
    fatals,
    warnings,
    summary: { ...asm.counts, ...overrideCount },
    setNames: asm.setNames,
    fetched: sources.map((s) => s.fetchedAt),
    printingCount: asm.printingCount,
    fmt,
    products,
    down,
    vocab,
    issues: asm.issues,
    limitless: limitlessReport,
    prints,
    overrides,
  };
}

/**
 * The run's cards with every printing: those we had keep their id and place, upstream's new ones
 * follow, then the ones only Limitless lists. With `printingsOnly`, a card we had keeps everything
 * else as it was too, unless its override has verified it since: its data is then the checked one.
 * Image overrides go on last, by the ids the merge settled.
 */
export function withPrintings(
  prev: ReadonlyMap<string, Card> | null,
  run: Pick<PipelineResult, 'cards' | 'prints'> & Partial<Pick<PipelineResult, 'overrides'>>,
  printingsOnly: boolean,
): {
  cards: Map<string, Card>;
  fromLimitless: number;
  imaged: number;
  warnings: string[];
  fatals: string[];
} {
  const cards = new Map<string, Card>();
  let fromLimitless = 0;
  let imaged = 0;
  const warnings: string[] = [];
  const fatals: string[] = [];
  // The card each upstream picture is on now: a printing that moved leaves the card it was on.
  const cardOf = new Map<string, string>();
  for (const [id, now] of run.cards)
    for (const a of now.artworks) if (a.imageUrls.full) cardOf.set(a.imageUrls.full, id);
  for (const [id, now] of run.cards) {
    const had = prev?.get(id);
    const override = run.overrides?.get(id);
    const card: Card = {
      // A preview record's text is the checked one, and a retired record must take its mark with it.
      ...(printingsOnly && had && !newlyVerified(had, now) && !had.preview && !now.preview
        ? had
        : now),
      ...(now.availableFrom ? { availableFrom: now.availableFrom } : {}),
      // A block nobody had cited is new information, not a change.
      ...(had?.block === null ? { block: now.block, legality: now.legality } : {}),
      artworks: mergeArtworks(
        withoutArtOverrides(had?.artworks ?? [], override).filter(
          (a) => (cardOf.get(a.imageUrls.full ?? '') ?? id) === id,
        ),
        now.artworks,
      ),
    };
    const r = addPrints(card, run.prints.get(id) ?? []);
    if (now.preview || had?.preview) card.artworks = dropPlaceholder(card.artworks);
    fromLimitless += r.added.length;
    imaged += r.imaged.length;
    const art = applyArtOverrides(card, now.artworks, override);
    warnings.push(...art.warnings);
    fatals.push(...art.fatals);
    cards.set(id, card);
  }
  return { cards, fromLimitless, imaged, warnings, fatals };
}

/** An override has verified the card since the snapshot was written. */
export const newlyVerified = (had: Card, now: Card): boolean => !had.verified && now.verified;

/** The Limitless section of the run log: what came from Limitless, and what optcgapi now has. */
export function formatLimitless(report: LimitlessReport[]): string {
  const out: string[] = [];
  for (const p of report) {
    out.push(`  ${p.code}: ${p.fromLimitless.length} cards from Limitless card pages (ADR 0015).`);
    if (p.inOptcgapi.length === 0) continue;
    const differing = p.inOptcgapi.filter((c) => c.differences.length);
    out.push(
      `  ${p.code}: ${p.inOptcgapi.length} cards now come from optcgapi; ${differing.length} differ from their Limitless page:`,
    );
    for (const c of differing) out.push(`    ${c.id}\n      ${c.differences.join('\n      ')}`);
    if (p.fromLimitless.length === 0)
      out.push(
        `  ${p.code} is complete in optcgapi: settle the differences, then remove its \`limitless\` entry from cards/releases.json.`,
      );
  }
  return out.join('\n');
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const log = (s: string) => console.log(s);
  const guarding = args.has('--guard');
  const run = await pipeline({ refresh: args.has('--refresh'), log, tolerant: guarding });
  const { warnings, summary } = run;
  const prev = readSnapshot(DATA);
  const printingsOnly = args.has('--printings');
  const full = withPrintings(prev, run, printingsOnly);
  let { cards } = full;
  warnings.push(...full.warnings);
  // Printings only: a problem in the fresh text of a card that keeps its own is not this run's.
  let fatals = printingsOnly
    ? run.fatals.filter((f) => {
        const id = /^(?:invalid: )?([A-Z0-9]+-\d{3})/.exec(f)?.[1] ?? '';
        const had = prev?.get(id);
        const now = run.cards.get(id);
        return !had || (!!now && newlyVerified(had, now));
      })
    : run.fatals;
  fatals.push(...full.fatals);

  const scripted = loadScriptIndex(join(CARDS, 'effects'));
  let guarded: Omit<Guarded, 'cards' | 'fatals'> | null = null;
  if (guarding && prev) {
    const g = guard({ prev, next: cards, fatals, scripted });
    const { cards: safe, fatals: rest, ...report } = g;
    cards = safe;
    fatals = rest;
    guarded = report;
    // A kept card still follows today's ban list and calendar.
    dateCards(cards, run.products);
    // A copy, so that the diff still compares with the snapshot as it was.
    for (const [id, card] of cards)
      cards.set(id, {
        ...card,
        legality: {
          standard: standardLegality(card.id, card.block, run.fmt),
          extra: extraLegality(card.id, run.fmt),
        },
      });
    for (const [what, ids] of [
      ['Kept as they were', g.kept],
      ['New but unreadable, left out', g.skipped],
      ['Scripted text held for a person', g.heldText],
    ] as const)
      if (ids.length) log(`${what}: ${ids.length} (${ids.slice(0, 20).join(', ')})`);
    if (g.degraded) {
      log(`NEW CARDS ONLY: ${g.degraded}.`);
      // With nothing new there is no pull request to say it: the run's summary does.
      if (process.env.GITHUB_STEP_SUMMARY)
        appendFileSync(
          process.env.GITHUB_STEP_SUMMARY,
          `New cards only: ${g.degraded}. Changes to cards we have, errata too, were not taken.\n`,
        );
    }
  }

  const byKind = new Map<Issue['kind'], number>();
  for (const i of run.issues) byKind.set(i.kind, (byKind.get(i.kind) ?? 0) + 1);
  const arts = [...run.overrides.values()].flatMap((o) => Object.keys(o.artworks ?? {})).length;
  if (arts) summary['override: artwork image'] = arts;
  log('\nRepairs by class:');
  for (const [k, n] of Object.entries(summary).sort()) log(`  ${k}: ${n}`);
  log(`\nWarnings: ${warnings.length} (full list in .cache/cards/report.json)`);
  for (const [k, n] of byKind) log(`  ${k}: ${n}`);

  const diff = diffSnapshots(prev, cards, scripted);
  log(
    `\nDiff against the previous snapshot (${prev ? `${prev.size} cards` : 'none'}; ${scripted.size} scripted cards):`,
  );
  log(formatDiff(diff));
  const count = (m: Iterable<Card>) => [...m].reduce((n, c) => n + c.artworks.length, 0);
  const printingCount = count(cards.values());
  const listed = [...run.prints].filter(
    ([id, p]) => p.length > (cards.get(id)?.artworks.length ?? 0),
  );
  log(
    `\nPrintings: ${printingCount} (before: ${prev ? count(prev.values()) : 0}); ${full.fromLimitless} only Limitless lists, ${full.imaged} given its scan; ` +
      `${[...cards.values()].flatMap((c) => c.artworks).filter((a) => !a.imageUrls.full).length} without a scan.`,
  );
  log(
    `Cards with fewer printings than Limitless lists: ${listed.map(([id]) => id).join(', ') || 'none'}`,
  );
  if (run.limitless.length) log(`\nLimitless products:\n${formatLimitless(run.limitless)}`);
  // The scheduled update PR (update.yml) writes anyway and lists them: the PR's CI then fails on
  // the scripts' text hashes until each card is re-verified (ARCHITECTURE §3 "Update pipeline").
  // Under --guard upstream changes are already held; what is left was typed by a person, and the
  // script's test fails until it is rewritten.
  if (!args.has('--allow-script-changes') && !guarding) fatals.push(...diff.failures);

  mkdirSync(join(ROOT, '.cache/cards'), { recursive: true });
  writeFileSync(
    join(ROOT, '.cache/cards/report.json'),
    JSON.stringify(
      {
        summary,
        fatals,
        warnings,
        diff,
        guarded,
        limitless: run.limitless,
        suspiciousTypes: run.vocab.suspicious(),
      },
      null,
      2,
    ),
  );

  if (fatals.length) {
    console.error(`\n${fatals.length} problem(s) stop the run:`);
    for (const f of fatals.slice(0, 80)) console.error(`  ${f}`);
    if (fatals.length > 80)
      console.error(`  … ${fatals.length - 80} more in .cache/cards/report.json`);
    process.exit(1);
  }
  if (args.has('--dry-run')) {
    log('\nDry run: nothing written.');
    return;
  }
  const partial = !!guarded?.degraded || run.down.length > 0;
  write(cards, run.setNames, run.fmt, run.fetched, printingCount, summary, run.limitless, {
    partial,
    guarding,
  });
}

function write(
  cards: Map<string, Card>,
  setNames: Map<string, string>,
  fmt: StandardFormat,
  fetched: string[],
  printingCount: number,
  repairs: Record<string, number>,
  limitless: LimitlessReport[],
  /**
   * `partial`: a source was down or broken, so the manifest keeps what it said of the sources.
   * `guarding`: the scheduled job, which changes nothing when only our own notes would.
   */
  opts: { partial: boolean; guarding: boolean },
) {
  const bySet = new Map<string, Card[]>();
  for (const c of cards.values()) bySet.set(c.set, [...(bySet.get(c.set) ?? []), c]);
  // With a source down, a set keeps the name and date it had.
  const old = existsSync(join(DATA, 'manifest.json'))
    ? (JSON.parse(readFileSync(join(DATA, 'manifest.json'), 'utf8')) as Manifest)
    : null;
  const oldNames = new Map(old?.sets.map((s) => [s.code, s.name]));
  // A product only the preview records have takes the calendar's name.
  const calendarNames = new Map(
    (JSON.parse(readFileSync(join(CARDS, 'releases.json'), 'utf8')) as Calendar).products.map(
      (p) => [p.code, p.name],
    ),
  );
  const setFile = (code: string) => join(DATA, 'sets', `${code}.json`);
  const before = new Map(
    (old?.sets ?? [])
      .filter((s) => existsSync(setFile(s.code)))
      .map((s) => [s.code, readFileSync(setFile(s.code), 'utf8')]),
  );
  let touched = false;
  rmSync(join(DATA, 'sets'), { recursive: true, force: true });
  mkdirSync(join(DATA, 'sets'), { recursive: true });
  const sets: SetSummary[] = [];
  const nameOf = (code: string): string => {
    const had = oldNames.get(code);
    const now = setNames.get(code) ?? calendarNames.get(code) ?? had ?? code;
    return opts.guarding && had !== undefined ? unflattened(had, now) : now;
  };
  for (const code of [...bySet.keys()].sort((a, b) => setOrder(a) - setOrder(b))) {
    const list = bySet.get(code)!.sort((a, b) => (a.id < b.id ? -1 : 1));
    const prefix = /^[A-Z]+/.exec(code)![0];
    const summary: SetSummary = {
      code,
      name: nameOf(code),
      kind: KIND[prefix] ?? 'promo',
      cardCount: list.length,
      block: fmt.blocksByProduct[code]?.block ?? null,
    };
    sets.push(summary);
    const file: SetFile = { set: summary, cards: list };
    const text = `${JSON.stringify(file, null, 1)}\n`;
    if (before.get(code) !== text) touched = true;
    writeFileSync(setFile(code), text);
  }
  const boosters = sets.filter((s) => s.kind === 'booster').map((s) => s.code);
  const fromLimitless = limitless.filter((p) => p.fromLimitless.length).map((p) => p.code);
  const manifest: Manifest = {
    source:
      'optcgapi.com (normalized; see cards/README.md)' +
      (fromLimitless.length
        ? `; ${fromLimitless.join(', ')} from Limitless card pages (${LIMITLESS_BASE}, ADR 0015)`
        : ''),
    sourceUrl: API_BASE,
    fetchedAt: fetched.sort().at(-1) ?? old!.fetchedAt,
    generatedAt: new Date().toISOString(),
    cardCount: cards.size,
    printingCount,
    newestSet: boosters
      .filter((code) => bySet.get(code)!.some((c) => isReleased(c, todayUtc())))
      .sort((a, b) => setOrder(a) - setOrder(b))
      .at(-1)!,
    verifiedCount: [...cards.values()].filter((c) => c.verified).length,
    sets,
    repairs,
  };
  if (opts.partial && old) {
    manifest.source = old.source;
    manifest.repairs = old.repairs;
  }
  const unchanged = opts.guarding && !touched && old && sameManifest(old, manifest);
  writeFileSync(
    join(DATA, 'manifest.json'),
    `${JSON.stringify(unchanged ? old : manifest, null, 2)}\n`,
  );
  console.log(
    `\nWrote ${cards.size} cards in ${sets.length} set files; newest set ${manifest.newestSet}.`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  });
}
