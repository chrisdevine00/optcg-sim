/** OP03-108 Charlotte Cracker. */
import { describe, expect, it } from 'vitest';
import { hand, pick, V } from './helpers.ts';
import { attack, ca, finishBattle, mk, triggerGame, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-108';
const start = (givenDon: number, myLife: number, oppLife: number) =>
  mk(
    {
      characters: [{ card: ID, don: givenDon }],
      costArea: ca(3),
      life: Array.from({ length: myLife }, () => V.c1),
    },
    { life: Array.from({ length: oppLife }, () => V.c2) },
  );
const cracker = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP03-108 Charlotte Cracker', () => {
  it('[DON!! x1] with less Life than the opponent: +1000 power and [Double Attack] (2 damage)', () => {
    const g = start(1, 2, 3);
    expect(g.power(cracker(g))).toBe(7000);
    attack(g, cracker(g));
    finishBattle(g);
    expect(g.life('p2')).toBe(1);
  });

  it('QA-OP03 Q44: if the Life counts become equal after the first damage, the second damage is still dealt', () => {
    const g = start(1, 2, 3);
    attack(g, cracker(g));
    finishBattle(g);
    // 3 Life, 2 damage: the first took it level with p1 (2 each), the second was still processed.
    expect(g.life('p2')).toBe(1);
    expect(g.life('p1')).toBe(2);
  });

  it('with equal Life it has neither the +1000 power nor [Double Attack]', () => {
    const g = start(1, 3, 3);
    expect(g.power(cracker(g))).toBe(6000);
    attack(g, cracker(g));
    finishBattle(g);
    expect(g.life('p2')).toBe(2);
  });

  it('with no DON!! given it has neither, even with less Life', () => {
    const g = start(0, 2, 3);
    expect(g.power(cracker(g))).toBe(5000);
    attack(g, cracker(g));
    finishBattle(g);
    expect(g.life('p2')).toBe(2);
  });

  it('[Trigger]: trash 1 card from your hand: play this card', () => {
    const g = triggerGame(ID, { hand: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([V.c2]);
  });

  it('[Trigger] may be declined (the card goes to the hand); an empty hand cannot pay', () => {
    const g = triggerGame(ID, { hand: [V.c2] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1').sort()).toEqual([ID, V.c2].sort());
    const h = triggerGame(ID, { hand: [] });
    expect(h.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});
