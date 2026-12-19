/** OP03-120 Tropical Torment. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, expectDecision, hand, play, V } from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { ca, mk, TRIG_CARD, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-120';
const start = (theirs: string[]) => {
  const g = mk({ hand: [ID], costArea: ca(3) }, { life: theirs });
  play(g, ID);
  return g;
};

describe('OP03-120 Tropical Torment', () => {
  it('[Main] if your opponent has 4 or more Life: trashes up to 1 card from the top of their Life', () => {
    const g = start([TRIG_CARD, V.c2, V.c3, V.c4]);
    accept(g);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c2, V.c3, V.c4]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([TRIG_CARD]);
    expect(hand(g, 'p2')).toEqual([]); // not damage: no [Trigger], not added to the hand
    expectDecision(g, 'main', 'p1');
  });

  it('with 3 Life cards nothing is trashed', () => {
    const g = start([V.c1, V.c2, V.c3]);
    if (dec(g)?.kind === 'optional') decline(g);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c1, V.c2, V.c3]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([]);
  });

  it('"up to 1": the card may be left in the Life', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4]);
    decline(g);
    expect(zoneIds(g, 'p2', 'life')).toHaveLength(4);
  });

  it('only the top card is trashed, even with many Life cards', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4, V.c5]);
    accept(g);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c2, V.c3, V.c4, V.c5]);
  });

  it('[Trigger]: activates this card’s [Main] effect', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { life: [V.c1, V.c2, V.c3, V.c4] });
    g.act({ type: 'trigger', activate: true });
    accept(g);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c2, V.c3, V.c4]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([V.c1]);
  });

  it('[Trigger] with fewer than 4 opposing Life cards does nothing', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { life: [V.c1, V.c2, V.c3] });
    g.act({ type: 'trigger', activate: true });
    if (dec(g)?.kind === 'optional') decline(g);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c1, V.c2, V.c3]);
  });
});
