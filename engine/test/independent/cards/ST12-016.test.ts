/**
 * ST12-016 Lion Strike (Green Event, cost 2, {Straw Hat Crew}).
 * "[Main]/[Counter] Rest up to 1 of your opponent's Leader or Character cards with a cost of 4 or less."
 * "[Trigger] Activate this card's [Main] effect."
 * Reading: M6b-Q48, the cost limit restricts the Characters only; the opposing Leader is always
 * eligible (review m6b-ST-10-14 R3 corrected the two tests that assumed CR 2-7-5 excludes it).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  chooseNone,
  closeEmpty,
  hitLeader,
  isRested,
  kind,
  LDR,
  mk,
  pick,
  playFromHand,
  S,
  don,
  offeredCards,
  choices,
  trash,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const LS = 'ST12-016';

describe('ST12-016 Lion Strike', () => {
  it('[Main]: rests the chosen opponent Character with cost 4 or less', () => {
    const g = mk({ leader: LDR.green, hand: [LS] }, { characters: [S.c4] });
    playFromHand(g, LS);
    pick(g, at(g, 'p2', 'characters', S.c4));
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
    expect(trash(g, 'p1')).toEqual([LS]);
    expect(don(g, 'p1').rested).toBe(2);
  });

  it('[Main]: cost 5 is not a legal target (boundary), cost 4 is', () => {
    const g = mk({ leader: LDR.green, hand: [LS] }, { characters: [S.c5, S.c4, S.c1] });
    playFromHand(g, LS);
    const offered = offeredCards(g).filter((c) => c !== LDR.red);
    expect(offered).toEqual([S.c1, S.c4].sort());
  });

  it('[Main] "up to 1": may choose nothing', () => {
    const g = mk({ leader: LDR.green, hand: [LS] }, { characters: [S.c2] });
    playFromHand(g, LS);
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(false);
  });

  it('rests only one card', () => {
    const g = mk({ leader: LDR.green, hand: [LS] }, { characters: [S.c2, S.c3] });
    playFromHand(g, LS);
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(false);
  });

  // M6b-Q48 (review m6b-ST-10-14 R3): the cost limit restricts the Characters only; the opposing
  // Leader is always eligible.
  it('M6b-Q48: the opponent Leader is a legal target', () => {
    const g = mk({ leader: LDR.green, hand: [LS] }, { characters: [S.c2] });
    playFromHand(g, LS);
    expect(choices(g)).toContain(g.leader('p2'));
  });

  it('M6b-Q48: with only a cost-5 Character and a Leader on their side, only the Leader is offered', () => {
    const g = mk({ leader: LDR.green, hand: [LS] }, { characters: [S.c5] });
    playFromHand(g, LS);
    expect(choices(g)).toEqual([g.leader('p2')]);
    pick(g, g.leader('p2'));
    expect(isRested(g, g.leader('p2'))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
  });

  it('[Counter]: during the opponent attack, rests an attacking-side Character (cost 4 or less) from the Counter Step', () => {
    const g = mk({ leader: LDR.green, hand: [LS] }, { characters: [S.c6, S.c2] }, 'p2');
    attack(g, at(g, 'p2', 'characters', S.c6), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).toBe('counter');
    act(
      g,
      g.legal().find((a) => a.type === 'activate')!,
    );
    pick(g, at(g, 'p2', 'characters', S.c2));
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(true);
    expect(trash(g, 'p1')).toEqual([LS]);
  });

  it('[Counter]: the attacking Character (cost 6) is not a legal target; the battle goes on', () => {
    const g = mk({ leader: LDR.green, hand: [LS] }, { characters: [S.c6] }, 'p2');
    attack(g, at(g, 'p2', 'characters', S.c6), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    act(
      g,
      g.legal().find((a) => a.type === 'activate')!,
    );
    closeEmpty(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c6))).toBe(true); // it is rested by attacking, not by this effect
    expect(chars(g, 'p2')).toEqual([S.c6]);
  });

  it('[Trigger]: when revealed from Life it activates the [Main] effect for free', () => {
    const g = mk(
      { leader: LDR.green, life: [LS, S.mohji, S.mohji] },
      { characters: [S.c6, S.c3] },
      'p2',
    );
    hitLeader(g, at(g, 'p2', 'characters', S.c6));
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    pick(g, at(g, 'p2', 'characters', S.c3));
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(true);
    expect(don(g, 'p1').rested).toBe(0);
    expect(trash(g, 'p1')).toEqual([LS]);
    void attack;
    void idle;
  });
});
