/**
 * P-139 Nami (Red Character, cost 5, 6000, Counter +1000, {Straw Hat Crew}).
 * "[On Play] Give up to 1 rested DON!! card to your Leader or 1 of your Characters.
 *  [DON!! x1] [When Attacking] Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choose,
  chooseNone,
  donOf,
  hand,
  kind,
  playFromHand,
  pos,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-139';

/** p1 has 10 active DON!!, so playing Nami (cost 5) leaves 5 active and 5 rested. */
function played(extra: string[] = []) {
  const g = pos({ hand: [U], characters: extra });
  playFromHand(g, U);
  return g;
}

describe('P-139 Nami', () => {
  it('[On Play] offers the Leader and every Character of mine (including Nami herself)', () => {
    const g = played([VN.c3]);
    expect(kind(g)).toBe('choose');
    const picks = g
      .legal()
      .filter((a) => a.type === 'pick' && typeof a.choice === 'string')
      .map((a) => (a.type === 'pick' ? a.choice : ''))
      .sort();
    const expected = [
      g.leader('p1'),
      at(g, 'p1', 'characters', VN.c3),
      at(g, 'p1', 'characters', U),
    ].sort();
    expect(picks).toEqual(expected);
  });

  it('gives a rested DON!! to my Leader: given +1, rested -1, active unchanged', () => {
    const g = played();
    const before = donOf(g, 'p1');
    expect(before).toMatchObject({ active: 5, rested: 5, given: 0 });
    choose(g, [g.leader('p1')]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 4, given: 1 });
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('gives it to another Character of mine instead', () => {
    const g = played([VN.c3]);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c3)).don).toBe(1);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('may give it to Nami herself', () => {
    const g = played();
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(g.card(at(g, 'p1', 'characters', U)).don).toBe(1);
  });

  it('"up to 1": may choose nothing, no DON!! is given', () => {
    const g = played();
    chooseNone(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 5, given: 0 });
  });

  it('only 1 DON!! is given in total (not one per target)', () => {
    const g = played([VN.c3]);
    choose(g, [g.leader('p1')]);
    expect(donOf(g, 'p1').given).toBe(1);
    expect(kind(g)).toBe('main');
  });

  it('[DON!! x1][When Attacking] with 1 DON!! attached: draws 1 card', () => {
    const g = pos({ characters: [{ card: U, don: 1 }], costArea: { active: 9, rested: 0 } });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(hand(g)).toHaveLength(1);
  });

  it('[DON!! x1] with no DON!! attached: attacking draws nothing', () => {
    const g = pos({ characters: [U] });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(hand(g)).toHaveLength(0);
  });

  it('with 2 DON!! attached it still draws only 1 card', () => {
    const g = pos({ characters: [{ card: U, don: 2 }], costArea: { active: 8, rested: 0 } });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(hand(g)).toHaveLength(1);
  });

  it('giving herself the DON!! on play does not draw: the draw is only [When Attacking]', () => {
    const g = played();
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(g.card(at(g, 'p1', 'characters', U)).don).toBe(1);
    expect(hand(g)).toHaveLength(0);
  });
});
