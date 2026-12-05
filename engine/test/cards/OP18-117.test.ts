/**
 * OP18-117 Buster Call, from its own script on the real card (OP-18 wave G7: a search of the whole
 * deck as the source of a `play`, then a shuffle; docs/research/m6b-audit/OP-18.md, Q8). The search
 * shows the controller the cards that match and nobody else, the names chosen are all different,
 * both players' Characters are trashed, and the deck is shuffled afterwards. The validator's side
 * of the gap is in `m6b-op18/g7.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import { project as projectView, type PlayerId, type ProjectedView } from '@optcg/engine';
import {
  accept,
  dec,
  decline,
  expectDecision,
  game,
  pick,
  PLAIN_BLUE,
  times,
  V,
} from './helpers.ts';

const project = (state: Parameters<typeof projectView>[0], p: PlayerId) =>
  projectView(state, p) as ProjectedView;

const SPANDAM = 'OP18-079';
const BUSTER_CALL = 'OP18-117';
const KALIFA = 'OP18-100';
const VA = {
  ONIGUMO: 'OP18-098',
  STRAWBERRY: 'OP18-104',
  DOBERMAN: 'OP18-106',
  MOMONGA: 'OP18-111',
  YAMAKAJI: 'OP18-112',
} as const;

/** Spandam at 10 DON!! with Buster Call in hand; three Vice Admirals in the deck, two in the trash. */
const board = (over: { leader?: string; deck?: string[]; trash?: string[] } = {}) =>
  game(
    {
      leader: over.leader ?? SPANDAM,
      hand: [BUSTER_CALL],
      life: [V.c1, V.c2, V.c3],
      characters: [KALIFA],
      deck: over.deck ?? [
        V.c1,
        VA.ONIGUMO,
        V.c2,
        VA.STRAWBERRY,
        VA.ONIGUMO,
        V.c3,
        VA.DOBERMAN,
        V.c4,
      ],
      trash: over.trash ?? [VA.MOMONGA, VA.YAMAKAJI],
      costArea: { active: 10, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [V.c4, V.c5], life: times(2, V.c1) },
  );

const names = (g: ReturnType<typeof game>, p: 'p1' | 'p2', zone: 'characters' | 'trash' | 'deck') =>
  g.zone(p, zone).map((c) => c.card);

function cast(g: ReturnType<typeof game>): void {
  g.act({ type: 'playCard', card: g.find('p1', 'hand', BUSTER_CALL) });
}

describe('OP18-117 Buster Call', () => {
  it('trashes the Life and every Character, plays five Vice Admirals from deck and trash, shuffles', () => {
    const g = board();
    cast(g);
    accept(g); // "You may trash all of your Life cards"
    expect(g.zone('p1', 'life')).toEqual([]);
    expect(names(g, 'p1', 'characters')).toEqual([]);
    expect(names(g, 'p2', 'characters')).toEqual([]);

    // The search: the Vice Admirals in the deck are shown to the controller, and to nobody else.
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(5);
    const mine = project(g.state, 'p1');
    const theirs = project(g.state, 'p2');
    expect(mine.looking.map((c) => c.card).sort()).toEqual(
      [VA.ONIGUMO, VA.ONIGUMO, VA.STRAWBERRY, VA.DOBERMAN].sort(),
    );
    expect(theirs.looking).toEqual([]);
    // The opponent's view names no card of the deck: every deck card is still face-down to them.
    expect(theirs.zones.p1.deck.every((c) => c.card === null)).toBe(true);
    // The controller's own deck stays face-down in place: only the looked-at copies are named.
    expect(mine.zones.p1.deck.every((c) => c.card === null)).toBe(true);

    const fromDeck = (card: string, nth = 0) => g.find('p1', 'deck', card, nth);
    const fromTrash = (card: string) => g.find('p1', 'trash', card);
    const before = g.zone('p1', 'deck').length;
    pick(g, [
      fromDeck(VA.ONIGUMO),
      fromDeck(VA.STRAWBERRY),
      fromDeck(VA.DOBERMAN),
      fromTrash(VA.MOMONGA),
      fromTrash(VA.YAMAKAJI),
    ]);
    expect(names(g, 'p1', 'characters').sort()).toEqual(Object.values(VA).sort());
    expect(g.zone('p1', 'deck')).toHaveLength(before - 3);
    // Kalifa was trashed, not K.O.'d; the two Vice Admirals left the trash.
    expect(names(g, 'p1', 'trash')).toContain(KALIFA);
    expect(names(g, 'p1', 'trash')).not.toContain(VA.MOMONGA);
    expect(g.events.some((e) => e.type === 'Shuffled' && e.player === 'p1')).toBe(true);
    expect(g.events.some((e) => e.type === 'KO')).toBe(false);
    // Nothing is being looked at once the choice is made.
    expect(project(g.state, 'p1').looking).toEqual([]);
    expectDecision(g, 'main', 'p1');
    // Momonga has [Rush]: it can attack on the turn it was played. The others cannot.
    const attackers = new Set(
      project(g.state, 'p1')
        .actions.filter((a) => a.type === 'attack')
        .map((a) => (a.type === 'attack' ? a.attacker : '')),
    );
    const handleOf = (card: string) =>
      project(g.state, 'p1').zones.p1.characters.find((c) => c.card === card)!.handle;
    expect(attackers.has(handleOf(VA.MOMONGA))).toBe(true);
    expect(attackers.has(handleOf(VA.DOBERMAN))).toBe(false);
  });

  it('different card names: the second Onigumo cannot be chosen after the first', () => {
    const g = board();
    cast(g);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    const first = g.find('p1', 'deck', VA.ONIGUMO, 0);
    const second = g.find('p1', 'deck', VA.ONIGUMO, 1);
    g.act({ type: 'pick', choice: first });
    const offered = g.legal().flatMap((a) => (a.type === 'pick' ? [a.choice] : []));
    expect(offered).not.toContain(second);
    expect(offered).toContain(g.find('p1', 'deck', VA.STRAWBERRY));
  });

  it('with no Vice Admiral anywhere the deck is still shuffled', () => {
    const g = board({ deck: [V.c1, V.c2, V.c3, V.c4], trash: [] });
    cast(g);
    accept(g);
    // A search of a hidden zone is asked even when nothing matches (CR 8-4-4-2 reading).
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(names(g, 'p1', 'characters')).toEqual([]);
    expect(names(g, 'p2', 'characters')).toEqual([]);
    expect(g.events.some((e) => e.type === 'Shuffled' && e.player === 'p1')).toBe(true);
  });

  it('a Leader that is not Spandam: the Life is trashed and nothing else happens', () => {
    const g = board({ leader: 'ST22-001' });
    cast(g);
    accept(g);
    expect(g.zone('p1', 'life')).toEqual([]);
    expect(names(g, 'p1', 'characters')).toEqual([KALIFA]);
    expect(names(g, 'p2', 'characters')).toEqual([V.c4, V.c5]);
    expect(g.events.some((e) => e.type === 'Shuffled')).toBe(false);
    expectDecision(g, 'main', 'p1');
  });

  it('declining the cost: the Life stays and the effect does not happen', () => {
    const g = board();
    cast(g);
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(names(g, 'p1', 'characters')).toEqual([KALIFA]);
    expect(names(g, 'p2', 'characters')).toEqual([V.c4, V.c5]);
  });
});
