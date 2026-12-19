/** EB01-060 Did Someone Say...Kami? */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, trash, V } from './helpers.ts';
import { canPick, cardsIn, ENEL10, ENEL7, mk, RED_LEADER } from './helpers-eb01g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'EB01-060';
const life3 = [V.c1, V.c2, V.c3];

describe('EB01-060 Did Someone Say...Kami?', () => {
  it('[Main] plays an [Enel] (cost 7 or less) from the hand, then trashes Life until 1 remains', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID, ENEL7, ENEL10], life: life3 });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', ENEL7))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', ENEL10))).toBe(false); // cost 10
    pick(g, [g.find('p1', 'hand', ENEL7)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ENEL7]);
    expect(g.life('p1')).toBe(1);
    expect(trash(g, 'p1').sort()).toEqual([ID, V.c1, V.c2].sort());
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c3);
  });

  it('may also play it from the trash', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], trash: [ENEL7], life: life3 });
    play(g, ID);
    pick(g, [g.find('p1', 'trash', ENEL7)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ENEL7]);
    expect(g.life('p1')).toBe(1);
  });

  it('"up to 1": play nothing and the Life is still trashed ("Then" is a plain sequence)', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID, ENEL7], life: life3 });
    play(g, ID);
    none(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(g.life('p1')).toBe(1);
  });

  it('QA-EB01 Q24: with 1 or 0 Life the Life is unchanged', () => {
    const one = mk({ leader: RED_LEADER, hand: [ID, ENEL7], life: [V.c1] });
    play(one, ID);
    pick(one, [one.find('p1', 'hand', ENEL7)]);
    expect(one.life('p1')).toBe(1);
    const zero = mk({ leader: RED_LEADER, hand: [ID, ENEL7], life: [] });
    play(zero, ID);
    pick(zero, [zero.find('p1', 'hand', ENEL7)]);
    expect(zero.life('p1')).toBe(0);
    expectDecision(zero, 'main', 'p1');
  });

  it('[Trigger] draws 2 cards and trashes 1 card from the hand', () => {
    const g = damageWith(ID, { hand: [V.c5], deck: [V.c1, V.c2, V.c3] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1').sort()).toEqual([V.c2, V.c5].sort());
    expect(trash(g, 'p1')).toContain(V.c1);
  });
});
