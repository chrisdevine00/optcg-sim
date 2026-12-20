/**
 * ST03-015 Sables (Event, Blue, cost 4, {Baroque Works}/{The Seven Warlords of the Sea}).
 * "[Main] Return up to 1 Character with a cost of 7 or less to the owner's hand.
 * [Trigger] Activate this card's [Main] effect."
 * Official Q&A (ledger Q50): one of my own Characters may be returned.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  offered,
  passBlock,
  playFromHand,
  pos,
  restedDon,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-015';

describe('ST03-015 Sables', () => {
  it('[Main] offers Characters with cost 7 or less (7 is the boundary), not cost 8', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c7, VN.c8, VN.c2] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c2, VN.c7].sort());
  });

  it('returns the chosen opponent Character to its owner’s hand', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c7, VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c7)]);
    expect(hand(g, 'p2')).toEqual([VN.c7]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('(Q50) may return one of my own Characters to my hand', () => {
    const g = pos({ hand: [U], characters: [VN.c5] }, { characters: [VN.c8] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c5]);
    choose(g, [at(g, 'p1', 'characters', VN.c5)]);
    expect(hand(g, 'p1')).toEqual([VN.c5]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('"up to 1": may return nothing; the cost 4 is still paid and the Event is trashed', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(restedDon(g, 'p1')).toBe(4);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([U]);
  });

  it('returns only 1 Character even when several qualify', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3, VN.c4, VN.c5] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('[Trigger]: revealed from Life it activates the [Main] effect without paying the cost', () => {
    const g = pos(
      { life: [U, VN.c1, VN.c1], characters: [VN.c1] },
      { characters: [VN.c4, VN.c3] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c3, VN.c4].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('[Trigger] declined: Sables goes to my hand, nothing is returned', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c4, VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([U]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('[Main] needs 4 active DON!!: playable with 4, not with 3', () => {
    const playable = (active: number) => {
      const g = pos({ hand: [U], costArea: { active, rested: 0 } }, { characters: [VN.c3] });
      const id = g.find('p1', 'hand', U);
      return g.legal().some((a) => a.type === 'playCard' && a.card === id);
    };
    expect(playable(4)).toBe(true);
    expect(playable(3)).toBe(false);
  });
});
