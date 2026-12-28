/** "Allow preview cards" (design 2026-12-24): the switch travels with the deck; cards say so. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Card, SetFile } from '@optcg/cards';
import { previewLabel } from '../src/cards/preview-label.ts';
import { issuesOf, legalIn, playableOn } from '../src/decks/model.ts';
import type { SavedDeck } from '../src/decks/store.ts';
import { DECKS } from '../src/play/setup/decks.ts';

const byId = new Map<string, Card>();
const dir = new URL('../../cards/data/sets/', import.meta.url);
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as SetFile).cards)
    byId.set(c.id, c);

const rocks = DECKS.find((d) => d.leader === 'OP17-039')!;
const FUTURE = '2099-01-29';
const early = rocks.spec.main[0]!;
const lookup = (id: string) => {
  const c = byId.get(id);
  return c && id === early ? { ...c, availableFrom: FUTURE, preview: 'listed' as const } : c;
};
const deck = (p: Partial<SavedDeck> = {}): SavedDeck => ({
  id: 'saved:t',
  name: 'Test',
  leader: rocks.spec.leader,
  main: rocks.spec.main.slice(),
  format: 'standard',
  art: {},
  updatedAt: '2026-11-23T00:00:00Z',
  ...p,
});

describe('preview cards in the builder', () => {
  it('a deck holding one is flagged until it allows preview cards', () => {
    expect(issuesOf(deck(), lookup).map((i) => i.code)).toEqual(['unreleased']);
    expect(issuesOf(deck({ allowPreview: true }), lookup)).toEqual([]);
  });

  it('the card list offers them only with the switch on', () => {
    const card = lookup(early)!;
    expect(playableOn(card, deck(), '2026-12-24')).toBe(false);
    expect(playableOn(card, deck({ allowPreview: true }), '2026-12-24')).toBe(true);
    expect(playableOn(card, deck(), FUTURE)).toBe(true);
    expect(legalIn(card, 'standard')).toBe(true);
  });
});

describe('the preview chip', () => {
  it('names the date, warns while revealed, and goes away on release', () => {
    expect(previewLabel({ availableFrom: '2027-01-29', preview: 'listed' }, '2026-12-24')).toBe(
      'Preview · Jan 29',
    );
    expect(previewLabel({ availableFrom: '2027-01-29', preview: 'revealed' }, '2026-12-24')).toBe(
      'Preview · Jan 29 · text may change',
    );
    expect(previewLabel({ preview: 'revealed' }, '2026-12-24')).toBe('Preview · text may change');
    expect(previewLabel({ availableFrom: '2027-01-29' }, '2027-01-29')).toBeNull();
    expect(
      previewLabel({ availableFrom: '2027-01-29', preview: 'listed' }, '2027-02-01'),
    ).toBeNull();
    expect(previewLabel({}, '2026-12-24')).toBeNull();
  });
});
