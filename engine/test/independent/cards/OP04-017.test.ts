/**
 * OP04-017 Happiness Punch (Event, Red, cost 1, {Alabasta}/{Straw Hat Crew}).
 * "[Counter] Give up to 1 of your opponent's Leader or Character cards -2000 power during this
 * turn. Then, if your Leader is active, give up to 1 of your opponent's Leader or Character cards
 * -1000 power during this turn."
 * Q&A (QA-OP04): with my Leader active I may give 1 card a total of -3000 (Yes).
 * p2 attacks p1's Leader; p1 uses the Event in the Counter Step.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  attack,
  canCounterWith,
  choices,
  decision,
  kind,
  passBlock,
  SC,
  side,
  theirTurn,
  useCounter,
  don,
  hand,
} from './helpers-op04-ind-g1.ts';
import type { TestGame } from '../../fixtures/index.ts';

const PUNCH = 'OP04-017';

function game(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.luffy, SC.c1, { hand: [PUNCH], costArea: { active: 2, rested: 0 }, ...p1 }),
    side(SC.croc, SC.mohji, { characters: [SC.c3, SC.c4] }),
  );
  attack(g, g.find('p2', 'characters', SC.c3), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use the Event; answer its two target questions with `first` and `second` (null = nobody). */
function use(g: TestGame, first: string | null, second: string | null) {
  useCounter(g, g.find('p1', 'hand', PUNCH), g.leader('p1'));
  const answers = [first, second];
  for (let i = 0; i < 6 && kind(g) === 'choose'; i++) {
    const want = answers.shift() ?? null;
    if (want && choices(g).includes(want)) act(g, { type: 'pick', choice: want });
    else act(g, { type: 'done' });
  }
}
const attacker = (g: TestGame) => g.find('p2', 'characters', SC.c3);
const other = (g: TestGame) => g.find('p2', 'characters', SC.c4);

describe('OP04-017 Happiness Punch: [Counter] -2000, then with an active Leader another -1000', () => {
  it('Q&A: with my Leader active, one card can get -2000 and -1000 (5000 -> 2000)', () => {
    const g = game();
    use(g, attacker(g), attacker(g));
    expect(g.power(attacker(g))).toBe(2000);
  });

  it('the two parts may target different cards (-2000 on the attacker, -1000 on the other Character)', () => {
    const g = game();
    use(g, attacker(g), other(g));
    expect(g.power(attacker(g))).toBe(3000);
    expect(g.power(other(g))).toBe(5000);
  });

  it('the opposing Leader can be a target of either part', () => {
    const g = game();
    use(g, g.leader('p2'), attacker(g));
    expect(g.power(g.leader('p2'))).toBe(3000);
    expect(g.power(attacker(g))).toBe(4000);
  });

  it('my own cards are not offered as targets', () => {
    const g = game({ characters: [SC.c1] });
    useCounter(g, g.find('p1', 'hand', PUNCH), g.leader('p1'));
    const owners = new Set(choices(g).map((i) => g.card(i).owner));
    expect([...owners]).toEqual(['p2']);
  });

  it('"then, if your Leader is active": with a rested Leader only -2000 applies', () => {
    const g = game({ leader: { card: SC.luffy, rested: true } as never });
    use(g, attacker(g), attacker(g));
    expect(g.power(attacker(g))).toBe(3000);
  });

  it('"up to 1": choosing nobody for the first part still allows the -1000 part', () => {
    const g = game();
    use(g, null, attacker(g));
    expect(g.power(attacker(g))).toBe(4000);
  });

  it('"up to 1": choosing nobody at all leaves powers alone (the Event is still spent)', () => {
    const g = game();
    use(g, null, null);
    expect(g.power(attacker(g))).toBe(5000);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the reduction lasts the turn: after the battle the attacker is still reduced this turn', () => {
    const g = game();
    use(g, attacker(g), attacker(g));
    act(g, { type: 'endCounter' });
    expect(g.power(attacker(g))).toBe(2000);
    expect(decision(g)?.kind).toBe('main'); // the attack (2000) failed against the 5000 Leader
    expect(g.zone('p1', 'life')).toHaveLength(4);
  });

  it('cost 1: with no active DON!! it cannot be used', () => {
    const g = game({ costArea: { active: 0, rested: 2 } });
    expect(canCounterWith(g, g.find('p1', 'hand', PUNCH))).toBe(false);
    expect(don(g, 'p1').active).toBe(0);
  });
});
