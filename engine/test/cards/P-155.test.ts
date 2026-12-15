/** P-155 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  endCounter,
  game,
  passBlock,
  pick,
  PLAIN_BLUE,
  PURPLE,
  times,
  trash,
  V,
} from './helpers.ts';
import { canAccept, char, field, mine, offered, TRIGGER_CARD } from './helpers-st37.ts';

const ID = 'P-155';

describe('P-155 Trafalgar Law', () => {
  const start = (cards: string[]) => {
    const g = mine({ leader: PLAIN_BLUE, characters: [ID], hand: cards }, { characters: [V.c3] });
    g.act({ type: 'attack', attacker: char(g, 'p1', ID), target: g.leader('p2') });
    return g;
  };
  it('[When Attacking] trash 1 card with a [Trigger]: -2000 power to up to 1 Character this turn', () => {
    const g = start([TRIGGER_CARD, V.c1]);
    accept(g);
    if (trash(g, 'p1').length === 0) {
      expect(offered(g)).toEqual([TRIGGER_CARD]);
      pick(g, [g.find('p1', 'hand', TRIGGER_CARD)]);
    }
    pick(g, [char(g, 'p2', V.c3)]);
    expect(trash(g, 'p1')).toEqual([TRIGGER_CARD]);
    expect(g.power(char(g, 'p2', V.c3))).toBe(3000);
  });
  it('a hand without a [Trigger] cannot pay', () => {
    const g = start([V.c1]);
    expect(canAccept(g)).toBe(false);
  });
  it('[Trigger] plays this card when the opponent has 3 or less Life, not with 4', () => {
    for (const [life, played] of [
      [3, true],
      [4, false],
    ] as const) {
      const g = game(
        { leader: PLAIN_BLUE, life: [ID, PURPLE] },
        { leader: PLAIN_BLUE, characters: [V.c7], life: times(life, PURPLE) },
        { turn: 4, activePlayer: 'p2' },
      );
      g.act({ type: 'attack', attacker: char(g, 'p2', V.c7), target: g.leader('p1') });
      passBlock(g);
      endCounter(g);
      g.act({ type: 'trigger', activate: true });
      expect(field(g, 'p1')).toEqual(played ? [ID] : []);
      expect(trash(g, 'p1')).toEqual(played ? [] : [ID]);
    }
  });
});
