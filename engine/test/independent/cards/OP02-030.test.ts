/**
 * OP02-030 Kouzuki Oden (Green Character, cost 8, 8000, {Land of Wano}/{Kouzuki Clan}).
 * "[Activate:Main] [Once Per Turn] (3) (You may rest the specified number of DON!! cards in your
 * cost area.): Set this Character as active."
 * "[On K.O.] Play up to 1 green "Land of Wano" type Character card with a cost of 3 from your
 * deck. Then, shuffle your deck."
 * Q&A: the deck is always shuffled after [On K.O.], even if no Character was played (Q28); only a
 * cost of exactly 3 can be played, not 2 or less.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  attack,
  canActivate,
  choose,
  chooseNone,
  don,
  finishBattle,
  GR,
  inZone,
  isRested,
  kind,
  N,
  offeredIds,
  passBlock,
  pos,
  rested,
  skipToMain,
} from './helpers-op02-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const O = 'OP02-030';

/** p2's turn: p2's Shiki-class attacker K.O.s the rested Oden; p1's deck is as given. */
function koOden(deck: string[], p1: object = {}) {
  const g = pos({ characters: [rested(O)], deck, ...p1 }, { characters: [N.c8] }, 'p2');
  attack(g, at(g, 'p2', 'characters', N.c8), at(g, 'p1', 'characters', O));
  passBlock(g);
  return g;
}
const finish = (g: TestGame) => finishBattle(g);
const fill3 = [N.c1, N.c2, N.c3];

describe('OP02-030 Kouzuki Oden', () => {
  it('[Activate:Main]: rests 3 DON!! and sets the rested Oden active', () => {
    const g = pos({ characters: [rested(O)] }, {});
    const o = at(g, 'p1', 'characters', O);
    expect(isRested(g, o)).toBe(true);
    activate(g, o);
    expect(isRested(g, o)).toBe(false);
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = pos({ characters: [rested(O)] }, {});
    const o = at(g, 'p1', 'characters', O);
    activate(g, o);
    expect(canActivate(g, o)).toBe(false);
    expect(abilities(g, o)).toEqual([]);
  });

  it('the cost is 3: with only 2 active DON!! it cannot be activated', () => {
    const g = pos({ characters: [rested(O)], costArea: { active: 2, rested: 8 } }, {});
    expect(canActivate(g, at(g, 'p1', 'characters', O))).toBe(false);
  });

  it('with exactly 3 active DON!! it can be activated', () => {
    const g = pos({ characters: [rested(O)], costArea: { active: 3, rested: 7 } }, {});
    const o = at(g, 'p1', 'characters', O);
    expect(canActivate(g, o)).toBe(true);
    activate(g, o);
    expect(don(g, 'p1')).toEqual({ active: 0, rested: 10 });
  });

  it('an Oden set active can attack again (set active, then Leader and Oden both swing)', () => {
    const g = pos({ characters: [rested(O)] }, {});
    const o = at(g, 'p1', 'characters', O);
    activate(g, o);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === o)).toBe(true);
  });

  it('[On K.O.]: plays a green {Land of Wano} Character with cost 3 from the deck; the other candidates are not offered', () => {
    const g = koOden([
      N.c1,
      GR.shinobu3,
      GR.yellowWano3, // wrong colour
      GR.usopp3, // not {Land of Wano}
      GR.yamato4, // cost 4
      GR.otsuru1, // cost 1
      GR.kawamatsu2, // cost 2
      N.c2,
    ]);
    finish(g);
    expect(kind(g)).toBe('choose');
    expect(offeredIds(g)).toEqual([GR.shinobu3]);
    choose(g, [at(g, 'p1', 'deck', GR.shinobu3)]);
    expect(inZone(g, 'p1', 'characters', GR.shinobu3)).toBe(true);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([O]);
  });

  it('Q28: the deck is shuffled afterwards', () => {
    const g = koOden([N.c1, GR.shinobu3, N.c2, N.c3]);
    finish(g);
    const before = g.eventsOfType('Shuffled').length;
    choose(g, [at(g, 'p1', 'deck', GR.shinobu3)]);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(before);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('Q28: with no candidate in the deck the deck is still shuffled', () => {
    const g = koOden([N.c1, N.c2, N.c3, GR.yamato4]);
    const before = g.eventsOfType('Shuffled').length;
    finish(g);
    skipToMain(g);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(before);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('Q28: choosing to play nothing ("up to 1") still shuffles the deck', () => {
    const g = koOden([N.c1, GR.shinobu3, N.c2]);
    finish(g);
    const before = g.eventsOfType('Shuffled').length;
    chooseNone(g);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(before);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('"up to 1": only one of two matching Characters is played', () => {
    const g = koOden([GR.shinobu3, 'OP01-032', ...fill3]);
    finish(g);
    expect(offeredIds(g)).toEqual(['OP01-032', GR.shinobu3].sort());
    choose(g, [at(g, 'p1', 'deck', GR.shinobu3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([GR.shinobu3]);
  });

  it('a Character that is not K.O.ed does not trigger it: Oden alive after a blocked attack keeps the deck', () => {
    const g = pos({ characters: [O], deck: [GR.shinobu3, N.c1] }, { characters: [N.c2] }, 'p2');
    attack(g, at(g, 'p2', 'characters', N.c2), g.leader('p1'));
    passBlock(g);
    finishBattle(g);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toContain(GR.shinobu3);
    expect(inZone(g, 'p1', 'characters', GR.shinobu3)).toBe(false);
  });
});
