/** What the home screen remembers (decks/homeDeck.ts) and the favorites (decks/favorites.ts). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let data: Map<string, string>;
let blocked = false;
const load = async () => ({
  home: await import('../src/decks/homeDeck.ts'),
  fav: await import('../src/decks/favorites.ts'),
});

beforeEach(() => {
  vi.resetModules();
  data = new Map();
  blocked = false;
  vi.stubGlobal('window', {
    addEventListener: () => undefined,
    localStorage: {
      getItem: (k: string) => {
        if (blocked) throw new Error('blocked');
        return data.get(k) ?? null;
      },
      setItem: (k: string, v: string) => {
        if (blocked) throw new Error('blocked');
        data.set(k, v);
      },
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('what the home screen opens with', () => {
  it('is the built-in deck, no picked opponent, Pirate, on a new device', async () => {
    const { home } = await load();
    expect(home.getHome()).toEqual({
      deck: 'training:franky-base',
      opponent: null,
      tier: 'pirate',
    });
  });

  it('starts from the main deck of before', async () => {
    data.set('optcg.mainDeck.v1', 'OP17-039-rocks#1');
    const { home } = await load();
    expect(home.getHome().deck).toBe('OP17-039-rocks#1');
  });

  it('keeps each pick, and a pick of one thing leaves the others', async () => {
    const { home } = await load();
    home.pickDeck('training:luffy-gp');
    home.pickOpponent('OP17-039-rocks#1');
    home.pickTier('emperor');
    vi.resetModules();
    const again = await load();
    expect(again.home.getHome()).toEqual({
      deck: 'training:luffy-gp',
      opponent: 'OP17-039-rocks#1',
      tier: 'emperor',
    });
  });

  it('reads junk as nothing stored', async () => {
    for (const junk of ['{', '7', 'null', '[]', '{"deck":3,"opponent":{},"tier":"king"}']) {
      vi.resetModules();
      data.set('optcg.home.v1', junk);
      const { home } = await load();
      expect(home.getHome(), junk).toEqual({
        deck: 'training:franky-base',
        opponent: null,
        tier: 'pirate',
      });
    }
  });

  it('works for the page when storage is blocked', async () => {
    blocked = true;
    const { home, fav } = await load();
    home.pickDeck('training:luffy-gp');
    fav.toggleFavorite('training:luffy-gp');
    expect(home.getHome().deck).toBe('training:luffy-gp');
    expect(fav.getFavorites()).toContain('training:luffy-gp');
  });
});

describe('favorites', () => {
  it('start with the main deck of before, the built-in one included', async () => {
    expect((await load()).fav.getFavorites()).toEqual(['training:franky-base']);
    vi.resetModules();
    data.set('optcg.mainDeck.v1', 'OP17-039-rocks#1');
    expect((await load()).fav.getFavorites()).toEqual(['OP17-039-rocks#1']);
  });

  it('are listed oldest first, and a second press takes one away', async () => {
    const { fav } = await load();
    fav.toggleFavorite('a');
    fav.toggleFavorite('b');
    expect(fav.getFavorites()).toEqual(['training:franky-base', 'a', 'b']);
    fav.toggleFavorite('a');
    expect(fav.getFavorites()).toEqual(['training:franky-base', 'b']);
  });

  it('stay empty once the first one is taken away', async () => {
    const { fav } = await load();
    fav.toggleFavorite('training:franky-base');
    vi.resetModules();
    expect((await load()).fav.getFavorites()).toEqual([]);
  });

  it('do not follow a later change of deck', async () => {
    const { home, fav } = await load();
    home.pickDeck('training:luffy-gp');
    expect(fav.getFavorites()).toEqual(['training:franky-base']);
  });

  it('read junk as nothing stored, and drop what is not an id', async () => {
    data.set('optcg.favorites.v1', '{"a":1}');
    expect((await load()).fav.getFavorites()).toEqual(['training:franky-base']);
    vi.resetModules();
    data.set('optcg.favorites.v1', '["a",3,"a",null,"b"]');
    expect((await load()).fav.getFavorites()).toEqual(['a', 'b']);
  });
});
