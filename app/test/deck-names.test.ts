/** What a deck is called until its player names it, and that a name of theirs stays. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const kept = new Map<string, string>();
vi.stubGlobal('window', {
  localStorage: {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void kept.set(k, v),
  },
  addEventListener: () => undefined,
});
const { createDeck, renameDeck, resetDeckCache, savedDeck } = await import('../src/decks/store.ts');
const { isUnnamed, suggestName } = await import('../src/decks/naming.ts');

describe('deck names', () => {
  beforeEach(() => {
    kept.clear();
    resetDeckCache();
  });
  it('suggests the Leader, and a number when that is taken', () => {
    expect(suggestName('Roronoa Zoro', [])).toBe('Roronoa Zoro deck');
    expect(suggestName('Monkey.D.Luffy', [{ name: 'luffy deck' }])).toBe('Luffy deck 2');
    expect(suggestName('Kaido', [{ name: 'Kaido deck' }, { name: 'Kaido deck 2' }])).toBe(
      'Kaido deck 3',
    );
  });
  it('a new deck has no name of its own; one made with a name has', () => {
    expect(isUnnamed(createDeck())).toBe(true);
    expect(isUnnamed(createDeck({ name: 'Mine' }))).toBe(false);
    expect(isUnnamed(createDeck({ name: 'Kaido deck', autoName: true }))).toBe(true);
    // A deck saved before this was kept.
    expect(isUnnamed({ name: 'New deck' })).toBe(true);
  });
  it('a renamed deck is named, also after a reload', () => {
    const d = createDeck();
    renameDeck(d.id, 'Friday Zoro');
    resetDeckCache();
    expect(savedDeck(d.id)).toMatchObject({ name: 'Friday Zoro', main: [] });
    expect(isUnnamed(savedDeck(d.id)!)).toBe(false);
  });
});
