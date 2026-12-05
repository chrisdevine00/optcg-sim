/**
 * The owner's training decks (decks/training.ts) and the Train page's model (train/model.ts).
 * Every list must be a deck the app can really play: 50 cards, legal in Standard today, every
 * card fully automated, every card number real.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SCRIPTED_IDS, automation, playsFully, type Card } from '@optcg/cards';
import { deckIssues } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { TRAINING_DECKS, trainingDeck, trainingSpec } from '../src/decks/training.ts';
import { TRAINING_DECKS as OPTIONS, deckById } from '../src/play/setup/decks.ts';
import type { GameMeta } from '../src/store/types.ts';
import {
  hardFirst,
  nextUp,
  opponents,
  planCardsNotInList,
  playHref,
  recordWords,
  records,
  total,
} from '../src/train/model.ts';

const dir = fileURLToPath(new URL('../../cards/data/sets/', import.meta.url));
const cards = new Map<string, Card>();
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(dir + f, 'utf8')) as { cards: Card[] }).cards)
    cards.set(c.id, c);
const lookup = (id: string) => cards.get(id);

describe('training decks', () => {
  it('are the owner’s lists: five Franky (one a test list of 2026-12-05), one Luffy Green/Purple', () => {
    expect(TRAINING_DECKS.map((d) => [d.id, d.leader])).toEqual([
      ['training:franky-base', 'OP18-021'],
      ['training:franky-trigger', 'OP18-021'],
      ['training:franky-gp', 'OP18-021'],
      ['training:franky-gp-pudding', 'OP18-021'],
      ['training:franky-budget', 'OP18-021'],
      ['training:luffy-gp', 'EB02-010'],
    ]);
  });

  it.each(TRAINING_DECKS.map((d) => [d.id, d] as const))(
    '%s is 50 cards, legal in Standard, and every card plays fully',
    (_id, d) => {
      const spec = trainingSpec(d);
      expect(spec.main).toHaveLength(50);
      expect(deckIssues(spec, lookup, 'standard')).toEqual([]);
      const ids = [...new Set([spec.leader, ...spec.main])];
      expect(ids.filter((id) => !lookup(id))).toEqual([]);
      expect(ids.filter((id) => !playsFully(automation(lookup(id)!, SCRIPTED_IDS)))).toEqual([]);
      // No card number is listed twice (a second line would hide a fifth copy from a reader).
      expect(new Set(d.main.map(([, id]) => id)).size).toBe(d.main.length);
    },
  );

  it('differ as described: the swaps between the Franky lists', () => {
    const count = (id: string, card: string) =>
      trainingSpec(trainingDeck(id)!).main.filter((c) => c === card).length;
    // GP crossover: 2 Law out for 2 Nami PRB02-012, 2 Zambai out for 2 Sanji.
    expect(count('training:franky-base', 'OP09-069')).toBe(2);
    expect(count('training:franky-gp', 'OP09-069')).toBe(0);
    expect(count('training:franky-gp', 'PRB02-012')).toBe(2);
    expect(count('training:franky-base', 'OP18-066')).toBe(3);
    expect(count('training:franky-gp', 'OP18-066')).toBe(1);
    expect(count('training:franky-gp', 'OP07-064')).toBe(2);
    // The Pudding test: the last Zambai becomes Sanji & Pudding.
    expect(count('training:franky-gp-pudding', 'OP18-066')).toBe(0);
    expect(count('training:franky-gp-pudding', 'EB02-035')).toBe(1);
    // Budget: no OP18-118; 2 Luffy EB02-061, a 3rd Sanji and a 3rd Robin.
    expect(count('training:franky-budget', 'OP18-118')).toBe(0);
    expect(count('training:franky-budget', 'EB02-061')).toBe(2);
    expect(count('training:franky-budget', 'OP07-064')).toBe(3);
    expect(count('training:franky-budget', 'OP18-031')).toBe(3);
  });

  it('are playable deck options: Setup and /play?p1= resolve them', () => {
    expect(OPTIONS).toHaveLength(6);
    for (const d of TRAINING_DECKS) {
      const o = deckById(d.id)!;
      expect(o.archetype).toBe('training');
      expect(o.spec.main).toHaveLength(50);
      expect(o.colors).toEqual(['Green', 'Purple']);
    }
  });
});

const game = (over: Partial<GameMeta>): { meta: GameMeta } => ({
  meta: {
    result: 'won',
    me: 'p1',
    myLeader: 'Franky',
    opponentLeader: 'Rocks.D.Xebec',
    tier: 'pirate',
    deckName: 'Franky · Sanji Blocker tech',
    myDeck: 'training:franky-gp',
    opponentArchetype: 'OP17-039-rocks',
    turns: 9,
    endedAt: 1,
    tags: [],
    versions: { engine: '', cards: '', scripts: '' },
    ...over,
  },
});

describe('the Train page model', () => {
  const deck = trainingDeck('training:franky-gp')!;
  const opps = opponents(deck);

  it('lists every meta archetype, biggest share first, and marks the mirror', () => {
    expect(opps[0]!.archetypeId).toBe('OP17-039-rocks');
    for (let i = 1; i < opps.length; i++)
      expect(opps[i - 1]!.share).toBeGreaterThanOrEqual(opps[i]!.share);
    expect(opps.filter((o) => o.mirror).map((o) => o.archetypeId)).toEqual(['OP18-021-franky']);
    expect(opps.length).toBeGreaterThanOrEqual(14);
  });

  it('counts a record per opponent for this deck only, leaving out rewound games', () => {
    const games = [
      game({}),
      game({ result: 'lost' }),
      game({ result: 'won', opponentArchetype: 'OP13-004-sabo' }),
      game({ result: 'draw', opponentArchetype: 'OP13-004-sabo' }),
      game({ tags: ['Rewound'] }), // not counted
      game({ myDeck: 'training:franky-base' }), // another list
      game({ myDeck: undefined }), // a game from before decks were recorded
      game({ opponentArchetype: undefined }), // against a saved deck
    ];
    const recs = records(games, deck.id);
    expect(recs.get('OP17-039-rocks')).toEqual({ won: 1, lost: 1, drawn: 0 });
    expect(recs.get('OP13-004-sabo')).toEqual({ won: 1, lost: 0, drawn: 1 });
    expect(total(recs)).toEqual({ won: 2, lost: 1, drawn: 1 });
    expect(recordWords(recs.get('OP13-004-sabo'))).toBe('1 won, 0 lost, 1 drawn');
    expect(recordWords(undefined)).toBe('Not played yet');
  });

  it('"Play next" is the least-played opponent: a hard matchup first, then the biggest share', () => {
    expect(nextUp(opps, new Map())!.archetypeId).toBe('OP17-039-rocks');
    // Rocks played once: the next hard matchup, though it has no guide.
    const recs = records([game({})], deck.id);
    expect(nextUp(opps, recs)!.archetypeId).toBe('OP18-079-spandam');
    expect(nextUp(opps, recs)!.hard).toBe(true);
    // With every hard matchup played once, the biggest guided share that is not.
    const more = records(
      [
        game({}),
        ...opps.filter((o) => o.hard).map((o) => game({ opponentArchetype: o.archetypeId })),
      ],
      deck.id,
    );
    expect(nextUp(opps, more)!.archetypeId).toBe('OP13-004-sabo');
    expect(nextUp(opps, more)!.pending).toBe(false);
  });

  it('hard matchups are listed first, in the order to learn them; the rest keep their order', () => {
    const first = hardFirst(deck, opps);
    const hard = first.filter((o) => o.hard).map((o) => o.leaderId);
    expect(first.slice(0, hard.length).map((o) => o.leaderId)).toEqual(hard);
    expect(hard.slice(0, 2)).toEqual(['OP17-039', 'OP18-079']);
    const rest = first.slice(hard.length);
    for (let i = 1; i < rest.length; i++)
      expect(rest[i - 1]!.share).toBeGreaterThanOrEqual(rest[i]!.share);
    // A deck with no hard matchups written keeps the order it had.
    const luffy = trainingDeck('training:luffy-gp')!;
    expect(hardFirst(luffy, opponents(luffy))).toEqual(opponents(luffy));
  });

  it('the Play link starts this deck against the opponent, rotating through their lists', () => {
    const rocks = opps[0]!;
    expect(playHref(deck, rocks, 'pirate', 0)).toBe(
      '/play?p1=training%3Afranky-gp&p2=OP17-039-rocks%231&opp=pirate&start=1',
    );
    expect(playHref(deck, rocks, 'warlord', 1)).toContain('p2=OP17-039-rocks%232&opp=warlord');
    expect(playHref(deck, rocks, 'pirate', rocks.lists)).toContain('rocks%231');
  });

  it('names the cards a plan leans on that this list cut', () => {
    // Shanks OP17-022 and Pudding OP08-067 are in Franky's tournament lists, not in this one;
    // OP18-034 is in both; OP17-065 is the opponent's card.
    expect(
      planCardsNotInList(
        'Shanks OP17-022 rests all; Pudding OP08-067; OP18-034; Queen OP17-065',
        deck,
      ),
    ).toEqual(['OP17-022', 'OP08-067']);
  });
});
