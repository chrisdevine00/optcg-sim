/** OP07-107 Franky. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, trash, V } from './helpers.ts';
import { ids, triggerWith } from './helpers-op07g4.ts';

const ID = 'OP07-107';
const deck = [V.c2, V.c3, V.c4];

/** The first Life card is Franky; `rest` are the Life cards behind it. */
const fire = (rest: string[]) => {
  const g = triggerWith(ID, { life: [ID, ...rest], deck });
  expectDecision(g, 'trigger', 'p1');
  g.act({ type: 'trigger', activate: true });
  return g;
};

describe('OP07-107 Franky', () => {
  it('[Trigger]: draws 1 card, then with 1 or less Life cards plays this card', () => {
    const g = fire([V.c1]); // 1 Life card left after the damage
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('with 0 Life cards left the card is played too', () => {
    const g = fire([]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('boundary: with 2 Life cards left the draw happens and the card is trashed (QA-OP07 Q29)', () => {
    const g = fire([V.c1, V.c1]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('[Trigger] declined: the card goes to the hand and nothing is drawn', () => {
    const g = triggerWith(ID, { life: [ID, V.c1], deck });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('the Life count is read after the damage took the card: 2 Life cards behind it means 2 left', () => {
    const g = fire([V.c1, V.c1]);
    expect(g.life('p1')).toBe(2);
  });
});
