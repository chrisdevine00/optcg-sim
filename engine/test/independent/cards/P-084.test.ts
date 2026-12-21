/**
 * P-084 Buggy (Blue Character, cost 7, 8000, {The Four Emperors}/{Cross Guild}).
 * "This Character cannot attack.
 * If your Leader is [Buggy], all Characters with a cost of 3 or 4 cannot attack.
 * [On Play] Play up to 1 "Cross Guild" type Character card with a cost of 6 or less from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attackerCards,
  chars,
  choose,
  chooseNone,
  kind,
  LD,
  LD2,
  offered,
  playFromHand,
  pos,
  SC2,
  VN,
} from './helpers-prest-ind-g1.ts';

const B = 'P-084';

describe('P-084 Buggy', () => {
  it('cannot attack itself (other Characters of mine still can)', () => {
    const g = pos({ characters: [B, VN.c2] });
    const attackers = attackerCards(g);
    expect(attackers).toContain(VN.c2);
    expect(attackers).not.toContain(B);
  });

  it('with a [Buggy] Leader: my cost 3 and cost 4 Characters cannot attack; cost 2 and 5 can; the Leader can', () => {
    const g = pos({ leader: LD2.buggy, characters: [B, VN.c2, VN.c3, VN.c4, VN.c5] });
    const attackers = attackerCards(g);
    expect(attackers).not.toContain(VN.c3);
    expect(attackers).not.toContain(VN.c4);
    expect(attackers).toContain(VN.c2);
    expect(attackers).toContain(VN.c5);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === g.leader('p1'))).toBe(true);
  });

  it('without a [Buggy] Leader: cost 3 and cost 4 Characters can attack', () => {
    const g = pos({ leader: LD.luffy, characters: [B, VN.c3, VN.c4] });
    const attackers = attackerCards(g);
    expect(attackers).toContain(VN.c3);
    expect(attackers).toContain(VN.c4);
  });

  it('"all Characters": the opponent cost 3 and 4 Characters cannot attack either', () => {
    const g = pos(
      { leader: LD2.buggy, characters: [B] },
      { characters: [VN.c2, VN.c3, VN.c4, VN.c5] },
      'p2',
    );
    const attackers = attackerCards(g);
    expect(attackers).not.toContain(VN.c3);
    expect(attackers).not.toContain(VN.c4);
    expect(attackers).toContain(VN.c2);
    expect(attackers).toContain(VN.c5);
  });

  it('[On Play] offers "Cross Guild" Characters with cost 6 or less only (not cost 7, not other types)', () => {
    const g = pos({ hand: [B, B, SC2.cg5, SC2.cg6, VN.c5] });
    playFromHand(g, B);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([SC2.cg5, SC2.cg6].sort());
  });

  it('[On Play] plays the chosen Character (cost 6, the boundary) from the hand onto the field', () => {
    const g = pos({ hand: [B, SC2.cg6, SC2.cg5] });
    playFromHand(g, B);
    choose(g, [g.find('p1', 'hand', SC2.cg6)]);
    expect(chars(g, 'p1').sort()).toEqual([B, SC2.cg6].sort());
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([SC2.cg5]);
  });

  it('the Character is played active', () => {
    const g = pos({ hand: [B, SC2.cg6] });
    playFromHand(g, B);
    choose(g, [g.find('p1', 'hand', SC2.cg6)]);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(g.card(at(g, 'p1', 'characters', SC2.cg6)).rested).toBe(false);
  });

  it('"up to 1": may play nothing', () => {
    const g = pos({ hand: [B, SC2.cg5] });
    playFromHand(g, B);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([B]);
  });

  it('no Cross Guild Character of cost 6 or less in hand: nothing can be played', () => {
    const g = pos({ hand: [B, VN.c5] });
    playFromHand(g, B);
    expect(offered(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p1')).toEqual([B]);
  });
});
