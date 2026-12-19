/**
 * EB01-034 Ms. Wednesday (Character, Purple, cost 3, 4000, Counter +1000, {Baroque Works}).
 * "[Blocker]
 *  [On Your Opponent's Attack] [Once Per Turn] DON!! −1: If your Leader's type includes "Baroque Works",
 *  add up to 1 DON!! card from your DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  D,
  decision,
  decline,
  donOnField,
  finishBattle,
  gameTheirs,
  game,
  kind,
  LD,
  payDon,
  takeMost,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const W = 'EB01-034';
const DON = { costArea: { active: 3, rested: 3 } };

/** p2 attacks p1's Leader; stops at the first decision the attack raises. */
function theyAttack(
  leader: string = LD.baroque,
  p1: Record<string, unknown> = {},
  p2: Record<string, unknown> = {},
) {
  const g = gameTheirs(
    leader,
    { characters: [W], ...DON, ...p1 },
    { characters: [VN.c1, VN.c2], ...p2 },
  );
  attack(g, g.find('p2', 'characters', VN.c1), g.leader('p1'));
  return g;
}

describe('EB01-034 Ms. Wednesday', () => {
  it('[Blocker]: can block an attack on the Leader', () => {
    const g = theyAttack();
    yesIfAsked(g);
    payDon(g, 1, 'costRested');
    takeMost(g);
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', W)]);
  });

  it("[On Your Opponent's Attack] with a Baroque Works Leader: DON!! −1 then +1 DON!! from the deck, set active", () => {
    const g = theyAttack();
    expect(yesIfAsked(g)).toBe(true);
    payDon(g, 1, 'costRested');
    takeMost(g);
    // before: 3 active, 3 rested, deck 4. After −1 (rested): 3/2, deck 5. +1 active: 4/2, deck 4.
    expect(D(g, 'p1')).toMatchObject({ active: 4, rested: 2, deck: 4 });
  });

  it('the DON!! −1 may return an active DON!! as well; the added DON!! is active (field count unchanged)', () => {
    const g = theyAttack();
    yesIfAsked(g);
    payDon(g, 1, 'costActive');
    takeMost(g);
    expect(D(g, 'p1')).toMatchObject({ active: 3, rested: 3, deck: 4 });
    expect(donOnField(g, 'p1')).toBe(6);
  });

  it('a Leader whose type does not include "Baroque Works": the DON!! is returned but none is added', () => {
    const g = theyAttack(LD.luffy);
    if (yesIfAsked(g)) payDon(g, 1, 'costRested');
    takeMost(g);
    expect(donOnField(g, 'p1')).toBe(5);
    expect(D(g, 'p1').deck).toBe(5);
  });

  it('"may" cost: declining returns no DON!! and adds none', () => {
    const g = theyAttack();
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(D(g, 'p1')).toMatchObject({ active: 3, rested: 3, deck: 4 });
    expect(kind(g)).toBe('block');
  });

  it('[Once Per Turn]: a second attack in the same turn does not offer the effect again', () => {
    const g = theyAttack();
    yesIfAsked(g);
    payDon(g, 1, 'costRested');
    takeMost(g);
    finishBattle(g);
    expect(kind(g)).toBe('main');
    const before = { ...D(g, 'p1') };
    attack(g, g.find('p2', 'characters', VN.c2), g.leader('p1'));
    expect(kind(g)).toBe('block');
    expect(D(g, 'p1')).toMatchObject(before);
  });

  it('[Once Per Turn]: declining the cost does not use the effect up, so it is offered again on the next attack', () => {
    const g = theyAttack();
    decline(g);
    finishBattle(g);
    attack(g, g.find('p2', 'characters', VN.c2), g.leader('p1'));
    expect(kind(g)).toBe('optional');
  });

  it('fires when the attack targets one of your Characters too', () => {
    const g = gameTheirs(
      LD.baroque,
      { characters: [{ card: W }, { card: VN.c1, rested: true }], ...DON },
      { characters: [VN.c3] },
    );
    attack(g, g.find('p2', 'characters', VN.c3), g.find('p1', 'characters', VN.c1));
    expect(kind(g)).toBe('optional');
  });

  it('does not fire on your own turn when you attack', () => {
    const g = game(LD.baroque, { characters: [W], ...DON }, { characters: [VN.c1] });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).not.toBe('optional');
    void act;
    void decision;
  });
});
