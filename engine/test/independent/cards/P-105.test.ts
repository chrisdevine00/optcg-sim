/**
 * P-105 Sabo (Black Character, cost 4, 6000, {Revolutionary Army}).
 * "If your Leader has the {Revolutionary Army} type, this Character gains [Blocker] and +4 cost.
 * [On Play] You may add 1 card from the top or bottom of your Life cards to your hand: Give up to 1
 * rested DON!! card to your Leader or 1 of your Characters."
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  accept,
  act,
  at,
  atMain,
  choose,
  chooseNone,
  decline,
  hand,
  kind,
  LD,
  LD2,
  playFromHand,
  pos,
  restedDon,
  VN,
} from './helpers-prest-ind-g1.ts';

const S = 'P-105';
const LIFE = [VN.c2, VN.c3, VN.c4]; // top first

const blockers = (g: TestGame) =>
  g.legal().flatMap((a) => (a.type === 'block' && a.blocker !== null ? [a.blocker] : []));

function attacked(leader: string) {
  const g = pos({ leader, characters: [S] }, { characters: [VN.c1] }, 'p2');
  act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
  return g;
}

function played(life = LIFE) {
  const g = pos({ leader: LD2.dragon, hand: [S], characters: [VN.c1], life });
  playFromHand(g, S);
  return g;
}

describe('P-105 Sabo', () => {
  it('Revolutionary Army Leader: Sabo can block', () => {
    const g = attacked(LD2.dragon);
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', S)]);
  });

  it('Leader without the type: Sabo has no [Blocker]', () => {
    const g = attacked(LD.luffy);
    expect(blockers(g)).toEqual([]);
  });

  it('Revolutionary Army Leader: Sabo costs 4 more (8); otherwise 4', () => {
    const a = pos({ leader: LD2.dragon, characters: [S] });
    expect(a.card(at(a, 'p1', 'characters', S)).cost).toBe(8);
    const b = pos({ leader: LD.luffy, characters: [S] });
    expect(b.card(at(b, 'p1', 'characters', S)).cost).toBe(4);
  });

  it('[On Play] is optional: asked first; declining adds nothing and gives no DON!!', () => {
    const g = played();
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(hand(g)).toEqual([]);
    expect(g.life('p1')).toBe(3);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('yes + top: the top Life card goes to the hand, then 1 rested DON!! is given to the Leader', () => {
    const g = played();
    accept(g);
    act(g, { type: 'pick', choice: { option: 'top' } });
    expect(hand(g)).toEqual([VN.c2]);
    expect(g.life('p1')).toBe(2);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(restedDon(g, 'p1')).toBe(3);
    expect(atMain(g)).toBe(true);
  });

  it('yes + bottom: the bottom Life card goes to the hand', () => {
    const g = played();
    accept(g);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    expect(hand(g)).toEqual([VN.c4]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([VN.c2, VN.c3]);
  });

  it('the DON!! may go to one of my Characters instead of the Leader', () => {
    const g = played();
    accept(g);
    act(g, { type: 'pick', choice: { option: 'top' } });
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c1)).don).toBe(1);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('"up to 1": the DON!! may be left, but the Life card was already paid', () => {
    const g = played();
    accept(g);
    act(g, { type: 'pick', choice: { option: 'top' } });
    chooseNone(g);
    expect(hand(g)).toEqual([VN.c2]);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('no Life cards: the cost cannot be paid, so no DON!! is given', () => {
    const g = played([]);
    if (kind(g) === 'optional') decline(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(hand(g)).toEqual([]);
  });
});
