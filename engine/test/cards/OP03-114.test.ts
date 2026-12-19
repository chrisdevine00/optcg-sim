/** OP03-114 Charlotte Linlin. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, dec, hand, none, play, V } from './helpers.ts';
import { BMP_LEADER, inert, mk, RED_LEADER, TRIG_CARD, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-114';
const start = (leader: string) =>
  inert(
    mk(
      { leader, hand: [ID], life: [V.c1, V.c2], deck: [BLUE, V.c4] },
      { life: [TRIG_CARD, V.c5, V.c6] },
    ),
  );

describe('OP03-114 Charlotte Linlin', () => {
  it('[On Play] with a {Big Mom Pirates} Leader: adds the top deck card to your Life, then trashes the top opposing Life card', () => {
    const g = start(BMP_LEADER);
    play(g, ID);
    accept(g);
    accept(g);
    expect(dec(g)?.kind).toBe('main');
    expect(zoneIds(g, 'p1', 'life')).toEqual([BLUE, V.c1, V.c2]);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c5, V.c6]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([TRIG_CARD]);
  });

  it('the opposing Life card is trashed, not damaged: its [Trigger] is not offered and it is not added to their hand', () => {
    const g = start(BMP_LEADER);
    play(g, ID);
    accept(g);
    accept(g);
    expect(dec(g)?.kind).not.toBe('trigger');
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('"up to 1": the deck card may be left, and the opposing Life card may be left', () => {
    const g = start(BMP_LEADER);
    play(g, ID);
    decline(g);
    if (dec(g)?.kind === 'optional') decline(g);
    else if (dec(g)?.kind === 'choose') none(g);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2]);
    expect(zoneIds(g, 'p2', 'life')).toEqual([TRIG_CARD, V.c5, V.c6]);
  });

  it('R14: without a {Big Mom Pirates} Leader neither the add nor the trash happens', () => {
    const g = start(RED_LEADER);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2]);
    expect(zoneIds(g, 'p2', 'life')).toEqual([TRIG_CARD, V.c5, V.c6]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
  });
});
