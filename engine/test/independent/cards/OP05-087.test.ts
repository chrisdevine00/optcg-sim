/**
 * OP05-087 Hakuba (Character, Black, cost 5, 6000, Counter +1000, Beautiful Pirates / Dressrosa).
 *
 * Card text: "[DON!! x1][When Attacking] You may K.O. 1 of your Characters other than this Character:
 * Give up to 1 of your opponent's Characters −5 cost during this turn."
 * Official Q&A: choosing my [Fukurou] (cannot be K.O.'d by effects) as the cost: it is not K.O.'d
 * and the -5 cost is not given.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../../src/testing.ts';
import { attack, endTurn } from '../helpers.ts';
import {
  accept,
  charIds,
  choiceCards,
  choose,
  chooseIfAsked,
  chooseNone,
  decline,
  decision,
  LD,
  mine,
  offered,
  SC,
  trashIds,
} from './helpers-op05-ind-g3.ts';

const ME = 'OP05-087';
function go(attached = 1, mineChars: string[] = [SC.c2], opp: string[] = [SC.c6, SC.c3]) {
  const g = mine(
    { characters: [{ card: ME, don: attached }, ...mineChars], costArea: { active: 4, rested: 0 } },
    { characters: opp },
    LD.black,
    'OP02-097',
  );
  attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
  return g;
}
const cost = (g: ReturnType<typeof go>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('OP05-087 Hakuba', () => {
  it('happy path: K.O. my other Character, an opposing Character gets -5 cost (6 -> 1)', () => {
    const g = go();
    expect(offered(g, 'p1')).toBe(true);
    const sacrifice = g.find('p1', 'characters', SC.c2);
    accept(g);
    chooseIfAsked(g, [sacrifice]);
    choose(g, [g.find('p2', 'characters', SC.c6)]);
    expect(trashIds(g)).toEqual([SC.c2]);
    expect(cost(g, SC.c6)).toBe(1);
  });

  it('Hakuba herself cannot be the K.O. cost', () => {
    const g = go(1, [SC.c2, SC.c3]);
    accept(g);
    expect(choiceCards(g)).toEqual([SC.c2, SC.c3].sort());
  });

  it('"You may": declining K.O.s nothing and changes no cost', () => {
    const g = go();
    decline(g);
    expect(charIds(g)).toEqual([ME, SC.c2].sort());
    expect(cost(g, SC.c6)).toBe(6);
  });

  it('[DON!! x1]: with no DON!! attached the effect is not offered', () => {
    const g = go(0);
    expect(decision(g)?.kind).not.toBe('optional');
    expect(charIds(g)).toEqual([ME, SC.c2].sort());
  });

  it('with no other Character the cost cannot be paid (Hakuba is not K.O.d)', () => {
    const g = go(1, []);
    if (offered(g, 'p1')) decline(g);
    expect(charIds(g)).toEqual([ME]);
    expect(cost(g, SC.c6)).toBe(6);
  });

  it('"up to 1": paying and choosing none gives no -5 (the cost Character is still K.O.d)', () => {
    const g = go();
    const sacrifice = g.find('p1', 'characters', SC.c2);
    accept(g);
    chooseIfAsked(g, [sacrifice]);
    chooseNone(g);
    expect(trashIds(g)).toEqual([SC.c2]);
    expect(cost(g, SC.c6)).toBe(6);
  });

  it('only 1 opposing Character is reduced', () => {
    const g = go();
    const sacrifice = g.find('p1', 'characters', SC.c2);
    accept(g);
    chooseIfAsked(g, [sacrifice]);
    choose(g, [g.find('p2', 'characters', SC.c6)]);
    expect(cost(g, SC.c3)).toBe(3);
  });

  it('"during this turn": the cost returns next turn', () => {
    const g = go();
    const sacrifice = g.find('p1', 'characters', SC.c2);
    accept(g);
    chooseIfAsked(g, [sacrifice]);
    choose(g, [g.find('p2', 'characters', SC.c6)]);
    // end the battle then the turn
    for (let i = 0; i < 8 && decision(g)?.player === 'p2'; i++) {
      const a = g
        .legal()
        .find((x) => x.type === 'block' || x.type === 'endCounter' || x.type === 'trigger');
      if (!a) break;
      g.act(
        a.type === 'block'
          ? { type: 'block', blocker: null }
          : a.type === 'trigger'
            ? { type: 'trigger', activate: false }
            : { type: 'endCounter' },
      );
    }
    endTurn(g);
    expect(cost(g, SC.c6)).toBe(6);
  });

  // OP03-088 Fukurou is not scripted yet (the OP-03 set comes later), so its printed "This Character
  // cannot be K.O.'d by effects" is given to it here; the cost K.O. respects it (OP-05 wave).
  it('Q&A: choosing my [Fukurou] (cannot be K.O.d by effects) as the cost: not K.O.d and no -5 cost', () => {
    const g = go(1, [SC.fukurou]);
    g.state = withAbilities(g.state, SC.fukurou, [
      {
        id: 'printed',
        kind: 'permanent',
        apply: [
          {
            restrict: {
              target: { from: 'self', owner: 'you' },
              what: { cannotBeKOd: { cause: 'effect' } },
            },
          },
        ],
      },
    ] as never);
    const sacrifice = g.find('p1', 'characters', SC.fukurou);
    accept(g);
    chooseIfAsked(g, [sacrifice]);
    expect(charIds(g)).toEqual([SC.fukurou, ME].sort());
    expect(cost(g, SC.c6)).toBe(6);
    expect(decision(g)?.kind).not.toBe('choose');
  });
});
