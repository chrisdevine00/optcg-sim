/**
 * ST02-001 Eustass"Captain"Kid (Green Leader, 5000, 5 Life).
 * "[Activate: Main] [Once Per Turn] (3) You may trash 1 card from your hand: Set this Leader as active."
 * Official Q&A: a Leader that has already attacked can attack again after this sets it active.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  at,
  atMain,
  canActivate,
  choose,
  decline,
  don,
  endBattle,
  endTurn,
  hitLeader,
  kind,
  payWith,
  pos,
  VN,
} from './helpers-st0109-ind-g1.ts';
import { attackers } from './kit.ts';

const K = 'ST02-001';

const rest = (g: ReturnType<typeof pos>) => {
  // The Leader attacks (and is rested), the battle ends with no block or counter.
  hitLeader(g, g.leader('p1'));
  endBattle(g);
};

describe('ST02-001 Eustass"Captain"Kid', () => {
  it('sets a rested Leader as active, paying 3 DON!! and trashing 1 hand card', () => {
    const g = pos({ leader: K, hand: [VN.c3, VN.c2] }, {});
    rest(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    const marco = at(g, 'p1', 'hand', VN.c3);
    const [ability] = abilities(g, g.leader('p1'));
    act(g, { type: 'activate', card: g.leader('p1'), ability: ability! });
    if (kind(g) === 'optional') accept(g);
    payWith(g, [marco]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VN.c2]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([VN.c3]);
  });

  it('Q&A: a Leader that has attacked this turn can attack again afterwards', () => {
    const g = pos({ leader: K, hand: [VN.c3] }, {});
    rest(g);
    expect(attackers(g)).not.toContain(g.leader('p1'));
    const [ability] = abilities(g, g.leader('p1'));
    act(g, { type: 'activate', card: g.leader('p1'), ability: ability! });
    if (kind(g) === 'optional') accept(g);
    payWith(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(attackers(g)).toContain(g.leader('p1'));
    hitLeader(g, g.leader('p1'));
    endBattle(g);
    // Two Leader attacks in one turn: 3 Life -> 1.
    expect(g.zone('p2', 'life')).toHaveLength(1);
  });

  it('the cost is 3 DON!!: with only 2 active DON!! it cannot be used', () => {
    const g = pos({ leader: K, hand: [VN.c3], costArea: { active: 2, rested: 8 } }, {});
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('exactly 3 active DON!! is enough', () => {
    const g = pos({ leader: K, hand: [VN.c3], costArea: { active: 3, rested: 7 } }, {});
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('with no card in hand to trash, the Leader is not set active and no DON!! is paid', () => {
    const g = pos({ leader: K, hand: [] }, {});
    rest(g);
    const [ability] = abilities(g, g.leader('p1'));
    if (ability) {
      act(g, { type: 'activate', card: g.leader('p1'), ability });
      if (kind(g) === 'optional' && g.legal().some((a) => a.type === 'optional' && a.accept)) {
        throw new Error('A "you may trash 1 card" cost was offered with an empty hand');
      }
      while (kind(g) === 'optional') decline(g);
    }
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('"you may": declining the trash leaves the Leader rested and the hand intact', () => {
    const g = pos({ leader: K, hand: [VN.c3] }, {});
    rest(g);
    const [ability] = abilities(g, g.leader('p1'));
    act(g, { type: 'activate', card: g.leader('p1'), ability: ability! });
    if (kind(g) === 'optional') decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('[Once Per Turn]: not offered a second time in the same turn', () => {
    const g = pos({ leader: K, hand: [VN.c3, VN.c2] }, {});
    rest(g);
    const [ability] = abilities(g, g.leader('p1'));
    act(g, { type: 'activate', card: g.leader('p1'), ability: ability! });
    if (kind(g) === 'optional') accept(g);
    payWith(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(atMain(g, 'p1')).toBe(true);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('[Once Per Turn] resets next turn', () => {
    const g = pos({ leader: K, hand: [VN.c3, VN.c2] }, {});
    rest(g);
    const [ability] = abilities(g, g.leader('p1'));
    act(g, { type: 'activate', card: g.leader('p1'), ability: ability! });
    if (kind(g) === 'optional') accept(g);
    payWith(g, [at(g, 'p1', 'hand', VN.c3)]);
    endTurn(g);
    endTurn(g);
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('the player picks which hand card to trash', () => {
    const g = pos({ leader: K, hand: [VN.c3, VN.c2] }, {});
    rest(g);
    const [ability] = abilities(g, g.leader('p1'));
    act(g, { type: 'activate', card: g.leader('p1'), ability: ability! });
    if (kind(g) === 'optional') accept(g);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VN.c3]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([VN.c2]);
  });
});
