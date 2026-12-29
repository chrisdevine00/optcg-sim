/** The face-off's rules (play/faceoff/model.ts; design 2026-12-28). */
import { STARTER_DECKS } from '../src/decks/starter-data.ts';
import { describe, expect, it } from 'vitest';
import {
  archetypeKey,
  deckRows,
  deckWords,
  homeLine,
  kaido,
  matches,
  opening,
  opponentRows,
  starterRows,
  recordsAgainst,
  recordsWith,
  suggestOpponent,
} from '../src/play/faceoff/model.ts';
import {
  archetypeOf,
  deckById,
  DECKS,
  SAVED,
  TRAINING_DECKS,
  type DeckOption,
} from '../src/play/setup/decks.ts';
import type { GameMeta, GameSummary } from '../src/store/types.ts';

const FRANKY = 'training:franky-base';
const home = { deck: FRANKY, opponent: null, tier: 'pirate' as const };
let n = 0;
const game = (m: Partial<GameMeta>): GameSummary => ({
  id: `g${++n}`,
  meta: {
    result: 'won',
    me: 'p1',
    myLeader: 'Franky',
    opponentLeader: 'Kaido',
    tier: 'pirate',
    deckName: 'Franky',
    myDeck: FRANKY,
    turns: 8,
    endedAt: n,
    tags: [],
    versions: { engine: '', cards: '', scripts: '' },
    ...m,
  },
});
const mine: DeckOption = {
  id: 'saved:1',
  archetype: SAVED,
  leader: 'OP18-021',
  name: 'My first build',
  colors: [],
  source: 'Your deck',
  url: '',
  spec: { leader: 'OP18-021', main: [] },
};

describe('what it opens with', () => {
  it('is the remembered deck, no opponent picked, and the remembered level', () => {
    expect(opening({}, { ...home, tier: 'emperor' })).toEqual({
      myDeck: FRANKY,
      theirDeck: null,
      tier: 'emperor',
      hot: false,
    });
  });
  it('is the address first', () => {
    expect(
      opening(
        { myDeck: 'training:luffy-gp', theirDeck: 'OP17-039-rocks#1', opponent: 'rookie' },
        { ...home, opponent: kaido() },
      ),
    ).toEqual({
      myDeck: 'training:luffy-gp',
      theirDeck: 'OP17-039-rocks#1',
      tier: 'rookie',
      hot: false,
    });
  });
  it('falls back when a remembered deck or opponent is gone', () => {
    const o = opening({}, { ...home, deck: 'saved:gone', opponent: 'nope#1' });
    expect(o.myDeck).toBe(FRANKY);
    expect(o.theirDeck).toBeNull();
  });
  it('a link that starts by itself does not depend on this browser', () => {
    const o = opening({ start: true }, { ...home, opponent: 'OP17-039-rocks#1' });
    expect(o.theirDeck).toBe(kaido());
    expect(o.tier).toBe('warlord');
  });
  it('two on this device keeps the level for when the AI is back', () => {
    expect(opening({ opponent: 'hotseat' }, { ...home, tier: 'rookie' })).toMatchObject({
      hot: true,
      tier: 'rookie',
    });
  });
});

describe('the opponent nobody picked', () => {
  it('is a real deck, and moves on as games are played', () => {
    const first = suggestOpponent(FRANKY, []);
    expect(deckById(first)).toBeDefined();
    const played = game({ opponentArchetype: archetypeOf(first)! });
    expect(archetypeOf(suggestOpponent(FRANKY, [played]))).not.toBe(archetypeOf(first));
  });
  it('is Kaido for a deck with no matchup plan', () => {
    expect(suggestOpponent('OP17-039-rocks#1', [])).toBe(kaido());
    expect(deckById(kaido())?.leader).toBe('OP17-058');
  });
});

describe('the lists', () => {
  it('your decks: favorites in their order, then own, training, tournament; none twice', () => {
    const { favorites, rest } = deckRows([DECKS[3]!.id, 'saved:gone', FRANKY], [mine]);
    expect(favorites.map((r) => r.id)).toEqual([DECKS[3]!.id, FRANKY]);
    expect(rest[0]!.id).toBe('saved:1');
    expect(rest[1]!.id).toBe(TRAINING_DECKS.find((d) => d.id !== FRANKY)!.id);
    expect(rest.at(-1)!.id).toBe(DECKS.at(-1)!.id);
    const ids = [...favorites, ...rest].map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(1 + TRAINING_DECKS.length + DECKS.length);
  });
  it('opponents: tournament lists by share, then training, own and the tutorial decks', () => {
    const rows = opponentRows([mine]).map((r) => r.id);
    expect(rows.slice(-3)).toEqual(['saved:1', 'tutorial:st21', 'tutorial:st22']);
    expect(rows[DECKS.length]).toBe(TRAINING_DECKS[0]!.id);
    expect(rows).toHaveLength(DECKS.length + TRAINING_DECKS.length + 3);
  });
  it('starter decks are a group of their own, and a favorite one is not listed twice', () => {
    const { favorites, rest, starters } = deckRows(['starter:st15'], [mine], STARTER_DECKS);
    expect(favorites.map((r) => r.id)).toEqual(['starter:st15']);
    expect(rest.some((r) => r.id.startsWith('starter:'))).toBe(false);
    expect(starters).toHaveLength(STARTER_DECKS.length - 1);
    const all = starterRows(STARTER_DECKS);
    for (const s of ['st-15', 'ST15', 'red newgate', 'starter 15'])
      expect(all.filter((x) => matches(x, s)).map((x) => x.id)).toContain('starter:st15');
  });
  it('a starter deck is its Leader, then its number, product and color', () => {
    const words = (id: string) => deckWords(STARTER_DECKS.find((d) => d.id === id)!);
    expect(words('starter:st01')).toEqual({
      name: 'Luffy',
      build: 'ST-01 · Straw Hat Crew · Red',
    });
    expect(words('starter:st15').build).toBe('ST-15 · RED Edward.Newgate');
    expect(words('starter:st10-ST10-001').name).toBe('Trafalgar Law');
    expect(words('starter:st36').name).toBe('Eustass "Captain" Kid');
    expect(words('starter:st38').name).toBe('Mr.0 (Crocodile)');
  });
  it('search reads the Leader, the build and the card number, every word of it', () => {
    const r = opponentRows([mine]);
    const find = (s: string) => r.filter((x) => matches(x, s));
    expect(find('  ')).toHaveLength(r.length);
    expect(find('zzz')).toHaveLength(0);
    expect(find('OP17-058').length).toBeGreaterThan(0);
    expect(find('kaido').some((x) => x.deck.leader === 'OP17-058')).toBe(true);
    expect(find('franky first').map((x) => x.id)).toEqual(['saved:1']);
  });
  it('a deck is its Leader, then its build', () => {
    expect(deckWords(deckById(FRANKY)!)).toEqual({ name: 'Franky', build: 'Standard' });
    expect(deckWords(mine)).toEqual({ name: 'Franky', build: 'My first build' });
    expect(deckWords({ ...mine, leader: 'XX01-001' })).toEqual({
      name: 'My first build',
      build: '',
    });
    expect(deckWords(deckById('tutorial:st21')!)).toEqual({
      name: 'Luffy',
      build: 'Tutorial deck ST-21',
    });
  });
});

describe('records', () => {
  const games = [
    game({ opponentArchetype: 'a' }),
    game({ result: 'lost' }),
    game({ result: 'lost', opponentArchetype: 'a', myDeck: 'saved:1' }),
    game({ tags: ['Rewound'], opponentArchetype: 'a' }),
    game({ tags: ['From review'], opponentArchetype: 'a' }),
    game({ mode: 'friend', opponentArchetype: 'a' }),
  ];
  it('with a deck: every opponent, only finished games against the AI', () => {
    expect(recordsWith(games).get(FRANKY)).toEqual({ won: 1, lost: 1, drawn: 0 });
  });
  it('against an archetype: with any deck', () => {
    expect(recordsAgainst(games).get('a')).toEqual({ won: 1, lost: 1, drawn: 0 });
  });
  it('are kept by archetype: own and tutorial decks have none', () => {
    expect(archetypeKey(FRANKY)).toBe('OP18-021-franky');
    expect(archetypeKey('OP17-039-rocks#2')).toBe('OP17-039-rocks');
    expect(archetypeKey('tutorial:st21')).toBeUndefined();
    expect(archetypeKey('saved:1')).toBeUndefined();
  });
});

describe('the line at the bottom left', () => {
  const g = game({ result: 'lost', opponentLeader: 'Linlin' });
  it('is the tutorial that was left, before anything else', () => {
    expect(homeLine({ step: 3, of: 8 }, null, false)?.link).toEqual({
      to: '/tutorial',
      label: 'Continue the tutorial, step 4 of 8',
    });
  });
  it('is the last game', () => {
    expect(homeLine(null, [g], false)).toEqual({
      text: 'Last game: lost to Linlin',
      link: { to: `/reviews/${g.id}`, label: 'Review it' },
    });
  });
  it('is "Learn the game" with no games, and nothing once the tutorial is done', () => {
    expect(homeLine(null, [], false)?.link.label).toBe('Learn the game');
    expect(homeLine(null, [], true)).toBeNull();
    expect(homeLine(null, null, false)).toBeNull();
  });
});
