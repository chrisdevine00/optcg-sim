/**
 * OP01-014 Jinbe (Character, Red, cost 4, 5000, {Fish-Man}/{Straw Hat Crew}).
 * "[Blocker] [DON!! x1] [On Block] Play up to 1 red Character card with a cost of 2 or less from
 * your hand."
 * Q&A (ledger Q9): with 5 Characters in the area, the played Character replaces one: reveal it,
 * trash 1 of the Characters, then play it.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  board,
  choiceCards,
  choose,
  chooseNone,
  hand,
  kind,
  noDefence,
  SG,
  side,
  theirTurn,
  trash,
} from './helpers-op01-ind-g1.ts';

const J = 'OP01-014';

function game(jinbeDon: number, inHand: string[], extra: string[] = []) {
  const g = theirTurn(
    side(SG.blueLeader, SG.blue1, {
      hand: inHand,
      characters: [{ card: J, don: jinbeDon }, ...extra] as never,
    }),
    side(SG.redLeader, SG.red1, { characters: [SG.red5] }),
  );
  attack(g, g.find('p2', 'characters', SG.red5), g.leader('p1'));
  return g;
}
const block = (g: ReturnType<typeof game>) =>
  act(g, { type: 'block', blocker: g.find('p1', 'characters', J) });

describe('OP01-014 Jinbe: [Blocker]; [DON!! x1] [On Block] play up to 1 red cost 2 or less Character from hand', () => {
  it('[Blocker]: it can block and is then rested', () => {
    const g = game(0, []);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', J)]);
    block(g);
    expect(g.card(g.find('p1', 'characters', J)).rested).toBe(true);
  });

  it('with 1 DON!!, blocking lets me play a red cost 2 Character from hand', () => {
    const g = game(1, [SG.red2]);
    block(g);
    choose(g, [g.find('p1', 'hand', SG.red2)]);
    expect(board(g, 'p1').sort()).toEqual([J, SG.red2].sort());
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('without a DON!! card on Jinbe, blocking plays nothing', () => {
    const g = game(0, [SG.red2]);
    block(g);
    expect(board(g, 'p1')).toEqual([J]);
    expect(hand(g, 'p1')).toEqual([SG.red2]);
  });

  it('a red cost 3 Character is not offered, a red cost 1 and a cost 2 one are', () => {
    const g = game(1, [SG.red3, SG.red2, SG.red1]);
    block(g);
    expect(choiceCards(g)).toEqual([SG.red1, SG.red2].sort());
  });

  it('a non-red Character of cost 2 or less is not offered', () => {
    const g = game(1, [SG.blue2, SG.red2]);
    block(g);
    expect(choiceCards(g)).toEqual([SG.red2]);
  });

  it('"up to 1": choosing none plays nothing', () => {
    const g = game(1, [SG.red2]);
    block(g);
    chooseNone(g);
    expect(board(g, 'p1')).toEqual([J]);
    expect(hand(g, 'p1')).toEqual([SG.red2]);
  });

  it('only 1 Character is played even when 2 qualify', () => {
    const g = game(1, [SG.red1, SG.red2]);
    block(g);
    choose(g, [g.find('p1', 'hand', SG.red1)]);
    expect(board(g, 'p1')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([SG.red2]);
  });

  it('Q8: with no red Character card in hand to play, Jinbe can still block', () => {
    const g = game(1, [SG.blue5]);
    expect(blockers(g)).toHaveLength(1);
    block(g);
    if (kind(g) === 'choose') {
      expect(choiceCards(g)).toEqual([]);
      chooseNone(g);
    }
    expect(kind(g)).toBe('counter');
    expect(board(g, 'p1')).toEqual([J]);
  });

  it('Q9: with 5 Characters in play I may still play a Character: one of them is trashed first', () => {
    const g = game(1, [SG.red2], [SG.red1, SG.red3, SG.blue1, SG.blue2]);
    block(g);
    choose(g, [g.find('p1', 'hand', SG.red2)]);
    // The engine now asks which Character to trash to make room.
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'characters', SG.blue2)]);
    expect(board(g, 'p1')).toHaveLength(5);
    expect(board(g, 'p1')).toContain(SG.red2);
    expect(trash(g, 'p1')).toEqual([SG.blue2]);
  });

  it('the blocked attack is still resolved against Jinbe afterwards', () => {
    const g = game(1, []);
    block(g);
    noDefence(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(4);
  });
});
