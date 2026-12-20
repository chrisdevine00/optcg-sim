/** ST07-001 Charlotte Linlin (Leader). QA-ST07 Q1 to Q3. */
import { describe, expect, it } from 'vitest';
import { attack, finishBattle, LINLIN, mk, V } from './helpers-st0109g4.ts';
import { accept, decline, dec, expectDecision, hand, none, option, pick } from './helpers.ts';

const start = (life: string[], leaderDon = 2, handCards: string[] = [V.c3]) =>
  mk({
    leader: { card: LINLIN, don: leaderDon },
    life,
    hand: handCards,
    costArea: { active: 3, rested: 0 },
  });
const lifeIds = (g: ReturnType<typeof start>) => g.zone('p1', 'life').map((c) => c.card);

describe('ST07-001 Charlotte Linlin', () => {
  it('Q1: with 3 Life the cost leaves 2, so a hand card is added to the top of Life', () => {
    const g = start([V.c1, V.c2, V.c4]);
    attack(g, g.leader('p1'));
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c3, V.c1]);
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(lifeIds(g)).toEqual([V.c3, V.c2, V.c4]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
    finishBattle(g);
  });

  it('the Life card may be taken from the bottom', () => {
    const g = start([V.c1, V.c2, V.c4]);
    attack(g, g.leader('p1'));
    accept(g);
    option(g, 'bottom');
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(lifeIds(g)).toEqual([V.c3, V.c1, V.c2]);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    finishBattle(g);
  });

  it('Q2: with 4 Life the cost is paid but nothing is added (3 Life left)', () => {
    const g = start([V.c1, V.c2, V.c4, V.c5]);
    attack(g, g.leader('p1'));
    accept(g);
    option(g, 'top');
    expect(dec(g)?.kind).not.toBe('choose');
    expect(g.life('p1')).toBe(3);
    expect(hand(g, 'p1')).toEqual([V.c3, V.c1]);
    finishBattle(g);
  });

  it('Q3: with 0 Life the cost cannot be paid', () => {
    const g = start([]);
    attack(g, g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    finishBattle(g);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('"up to 1": the hand card may be left in the hand', () => {
    const g = start([V.c1, V.c2]);
    attack(g, g.leader('p1'));
    accept(g);
    option(g, 'top');
    none(g);
    expect(g.life('p1')).toBe(1);
    expect(hand(g, 'p1')).toEqual([V.c3, V.c1]);
    finishBattle(g);
  });

  it('needs [DON!! x2] and may be declined', () => {
    const a = start([V.c1, V.c2], 1);
    attack(a, a.leader('p1'));
    expect(a.legal().some((x) => x.type === 'optional')).toBe(false);
    finishBattle(a);
    expect(a.life('p1')).toBe(2);
    const b = start([V.c1, V.c2]);
    attack(b, b.leader('p1'));
    decline(b);
    expect(b.life('p1')).toBe(2);
    expect(hand(b, 'p1')).toEqual([V.c3]);
    expectDecision(b, 'block');
  });
});
