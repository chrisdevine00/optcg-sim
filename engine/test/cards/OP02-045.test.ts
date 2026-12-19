/** OP02-045 Three Sword Style Oni Giri. */
import { describe, expect, it } from 'vitest';
import { hand, none, V } from './helpers.ts';
import { canPick, choose, counterStep, kind, trigStep, useCounter } from './helpers-op08g2.ts';

const ID = 'OP02-045';
const EFFECT_CHAR = 'OP02-034'; // has a base effect, cost 2

describe('OP02-045 Three Sword Style Oni Giri', () => {
  it('[Counter]: +6000 power to a Leader or Character this battle, then plays a Character with a cost of 3 or less and no base effect', () => {
    const g = counterStep({ hand: [ID, V.c3, V.c4, EFFECT_CHAR], characters: [V.c1] });
    useCounter(g, ID);
    const leader = g.leader('p1');
    expect(canPick(g, leader)).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    const before = g.power(leader)!;
    choose(g, leader);
    expect(g.power(leader)).toBe(before + 6000);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p1', 'hand', EFFECT_CHAR))).toBe(false); // has a base effect
    choose(g, g.find('p1', 'hand', V.c3));
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c3].sort());
  });

  it('"up to 1": may give the power to nobody and still play ("Then" is its own sentence)', () => {
    const g = counterStep({ hand: [ID, V.c3] });
    useCounter(g, ID);
    const leader = g.leader('p1');
    const before = g.power(leader)!;
    none(g);
    expect(g.power(leader)).toBe(before);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(true);
    choose(g, g.find('p1', 'hand', V.c3));
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });

  it('the +6000 ends with the battle', () => {
    const g = counterStep({ hand: [ID] });
    useCounter(g, ID);
    const leader = g.leader('p1');
    const base = g.power(leader)!;
    choose(g, leader);
    if (kind(g) === 'choose') none(g);
    g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    expect(g.power(leader)).toBe(base);
  });

  it("[Trigger]: rests up to 1 of the opponent's Leader or Characters with a cost of 5 or less (M6b-Q48)", () => {
    const g = trigStep(ID, {}, [V.c5, V.c6]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.leader('p2'))).toBe(true); // the opposing Leader is eligible
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    choose(g, g.leader('p2'));
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
