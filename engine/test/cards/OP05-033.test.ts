/** OP05-033 Baby 5 (plays a {Donquixote Pirates} Character). */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canPick,
  cardsIn,
  dec,
  DP,
  don,
  hand,
  isRested,
  mk,
  none,
  offeredAb,
  pick,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-033';

describe('OP05-033 Baby 5', () => {
  const act = (g: ReturnType<typeof mk>) => activate(g, at(g, 'p1', 'characters', ID), 'main');

  it('[Activate: Main] (1) rest this Character: plays up to 1 {Donquixote Pirates} Character with a cost of 2 or less from your hand', () => {
    const g = mk({ characters: [ID], hand: [DP.c2, DP.c3, V.c1] });
    act(g);
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    expect(isRested(g, at(g, 'p1', 'characters', ID))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'hand', DP.c2))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'hand', DP.c3))).toBe(false); // cost 3
    expect(canPick(g, at(g, 'p1', 'hand', V.c1))).toBe(false); // wrong type
    pick(g, [at(g, 'p1', 'hand', DP.c2)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID, DP.c2]);
    expect(hand(g, 'p1').sort()).toEqual([DP.c3, V.c1].sort());
  });

  it('"up to 1": the play may be skipped, and the cost (1 DON!! and resting Baby 5) stays paid', () => {
    const g = mk({ characters: [ID], hand: [DP.c2] });
    act(g);
    none(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([DP.c2]);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('only a Character card: a {Donquixote Pirates} Event is not offered', () => {
    const g = mk({ characters: [ID], hand: ['OP05-037', DP.c2b] });
    act(g);
    expect(canPick(g, at(g, 'p1', 'hand', 'OP05-037'))).toBe(false);
    expect(canPick(g, at(g, 'p1', 'hand', DP.c2b))).toBe(true);
  });

  it('with no matching card in hand the pick is asked at 0 and nothing is played', () => {
    const g = mk({ characters: [ID], hand: [V.c1] });
    act(g);
    if (dec(g)?.kind === 'choose') none(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('must not be offered with no active DON!! or when Baby 5 is rested', () => {
    const poor = mk({ characters: [ID], hand: [DP.c2], costArea: { active: 0, rested: 3 } });
    expect(offeredAb(poor, at(poor, 'p1', 'characters', ID), 'main')).toBe(false);
    const tired = mk({ characters: [rested(ID)], hand: [DP.c2] });
    expect(offeredAb(tired, at(tired, 'p1', 'characters', ID), 'main')).toBe(false);
  });
});
