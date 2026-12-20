/** ST08-014 Gum-Gum Bell. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canPick,
  decline,
  dec,
  hand,
  ids,
  mk,
  none,
  p2Attacks,
  pick,
  play,
  toLife,
  V,
} from './helpers-st0109g5.ts';

const ID = 'ST08-014';
const BLACK1 = 'OP02-097'; // black, cost 1
const BLACK2 = 'OP02-107'; // black, cost 2
const BLACK3 = 'OP02-116'; // black, cost 3
const start = (p1: object = {}) =>
  mk({ hand: [ID], life: [V.c1, V.c2, V.c3], ...p1 }, { characters: [V.c7, V.c4] });
const cost = (g: ReturnType<typeof start>, c: string) => g.card(g.find('p2', 'characters', c)).cost;

describe('ST08-014 Gum-Gum Bell', () => {
  it('[Main] add the top Life card to your hand: up to 1 opponent Character gets -7 cost during this turn', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(cost(g, V.c7)).toBe(0);
    expect(cost(g, V.c4)).toBe(4);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c7)).toBe(7);
  });

  it('"You may": declining the Life cost spends the Event and does nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(ids(g, 'p1', 'life')).toHaveLength(3);
    expect(cost(g, V.c7)).toBe(7);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('"up to 1": the Life card is added even when no Character is chosen', () => {
    const g = start();
    play(g, ID);
    accept(g);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(cost(g, V.c7)).toBe(7);
  });

  it('with no Life card the cost cannot be paid and nothing happens', () => {
    const g = start({ life: [] });
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(cost(g, V.c7)).toBe(7);
  });

  it('[Trigger]: add up to 1 black Character with a cost of 2 or less from your trash to your hand', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1], trash: [BLACK3, V.c1, BLACK2, BLACK1] });
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'trash', BLACK2))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', BLACK1))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', BLACK3))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'trash', BLACK2)]);
    expect(hand(g, 'p1')).toEqual([BLACK2]);
  });

  it('[Trigger] with no black Character in the trash adds nothing', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1], trash: [V.c1] });
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    if (dec(g)?.kind === 'choose') none(g);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
