/** OP02-022 Whitebeard Pirates. */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, none, play, V } from './helpers.ts';
import {
  candidates,
  choose,
  finishOrder,
  kind,
  mk,
  RED,
  trigStep,
  WB3,
  WB4,
} from './helpers-op08g2.ts';

const ID = 'OP02-022';
const board = (deck: string[]) => mk(RED, { hand: [ID], deck });

describe('OP02-022 Whitebeard Pirates', () => {
  it('[Main]: looks at 5, takes a {Whitebeard Pirates} Character, the rest go to the bottom', () => {
    const g = board([BLUE, WB3, WB4, V.c1, V.c2, V.c3]);
    play(g, ID);
    expect(candidates(g).sort()).toEqual(
      [g.find('p1', 'deck', WB3), g.find('p1', 'deck', WB4)].sort(),
    );
    choose(g, g.find('p1', 'deck', WB4));
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([WB4]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c3); // the 6th card was not looked at
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card),
    ).toContain(WB3);
  });

  it('the 5th card can be taken, the 6th cannot', () => {
    const g = board([BLUE, BLUE, BLUE, BLUE, WB3, WB4]);
    play(g, ID);
    expect(candidates(g)).toEqual([g.find('p1', 'deck', WB3)]);
  });

  it('"up to 1": may add nothing', () => {
    const g = board([WB3, BLUE, BLUE, BLUE, BLUE]);
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('only a Character: a {Whitebeard Pirates} Event in the top 5 is not offered', () => {
    const g = board([ID, BLUE, BLUE, BLUE, BLUE, WB3]);
    play(g, ID);
    expect(candidates(g)).toEqual([]);
  });

  it('[Trigger]: activates its [Main] effect', () => {
    const g = trigStep(ID, { deck: [BLUE, WB3, BLUE, BLUE, BLUE, BLUE] });
    g.act({ type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(candidates(g)).toEqual([g.find('p1', 'deck', WB3)]);
    choose(g, g.find('p1', 'deck', WB3));
    finishOrder(g);
    expect(hand(g, 'p1')).toContain(WB3);
  });
});
