/**
 * OP03-073 Hull Dismantler Slash (Purple Event, cost 1, {Water Seven}{The Franky Family}).
 * "[Main] DON!! −1 (You may return the specified number of DON!! cards from your field to your DON!!
 * deck.): If your Leader has the [Water Seven] type, K.O. up to 1 of your opponent's Characters with
 * a cost of 2 or less."  "[Trigger] Activate this card's [Main] effect."
 * Leaders: OP03-058 Iceburg and OP18-021 Franky are {Water Seven}; ST04-001 Kaido is not.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  donOf,
  drive,
  kind,
  LD3,
  mine,
  trash,
  triggerHit,
  V,
  offeredCards,
} from './helpers-op03-ind-g4.ts';

const HULL = 'OP03-073';

function game(p2chars: string[], leader: string = LD3.iceburg, p1: object = {}) {
  const g = mine({ hand: [HULL], ...p1 }, { characters: p2chars }, leader);
  play(g, g.find('p1', 'hand', HULL));
  return g;
}

describe('OP03-073 Hull Dismantler Slash: [Main] DON!! −1: Water Seven Leader, K.O. cost 2 or less', () => {
  it('K.O.s a cost-2 Character (the boundary) with a {Water Seven} Leader', () => {
    const g = game([V.c2, V.c3]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([V.c3]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
  });

  it('K.O.s a cost-1 Character', () => {
    const g = game([V.c1]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c1)] });
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('a cost-3 Character is not a legal target: only the cost-1 and cost-2 ones are offered', () => {
    const g = game([V.c1, V.c2, V.c3]);
    drive(g, 'p1', { stopAtTarget: true });
    expect(offeredCards(g)).toEqual([V.c1, V.c2].sort());
  });

  it('a {Water Seven} Leader that is not named Iceburg (Franky) satisfies the condition', () => {
    const g = game([V.c2], LD3.franky);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('a Leader without the {Water Seven} type: nothing is K.O.d', () => {
    const g = game([V.c2], LD3.kaido);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it('DON!! −1 is paid: one DON!! goes back to the DON!! deck', () => {
    const g = game([V.c2]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = game([V.c2, V.c1]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('only 1 Character is K.O.d even with two legal targets', () => {
    const g = game([V.c2, V.c1]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2), g.find('p2', 'characters', V.c1)] });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('an Event used from hand goes to the trash', () => {
    const g = game([V.c2]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(trash(g)).toContain(HULL);
    expect(kind(g)).toBe('main');
  });

  it('[Trigger]: activating it from Life runs the [Main] effect (K.O. a cost-2 Character)', () => {
    const g = triggerHit(
      { life: [HULL, V.gordon, V.gordon, V.gordon] },
      { characters: [V.c2] },
      LD3.iceburg,
    );
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(1);
  });
});
