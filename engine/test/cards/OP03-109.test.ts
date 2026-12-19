/** OP03-109 Charlotte Chiffon. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, dec, hand, option, play, V } from './helpers.ts';
import { ca, mk, TRIG_CARD, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-109';
const start = (life: string[] = [V.c1, V.c2, V.c3]) =>
  mk({ hand: [ID], costArea: ca(2), life, deck: [BLUE, V.c4] });

describe('OP03-109 Charlotte Chiffon', () => {
  it('[On Play] trash the top Life card: add the top deck card to the top of your Life', () => {
    const g = start();
    play(g, ID);
    accept(g);
    option(g, 'top');
    accept(g);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([V.c1]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([BLUE, V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'deck')).toEqual([V.c4]);
  });

  it('the Life card to trash may be the bottom one', () => {
    const g = start();
    play(g, ID);
    accept(g);
    option(g, 'bottom');
    accept(g);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([V.c3]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([BLUE, V.c1, V.c2]);
  });

  it('the trashed Life card is not damage: its [Trigger] is not offered, and it is not added to the hand', () => {
    const g = start([TRIG_CARD, V.c2]);
    play(g, ID);
    accept(g);
    option(g, 'top');
    accept(g);
    expect(dec(g)?.kind).toBe('main');
    expect(zoneIds(g, 'p1', 'trash')).toEqual([TRIG_CARD]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"up to 1": the deck card may be left where it is (the Life card is still trashed)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    option(g, 'top');
    decline(g);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([V.c1]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'deck')).toEqual([BLUE, V.c4]);
  });

  it('may be declined: no Life card is trashed and nothing is added', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2, V.c3]);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([]);
    expect(zoneIds(g, 'p1', 'deck')).toEqual([BLUE, V.c4]);
  });
});
