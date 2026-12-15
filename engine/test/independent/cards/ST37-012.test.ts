/**
 * ST37-012 Chaka & Pell (Blue Character, cost 5, 6000, no Counter, {Alabasta}).
 * "[Rush] [On Your Opponent's Attack] [Once Per Turn] You may trash 1 card from your hand: If your
 *  Leader has the {Alabasta} type, make this Character the new target of the attack."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  atMain,
  chars,
  choose,
  decline,
  decision,
  endBattle,
  hand,
  kind,
  LD,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const CP = 'ST37-012';

/** p2's 5000 Character attacks p1's Leader. p1 owes the [On Your Opponent's Attack] question. */
function theyAttackLeader(p1: Parameters<typeof pos>[0], p2chars: string[] = [VN.c3]) {
  const g = pos({ characters: [CP], ...p1 }, { characters: p2chars }, 'p2');
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', p2chars[0]!),
    target: g.leader('p1'),
  });
  return g;
}

function payOne(g: ReturnType<typeof pos>, card: string) {
  if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', card)]);
}

describe('ST37-012 Chaka & Pell', () => {
  it('[Rush]: can attack the turn it is played', () => {
    const g = pos({ hand: [CP] }, {});
    const id = playFromHand(g, CP);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === id)).toBe(true);
  });

  it('Alabasta Leader: pay 1 card, the attack is redirected to Chaka & Pell and the Leader takes nothing', () => {
    const g = theyAttackLeader({ leader: LD.vivi, hand: [VN.c1] });
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    accept(g);
    payOne(g, VN.c1);
    expect(trash(g)).toEqual([VN.c1]);
    endBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    // 5000 attacker vs 6000 Chaka & Pell: nobody is K.O.'d.
    expect(chars(g, 'p1')).toEqual([CP]);
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('without the redirect the same attack hits the Leader (control)', () => {
    const g = theyAttackLeader({ leader: LD.vivi, hand: [VN.c1] });
    decline(g);
    endBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(trash(g)).toEqual([]);
    expect(hand(g)).toContain(VN.c1);
  });

  it('redirected to a weaker Chaka & Pell fight: a 7000 attacker K.O.s it (battle really targets it)', () => {
    const g = theyAttackLeader({ leader: LD.vivi, hand: [VN.c1] }, [VN.c5]);
    accept(g);
    payOne(g, VN.c1);
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g).sort()).toEqual([CP, VN.c1].sort());
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('non-Alabasta Leader: the card is trashed (cost) but the target does not change', () => {
    const g = theyAttackLeader({ leader: LD.luffy, hand: [VN.c1] });
    if (kind(g) !== 'optional') throw new Error('not offered');
    accept(g);
    payOne(g, VN.c1);
    endBattle(g);
    expect(trash(g)).toEqual([VN.c1]);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('an empty hand cannot pay: no redirect happens', () => {
    const g = theyAttackLeader({ leader: LD.vivi, hand: [] });
    if (kind(g) === 'optional' && !g.legal().some((a) => a.type === 'optional' && a.accept))
      decline(g);
    expect(decision(g)?.kind).not.toBe('optional');
    endBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('an attack on another of my Characters can be redirected to Chaka & Pell as well', () => {
    const g = pos(
      { leader: LD.vivi, characters: [CP, { card: VN.c2, rested: true }], hand: [VN.c1] },
      { characters: [VN.c3] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c3),
      target: at(g, 'p1', 'characters', VN.c2),
    });
    expect(kind(g)).toBe('optional');
    accept(g);
    payOne(g, VN.c1);
    endBattle(g);
    // The 4000 power Character survives: the fight was with the 6000 Chaka & Pell.
    expect(chars(g, 'p1').sort()).toEqual([CP, VN.c2].sort());
  });

  it('[Once Per Turn]: a second attack in the same turn is not offered the redirect', () => {
    const g = pos(
      { leader: LD.vivi, characters: [CP], hand: [VN.c1, VN.c2] },
      { characters: [VN.c3, VN.c3] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c3, 0),
      target: g.leader('p1'),
    });
    accept(g);
    payOne(g, VN.c1);
    endBattle(g);
    expect(atMain(g, 'p2')).toBe(true);
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c3, 1),
      target: g.leader('p1'),
    });
    expect(kind(g)).not.toBe('optional');
    endBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });
});
