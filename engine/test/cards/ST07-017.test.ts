/** ST07-017 Queen Mama Chanter. QA-ST07 Q13, Q14, Q15. */
import { describe, expect, it } from 'vitest';
import { canPick, canUse, hand, ids, mk, none, option, pick, use, V } from './helpers-st0109g5.ts';

const ID = 'ST07-017';
const AB = 'activate';
const start = (p1: object = {}) =>
  mk({ stage: ID, characters: [V.c3, V.c2, V.c4], life: [V.c1, V.c5, V.c6], ...p1 });

describe('ST07-017 Queen Mama Chanter', () => {
  it('[Activate: Main]: rest the Stage, add a Life card to hand, add a cost 3 Character to the top of your Life face-up', () => {
    const g = start();
    const stage = g.find('p1', 'stage', ID);
    const c3 = g.find('p1', 'characters', V.c3);
    use(g, stage, AB);
    option(g, 'top');
    pick(g, [c3]);
    expect(g.card(stage).rested).toBe(true);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'life')).toEqual([V.c3, V.c5, V.c6]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c2, V.c4]);
  });

  it('the Life card may be taken from the bottom', () => {
    const g = start();
    use(g, g.find('p1', 'stage', ID), AB);
    option(g, 'bottom');
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c6]);
    expect(ids(g, 'p1', 'life')).toEqual([V.c3, V.c1, V.c5]);
  });

  it('Q14: only a cost of exactly 3 is a candidate (cost 2 and 4 are not)', () => {
    const g = start();
    use(g, g.find('p1', 'stage', ID), AB);
    option(g, 'top');
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(false);
  });

  it('Q13: may choose no Character; the Stage is rested and the Life card is added to the hand anyway', () => {
    const g = start();
    use(g, g.find('p1', 'stage', ID), AB);
    option(g, 'top');
    none(g);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'characters')).toHaveLength(3);
  });

  it('Q15: a cost 3 Character card in the hand cannot be added', () => {
    const g = start({ hand: ['OP02-077'], characters: [V.c2] });
    use(g, g.find('p1', 'stage', ID), AB);
    option(g, 'top');
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });

  it('cannot be activated with no Life card or when rested', () => {
    const noLife = start({ life: [] });
    expect(canUse(noLife, noLife.find('p1', 'stage', ID), AB)).toBe(false);
    const rested = start({ stage: { card: ID, rested: true } });
    expect(canUse(rested, rested.find('p1', 'stage', ID), AB)).toBe(false);
  });
});
