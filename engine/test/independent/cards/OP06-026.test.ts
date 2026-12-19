/**
 * OP06-026 Koushirou (Green Character, cost 3, 0 power, Counter +1000, Slash, {Frost Moon Village}).
 * Text: "[On Play] Set up to 1 of your "Slash" attribute Characters with a cost of 4 or less as active.
 * Then, you cannot attack a Leader during this turn."
 * Official Q&A: Q13 the [On Play] may be used after having attacked the opponent's Leader this turn.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  C,
  drive,
  endTurn,
  mayAttack,
  mine,
  noDefence,
  offeredIds,
  SL,
  zone,
} from './helpers-op06-ind-g5.ts';

const KOU = 'OP06-026';

function play(g: ReturnType<typeof mine>) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', KOU) });
}

/** p1: Koushirou in hand, rested Slash Characters of cost 4 and 5, a rested non-Slash. */
function game() {
  return mine(
    {
      hand: [KOU],
      characters: [
        { card: SL.c4, rested: true },
        { card: SL.c5, rested: true },
        { card: C.gordon, rested: true },
      ],
    },
    { characters: [C.c2, { card: C.c1, rested: true }] },
  );
}

describe('OP06-026 Koushirou: set a cheap Slash Character active, then no attacking a Leader this turn', () => {
  it('sets a rested Slash Character with a cost of 4 or less as active', () => {
    const g = game();
    const jil = g.find('p1', 'characters', SL.c4);
    play(g);
    drive(g, 'p1', { picks: [[jil]] });
    expect(g.card(jil).rested).toBe(false);
  });

  it('offers only Slash Characters with a cost of 4 or less (not cost 5, not non-Slash)', () => {
    const g = game();
    play(g);
    const offered = offeredIds(g);
    expect(offered).toContain(SL.c4);
    expect(offered).not.toContain(SL.c5);
    expect(offered).not.toContain(C.gordon);
  });

  it('does not set active a Slash Character with a cost of 5 even if it is the only one rested', () => {
    const g = game();
    play(g);
    drive(g, 'p1', { picks: [[]] });
    expect(g.card(g.find('p1', 'characters', SL.c5)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', C.gordon)).rested).toBe(true);
  });

  it('"up to 1": choosing nothing sets nothing active, and the attack restriction still applies', () => {
    const g = game();
    const jil = g.find('p1', 'characters', SL.c4);
    play(g);
    drive(g, 'p1', { picks: [[]] });
    expect(g.card(jil).rested).toBe(true);
    // Gordon is active? no, rested. Use the Leader: it may not attack the Leader.
    expect(mayAttack(g, g.leader('p1'), g.leader('p2'))).toBe(false);
  });

  it('your Leader cannot attack the opponent Leader afterwards', () => {
    const g = game();
    play(g);
    drive(g, 'p1', { picks: [[g.find('p1', 'characters', SL.c4)]] });
    expect(mayAttack(g, g.leader('p1'), g.leader('p2'))).toBe(false);
  });

  it('a Character just set active (ready since last turn) cannot attack the Leader but can attack a rested Character', () => {
    const g = game();
    const jil = g.find('p1', 'characters', SL.c4);
    play(g);
    drive(g, 'p1', { picks: [[jil]] });
    expect(mayAttack(g, jil, g.leader('p2'))).toBe(false);
    expect(mayAttack(g, jil, g.find('p2', 'characters', C.c1))).toBe(true);
  });

  it('the restriction ends with the turn: next turn the Leader can attack the Leader again', () => {
    const g = game();
    play(g);
    drive(g, 'p1', { picks: [[]] });
    endTurn(g);
    expect(g.decider).toBe('p2');
    // The restriction is on you only: the opponent may attack our Leader on their turn.
    expect(mayAttack(g, g.find('p2', 'characters', C.c2), g.leader('p1'))).toBe(true);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(mayAttack(g, g.leader('p1'), g.leader('p2'))).toBe(true);
  });

  it('Q13: having already attacked the opponent Leader this turn does not stop the [On Play]', () => {
    const g = mine({ hand: [KOU], characters: [C.c2, { card: SL.c4, rested: true }] }, {});
    attack(g, g.leader('p1'), g.leader('p2'));
    noDefence(g);
    expect(g.decider).toBe('p1');
    const jil = g.find('p1', 'characters', SL.c4);
    play(g);
    drive(g, 'p1', { picks: [[jil]] });
    expect(g.card(jil).rested).toBe(false);
    expect(mayAttack(g, g.find('p1', 'characters', C.c2), g.leader('p2'))).toBe(false);
    expect(zone(g, 'p1', 'hand')).toEqual([]);
  });

  it('the restriction applies to a Character that was already active before it resolved', () => {
    const g = mine({ hand: [KOU], characters: [C.c2] }, {});
    const sai = g.find('p1', 'characters', C.c2);
    expect(mayAttack(g, sai, g.leader('p2'))).toBe(true);
    play(g);
    drive(g, 'p1', { picks: [[]] });
    expect(mayAttack(g, sai, g.leader('p2'))).toBe(false);
  });

  it('only Leaders are barred: an active Character can still attack a rested opposing Character', () => {
    const g = mine(
      { hand: [KOU], characters: [C.c2] },
      { characters: [{ card: C.c1, rested: true }] },
    );
    play(g);
    drive(g, 'p1', { picks: [[]] });
    expect(mayAttack(g, g.find('p1', 'characters', C.c2), g.find('p2', 'characters', C.c1))).toBe(
      true,
    );
  });
});
