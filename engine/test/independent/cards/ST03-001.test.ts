/**
 * ST03-001 Crocodile (Leader, Blue, 5000, 5 Life, {Baroque Works}/{The Seven Warlords of the Sea}).
 * "[Activate: Main] [Once Per Turn] DON!! -4: Return up to 1 Character with a cost of 5 or less to
 * the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  chars,
  choose,
  chooseNone,
  donDeckSize,
  donField,
  hand,
  kind,
  LD,
  offered,
  payDon,
  pos,
  endTurn,
  VN,
} from './helpers-st0109-ind-g2.ts';

const L = LD.croc;

describe('ST03-001 Crocodile', () => {
  it('[Activate: Main] is offered on my Leader in my Main Phase', () => {
    const g = pos({ leader: L }, { characters: [VN.c3] });
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
  });

  it('DON!! -4: four DON!! go back to the DON!! deck', () => {
    const g = pos({ leader: L }, { characters: [VN.c3] });
    activate(g, g.leader('p1'));
    payDon(g, 4);
    expect(donField(g, 'p1')).toBe(6);
    expect(donDeckSize(g, 'p1')).toBe(4);
  });

  it('offers Characters with cost 5 or less (5 is the boundary), not cost 6', () => {
    const g = pos({ leader: L }, { characters: [VN.c5, VN.c6, VN.c1] });
    activate(g, g.leader('p1'));
    payDon(g, 4);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c5].sort());
  });

  it("returns the chosen opponent's Character to its owner's hand", () => {
    const g = pos({ leader: L }, { characters: [VN.c5, VN.c1] });
    activate(g, g.leader('p1'));
    payDon(g, 4);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(hand(g, 'p2')).toEqual([VN.c5]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('any Character, not only the opponent’s: my own goes to my hand', () => {
    const g = pos({ leader: L, characters: [VN.c4] }, { characters: [VN.c2] });
    activate(g, g.leader('p1'));
    payDon(g, 4);
    expect(offered(g)).toEqual([VN.c2, VN.c4].sort());
    choose(g, [at(g, 'p1', 'characters', VN.c4)]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([VN.c4]);
  });

  it('"up to 1": may return nothing, but the DON!! -4 cost is still paid', () => {
    const g = pos({ leader: L }, { characters: [VN.c3] });
    activate(g, g.leader('p1'));
    payDon(g, 4);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(donField(g, 'p1')).toBe(6);
  });

  it('[Once Per Turn]: not offered a second time in the same turn', () => {
    const g = pos({ leader: L }, { characters: [VN.c3, VN.c2] });
    activate(g, g.leader('p1'));
    payDon(g, 4);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(kind(g)).toBe('main');
    expect(abilities(g, g.leader('p1'))).toHaveLength(0);
    expect(donField(g, 'p1')).toBe(6);
  });

  it('with only 3 DON!! on the field the DON!! -4 cost cannot be paid: not offered', () => {
    const g = pos({ leader: L, costArea: { active: 3, rested: 0 } }, { characters: [VN.c3] });
    expect(abilities(g, g.leader('p1'))).toHaveLength(0);
  });

  it('the cost may be paid with rested DON!! too (DON!! -N counts every DON!! on the field)', () => {
    const g = pos({ leader: L, costArea: { active: 0, rested: 4 } }, { characters: [VN.c3] });
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
  });

  it('is an [Activate: Main]: not available in the opponent’s turn', () => {
    const g = pos({ leader: L }, { characters: [VN.c3] });
    endTurn(g);
    expect(abilities(g, g.leader('p1'))).toHaveLength(0);
  });
});
