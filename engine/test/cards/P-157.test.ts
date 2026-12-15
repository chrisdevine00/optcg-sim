/** P-157 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, dec, decline, hand, pick, PLAIN_BLUE, play, trash, V } from './helpers.ts';
import { canAccept, field, mine, offered } from './helpers-st37.ts';

const ID = 'P-157';

describe('P-157 Monkey.D.Luffy', () => {
  /** An {Elbaph} Character with a cost of 4 or less, and P-110 ({Elbaph}, cost 7). */
  const ELBAPH = 'OP17-083';
  it('[On Play] trash 1 card: plays up to 1 {Elbaph} Character with a cost of 4 or less from your trash', () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID, BLUE], trash: [ELBAPH, 'P-110', V.c1] });
    play(g, ID);
    accept(g);
    if (dec(g)?.kind === 'choose' && offered(g).includes(BLUE))
      pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(offered(g)).toEqual([ELBAPH]);
    pick(g, [g.find('p1', 'trash', ELBAPH)]);
    expect(field(g, 'p1')).toContain(ELBAPH);
  });
  it('the card trashed for the cost may be the one played', () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID, ELBAPH] });
    play(g, ID);
    accept(g);
    if (trash(g, 'p1').length === 0) pick(g, [g.find('p1', 'hand', ELBAPH)]);
    expect(offered(g)).toEqual([ELBAPH]);
  });
  it('may be declined, and an empty hand cannot pay', () => {
    const g = mine({ leader: PLAIN_BLUE, hand: [ID, BLUE], trash: [ELBAPH] });
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    const h = mine({ leader: PLAIN_BLUE, hand: [ID], trash: [ELBAPH] });
    play(h, ID);
    expect(canAccept(h)).toBe(false);
  });
});
