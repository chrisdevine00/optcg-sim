/** OP07-111 Lilith. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, trash, V } from './helpers.ts';
import { canPick, damageWith, EGG, ids, mk, VEGAPUNK_LEADER } from './helpers-op07g4.ts';
import { orderAll } from './helpers-w3s.ts';

const ID = 'OP07-111';
const OTHER_LILITH = 'EB03-058'; // another [Lilith], {Egghead}
/** Top 5: Egghead, another Lilith, a plain card, Egghead, a plain card; then one more below. */
const deck = [EGG.c1, OTHER_LILITH, V.c2, EGG.c3, V.c3, V.c4];

const start = () => {
  const g = mk({ hand: [ID], deck });
  play(g, ID);
  expectDecision(g, 'choose', 'p1');
  return g;
};

describe('OP07-111 Lilith', () => {
  it('[On Play]: looks at 5 cards and adds up to 1 {Egghead} card other than [Lilith] to your hand, revealed', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'deck', EGG.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', EGG.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c2))).toBe(false); // not {Egghead}
    expect(canPick(g, g.find('p1', 'deck', OTHER_LILITH))).toBe(false); // named [Lilith]
    pick(g, [g.find('p1', 'deck', EGG.c3)]);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([EGG.c3]);
    expect(g.eventsOfType('CardRevealed').length).toBeGreaterThan(0);
  });

  it('the rest go to the bottom of the deck; the 6th card is now on top', () => {
    const g = start();
    pick(g, [g.find('p1', 'deck', EGG.c1)]);
    orderAll(g);
    const d = ids(g, 'p1', 'deck');
    expect(d).toHaveLength(5);
    expect(d[0]).toBe(V.c4);
    expect(d.slice(1).sort()).toEqual([OTHER_LILITH, V.c2, EGG.c3, V.c3].sort());
  });

  it('"up to 1": may take nothing; all 5 go to the bottom', () => {
    const g = start();
    none(g);
    orderAll(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(ids(g, 'p1', 'deck')[0]).toBe(V.c4);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
  });

  it('only 1 card can be taken, not 2', () => {
    const g = start();
    pick(g, [g.find('p1', 'deck', EGG.c1)]);
    orderAll(g);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('[Trigger] with [Vegapunk] as Leader: plays this card; with another Leader it is trashed', () => {
    const g = damageWith(ID, { leader: VEGAPUNK_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toContain(ID);
    const h = damageWith(ID, {});
    h.act({ type: 'trigger', activate: true });
    expect(ids(h, 'p1', 'characters')).toEqual([]);
    expect(trash(h, 'p1')).toEqual([ID]);
  });
});
