/** OP03-105 Charlotte Oven. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, pick, V } from './helpers.ts';
import { attack, canPick, ca, finishBattle, mk, TRIG_CARD } from './helpers-op03g5.ts';

const ID = 'OP03-105';
const start = (givenDon = 1, hand: string[] = [V.c1, TRIG_CARD]) =>
  mk({ characters: [{ card: ID, don: givenDon }], costArea: ca(3), hand });
const oven = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP03-105 Charlotte Oven', () => {
  it('[DON!! x1][When Attacking]: trash 1 card with a [Trigger]: +3000 power during this battle', () => {
    const g = start();
    attack(g, oven(g));
    accept(g);
    pick(g, [g.find('p1', 'hand', TRIG_CARD)]);
    expect(g.power(oven(g))).toBe(8000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([TRIG_CARD]);
    finishBattle(g);
    expect(g.power(oven(g))).toBe(5000);
  });

  it('only a card with a [Trigger] can be trashed for the cost', () => {
    const g = start();
    attack(g, oven(g));
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', TRIG_CARD))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
  });

  it('with no card with a [Trigger] in hand the cost cannot be paid', () => {
    const g = start(1, [V.c1, V.c2]);
    attack(g, oven(g));
    // The prompt is not gated on the hidden hand: it may be asked, but nothing can be paid.
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(g.power(oven(g))).toBe(5000);
    finishBattle(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });

  it('may be declined: nothing is trashed and the power stays 4000', () => {
    const g = start();
    attack(g, oven(g));
    decline(g);
    expect(g.power(oven(g))).toBe(5000);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    finishBattle(g);
  });

  it('without a DON!! given the ability does not trigger', () => {
    const g = start(0);
    attack(g, oven(g));
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.power(oven(g))).toBe(4000);
    finishBattle(g);
  });
});
