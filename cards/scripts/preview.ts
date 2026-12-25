/**
 * Preview cards (`cards/preview/<CARD-ID>.json`): a card typed from a reveal or the official list
 * before, or while, no data source has it right. While a record exists its text and stats win; a
 * source adds the pictures. `cards:update` is still the only writer of `cards/data`.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setCodeOf } from '../src/format.ts';
import type { Product } from '../src/release.ts';
import type { Block, Card, Keyword } from '../src/schema.ts';

export interface PreviewRecord extends Pick<
  Card,
  | 'id'
  | 'name'
  | 'category'
  | 'colors'
  | 'cost'
  | 'power'
  | 'counter'
  | 'life'
  | 'attributes'
  | 'types'
  | 'rarity'
  | 'effectText'
  | 'triggerText'
> {
  /** `listed`: checked against the official English card list. */
  stage: 'revealed' | 'listed';
  keywords: Keyword[];
  /** The printed block icon; null when the source does not show it. */
  block: Block | null;
  /** For a card whose product is not in the calendar, such as a promo. */
  availableFrom?: string;
  source: { url: string; date: string; kind: 'official' | 'fan'; language: 'en' | 'ja' };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function previewProblems(r: PreviewRecord): string[] {
  const p: string[] = [];
  if (r.stage !== 'revealed' && r.stage !== 'listed') p.push('stage is not revealed or listed');
  if (!r.name) p.push('name is empty');
  if (!Array.isArray(r.keywords)) p.push('keywords is missing');
  if (!r.source?.url) p.push('source.url is empty');
  if (!DATE.test(r.source?.date ?? '')) p.push('source.date is not YYYY-MM-DD');
  if (r.availableFrom !== undefined && !DATE.test(r.availableFrom))
    p.push('availableFrom is not YYYY-MM-DD');
  return p;
}

export function loadPreviews(dir: string): Map<string, PreviewRecord> {
  const out = new Map<string, PreviewRecord>();
  if (!existsSync(dir)) return out;
  // `deferred.json` is the list of cards left unscripted on purpose, not a card.
  for (const f of readdirSync(dir)
    .filter((f) => /-\d{3}\.json$/.test(f))
    .sort()) {
    const r = JSON.parse(readFileSync(join(dir, f), 'utf8')) as PreviewRecord;
    if (`${r.id}.json` !== f) throw new Error(`${f}: id ${r.id} does not match the file name`);
    const problems = previewProblems(r);
    if (problems.length) throw new Error(`${f}: ${problems.join('; ')}`);
    out.set(r.id, r);
  }
  return out;
}

const FIELDS = [
  'name',
  'category',
  'colors',
  'cost',
  'power',
  'counter',
  'life',
  'attributes',
  'types',
  'effectText',
  'triggerText',
] as const;

/**
 * Lays the records over the run's cards (mutating them), and dates every card of a calendar product.
 * Block and legality are computed afterwards, with every other card's.
 */
export function applyPreviews(
  cards: Map<string, Card>,
  previews: ReadonlyMap<string, PreviewRecord>,
  products: readonly Product[],
): { differences: string[] } {
  const differences: string[] = [];
  for (const [id, r] of previews) {
    const { stage, keywords, block, availableFrom, source, ...printed } = r;
    const had = cards.get(id);
    if (had)
      for (const f of FIELDS)
        if (JSON.stringify(had[f]) !== JSON.stringify(printed[f]))
          differences.push(
            `${id}: ${f}: source ${JSON.stringify(had[f])}, preview ${JSON.stringify(printed[f])}`,
          );
    const set = setCodeOf(id);
    const listed = stage === 'listed';
    cards.set(id, {
      ...(had ?? {
        set,
        textFixes: [],
        artworks: [
          {
            artworkId: id,
            imageUrls: {},
            source: 'none',
            product: set,
            rarity: printed.rarity,
          },
        ],
        legality: { standard: { status: 'unknown' }, extra: { status: 'unknown' } },
        sourceUrl: source.url,
        fetchedAt: `${source.date}T00:00:00.000Z`,
      }),
      ...printed,
      block: block ?? had?.block ?? null,
      keywords,
      verified: listed,
      verifiedBy: listed ? [{ url: source.url, date: source.date, use: 'cross-check' }] : [],
      preview: stage,
      ...(availableFrom ? { availableFrom } : {}),
    });
  }
  dateCards(cards, products);
  return { differences };
}

/** Every card of a calendar product takes its date (mutating), also one kept from an earlier run. */
export function dateCards(cards: Map<string, Card>, products: readonly Product[]): void {
  const dates = new Map(products.map((p) => [p.code, p.releaseDate]));
  for (const [id, card] of cards) {
    const date = dates.get(card.set);
    if (date) cards.set(id, { ...card, availableFrom: date });
  }
}

/** A preview's empty picture gives way to any real printing. */
export const dropPlaceholder = (arts: Card['artworks']): Card['artworks'] =>
  arts.some((a) => a.imageUrls.full) ? arts.filter((a) => a.source !== 'none') : arts;
