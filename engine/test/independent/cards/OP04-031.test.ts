/**
 * OP04-031 Donquixote Doflamingo (Green Character, cost 10, 10000, no Counter, <Special>,
 * {Donquixote Pirates}/{The Seven Warlords of the Sea}).
 * "[On Play] Up to a total of 3 of your opponent's rested Leader and Character cards will not
 * become active in your opponent's next Refresh Phase."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  choices,
  choose,
  chooseNone,
  decision,
  isRested,
  kind,
  playFromHand,
  pickMany,
  pos,
  rested,
  S,
} from './helpers-op04-ind-g2.ts';

const D = 'OP04-031';
const RL = { card: 'ST01-001', rested: true };

/** p1 plays Doflamingo; p2 has a rested Leader and rested Characters c3, c4, c5, c6 (all rested). */
function board() {
  return pos(
    { hand: [D] },
    { leader: RL, characters: [rested(S.c3), rested(S.c4), rested(S.c5), rested(S.c6)] },
  );
}

describe('OP04-031 Donquixote Doflamingo', () => {
  it('p1 (the player who activates the effect) chooses; up to a total of 3 of the 5 rested cards', () => {
    const g = board();
    playFromHand(g, D);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(decision(g)?.max).toBe(3);
    expect(choices(g)).toHaveLength(5);
    expect(choices(g)).toContain(g.leader('p2'));
  });

  it('only rested cards are offered: an active Character is not', () => {
    const g = pos({ hand: [D] }, { leader: RL, characters: [rested(S.c3), S.c4] });
    playFromHand(g, D);
    expect(choices(g)).toHaveLength(2);
    expect(choices(g)).not.toContain(at(g, 'p2', 'characters', S.c4));
  });

  it('Q&A: can choose 3 (Leader + 2 Characters); those stay rested through p2’s Refresh Phase, the others become active', () => {
    const g = board();
    playFromHand(g, D);
    pickMany(g, [g.leader('p2'), at(g, 'p2', 'characters', S.c3), at(g, 'p2', 'characters', S.c4)]);
    act(g, { type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(isRested(g, g.leader('p2'))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
    expect(isRested(g, at(g, 'p2', 'characters', S.c6))).toBe(false);
  });

  it('a 4th card cannot be chosen (maximum 3 in total)', () => {
    const g = board();
    playFromHand(g, D);
    choose(g, [
      at(g, 'p2', 'characters', S.c3),
      at(g, 'p2', 'characters', S.c4),
      at(g, 'p2', 'characters', S.c5),
    ]);
    expect(decision(g)?.kind).toBe('main');
    expect(decision(g)?.player).toBe('p1');
  });

  it('"up to": may choose 1', () => {
    const g = board();
    playFromHand(g, D);
    choose(g, [at(g, 'p2', 'characters', S.c5)]);
    act(g, { type: 'endTurn' });
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(false);
    expect(isRested(g, g.leader('p2'))).toBe(false);
  });

  it('"up to": may choose none; everything becomes active in the Refresh Phase', () => {
    const g = board();
    playFromHand(g, D);
    chooseNone(g);
    act(g, { type: 'endTurn' });
    expect(isRested(g, g.leader('p2'))).toBe(false);
    expect(isRested(g, at(g, 'p2', 'characters', S.c6))).toBe(false);
  });

  it('only the NEXT Refresh Phase: the one after that makes them active again', () => {
    const g = board();
    playFromHand(g, D);
    choose(g, [at(g, 'p2', 'characters', S.c5)]);
    act(g, { type: 'endTurn' }); // p2's turn (Refresh skipped for c5)
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(true);
    act(g, { type: 'endTurn' }); // p1's turn
    act(g, { type: 'endTurn' }); // p2's next turn: Refresh Phase now makes it active
    expect(g.decider).toBe('p2');
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
  });

  it('baseline: without Doflamingo’s effect the same rested cards become active', () => {
    const g = pos({}, { leader: RL, characters: [rested(S.c5)] });
    act(g, { type: 'endTurn' });
    expect(isRested(g, g.leader('p2'))).toBe(false);
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
  });

  it('does not stop p2’s active cards from anything; cost 10 is paid with 10 DON!!', () => {
    const g = board();
    playFromHand(g, D);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([D]);
  });
});
