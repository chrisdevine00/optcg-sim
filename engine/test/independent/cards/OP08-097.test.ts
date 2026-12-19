/**
 * OP08-097 Heliceratops (Black Event, cost 3, {Animal Kingdom Pirates}).
 * "[Main] If your Leader has the [Animal Kingdom Pirates] type, give up to 1 of your opponent's
 *  Characters -2 cost during this turn. Then, K.O. up to 1 of your opponent's Characters with a cost of 0."
 * "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 * Leaders: ST04-001 Kaido (AKP type), ST01-001 Luffy (not AKP).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  choose,
  choices,
  drive,
  kind,
  LD,
  mine,
  trash,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const HELI = 'OP08-097';

function game(p2chars: string[], leader: string = LD.akp) {
  const g = mine({ hand: [HELI] }, { characters: p2chars }, leader);
  play(g, g.find('p1', 'hand', HELI));
  return g;
}

describe('OP08-097 Heliceratops: [Main] AKP Leader: -2 cost, then K.O. a cost-0 Character; [Trigger] K.O. cost 3 or less', () => {
  it('the -2 cost makes a cost 2 Character cost 0 and the K.O. takes it', () => {
    const g = game([V.c2, V.c4]);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([V.c4]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
  });

  it('a cost 1 Character is also K.O.’d (1 - 2 stops at 0)', () => {
    const g = game([V.c1]);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c1)] });
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('a cost 3 Character becomes cost 1: not K.O.’d (the K.O. needs a cost of exactly 0)', () => {
    const g = game([V.c3]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(1);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('the cost reduction and the K.O. may take different Characters only when another has cost 0 (none has): a K.O. step with no cost-0 Character asks nothing', () => {
    const g = game([V.c3, V.c4]);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('-2 cost only until the end of the turn: the survivor has its printed cost on the opponent’s turn', () => {
    const g = game([V.c4]);
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(2);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
  });

  it('"up to 1": may choose no Character to reduce', () => {
    const g = game([V.c1]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('if the Leader does not have the Animal Kingdom Pirates type: no cost change and no K.O. at all', () => {
    const g = game([V.c1, V.c2], LD.luffy);
    expect(kind(g)).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(1);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('only opponent Characters can be given the -2 cost', () => {
    const g = mine({ hand: [HELI], characters: [V.c1] }, { characters: [V.c2] });
    play(g, g.find('p1', 'hand', HELI));
    expect(choices(g)).toEqual([g.find('p2', 'characters', V.c2)]);
  });

  it('[Trigger]: K.O.s a Character with cost 3 or less (no condition on the Leader)', () => {
    const g = triggerHit(
      { life: [HELI, V.gordon, V.gordon, V.gordon] },
      { characters: [V.c3, V.c4] },
      LD.luffy,
    );
    act(g, { type: 'trigger', activate: true });
    expect(choices(g)).toEqual([g.find('p2', 'characters', V.c3)]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(chars(g, 'p2')).toEqual([V.c4]);
  });
});
