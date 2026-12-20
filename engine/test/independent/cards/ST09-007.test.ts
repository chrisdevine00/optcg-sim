/**
 * ST09-007 Shinobu (Yellow Character, cost 3, 2000, no Counter, {Land of Wano}).
 * "[Blocker] [On Block] You may add 1 card from the top or bottom of your Life cards to your hand:
 *  This Character gains +4000 power during this battle."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  chars,
  count,
  finish,
  hand,
  hasKeyword,
  kind,
  LD,
  lifeCards,
  passBlock,
  script,
  theirs,
  trash,
  V,
} from './helpers-st0109-ind-g6.ts';

const S = 'ST09-007';
const LIFE = [V.c1, V.c2, V.c3];

/** p2 attacks p1's Leader with a 5000 Character; p1 blocks with Shinobu and stops at the first decision. */
function block(p1: object = {}) {
  const g = theirs(
    { leader: LD.luffy, characters: [S], life: LIFE, ...p1 },
    { leader: LD.luffy, characters: [V.c3] },
  );
  attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
  act(g, { type: 'block', blocker: g.find('p1', 'characters', S) });
  return g;
}

describe('ST09-007 Shinobu', () => {
  it('has [Blocker] and may block', () => {
    const g = theirs(
      { leader: LD.luffy, characters: [S] },
      { leader: LD.luffy, characters: [V.c3] },
    );
    expect(hasKeyword(g, g.find('p1', 'characters', S), 'Blocker')).toBe(true);
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', S)]);
  });

  it('[On Block] top Life card to hand: +4000 power during the battle, so it survives 5000', () => {
    const g = block();
    script(g, 'p1', ['yes', 'top']);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.power(g.find('p1', 'characters', S))).toBe(6000);
    finish(g);
    expect(chars(g, 'p1')).toEqual([S]);
    expect(lifeCards(g, 'p1')).toEqual([V.c2, V.c3]);
  });

  it('bottom Life card to hand also works', () => {
    const g = block();
    script(g, 'p1', ['yes', 'bottom']);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(lifeCards(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(g.power(g.find('p1', 'characters', S))).toBe(6000);
  });

  it('"you may": declining keeps Life, power stays 2000 and it is K.O.d by 5000', () => {
    const g = block();
    script(g, 'p1', ['no']);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(g.power(g.find('p1', 'characters', S))).toBe(2000);
    finish(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([S]);
  });

  it('with no Life cards the cost cannot be paid: no bonus', () => {
    const g = block({ life: [] });
    script(g, 'p1', ['yes', 'top']);
    expect(g.power(g.find('p1', 'characters', S))).toBe(2000);
  });

  it('the +4000 lasts only for this battle', () => {
    const g = block();
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p1', 'characters', S))).toBe(2000);
  });

  it('the blocked attacker does not hurt the Leader: Life only loses the paid card', () => {
    const g = block();
    script(g, 'p1', ['yes', 'top']);
    finish(g);
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('it does not fire when Shinobu is not the blocker (no [On Block] on a plain attack)', () => {
    const g = theirs(
      { leader: LD.luffy, characters: [S], life: LIFE },
      { leader: LD.luffy, characters: [V.c3] },
    );
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    passBlock(g);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
