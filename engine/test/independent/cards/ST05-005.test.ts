/**
 * ST05-005 Carina (Character, Purple, cost 2, 3000, Counter +1000, {FILM}/{Grantesoro}).
 * "[Activate: Main] [Once Per Turn] You may rest this Character and trash 1 "FILM" type card from your hand:
 *  If your opponent has more DON!! cards on their field than you, add 2 DON!! cards from your DON!! deck and rest them."
 * Official Q&A: with 1 card in the DON!! deck, 1 DON!! can be added.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  choices,
  donOf,
  FILM,
  hand,
  NF,
  payWith,
  pos,
  restedOf,
  run,
  trash,
  accept,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST05-005';

/** p1: Carina and the given hand; 3 active DON!! unless set. p2: DON!! as set (default 5 active). */
const game = (p1: Record<string, unknown> = {}, p2: Record<string, unknown> = {}) =>
  pos(
    { characters: [U], hand: [FILM.p4000, NF.p5000], costArea: { active: 3, rested: 0 }, ...p1 },
    { costArea: { active: 5, rested: 0 }, ...p2 },
  );

function use(g: ReturnType<typeof game>, trashCard: string = FILM.p4000) {
  activate(g, at(g, 'p1', 'characters', U));
  payWith(g, [at(g, 'p1', 'hand', trashCard)]);
  run(g);
}

describe('ST05-005 Carina', () => {
  it('opponent has more DON!!: rests Carina, trashes a FILM card, adds 2 rested DON!!', () => {
    const g = game();
    use(g);
    expect(restedOf(g, at(g, 'p1', 'characters', U))).toBe(true);
    expect(trash(g)).toEqual([FILM.p4000]);
    expect(hand(g)).toEqual([NF.p5000]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 2, deck: 5 });
  });

  it('equal DON!! counts: no DON!! is added', () => {
    const g = game({}, { costArea: { active: 3, rested: 0 } });
    if (canActivate(g, at(g, 'p1', 'characters', U))) use(g);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
  });

  it('opponent has fewer DON!!: no DON!! is added', () => {
    const g = game({}, { costArea: { active: 1, rested: 0 } });
    if (canActivate(g, at(g, 'p1', 'characters', U))) use(g);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
  });

  it('the opponent’s rested DON!! count (0 active, 5 rested)', () => {
    const g = game({}, { costArea: { active: 0, rested: 5 } });
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 2, deck: 5 });
  });

  it('DON!! given to the opponent’s cards count: 2 in the cost area + 2 given = 4 > 3', () => {
    const g = game(
      {},
      { costArea: { active: 2, rested: 0 }, characters: [{ card: NF.p3000, don: 2 }] },
    );
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 2, deck: 5 });
  });

  it('my own DON!! given to my cards count for me: 1 + 2 given = 3, not fewer than the opponent’s 3', () => {
    const g = game(
      { costArea: { active: 1, rested: 0 }, characters: [U, { card: NF.p3000, don: 2 }] },
      { costArea: { active: 3, rested: 0 } },
    );
    if (canActivate(g, at(g, 'p1', 'characters', U))) use(g);
    expect(donOf(g, 'p1').rested).toBe(0);
  });

  it('only "FILM" type cards can be trashed: a hand of non-FILM cards cannot pay the cost', () => {
    const g = game({ hand: [NF.p5000, NF.p4000] });
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('with FILM and non-FILM in hand, only the FILM card is offered for the trash', () => {
    const g = game();
    activate(g, at(g, 'p1', 'characters', U));
    expect(choices(g)).toEqual([at(g, 'p1', 'hand', FILM.p4000)]);
  });

  it('Q&A: with 1 DON!! in the DON!! deck, that 1 DON!! is added (rested)', () => {
    const g = game({ costArea: { active: 9, rested: 0 } }, { costArea: { active: 10, rested: 0 } });
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1, deck: 0 });
  });

  it('a rested Carina cannot activate', () => {
    const g = game({ characters: [{ card: U, rested: true }] });
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
    void accept;
  });
});
