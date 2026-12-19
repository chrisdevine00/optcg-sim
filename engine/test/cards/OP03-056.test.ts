/** OP03-056 Sanji's Pilaf. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, play, takeDamage, trash } from './helpers.ts';
import { damageGame, mk, RED_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-056';

describe("OP03-056 Sanji's Pilaf", () => {
  it('[Main] draws 2 cards', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(trash(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'main', 'p1');
  });

  it('[Main] draws only what the deck holds', () => {
    const g = mk({ hand: [ID], deck: ['OP02-060'] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it("[Trigger] activates this card's [Main] effect: draws 2 cards", () => {
    const g = damageGame(ID, { leader: RED_LEADER });
    const before = hand(g, 'p1').length;
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toHaveLength(before + 2);
    expect(trash(g, 'p1')).toEqual([ID]);
    takeDamage(g);
  });

  it('[Trigger] declined: the card is added to the hand and nothing is drawn', () => {
    const g = damageGame(ID, { leader: RED_LEADER });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
