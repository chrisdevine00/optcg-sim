/**
 * OP06-104 Kikunojo (Yellow Character, cost 4, 6000, no Counter, {Land of Wano}/{The Akazaya Nine}).
 * Text: "[On K.O.] If your opponent has 3 or less Life cards, add up to 1 card from the top of your deck to the top of
 * your Life cards.
 * [Trigger] If your opponent has 3 or less Life cards, play this card."
 */
import { describe, expect, it } from 'vitest';
import { act, attack } from '../helpers.ts';
import {
  C,
  EV,
  mine,
  theirs,
  zone,
  n,
  drive,
  hitAndTrigger,
  noDefence,
  kind,
  choose,
} from './helpers-op06-ind-g4.ts';

const KIK = 'OP06-104';
const DECK = [C.c5, C.c6, C.c7];

/** p2's Thatch (8000) K.O.s our rested Kikunojo (6000). */
function koed(oppLife: string[], p1: Parameters<typeof theirs>[0] = {}) {
  const g = theirs(
    { characters: [{ card: KIK, rested: true }], deck: DECK, life: [C.c1, C.c2], ...p1 },
    { characters: [C.c6], life: oppLife },
  );
  attack(g, g.find('p2', 'characters', C.c6), g.find('p1', 'characters', KIK));
  noDefence(g);
  return g;
}

describe("OP06-104 Kikunojo: when K.O.'d with the opponent at 3 or less Life, add the top of your deck to your Life", () => {
  it('opponent at 3 Life: the top deck card goes on top of our Life', () => {
    const g = koed([C.c1, C.c2, C.c3]);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'life')).toEqual([C.c5, C.c1, C.c2]);
    expect(zone(g, 'p1', 'deck')).toEqual([C.c6, C.c7]);
    expect(zone(g, 'p1', 'trash')).toEqual([KIK]);
  });

  it('opponent at 4 Life: nothing is added', () => {
    const g = koed([C.c1, C.c2, C.c3, C.c4]);
    drive(g, 'p1');
    expect(n(g, 'p1', 'life')).toBe(2);
    expect(n(g, 'p1', 'deck')).toBe(3);
  });

  it('opponent at 0 Life (3 or less includes 0): the card is added', () => {
    const g = koed([]);
    drive(g, 'p1');
    expect(n(g, 'p1', 'life')).toBe(3);
  });

  it('"up to 1": may add nothing', () => {
    const g = koed([C.c1, C.c2, C.c3]);
    // answer "no"/none to whatever is asked
    drive(g, 'p1', { use: [false], picks: [[]] });
    expect(n(g, 'p1', 'life')).toBe(2);
    expect(n(g, 'p1', 'deck')).toBe(3);
  });

  it('the Life card is added face-down (not face-up)', () => {
    const g = koed([C.c1, C.c2, C.c3]);
    drive(g, 'p1');
    expect(g.card(g.zone('p1', 'life')[0]!.instance).faceUp).toBe(false);
  });

  it('K.O. by an effect works as well as K.O. in battle', () => {
    const g = theirs(
      { characters: [{ card: KIK, rested: true }], deck: DECK, life: [C.c1, C.c2] },
      { hand: [EV.jet], life: [C.c1, C.c2, C.c3] },
    );
    act(g, { type: 'playCard', card: g.find('p2', 'hand', EV.jet) });
    drive(g, 'p2', { picks: [[g.find('p1', 'characters', KIK)]] });
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(n(g, 'p1', 'life')).toBe(3);
    expect(zone(g, 'p1', 'life')[0]).toBe(C.c5);
  });

  it('does not activate when Kikunojo is merely on the field or attacks', () => {
    const g = mine(
      { characters: [KIK], deck: DECK, life: [C.c1, C.c2] },
      { life: [C.c1, C.c2, C.c3] },
    );
    attack(g, g.find('p1', 'characters', KIK), g.leader('p2'));
    noDefence(g);
    expect(n(g, 'p1', 'life')).toBe(2);
    expect(kind(g)).toBeDefined();
  });

  it('[Trigger]: the attacker has 3 or less Life, so it is played from Life', () => {
    const g = theirs({ life: [KIK, C.c1, C.c2, C.c3] }, { life: [C.c1, C.c2, C.c3] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([KIK]);
  });

  it('[Trigger]: the attacker has 4 Life, so it is not played', () => {
    const g = theirs({ life: [KIK, C.c1, C.c2, C.c3] }, {});
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });
});
void choose;
