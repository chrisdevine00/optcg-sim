/** Which printing a press on Home chooses, and where the choice is kept (play/faceoff/Versions.tsx). */
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import type { SetFile } from '@optcg/cards';
import { getDefaultArts, setDefaultArt } from '../src/art/artChoice.tsx';
import { createDeck, resetDeckCache, savedDeck, savedDecks } from '../src/decks/store.ts';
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
    chooseVersion(d.id, franky, alt);
    expect(savedDeck(d.id)).toEqual({ ...d, art: { ...d.art, [franky.id]: alt } });
    expect(savedDecks()).toHaveLength(1);
    expect(getDefaultArts()).toEqual({});
    // The first printing is a choice too: the deck keeps it whatever is used everywhere.
    chooseVersion(d.id, franky, base);
    expect(savedDeck(d.id)!.art[franky.id]).toBe(base);
  });

  it('is used everywhere for a list of ours, and its first printing takes that back', () => {
    chooseVersion('training:franky-base', franky, alt);
    expect(getDefaultArts()).toEqual({ [franky.id]: alt });
    chooseVersion('training:franky-base', franky, base);
    expect(getDefaultArts()).toEqual({});
  });
});
