/**
 * OP04-115 Gun Modoki (Yellow Event, cost 1, {Land of Wano}/{Kouzuki Clan}).
 * "[Main] You may add 1 card from the top or bottom of your Life cards to your hand: Up to 1 of
 * your [Land of Wano] type Characters gains [Double Attack] during this turn."
 * "[Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 * No official Q&A names this card. Scenery: Luffy ST09-011 and Momonosuke ST09-006 ({Land of
 * Wano}), Marco OP01-023 (not Wano).
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence, play } from '../helpers.ts';
import {
  choices,
  choose,
  chooseNone,
  donOf,
  fireTrigger,
  hand,
  kind,
  lifeCards,
  mine,
  no,
  optionIds,
  pickOpt,
  trash,
  triggerHit,
  V,
  yes,
} from './helpers-op04-ind-g5.ts';

const GUN = 'OP04-115';
const LIFE = [V.c1, V.c2, V.c3, V.c4];

function setup(chs: string[] = [V.wano3, V.c3], p1life: string[] = LIFE) {
  const g = mine(
    { hand: [GUN], characters: chs, life: p1life },
    { life: [V.c1, V.c2, V.c3, V.c4, V.c5] },
  );
  play(g, g.find('p1', 'hand', GUN));
  return g;
}
/** Answer the cost question: yes, and top/bottom if asked. */
function pay(g: ReturnType<typeof setup>, which: 'top' | 'bottom' = 'top') {
  if (kind(g) === 'optional') yes(g);
  if (kind(g) === 'choose' && optionIds(g).length) pickOpt(g, which);
}

describe('OP04-115 Gun Modoki: [Main] Life card to hand: a {Land of Wano} Character gains [Double Attack]; [Trigger] +1000', () => {
  it('top: the top Life card goes to hand, 1 DON!! is spent, the Event is trashed', () => {
    const g = setup();
    pay(g, 'top');
    expect(hand(g)).toEqual([V.c1]);
    expect(lifeCards(g)).toEqual([V.c2, V.c3, V.c4]);
    expect(donOf(g, 'p1').rested).toBe(1);
    choose(g, [g.find('p1', 'characters', V.wano3)]);
    expect(trash(g)).toEqual([GUN]);
  });

  it('bottom: the bottom Life card goes to hand', () => {
    const g = setup();
    pay(g, 'bottom');
    expect(hand(g)).toEqual([V.c4]);
    expect(lifeCards(g)).toEqual([V.c1, V.c2, V.c3]);
  });

  it('the target gains [Double Attack]', () => {
    const g = setup();
    pay(g);
    const t = g.find('p1', 'characters', V.wano3);
    choose(g, [t]);
    expect(g.card(t).keywords).toContain('Double Attack');
    expect(g.card(g.find('p1', 'characters', V.c3)).keywords).not.toContain('Double Attack');
  });

  it('only {Land of Wano} Characters are offered: not Marco and not my Leader', () => {
    const g = setup([V.wano3, V.c3, V.wano2]);
    pay(g);
    expect(choices(g).sort()).toEqual(
      [g.find('p1', 'characters', V.wano3), g.find('p1', 'characters', V.wano2)].sort(),
    );
  });

  it('it deals 2 damage: the Wano Character hits the Leader and 2 Life cards leave', () => {
    const g = mine(
      { hand: [GUN], characters: [V.wano3], life: LIFE },
      { life: [V.c1, V.c2, V.c3, V.c4, V.c5] },
    );
    play(g, g.find('p1', 'hand', GUN));
    pay(g);
    choose(g, [g.find('p1', 'characters', V.wano3)]);
    attack(g, g.find('p1', 'characters', V.wano3), g.leader('p2'));
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });

  it('"up to 1": choosing no Character still pays the cost', () => {
    const g = setup();
    pay(g);
    chooseNone(g);
    expect(hand(g)).toEqual([V.c1]);
    expect(g.card(g.find('p1', 'characters', V.wano3)).keywords).not.toContain('Double Attack');
  });

  it('"you may": declining leaves my Life and hand alone', () => {
    const g = setup();
    no(g);
    expect(lifeCards(g)).toEqual(LIFE);
    expect(hand(g)).toEqual([]);
    expect(g.card(g.find('p1', 'characters', V.wano3)).keywords).not.toContain('Double Attack');
  });

  it('with 0 Life the cost cannot be paid: no Double Attack is granted', () => {
    const g = setup([V.wano3], []);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      no(g);
    }
    expect(g.card(g.find('p1', 'characters', V.wano3)).keywords).not.toContain('Double Attack');
  });

  it('[Trigger]: +1000 to my Leader during this turn', () => {
    const g = triggerHit({ life: [GUN, V.gordon] });
    fireTrigger(g);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('[Trigger]: +1000 to any Character (not only {Land of Wano}), and "up to 1" allows none', () => {
    const g = triggerHit({ life: [GUN, V.gordon], characters: [V.c3] });
    fireTrigger(g);
    choose(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
    const h = triggerHit({ life: [GUN, V.gordon], characters: [V.c3] });
    fireTrigger(h);
    chooseNone(h);
    expect(h.power(h.leader('p1'))).toBe(5000);
  });
});
