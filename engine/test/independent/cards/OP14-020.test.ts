/**
 * OP14-020 Dracule Mihawk (Leader, Green, 5000, {The Seven Warlords of the Sea}, Slash).
 * "If your opponent's Leader has the "Slash" attribute, this Leader gains +1000 power.
 * [Activate:Main] [Once Per Turn] You may rest 1 of your cards: If there is a Character with a cost
 * of 5 or more, set up to 3 of your DON!! cards as active. Then, you cannot play Character cards
 * during this turn."
 * Q&A: the cost may rest a Leader, Character, Stage or DON!! card (an active one).
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  activeDon,
  at,
  canActivate,
  choose,
  choiceCards,
  donChoices,
  hand,
  kind,
  LD,
  LD2,
  pos,
  restedDon,
  VN,
} from './helpers-prest-ind-g1.ts';
import type { TestGame } from '../../fixtures/index.ts';

const M = 'OP14-020';

/** Activate, rest an active DON!! (the cost), and answer "how many" with `n`. */
function use(g: TestGame, n: '0' | '1' | '2' | '3' = '3', cost: 'don' | 'leader' = 'don') {
  const l = g.leader('p1');
  act(g, { type: 'activate', card: l, ability: abilities(g, l)[0]! });
  if (cost === 'leader') act(g, { type: 'pick', choice: l });
  else act(g, { type: 'pick', choice: { from: 'costActive' } });
  if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: n } });
}

const game = (p1chars: string[], p2chars: string[] = [], don = { active: 2, rested: 5 }) =>
  pos(
    { leader: M, characters: p1chars, hand: [VN.c2], costArea: don },
    { leader: LD2.slashLeader, characters: p2chars },
  );

describe('OP14-020 Dracule Mihawk', () => {
  it("opponent's Leader has the Slash attribute: +1000 power", () => {
    const g = pos({ leader: M }, { leader: LD2.slashLeader });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it("opponent's Leader without Slash: 5000", () => {
    const g = pos({ leader: M }, { leader: LD.luffy });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with a cost 5 Character on my field: rests 1 DON!! (cost) and sets up to 3 DON!! active', () => {
    const g = game([VN.c5]);
    use(g, '3');
    // active 2 -1 (cost) = 1, rested 5 +1 = 6; set 3 of the 6 rested: active 4, rested 3
    expect(activeDon(g, 'p1')).toBe(4);
    expect(restedDon(g, 'p1')).toBe(3);
  });

  it('a Character with cost 5 or more on the OPPONENT\'s field also satisfies "a Character"', () => {
    const g = game([], [VN.c5]);
    use(g, '3');
    expect(activeDon(g, 'p1')).toBe(4);
  });

  it('cost 6 or more also counts (5 or more)', () => {
    const g = game([VN.c6]);
    use(g, '3');
    expect(activeDon(g, 'p1')).toBe(4);
  });

  it('"up to 3": setting fewer is allowed', () => {
    const g = game([VN.c5]);
    use(g, '1');
    expect(activeDon(g, 'p1')).toBe(2);
    expect(restedDon(g, 'p1')).toBe(5);
  });

  it('only Characters with cost 4 or less on the field: no DON!! is set active', () => {
    const g = game([VN.c4], [VN.c3]);
    use(g, '3');
    expect(activeDon(g, 'p1')).toBe(1);
    expect(restedDon(g, 'p1')).toBe(6);
  });

  it('the cost may be any card of mine: Leader, Character or DON!! are offered (Q&A)', () => {
    const g = game([VN.c5]);
    const l = g.leader('p1');
    act(g, { type: 'activate', card: l, ability: abilities(g, l)[0]! });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([M, VN.c5].sort());
    expect(donChoices(g)).toEqual([{ from: 'costActive' }]);
  });

  it('resting the Leader as the cost works and leaves DON!! untouched except the set', () => {
    const g = game([VN.c5]);
    use(g, '3', 'leader');
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(activeDon(g, 'p1')).toBe(5);
    expect(restedDon(g, 'p1')).toBe(2);
  });

  it('resting a Character as the cost works', () => {
    const g = game([VN.c5]);
    const l = g.leader('p1');
    act(g, { type: 'activate', card: l, ability: abilities(g, l)[0]! });
    choose(g, [at(g, 'p1', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c5)).rested).toBe(true);
  });

  it('afterwards I cannot play Character cards this turn', () => {
    const g = game([VN.c5]);
    const c2 = g.find('p1', 'hand', VN.c2);
    expect(g.legal().some((a) => a.type === 'playCard' && a.card === c2)).toBe(true);
    use(g, '3');
    expect(g.legal().some((a) => a.type === 'playCard' && a.card === c2)).toBe(false);
    expect(hand(g)).toEqual([VN.c2]);
  });

  it('[Once Per Turn]: not offered again in the same turn', () => {
    const g = game([VN.c5]);
    use(g, '3');
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });
});
