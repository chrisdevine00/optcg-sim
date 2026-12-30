/** Which printing a press on Home chooses, and where the choice is kept (play/faceoff/Versions.tsx). */
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import type { SetFile } from '@optcg/cards';
import { getDefaultArts, setDefaultArt } from '../src/art/artChoice.tsx';
import { createDeck, resetDeckCache, savedDeck, savedDecks } from '../src/decks/store.ts';
import { theirArt, THEIR_ART_KEY } from '../src/decks/theirArt.ts';
import { chooseVersion } from '../src/play/faceoff/Versions.tsx';

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: Object.assign(globalThis, {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
  }),
});
const franky = (
  JSON.parse(
    readFileSync(new URL('../../cards/data/sets/OP-18.json', import.meta.url), 'utf8'),
  ) as SetFile
).cards.find((c) => c.id === 'OP18-021')!;
const [base, alt] = franky.artworks.map((a) => a.artworkId) as [string, string];

beforeEach(() => {
  setDefaultArt(franky.id, null);
  store.clear();
  resetDeckCache();
});

describe('a version chosen on Home', () => {
  it('is kept with a deck of your own, which stays where it is in the lists', () => {
    const d = createDeck({ leader: franky.id, art: { 'OP18-118': 'OP18-118_p1' } });
    chooseVersion('mine', d.id, franky, alt);
    expect(savedDeck(d.id)).toEqual({ ...d, art: { ...d.art, [franky.id]: alt } });
    expect(savedDecks()).toHaveLength(1);
    expect(getDefaultArts()).toEqual({});
    // The first printing is a choice too: the deck keeps it whatever is used everywhere.
    chooseVersion('mine', d.id, franky, base);
    expect(savedDeck(d.id)!.art[franky.id]).toBe(base);
  });

  it('is used everywhere for a list of ours, and its first printing takes that back', () => {
    chooseVersion('mine', 'training:franky-base', franky, alt);
    expect(getDefaultArts()).toEqual({ [franky.id]: alt });
    chooseVersion('mine', 'training:franky-base', franky, base);
    expect(getDefaultArts()).toEqual({});
  });
});

describe('the opponent’s side', () => {
  const ours = 'training:franky-base';
  const worn = (artworkId: string, deckId = ours) => ({
    deckId,
    leader: franky,
    art: franky.artworks.find((a) => a.artworkId === artworkId),
  });

  it('keeps its own version, and leaves your cards and decks alone', () => {
    const d = createDeck({ leader: franky.id, art: {} });
    chooseVersion('theirs', d.id, franky, alt);
    expect(theirArt(d.id, franky.id)).toEqual({ [franky.id]: alt });
    expect(savedDeck(d.id)!.art).toEqual({});
    expect(getDefaultArts()).toEqual({});
    expect(JSON.parse(store.get(THEIR_ART_KEY)!)).toMatchObject({ [d.id]: alt });
  });

  it('does not follow yours with the same Leader', () => {
    chooseVersion('mine', ours, franky, alt, worn(base));
    expect(getDefaultArts()).toEqual({ [franky.id]: alt });
    expect(theirArt(ours, franky.id)).toEqual({ [franky.id]: base });
    // Nor once it has a version of its own.
    chooseVersion('theirs', ours, franky, alt);
    chooseVersion('mine', ours, franky, base, worn(alt));
    expect(theirArt(ours, franky.id)).toEqual({ [franky.id]: alt });
    expect(getDefaultArts()).toEqual({});
  });

  it('wears a deck’s own choices until a version is picked there', () => {
    const d = createDeck({ leader: franky.id, art: { [franky.id]: alt, x: 'x_p1' } });
    expect(theirArt(d.id, franky.id)).toEqual({ [franky.id]: alt, x: 'x_p1' });
    chooseVersion('theirs', d.id, franky, base);
    expect(theirArt(d.id, franky.id)).toEqual({ [franky.id]: base, x: 'x_p1' });
  });
});
