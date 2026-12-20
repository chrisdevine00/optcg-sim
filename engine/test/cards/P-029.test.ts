/** P-029 Bartolomeo. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canPick,
  dec,
  decline,
  expectDecision,
  mk,
  none,
  pick,
  rested,
  V,
} from './helpers-st0109g7.ts';

const ID = 'P-029';
const FILM = 'OP02-028'; // {FILM} {Straw Hat Crew}, cost 3
const BARTO = 'P-018'; // [Bartolomeo], {FILM}

describe('P-029 Bartolomeo', () => {
  it('[End of Your Turn]: you may rest this Character: set up to 1 of your {FILM} Characters other than [Bartolomeo] as active', () => {
    const g = mk({ characters: [ID, rested(FILM), rested(V.c3)] });
    g.act({ type: 'endTurn' });
    accept(g);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', FILM))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // not {FILM}
    pick(g, [g.find('p1', 'characters', FILM)]);
    expect(g.card(g.find('p1', 'characters', FILM)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('another [Bartolomeo] is not a candidate (nor is this card)', () => {
    const g = mk({ characters: [ID, rested(BARTO), rested(FILM)] });
    g.act({ type: 'endTurn' });
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', BARTO))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', FILM))).toBe(true);
  });

  it('the cost may be declined: nothing is rested or set active', () => {
    const g = mk({ characters: [ID, rested(FILM)] });
    g.act({ type: 'endTurn' });
    decline(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', FILM)).rested).toBe(true);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });

  it('"up to 1": the cost is paid even if no Character is chosen', () => {
    const g = mk({ characters: [ID, rested(FILM)] });
    g.act({ type: 'endTurn' });
    accept(g);
    none(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', FILM)).rested).toBe(true);
  });

  it('an already rested Bartolomeo cannot pay the rest cost: accepting is not legal', () => {
    const g = mk({ characters: [rested(ID), rested(FILM)] });
    g.act({ type: 'endTurn' });
    expect(
      dec(g)?.kind === 'optional' && g.isLegal({ type: 'optional', accept: true, player: 'p1' }),
    ).toBe(false);
    expect(g.card(g.find('p1', 'characters', FILM)).rested).toBe(true);
  });

  it("does not fire at the end of the opponent's turn", () => {
    const g = mk({ characters: [ID, rested(FILM)] }, {}, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'endTurn' });
    expect(dec(g)?.kind).toBe('main');
  });
});
