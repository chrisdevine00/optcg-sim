/**
 * P-067 Eustass"Captain"Kid (Green Character, cost 5, 6000, no Counter, {Kid Pirates}/{Supernovas}).
 * "If this Character is rested, your opponent cannot attack any card other than the Character [Eustass"Captain"Kid]."
 *
 * Attacks on Characters are only possible against rested Characters (CR 7-1-1-2); Leaders can always be attacked.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attackTargets,
  endBattle,
  LD,
  pos,
  VN,
} from './helpers-p2-ind-g2.ts';

const KID = 'P-067';
const rest = (card: string) => ({ card, rested: true });

/** p2 is active with a 7000 Character; p1 owns the defending side. */
function game(p1: Parameters<typeof pos>[0]) {
  const g = pos(p1, { characters: [VN.c5] }, 'p2');
  return { g, atk: at(g, 'p2', 'characters', VN.c5) };
}

describe('P-067 Eustass"Captain"Kid', () => {
  it('rested: the only legal target is Kid himself, the Leader cannot be attacked', () => {
    const { g, atk } = game({ characters: [rest(KID)] });
    expect(attackTargets(g, atk)).toEqual([at(g, 'p1', 'characters', KID)]);
  });

  it('active (not rested): the Leader can be attacked as usual', () => {
    const { g, atk } = game({ characters: [KID] });
    expect(attackTargets(g, atk)).toEqual([g.leader('p1')]);
  });

  it('rested Kid and another rested Character: the other Character cannot be attacked', () => {
    const { g, atk } = game({ characters: [rest(KID), rest(VN.c3)] });
    expect(attackTargets(g, atk)).toEqual([at(g, 'p1', 'characters', KID)]);
  });

  it('rested Kid and an active Character: Kid is still the only target', () => {
    const { g, atk } = game({ characters: [rest(KID), VN.c3] });
    expect(attackTargets(g, atk)).toEqual([at(g, 'p1', 'characters', KID)]);
  });

  it('two rested [Eustass"Captain"Kid] Characters: both can be attacked, nothing else', () => {
    const { g, atk } = game({ characters: [rest(KID), rest(KID), rest(VN.c3)] });
    expect(attackTargets(g, atk)).toEqual(
      [at(g, 'p1', 'characters', KID, 0), at(g, 'p1', 'characters', KID, 1)].sort(),
    );
  });

  it('a Leader named [Eustass"Captain"Kid] is not "the Character" Kid: it still cannot be attacked', () => {
    const { g, atk } = game({ leader: LD.kid, characters: [rest(KID)] });
    expect(attackTargets(g, atk)).toEqual([at(g, 'p1', 'characters', KID)]);
  });

  it('it applies to every attacker of the opponent, Leader included', () => {
    const g = pos({ characters: [rest(KID)] }, { characters: [VN.c5] }, 'p2');
    expect(attackTargets(g, g.leader('p2'))).toEqual([at(g, 'p1', 'characters', KID)]);
  });

  it('when Kid is K.O.’d in that attack the restriction ends: the Leader can be attacked again', () => {
    const g = pos({ characters: [rest(KID)] }, { characters: [VN.c5, VN.c4] }, 'p2');
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c5),
      target: at(g, 'p1', 'characters', KID),
    });
    endBattle(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(attackTargets(g, at(g, 'p2', 'characters', VN.c4))).toEqual([g.leader('p1')]);
  });

  it('it does not limit my own attacks: on my turn I can attack the opponent’s Leader', () => {
    const g = pos({ characters: [rest(KID), VN.c3] }, {});
    expect(attackTargets(g, at(g, 'p1', 'characters', VN.c3))).toEqual([g.leader('p2')]);
  });
});
