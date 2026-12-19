/**
 * OP06-103 Kawamatsu (Yellow Character, cost 3, 5000, no Counter, {Fish-Man}/{Land of Wano}/{The Akazaya Nine}).
 * Text: "[When Attacking] You may trash 2 cards from your hand: Add up to 1 of your Characters with 0 power to the top or
 * bottom of the owner's Life cards face-up.
 * [Trigger] If your opponent has 3 or less Life cards, play this card."
 * Aisa OP06-099 (cost 1, 0 power) is the 0-power Character.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence } from '../helpers.ts';
import {
  C,
  mine,
  theirs,
  zone,
  n,
  drive,
  hitAndTrigger,
  kind,
  offeredIds,
  accept,
  choices,
  pickMode,
  choose,
} from './helpers-op06-ind-g4.ts';

const KAWA = 'OP06-103';

function swing(p1: Parameters<typeof mine>[0] = {}, p2: Parameters<typeof mine>[1] = {}) {
  const g = mine(
    { characters: [KAWA, C.aisa], hand: [C.c1, C.c2, C.c3], life: [C.c4, C.c5, C.c6], ...p1 },
    p2,
  );
  attack(g, g.find('p1', 'characters', KAWA), g.leader('p2'));
  return g;
}
/** Accept, then pay the 2-card cost with the first two hand cards; stops at the target choice. */
function toTarget(g: ReturnType<typeof swing>) {
  accept(g);
  act(g, { type: 'pick', choice: choices(g)[0]! });
  act(g, { type: 'pick', choice: choices(g)[0]! });
}

describe('OP06-103 Kawamatsu: trash 2 to put a 0-power Character into your Life face-up', () => {
  it('top: Aisa goes to the top of our Life face-up, leaves the field, 2 cards are trashed', () => {
    const g = swing();
    toTarget(g);
    choose(g, [g.find('p1', 'characters', C.aisa)]);
    pickMode(g, 'top');
    expect(zone(g, 'p1', 'life')).toEqual([C.aisa, C.c4, C.c5, C.c6]);
    expect(g.card(g.find('p1', 'life', C.aisa)).faceUp).toBe(true);
    expect(zone(g, 'p1', 'characters')).toEqual([KAWA]);
    expect(n(g, 'p1', 'hand')).toBe(1);
    expect(n(g, 'p1', 'trash')).toBe(2);
  });

  it('bottom: Aisa goes to the bottom of our Life face-up', () => {
    const g = swing();
    toTarget(g);
    choose(g, [g.find('p1', 'characters', C.aisa)]);
    pickMode(g, 'bottom');
    expect(zone(g, 'p1', 'life')).toEqual([C.c4, C.c5, C.c6, C.aisa]);
    expect(g.card(g.find('p1', 'life', C.aisa)).faceUp).toBe(true);
  });

  it('only Characters with 0 power are offered (Kawamatsu himself has 5000)', () => {
    const g = swing({ characters: [KAWA, C.aisa, C.c3] });
    toTarget(g);
    expect(offeredIds(g)).toEqual([C.aisa]);
  });

  it('the opponent\'s 0-power Character cannot be chosen ("your Characters")', () => {
    const g = swing({ characters: [KAWA] }, { characters: [C.aisa] });
    // no valid target of ours: the cost may still be asked, but nothing can be added
    for (let i = 0; i < 4 && kind(g) !== 'block'; i++) drive(g, 'p1');
    expect(zone(g, 'p2', 'characters')).toEqual([C.aisa]);
    expect(n(g, 'p2', 'life')).toBe(4);
  });

  it('"up to 1": after paying, it may add nobody', () => {
    const g = swing();
    toTarget(g);
    choose(g, []);
    expect(zone(g, 'p1', 'characters').sort()).toEqual([KAWA, C.aisa].sort());
    expect(n(g, 'p1', 'life')).toBe(3);
    expect(n(g, 'p1', 'trash')).toBe(2);
  });

  it('declining the cost: nothing is trashed, nothing is added', () => {
    const g = swing();
    drive(g, 'p1', { use: [false] });
    expect(n(g, 'p1', 'hand')).toBe(3);
    expect(n(g, 'p1', 'life')).toBe(3);
  });

  it('with fewer than 2 cards in hand the cost cannot be paid', () => {
    const g = swing({ hand: [C.c1] });
    drive(g, 'p1');
    expect(n(g, 'p1', 'life')).toBe(3);
    expect(zone(g, 'p1', 'characters')).toContain(C.aisa);
  });

  it('[Trigger]: the attacker has 3 or less Life, so it is played from Life', () => {
    const g = theirs({ life: [KAWA, C.c1, C.c2, C.c3] }, { life: [C.c1, C.c2, C.c3] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([KAWA]);
  });

  it('[Trigger]: the attacker has 4 Life, so it is not played', () => {
    const g = theirs({ life: [KAWA, C.c1, C.c2, C.c3] }, {});
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });
});
void noDefence;
