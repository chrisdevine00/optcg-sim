/** OP07-114 He Possesses the World's Most Brilliant Mind. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, trash, V } from './helpers.ts';
import { canPick, EGG, ids, mk } from './helpers-op07g4.ts';
import { orderAll } from './helpers-w3s.ts';
import { damageWith } from './helpers-op07g4.ts';

const ID = 'OP07-114';
/** Top 5: Egghead, a second copy of this Event (an {Egghead}), a plain card, Egghead, plain; then one more. */
const deck = [EGG.c1, ID, V.c2, EGG.c3, V.c3, V.c4];

const start = () => {
  const g = mk({ hand: [ID], deck });
  play(g, ID);
  expectDecision(g, 'choose', 'p1');
  return g;
};

describe("OP07-114 He Possesses the World's Most Brilliant Mind", () => {
  it('[Main]: looks at 5 cards and adds up to 1 {Egghead} card other than itself to your hand, revealed', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'deck', EGG.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', EGG.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c2))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false); // same name as this Event
    pick(g, [g.find('p1', 'deck', EGG.c1)]);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([EGG.c1]);
    expect(g.eventsOfType('CardRevealed').length).toBeGreaterThan(0);
  });

  it('the rest go to the bottom of the deck', () => {
    const g = start();
    pick(g, [g.find('p1', 'deck', EGG.c3)]);
    orderAll(g);
    const d = ids(g, 'p1', 'deck');
    expect(d).toHaveLength(5);
    expect(d[0]).toBe(V.c4);
  });

  it('"up to 1": may take nothing', () => {
    const g = start();
    none(g);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
  });

  it('the Event goes to the trash after it was played', () => {
    const g = start();
    none(g);
    orderAll(g);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('[Trigger]: draws 1 card', () => {
    const g = damageWith(ID, { deck: [V.c5, V.c6] });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([V.c5]);
  });
});
