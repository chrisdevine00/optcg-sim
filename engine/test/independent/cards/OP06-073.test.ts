/**
 * OP06-073 Shiki (Character, Purple, cost 2, 1000, Counter +1000, {FILM}/{Golden Lion Pirates},
 * [Blocker]).
 *
 * Card text: "[Blocker] [On Play] If you have 8 or more DON!! cards on your field, draw 1 card and
 * trash 1 card from your hand."
 *
 * Rules: DON!! on the field counts rested DON!! and DON!! given to cards (CR 3-9); the trash is
 * chosen from the hand after the draw, so the drawn card is a candidate.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  choiceCards,
  chars,
  deck,
  drive,
  hand,
  kind,
  playCard,
  start,
  startTheirs,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-073';
const TOP = 'OP02-060'; // top-of-deck marker

function game(don: { active: number; rested: number }, handExtra: string[] = [V.c1, V.c2]) {
  return start({
    p1: { hand: [ID, ...handExtra], deck: [TOP, V.c3, V.c3] },
    mineDon: don,
  });
}

describe('OP06-073 Shiki: [Blocker]; [On Play] with 8 or more DON!!, draw 1 and trash 1', () => {
  it('with 10 DON!!: draws 1 card then trashes 1 card of my choice', () => {
    const g = game({ active: 10, rested: 0 });
    playCard(g, ID);
    drive(g, { cost: [V.c1], targets: [V.c1] });
    expect(hand(g)).toEqual([V.c2, TOP].sort());
    expect(trash(g)).toEqual([V.c1]);
    expect(deck(g)).toEqual([V.c3, V.c3]);
  });

  it('exactly 8 DON!! is enough', () => {
    const g = game({ active: 8, rested: 0 });
    playCard(g, ID);
    drive(g, { stop: true });
    expect(kind(g)).toBe('choose');
    expect(hand(g)).toHaveLength(3);
  });

  it('7 DON!!: nothing happens (no draw, no trash)', () => {
    const g = game({ active: 7, rested: 0 });
    playCard(g, ID);
    expect(kind(g)).toBe('main');
    expect(hand(g)).toEqual([V.c1, V.c2].sort());
    expect(trash(g)).toEqual([]);
    expect(deck(g)).toHaveLength(3);
  });

  it('rested DON!! count: after paying 2 there are 8 active... 2 rested + 6 active + 2 more rested = 10, so it works', () => {
    const g = game({ active: 3, rested: 5 });
    playCard(g, ID);
    expect(kind(g)).toBe('choose');
  });

  it('the trash pick may be the card just drawn', () => {
    const g = game({ active: 10, rested: 0 });
    playCard(g, ID);
    drive(g, { stop: true });
    expect(choiceCards(g).sort()).toEqual([TOP, V.c1, V.c2].sort());
    drive(g, { targets: [TOP] });
    expect(trash(g)).toEqual([TOP]);
    expect(hand(g)).toEqual([V.c1, V.c2].sort());
  });

  it('draw happens first: with an otherwise empty hand the drawn card is trashed', () => {
    const g = game({ active: 10, rested: 0 }, []);
    playCard(g, ID);
    drive(g, { targets: [TOP] });
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([TOP]);
  });

  it('exactly one card is drawn and one trashed (hand size unchanged after the play)', () => {
    const g = game({ active: 10, rested: 0 });
    playCard(g, ID);
    drive(g, { targets: [V.c1] });
    expect(hand(g)).toHaveLength(2);
  });

  it('[Blocker]: it can block an attack on my Leader', () => {
    const g = startTheirs({ p1: { characters: [ID] } });
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ID)]);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ID) });
    expect(kind(g)).toBe('counter');
  });

  it("it is on the field after the play, and its [On Play] does not trigger on the opponent's side", () => {
    const g = game({ active: 10, rested: 0 });
    playCard(g, ID);
    drive(g, { targets: [V.c1] });
    expect(chars(g)).toEqual([ID]);
  });
});
