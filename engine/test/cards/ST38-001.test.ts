/** ST38-001 Mr.0(Crocodile) (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, dec, expectDecision, hand, pick, times, trash, V } from './helpers.ts';
import {
  canAccept,
  canActivate,
  char,
  CHOPPER,
  leaderAttacks,
  mine,
  MR9,
  offered,
} from './helpers-st37.ts';

const ID = 'ST38-001';

describe('ST38-001 Mr.0(Crocodile) (Leader)', () => {
  const start = (chars: string[], cards: string[] = []) =>
    mine({ leader: ID, characters: chars, hand: cards, deck: times(5, BLUE) });
  const act = (g: ReturnType<typeof start>) =>
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate' });
  it('[When Attacking] trash 1 card from your hand: draw 1', () => {
    const g = start([], [CHOPPER]);
    leaderAttacks(g);
    accept(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'hand', CHOPPER)]);
    expect(trash(g, 'p1')).toEqual([CHOPPER]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });
  it('QA: with no cards in hand nothing is drawn', () => {
    const g = start([]);
    leaderAttacks(g);
    expect(dec(g)?.kind === 'optional' && canAccept(g)).toBe(false);
    expect(hand(g, 'p1')).toEqual([]);
  });
  it('[Activate: Main] K.O. 1 of your Baroque Works Characters with a base cost of 3 or more: draw 1, once per turn', () => {
    const g = start([MR9, MR9, 'OP14-083', V.c4]);
    act(g);
    // OP14-083 (Baroque Works, cost 1) and the purple cost 4 are not payable.
    expect(offered(g)).toEqual([MR9, MR9]);
    pick(g, [char(g, 'p1', MR9)]);
    expect(trash(g, 'p1')).toEqual([MR9]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(canActivate(g, g.leader('p1'), 'activate')).toBe(false);
  });
  it('with no such Character it cannot be activated', () => {
    const g = start(['OP14-083', V.c4]);
    expect(canActivate(g, g.leader('p1'), 'activate')).toBe(false);
  });
  it("QA: the K.O.'d Character's [On K.O.] activates after the Leader's draw", () => {
    const g = start(['ST38-010']);
    act(g);
    if (offered(g)[0] === 'ST38-010') pick(g, [char(g, 'p1', 'ST38-010')]);
    // The card just drawn is already in hand when [On K.O.] asks.
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expectDecision(g, 'choose', 'p1');
  });
});
