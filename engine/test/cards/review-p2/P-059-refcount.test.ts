/**
 * Review m6b-P2: P-059 The World's Continuation and the `refCount` hazard.
 *
 * A Character that leaves the field gets a new instance id (CR 3-1-6, `moveCard`), and `refCount`
 * counts only the bound ids still in `s.cards` (engine/src/effects/eval.ts). So a name bound by a
 * `move` of Characters off the field counts 0 once they moved: the audit's shape for P-059 ("move
 * any number, bind, +2000 x refCount") would never give the bonus. The script binds with `select`,
 * moves, then reads `{ didCount }` of the move (owner, P.8, 2026-12-21: only the Characters actually
 * returned count). These tests pin the hazard and the script.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { dec, endCounter, game, hand, pick, PLAIN_BLUE, V } from '../helpers.ts';
import { char, counterWith, field } from '../helpers-st37.ts';

const ID = 'P-059';
const UTA = 'OP06-001';

/** The audit's shape: the move itself binds, the count is read after the move. */
const moveThenCount = {
  id: 'counter',
  kind: 'activate',
  when: 'counter',
  effect: [
    {
      do: {
        move: {
          what: { from: 'characters', owner: 'you', pick: { any: true }, bind: 'returned' },
          to: { zone: 'hand' },
        },
      },
    },
    {
      do: {
        power: {
          target: { from: 'leader', owner: 'you' },
          amount: { mul: [{ refCount: 'returned' }, 2000] },
          duration: 'battle',
        },
      },
    },
  ],
} as unknown as Ability;

describe('review P2: refCount after a move off the field (P-059)', () => {
  it('the hazard: a name bound by a move of Characters to the hand counts 0 after the move', () => {
    const h = counterWithPlanted();
    pick(h, [char(h, 'p1', V.c1), char(h, 'p1', V.c2)]);
    expect(hand(h, 'p1')).toEqual(expect.arrayContaining([V.c1, V.c2]));
    // Two Characters returned, but the bonus is +0: the bound ids no longer exist.
    expect(h.power(h.leader('p1'))).toBe(5000);
  });

  it('the script (select, move, then power by didCount) gives +2000 per returned Character', () => {
    const g = counterWith(ID, { leader: UTA, characters: [V.c1, V.c2, V.c3] });
    pick(g, [char(g, 'p1', V.c1), char(g, 'p1', V.c2)]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 4000);
    expect(field(g, 'p1')).toEqual([V.c3]);
  });

  it('returning the attacked Character ends the battle: no damage, the Character is in the hand (reading R12)', () => {
    const g = game(
      {
        leader: UTA,
        characters: [{ card: V.c1, rested: true }, V.c2],
        hand: [ID],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    const life = g.zone('p1', 'life').length;
    g.act({ type: 'attack', attacker: char(g, 'p2', V.c7), target: char(g, 'p1', V.c1) });
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });
    pick(g, [char(g, 'p1', V.c1)]);
    pick(g, [char(g, 'p1', V.c2)]);
    if (dec(g)?.kind === 'counter') endCounter(g);
    expect(hand(g, 'p1')).toContain(V.c1);
    expect(field(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p1', 'life')).toHaveLength(life);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });
});

/** A [Counter] of P-059 with the audit's shape planted instead of the script. */
function counterWithPlanted() {
  const g = game(
    {
      leader: UTA,
      characters: [V.c1, V.c2, V.c3],
      hand: [ID],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.state = withAbilities(g.state, ID, [moveThenCount]);
  g.act({ type: 'attack', attacker: char(g, 'p2', V.c7), target: g.leader('p1') });
  if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
  g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });
  return g;
}
