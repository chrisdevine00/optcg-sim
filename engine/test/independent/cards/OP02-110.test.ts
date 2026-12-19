/**
 * OP02-110 Hina (Navy Character, cost 5, 6000, Counter +1000, <Special>).
 * "[Blocker] [On Block] Select up to 1 of your opponent's Characters with a cost of 6 or less. The
 *  selected Character cannot attack during this turn."
 * Official Q&A: a selected Character that is attacking Hina continues its attack as usual; a rested
 * Character selected and then set active by another effect still cannot attack.
 * Scenery: vanilla Characters OP01-023 (V.c3, 5000, cost 3), OP01-018 (V.c4, 6000, cost 4),
 * OP02-006 (V.c5, 7000, cost 5), OP02-007 (V.c6, 8000, cost 6), OP02-020 (V.c7, 9000, cost 7).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  C,
  canAttack,
  chars,
  chooseNone,
  choose,
  endTurn,
  hasKeyword,
  kind,
  offeredCards,
  passCounter,
  theirs,
  V,
} from './helpers-op02-ind-g5.ts';

const H = C.hina;
const hina = (g: TestGame) => g.find('p1', 'characters', H);

/** p2's V.c3 attacks p1's Leader; Hina blocks. The On Block choice is pending. */
function blocked(p2: object = { characters: [V.c3, V.c4] }) {
  const g = theirs({ characters: [H] }, p2);
  attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
  g.act({ type: 'block', blocker: hina(g) });
  return g;
}

describe('OP02-110 Hina: [Blocker]; [On Block] a cost 6 or less Character cannot attack this turn', () => {
  it('has [Blocker]', () => {
    const g = theirs({ characters: [H] });
    expect(hasKeyword(g, hina(g), 'Blocker')).toBe(true);
  });

  it('blocking with Hina offers the On Block choice; the selected Character cannot attack', () => {
    const g = blocked();
    choose(g, [g.find('p2', 'characters', V.c4)]);
    passCounter(g);
    expect(canAttack(g, g.find('p2', 'characters', V.c4), g.leader('p1'))).toBe(false);
  });

  it('an unselected Character can still attack', () => {
    const g = blocked({ characters: [V.c3, V.c4, V.c2] });
    choose(g, [g.find('p2', 'characters', V.c4)]);
    passCounter(g);
    expect(canAttack(g, g.find('p2', 'characters', V.c2), g.leader('p1'))).toBe(true);
  });

  it('"up to 1": selecting nobody lets everyone attack', () => {
    const g = blocked();
    chooseNone(g);
    passCounter(g);
    expect(canAttack(g, g.find('p2', 'characters', V.c4), g.leader('p1'))).toBe(true);
  });

  it('cost 6 is selectable, cost 7 is not', () => {
    const g = blocked({ characters: [V.c3, V.c6, V.c7] });
    expect(offeredCards(g)).toEqual([V.c3, V.c6].sort());
  });

  it('only opposing Characters are offered (not Hina or your other Characters)', () => {
    const g = theirs({ characters: [H, V.c2] }, { characters: [V.c3, V.c4] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    g.act({ type: 'block', blocker: hina(g) });
    expect(offeredCards(g)).toEqual([V.c3, V.c4].sort());
  });

  it('Q&A: selecting the Character that is attacking Hina: the battle goes on as usual (7000 K.O.s Hina)', () => {
    const g = theirs({ characters: [H] }, { characters: [V.c5] });
    attack(g, g.find('p2', 'characters', V.c5), g.leader('p1'));
    g.act({ type: 'block', blocker: hina(g) });
    choose(g, [g.find('p2', 'characters', V.c5)]);
    passCounter(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('Hina is rested by blocking and a 5000 attacker does not K.O. her (6000)', () => {
    const g = blocked();
    chooseNone(g);
    passCounter(g);
    expect(chars(g, 'p1')).toEqual([H]);
    expect(g.card(hina(g)).rested).toBe(true);
  });

  it("the restriction is only for this turn: the Character attacks on the opponent's next turn", () => {
    const g = blocked();
    choose(g, [g.find('p2', 'characters', V.c4)]);
    passCounter(g);
    endTurn(g);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(canAttack(g, g.find('p2', 'characters', V.c4), g.leader('p1'))).toBe(true);
  });

  it('the effect is on block only: without blocking there is no selection', () => {
    const g = theirs({ characters: [H] }, { characters: [V.c3, V.c4] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    g.act({ type: 'block', blocker: null });
    expect(kind(g)).toBe('counter');
  });
});
