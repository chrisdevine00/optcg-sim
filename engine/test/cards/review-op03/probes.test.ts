/**
 * Review m6b-OP-03 probes (docs/reviews/m6b-OP-03.md): the five open items and the wave against the
 * hidden-information and rule-processing paths. Each test states the reading the review settled on;
 * none changes a script.
 */
import { describe, expect, it } from 'vitest';
import { project } from '../../../src/index.ts';
import { internals } from '../../../src/testing.ts';
import type { State } from '../../../src/state.ts';
import {
  accept,
  dec,
  expectDecision,
  game,
  hand,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  pick,
  play,
  times,
  trash,
  V,
} from '../helpers.ts';

type G = ReturnType<typeof game>;
const NAMI = 'OP03-040';
const BELLMERE = 'OP03-051';
const ISSHO = 'OP03-078';
const HELMEPPO = 'OP03-091';
const TEMPEST = 'OP03-096';
const LUFFY = 'OP03-070';
const ACE = 'OP03-001';
const EVENT = 'OP03-056';

const attackLeader = (g: G, attacker: string | null) => {
  g.act({
    type: 'attack',
    attacker: attacker ? g.find('p1', 'characters', attacker) : g.leader('p1'),
    target: g.leader('p2'),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};

describe('review OP-03: OP03-078 Issho, the face-down pick (QA-OP03 Q33, Q34)', () => {
  const H6 = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6];

  it('no decision; 2 cards are trashed, picked uniformly with the seeded RNG (not always the last two)', () => {
    const pairs = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const g = game(
        { leader: PLAIN_BLUE, hand: [ISSHO], costArea: { active: 10, rested: 0 } },
        { leader: PLAIN_BLUE, hand: H6 },
        { seed },
      );
      play(g, ISSHO);
      expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
      const t = trash(g, 'p2').sort();
      expect(t).toHaveLength(2);
      pairs.add(t.join('+'));
    }
    // 15 possible pairs; a fixed pick (the last two) would give 1.
    expect(pairs.size).toBeGreaterThanOrEqual(8);
  });

  it('the same seed gives the same pick (replayable)', () => {
    const run = () => {
      const g = game(
        { leader: PLAIN_BLUE, hand: [ISSHO], costArea: { active: 10, rested: 0 } },
        { leader: PLAIN_BLUE, hand: H6 },
        { seed: 7 },
      );
      play(g, ISSHO);
      return trash(g, 'p2').sort();
    };
    expect(run()).toEqual(run());
  });
});

describe('review OP-03: G1 damageDealt and hidden information', () => {
  it("while Nami's watcher waits on p1, p1's view does not depend on the Life card being checked", () => {
    const g = game(
      { leader: { card: NAMI, don: 1 }, deck: times(10, V.c1) },
      { leader: PLAIN_BLUE, life: [V.c5, V.c2, V.c2], deck: times(5, V.c3) },
    );
    attackLeader(g, null);
    expectDecision(g, 'optional', 'p1');
    const s = internals(g.state) as State;
    const top = s.players.p2.life[0]!;
    const deck0 = s.players.p2.deck[0]!;
    expect(s.cards[top]!.card).toBe(V.c5);
    // Swap the checked Life card with a deck card of the same owner: p1 must not tell them apart.
    const swapped = structuredClone(s);
    swapped.cards[top] = { ...swapped.cards[top]!, card: s.cards[deck0]!.card };
    swapped.cards[deck0] = { ...swapped.cards[deck0]!, card: s.cards[top]!.card };
    const a = JSON.stringify(project(s as never, 'p1'));
    const b = JSON.stringify(project(swapped as never, 'p1'));
    expect(a).toBe(b);
  });

  it("G2 inside G1: Bell-mère's mill 7 empties a Nami deck mid-damage, and Nami wins before the [Trigger] decision", () => {
    const g = game(
      {
        leader: NAMI,
        characters: [{ card: BELLMERE, don: 1 }],
        deck: times(5, V.c1),
      },
      { leader: PLAIN_PURPLE, life: [V.c1, V.c1, V.c1] },
    );
    attackLeader(g, BELLMERE);
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(0);
    const r = (internals(g.state) as State).result;
    expect(r).toMatchObject({ winner: 'p1', reason: 'deck out (rule)' });
  });

  it('control: the same mill with another Leader loses the game', () => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        characters: [{ card: BELLMERE, don: 1 }],
        deck: times(5, V.c1),
      },
      { leader: PLAIN_PURPLE, life: [V.c1, V.c1, V.c1] },
    );
    attackLeader(g, BELLMERE);
    accept(g);
    const r = (internals(g.state) as State).result;
    expect(r).toMatchObject({ winner: 'p2', reason: 'deck out' });
  });
});

describe('review OP-03: G3 setCost with other cost readers', () => {
  it('Helmeppo sets a cost-4 vanilla to 0, then OP03-096 can K.O. it (a cost of 0)', () => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        hand: [HELMEPPO, TEMPEST],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c4] },
    );
    play(g, HELMEPPO);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(0);
    play(g, TEMPEST);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(trash(g, 'p2')).toContain(V.c4);
  });
});

describe('review OP-03: OP03-070 Luffy, "DON!! −1 ... You may trash ...:" is one cost (CR 8-3-1, 8-3-1-3)', () => {
  it('with no cost-5 Character card in hand, neither part is offered: no DON!! returned, no [Rush]', () => {
    const g = game(
      { leader: PLAIN_BLUE, hand: [LUFFY, V.c4], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, LUFFY);
    // The yes/no is still shown (the hand is hidden), but "yes" is not legal: the whole cost,
    // DON!! −1 included, cannot be paid (CR 8-3-1-3).
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    g.act({ type: 'optional', accept: false });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(hand(g, 'p1')).toEqual([V.c4]);
    const legal = g.legal();
    expect(
      legal.some((a) => a.type === 'attack' && a.attacker === g.find('p1', 'characters', LUFFY)),
    ).toBe(false);
  });
});

describe('review OP-03: OP03-001 Ace, "when attacked" before the Block Step (QA-OP17 OP17-040, CR 10-2-16-1)', () => {
  it('the defender is asked before the block decision, even with a Blocker ready', () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { leader: ACE, hand: [EVENT], characters: ['OP03-010'] },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c7),
      target: g.leader('p2'),
    });
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', EVENT)]);
    expectDecision(g, 'block', 'p2');
  });
});
