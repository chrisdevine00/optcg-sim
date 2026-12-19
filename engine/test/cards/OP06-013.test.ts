/** OP06-013 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, cardsOf, finishOrder, mk } from './helpers-a09g1.ts';
import { damageGame } from './helpers-hancock-rosi.ts';

const ID = 'OP06-013';
const FILM = 'P-015';
const FILM2 = 'ST05-012';
const deck = [V.c1, FILM, FILM2, V.c2, V.c3];

describe('OP06-013 Monkey.D.Luffy', () => {
  it('[On Play]: look at 3, reveal up to 1 {FILM} card to your hand, the rest to the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', FILM))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', FILM)]);
    expect(hand(g, 'p1')).toEqual([FILM]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(FILM);
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after[0]).toBe(V.c2);
    expect([...after.slice(-2)].sort()).toEqual([V.c1, FILM2].sort());
  });

  it('may take nothing', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(V.c2);
  });

  it('only the top 3 are looked at', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, FILM] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', FILM))).toBe(false);
    none(g);
    finishOrder(g);
  });

  it('takes at most 1 of two {FILM} cards', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    pick(g, [g.find('p1', 'deck', FILM2)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([FILM2]);
  });

  it('[Trigger]: activates the [On Play] effect, and the card is not played (QA-OP06 Q6)', () => {
    const g = damageGame(ID, { leader: 'ST01-001', deck });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', FILM)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([FILM]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
