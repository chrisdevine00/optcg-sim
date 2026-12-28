import { describe, expect, it } from 'vitest';
import type { Card } from '../src/schema.ts';
import { isReleased, releasesWithin, todayUtc, type Product } from '../src/release.ts';
import { validateCard } from '../src/validate.ts';
import {
  applyPreviews,
  dateCards,
  dropPlaceholder,
  previewProblems,
  type PreviewRecord,
} from '../scripts/preview.ts';

const EB06: Product = {
  code: 'EB-06',
  name: 'East Blue',
  releaseDate: '2027-01-29',
  expectedCards: 68,
  source: 'https://en.onepiece-cardgame.com/products/eb06.html',
};

const record = (over: Partial<PreviewRecord> = {}): PreviewRecord => ({
  id: 'EB06-001',
  stage: 'revealed',
  name: 'Test Pirate',
  category: 'Character',
  colors: ['Red'],
  cost: 3,
  power: 4000,
  counter: 1000,
  life: null,
  attributes: ['Slash'],
  types: ['East Blue'],
  rarity: 'R',
  effectText: '[Blocker] (After your opponent declares an attack, you may rest this card.)',
  triggerText: null,
  keywords: ['Blocker'],
  block: null,
  source: { url: 'https://example.test/eb06', date: '2026-12-24', kind: 'fan', language: 'en' },
  ...over,
});

const build = (records: PreviewRecord[], existing: Card[] = []) => {
  const cards = new Map(existing.map((c) => [c.id, c]));
  const out = applyPreviews(cards, new Map(records.map((r) => [r.id, r])), [EB06]);
  return { cards, ...out };
};

/** A card as a real source gives it: built from a record, then stripped of the preview marks. */
const sourced = (over: Partial<Card> = {}): Card => {
  const card = build([record()]).cards.get('EB06-001')!;
  const { preview: _preview, availableFrom: _from, ...rest } = card;
  return {
    ...rest,
    verified: false,
    verifiedBy: [],
    keywords: [],
    artworks: [
      {
        artworkId: 'EB06-001',
        imageUrls: { full: 'EB06/EB06-001_EN.webp' },
        source: 'limitless',
        product: 'EB-06',
        rarity: 'R',
      },
    ],
    ...over,
  };
};

describe('preview records', () => {
  it('build a whole card with no picture when no source has it', () => {
    const card = build([record()]).cards.get('EB06-001')!;
    expect(validateCard(card)).toEqual([]);
    expect(card.artworks).toEqual([
      { artworkId: 'EB06-001', imageUrls: {}, source: 'none', product: 'EB-06', rarity: 'R' },
    ]);
    expect(card.set).toBe('EB-06');
    expect(card.preview).toBe('revealed');
    expect(card.availableFrom).toBe('2027-01-29');
    expect(card.keywords).toEqual(['Blocker']);
    expect(card.verified).toBe(false);
    expect(card.sourceUrl).toBe('https://example.test/eb06');
  });

  it('are verified once checked against the official list', () => {
    const card = build([record({ stage: 'listed' })]).cards.get('EB06-001')!;
    expect(card.verified).toBe(true);
    expect(card.verifiedBy).toEqual([
      { url: 'https://example.test/eb06', date: '2026-12-24', use: 'cross-check' },
    ]);
  });

  it('win on text and stats over a source, which keeps its picture, and the difference is listed', () => {
    const { cards, differences } = build([record()], [sourced({ power: 5000 })]);
    const card = cards.get('EB06-001')!;
    expect(card.power).toBe(4000);
    expect(card.artworks[0]!.source).toBe('limitless');
    expect(differences).toEqual(['EB06-001: power: source 5000, preview 4000']);
  });

  it('a calendar product dates its cards whatever source they came from', () => {
    const { cards } = build([], [sourced()]);
    expect(cards.get('EB06-001')!.availableFrom).toBe('2027-01-29');
    expect(cards.get('EB06-001')!.preview).toBeUndefined();
  });

  it('a reprint keeps no date: its number is from an older product', () => {
    const { cards } = build([], [sourced({ id: 'OP01-016', set: 'OP-01' })]);
    expect(cards.get('OP01-016')!.availableFrom).toBeUndefined();
  });

  it('a promo takes its own date from the record', () => {
    const card = build([record({ id: 'P-200', availableFrom: '2027-02-01' })]).cards.get('P-200')!;
    expect(card.availableFrom).toBe('2027-02-01');
  });

  it('accept the premium extra booster numbers', () => {
    const card = build([record({ id: 'PEB01-001' })]).cards.get('PEB01-001')!;
    expect(card.set).toBe('PEB-01');
    expect(validateCard(card)).toEqual([]);
  });

  it('are refused when a required field or source is missing', () => {
    expect(previewProblems(record())).toEqual([]);
    expect(
      previewProblems(record({ source: { url: '', date: 'soon', kind: 'fan', language: 'en' } })),
    ).toEqual(['source.url is empty', 'source.date is not YYYY-MM-DD']);
  });
});

describe('release dates', () => {
  it('a card is released on its day', () => {
    expect(isReleased({ availableFrom: '2027-01-29' }, '2027-01-28')).toBe(false);
    expect(isReleased({ availableFrom: '2027-01-29' }, '2027-01-29')).toBe(true);
    expect(isReleased({}, '2027-01-29')).toBe(true);
    expect(todayUtc(new Date('2027-01-28T23:59:00Z'))).toBe('2027-01-28');
  });

  it('finds releases within a window, the last day included, past ones not', () => {
    const at = (today: string) => releasesWithin([EB06], today, 14).map((p) => p.code);
    expect(at('2027-01-15')).toEqual(['EB-06']);
    expect(at('2027-01-14')).toEqual([]);
    expect(at('2027-01-29')).toEqual(['EB-06']);
    expect(at('2027-01-30')).toEqual([]);
  });
});

describe('dates and pictures', () => {
  it('a moved release date reaches a card however it was kept', () => {
    const cards = new Map([['EB06-001', sourced({ availableFrom: '2027-01-01' })]]);
    dateCards(cards, [EB06]);
    expect(cards.get('EB06-001')!.availableFrom).toBe('2027-01-29');
  });

  it('the empty picture goes once a real printing is there', () => {
    const blank = {
      artworkId: 'P-950',
      imageUrls: {},
      source: 'none' as const,
      product: 'P',
      rarity: 'P',
    };
    const real = {
      ...blank,
      artworkId: 'P-950#2',
      imageUrls: { full: 'P-950.jpg' },
      source: 'optcgapi' as const,
    };
    expect(dropPlaceholder([blank, real])).toEqual([real]);
    expect(dropPlaceholder([blank])).toEqual([blank]);
  });
});
