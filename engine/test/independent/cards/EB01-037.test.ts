/**
 * EB01-037 Mr. 9 (Character, Purple, cost 3, 4000, Counter +1000, {Baroque Works}).
 * "[On Your Opponent's Attack] [Once Per Turn] DON!! −1: K.O. up to 1 of your opponent's Characters
 *  with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  chars,
  choose,
  chooseNone,
  D,
  decline,
  donOnField,
  finishBattle,
  game,
  gameTheirs,
  kind,
  LD,
  offeredCards,
  payDon,
  trash,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const N = 'EB01-037';

/** p2 attacks p1's Leader with Hajrudin (cost 4). p2 also has Sunny-Kun (1), Sai (2) and Marco (3). */
function theyAttack(
  p1: Record<string, unknown> = {},
  p2Chars: string[] = [VN.c4, VN.c1, VN.c2, VN.c3],
) {
  const g = gameTheirs(LD.baroque, { characters: [N], ...p1 }, { characters: p2Chars });
  attack(g, g.find('p2', 'characters', p2Chars[0]!), g.leader('p1'));
  return g;
}

describe('EB01-037 Mr. 9', () => {
  it('K.O.s an opponent Character with cost 2 or less when the opponent attacks (DON!! −1 paid)', () => {
    const g = theyAttack();
    expect(yesIfAsked(g)).toBe(true);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c1, VN.c3, VN.c4].sort());
    expect(trash(g, 'p2')).toEqual([VN.c2]);
    expect(donOnField(g, 'p1')).toBe(9);
  });

  it('offers only cost 2 or less: Sunny-Kun (1) and Sai (2), not Marco (3) or Hajrudin (4)', () => {
    const g = theyAttack();
    yesIfAsked(g);
    payDon(g, 1);
    expect(offeredCards(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it("offers only the opponent's Characters, never your own", () => {
    const g = theyAttack({ characters: [N, VN.c1] });
    yesIfAsked(g);
    payDon(g, 1);
    const own = g.find('p1', 'characters', VN.c1);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === own)).toBe(false);
  });

  it('"up to 1": may choose nothing (the DON!! is already returned)', () => {
    const g = theyAttack();
    yesIfAsked(g);
    payDon(g, 1);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(4);
    expect(donOnField(g, 'p1')).toBe(9);
  });

  it("may decline the cost: no DON!! returned, nothing K.O.'d, the attack goes on", () => {
    const g = theyAttack();
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(donOnField(g, 'p1')).toBe(10);
    expect(chars(g, 'p2')).toHaveLength(4);
    expect(kind(g)).toBe('block');
  });

  it('can K.O. the attacking Character itself (cost 2): the attack ends without damage', () => {
    const g = theyAttack({}, [VN.c2, VN.c3]);
    yesIfAsked(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    finishBattle(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(g.zone('p1', 'life')).toHaveLength(4);
    expect(kind(g)).toBe('main');
  });

  it('[Once Per Turn]: not offered again on the second attack of the same turn', () => {
    const g = theyAttack();
    yesIfAsked(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    finishBattle(g);
    attack(g, g.find('p2', 'characters', VN.c3), g.leader('p1'));
    expect(kind(g)).toBe('block');
    expect(chars(g, 'p2')).toContain(VN.c2);
  });

  it('with no DON!! on the field the cost cannot be paid: nothing is offered', () => {
    const g = theyAttack({ costArea: { active: 0, rested: 0 } });
    expect(kind(g)).toBe('block');
    expect(D(g, 'p1').active).toBe(0);
  });

  it('does not fire when you attack on your own turn', () => {
    const g = game(LD.baroque, { characters: [N] }, { characters: [VN.c1] });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).not.toBe('optional');
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });
});
