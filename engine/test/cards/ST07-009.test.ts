/** ST07-009 Charlotte Mont-d'or. */
import { describe, expect, it } from 'vitest';
import {
  canUse,
  hand,
  ids,
  mk,
  option,
  p2Attacks,
  pick,
  toLife,
  use,
  V,
} from './helpers-st0109g5.ts';

const ID = 'ST07-009';
const AB = 'activate';
const start = (p1: object = {}, p2: object = {}) =>
  mk(
    { characters: [ID], life: [V.c1, V.c2, V.c3], ...p1 },
    { characters: [V.c1, V.c3, V.c4], ...p2 },
  );

describe("ST07-009 Charlotte Mont-d'or", () => {
  it('[Activate: Main]: rest this Character, add the top Life card to hand, K.O. a cost 3 or less opponent Character', () => {
    const g = start();
    const me = g.find('p1', 'characters', ID);
    use(g, me, AB);
    option(g, 'top');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(me).rested).toBe(true);
    expect(ids(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1, V.c4]);
  });

  it('the Life card may be taken from the bottom', () => {
    const g = start();
    use(g, g.find('p1', 'characters', ID), AB);
    option(g, 'bottom');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p1', 'life')).toEqual([V.c1, V.c2]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('cost 4 Characters cannot be picked; "up to 1" may K.O. nothing (the cost is still paid)', () => {
    const g = start();
    use(g, g.find('p1', 'characters', ID), AB);
    option(g, 'top');
    expect(
      g.legal().some((a) => a.type === 'pick' && a.choice === g.find('p2', 'characters', V.c4)),
    ).toBe(false);
    g.act({ type: 'done' });
    expect(ids(g, 'p2', 'characters')).toHaveLength(3);
    expect(ids(g, 'p1', 'life')).toHaveLength(2);
  });

  it('cannot be activated with no Life card or when rested', () => {
    expect(canUse(start({ life: [] }), start({ life: [] }).find('p1', 'characters', ID), AB)).toBe(
      false,
    );
    const g = start({ characters: [{ card: ID, rested: true }] });
    expect(canUse(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('[Trigger]: trash 1 card from hand to play this card', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1], hand: [V.c2] });
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(ids(g, 'p1', 'trash')).toContain(V.c2);
  });

  it('[Trigger]: not playable with no card in hand to trash', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1], hand: [] });
    toLife(g);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
