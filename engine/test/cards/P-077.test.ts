/** P-077 Ulti. */
import { describe, expect, it } from 'vitest';
import {
  addMost,
  BLUE,
  dec,
  don,
  game,
  none,
  payDon,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
} from './helpers.ts';
import { plantRun, returnNow } from './helpers-w5c1.ts';

const ID = 'P-077';
const STAGE = 'OP12-080'; // purple Stage
const RED_STAGE = 'EB01-011'; // red Stage
const turn = (stage: string | { card: string; rested: boolean } = { card: STAGE, rested: true }) =>
  game(
    { leader: PLAIN_PURPLE, characters: [ID, BLUE], stage, costArea: { active: 4, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [BLUE] },
  );

describe('P-077 Ulti', () => {
  it('[Once Per Turn] when 2 or more DON!! are returned: adds 1 DON!! rested, then sets up to 1 purple Stage active', () => {
    const g = turn();
    returnNow(g, BLUE, 2);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
    pick(g, [g.find('p1', 'stage', STAGE)]);
    expect(g.card(g.find('p1', 'stage', STAGE)).rested).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });

  it('1 returned does not fire it; 3 does', () => {
    const one = turn();
    returnNow(one, BLUE, 1);
    expect(dec(one)?.kind).toBe('main');
    expect(don(one, 'p1')).toMatchObject({ rested: 0, deck: 7 });
    expect(one.card(one.find('p1', 'stage', STAGE)).rested).toBe(true);
    const three = turn();
    returnNow(three, BLUE, 3);
    addMost(three);
    expect(don(three, 'p1')).toMatchObject({ active: 1, rested: 1 });
  });

  it('[Once Per Turn]: a second return of 2 does nothing', () => {
    const g = turn();
    returnNow(g, BLUE, 2);
    addMost(g);
    pick(g, [g.find('p1', 'stage', STAGE)]);
    returnNow(g, BLUE, 2);
    payDon(g);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
  });

  it('reading R1: no [Your Turn]: it also fires when the opponent makes you return 2 DON!!', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [ID],
        stage: { card: STAGE, rested: true },
        costArea: { active: 4, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [BLUE] },
      { turn: 4, activePlayer: 'p2' },
    );
    plantRun(g, 'p2', BLUE, [{ do: { returnDon: { n: 2, player: 'opponent' } } }]);
    for (let i = 0; i < 6 && dec(g)?.kind === 'choose'; i++) {
      const d = dec(g)!;
      if (d.options?.length) addMost(g);
      else g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    expect(g.card(g.find('p1', 'stage', STAGE)).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ rested: 1 });
  });

  it('only a purple Stage is set active; "up to 1" may choose none (the DON!! is added anyway)', () => {
    const red = turn({ card: RED_STAGE, rested: true });
    returnNow(red, BLUE, 2);
    addMost(red);
    expect(don(red, 'p1')).toMatchObject({ rested: 1 });
    // No purple Stage: nothing to pick.
    expect(red.card(red.find('p1', 'stage', RED_STAGE)).rested).toBe(true);
    const g = turn();
    returnNow(g, BLUE, 2);
    addMost(g);
    none(g);
    expect(g.card(g.find('p1', 'stage', STAGE)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ rested: 1 });
  });
});
