/** OP03-110 Charlotte Smoothie. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, hand, option, pick, V } from './helpers.ts';
import { attack, ca, finishBattle, mk, TRIG_CARD, triggerGame, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-110';
const start = (life: string[] = [V.c1, V.c2, V.c3]) =>
  mk({ characters: [ID], costArea: ca(3), life });
const smoothie = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP03-110 Charlotte Smoothie', () => {
  it('[When Attacking] add the top Life card to your hand: +2000 power during this battle', () => {
    const g = start();
    attack(g, smoothie(g));
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(g.power(smoothie(g))).toBe(7000);
    finishBattle(g);
    expect(g.power(smoothie(g))).toBe(5000);
  });

  it('the Life card may come from the bottom', () => {
    const g = start();
    attack(g, smoothie(g));
    accept(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2]);
    finishBattle(g);
  });

  it('the Life card added to the hand is not damage: its [Trigger] is not offered', () => {
    const g = start([TRIG_CARD, V.c2]);
    attack(g, smoothie(g));
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([TRIG_CARD]);
    expect(dec(g)?.kind).not.toBe('trigger');
    finishBattle(g);
  });

  it('may be declined: no Life card moves and the power stays 5000', () => {
    const g = start();
    attack(g, smoothie(g));
    decline(g);
    expect(g.power(smoothie(g))).toBe(5000);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
    finishBattle(g);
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
