/** OP01-074 Bartholomew Kuma. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, play } from './helpers.ts';
import {
  canBlockWith,
  canPick,
  koByEffect,
  mk,
  p2Attacks,
  PACIFISTA,
  V,
} from './helpers-op01g4.ts';

const ID = 'OP01-074';
const chars = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);
const koed = (handCards: string[]) => {
  const g = mk({ characters: [ID], hand: handCards });
  koByEffect(g, ID);
  return g;
};

describe('OP01-074 Bartholomew Kuma', () => {
  it('[On K.O.]: plays up to 1 [Pacifista] with a cost of 4 or less from your hand', () => {
    const g = koed([PACIFISTA, V.c3]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', PACIFISTA))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // right cost, wrong name
    pick(g, [g.find('p1', 'hand', PACIFISTA)]);
    expect(chars(g)).toEqual([PACIFISTA]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('"up to 1": may play nothing', () => {
    const g = koed([PACIFISTA]);
    none(g);
    expect(chars(g)).toEqual([]);
    expect(hand(g, 'p1')).toEqual([PACIFISTA]);
  });

  it('with no [Pacifista] in hand the pick is asked at max 0 and nothing is played', () => {
    const g = koed([V.c1, V.c4]);
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
    none(g);
    expect(chars(g)).toEqual([]);
  });

  it('only [On K.O.]: playing Kuma from hand asks nothing', () => {
    const g = mk({ hand: [ID, PACIFISTA] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(chars(g)).toEqual([ID]);
  });

  it('[Blocker]: can block an attack on your Leader', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
});
