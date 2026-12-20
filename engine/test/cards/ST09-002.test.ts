/** ST09-002 Uzuki Tempura. QA-ST09 Q2. */
import { describe, expect, it } from 'vitest';
import { canPick, dec, hand, ids, none, p2Attacks, pick, toLife, V } from './helpers-st0109g5.ts';

const ID = 'ST09-002';
const trig = (p2: object = {}) => {
  const g = p2Attacks(
    { life: [ID, V.c1, V.c1] },
    { characters: ['OP01-103', V.c1, V.c2, V.c3], ...p2 },
  );
  toLife(g);
  g.act({ type: 'trigger', activate: true });
  return g;
};

describe('ST09-002 Uzuki Tempura', () => {
  it('[Trigger] rests up to 1 opponent Character with a cost of 2 or less and adds this card to your hand', () => {
    const g = trig();
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('a Character with a cost of 3 is not a candidate', () => {
    const g = trig();
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('"up to 1": with no target chosen the card is still added to your hand', () => {
    const g = trig();
    none(g);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(g.zone('p2', 'characters').every((c) => !c.rested || c.card === 'OP01-103')).toBe(true);
  });

  it('Q2: adding the card to the hand is not optional: with no candidate it is still added', () => {
    const g = trig({ characters: ['OP01-103'] });
    if (dec(g)?.kind === 'choose') none(g);
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('the [Trigger] may be declined: the card then goes to the hand with no rest', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1] }, { characters: ['OP01-103', V.c1] });
    toLife(g);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });
});
