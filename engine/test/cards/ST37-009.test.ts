/** ST37-009 Igaram. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  decline,
  expectDecision,
  game,
  hand,
  PLAIN_BLUE,
  trash,
  V,
} from './helpers.ts';
import { ALA_LEADER, CHOPPER, field, koByBattle, plant } from './helpers-st37.ts';

const ID = 'ST37-009';

describe('ST37-009 Igaram', () => {
  const hit = (chars: string[], action: Record<string, unknown>) => {
    const g = game(
      { leader: ALA_LEADER, characters: chars },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plant(g, 'p2', action);
    return g;
  };
  const koCost = (n: number) => ({
    ko: { from: 'characters', owner: 'opponent', filter: { cost: { eq: n } } },
  });
  it("an {Alabasta} Character your opponent's effect would K.O. stays; Igaram goes to the bottom of the deck", () => {
    const g = hit([ID, CHOPPER], koCost(4));
    accept(g);
    expect(field(g, 'p1')).toEqual([CHOPPER]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(ID);
  });
  it('covers a return to hand too, and may be declined', () => {
    const ret = {
      move: {
        what: { from: 'characters', owner: 'opponent', filter: { cost: { eq: 4 } } },
        to: { zone: 'hand' },
      },
    };
    const g = hit([ID, CHOPPER], ret);
    accept(g);
    expect(field(g, 'p1')).toEqual([CHOPPER]);
    const h = hit([ID, CHOPPER], ret);
    decline(h);
    expect(field(h, 'p1')).toEqual([ID]);
    expect(hand(h, 'p1')).toEqual([CHOPPER]);
  });
  it('a Character without {Alabasta} is not covered', () => {
    const g = hit([ID, V.c4], koCost(4));
    expect(dec(g)?.kind).not.toBe('optional');
    expect(trash(g, 'p1')).toEqual([V.c4]);
  });
  it('QA: it replaces its own removal', () => {
    const g = hit([ID], koCost(1));
    accept(g);
    expect(field(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(ID);
  });
  it('QA: Igaram and another {Alabasta} Character removed together: Igaram alone goes to the bottom, the other stays', () => {
    const g = hit([ID, CHOPPER], { ko: { from: 'characters', owner: 'opponent' } });
    // One answer covers both, so the prompt names both.
    expect(expectDecision(g, 'optional', 'p1').prompt).toBe(
      "Use Igaram's effect instead of the K.O. of Igaram and Tony Tony.Chopper?",
    );
    accept(g);
    expect(field(g, 'p1')).toEqual([CHOPPER]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(ID);
  });
  it('a K.O. in battle is not an effect: nothing is offered', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, characters: [ID] }, CHOPPER);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(trash(g, 'p1')).toEqual([CHOPPER]);
  });
});
