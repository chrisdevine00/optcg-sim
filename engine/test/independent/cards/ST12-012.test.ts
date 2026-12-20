/**
 * ST12-012 Charlotte Pudding (Blue Character, cost 2, 2000, Counter +2000, {Big Mom Pirates}).
 * "[Activate:Main] Return this Character to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../../src/testing.ts';
import {
  abilities,
  activate,
  at,
  canActivate,
  chars,
  don,
  hand,
  kind,
  LDR,
  mk,
  playFromHand,
  S,
  idle,
} from './helpers-st10-14-ind-g2.ts';

const P = 'ST12-012';

describe('ST12-012 Charlotte Pudding', () => {
  it("[Activate:Main] returns it to its owner's hand", () => {
    const g = mk({ leader: LDR.blue, characters: [P] });
    activate(g, at(g, 'p1', 'characters', P));
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toEqual([P]);
    expect(idle(g)).toBe(true);
  });

  it('has no DON!! or rest cost: usable at once and even when already rested', () => {
    const g = mk({
      leader: LDR.blue,
      characters: [{ card: P, rested: true }],
      costArea: { active: 0, rested: 10 },
    });
    expect(canActivate(g, at(g, 'p1', 'characters', P))).toBe(true);
    activate(g, at(g, 'p1', 'characters', P));
    expect(hand(g)).toEqual([P]);
  });

  it('is usable the turn it was played', () => {
    const g = mk({ leader: LDR.blue, hand: [P] });
    playFromHand(g, P);
    expect(canActivate(g, at(g, 'p1', 'characters', P))).toBe(true);
    activate(g, at(g, 'p1', 'characters', P));
    expect(hand(g)).toEqual([P]);
  });

  it('only returns itself: other Characters stay', () => {
    const g = mk({ leader: LDR.blue, characters: [S.c3, P, S.c4] });
    activate(g, at(g, 'p1', 'characters', P));
    expect(chars(g, 'p1').sort()).toEqual([S.c3, S.c4].sort());
  });

  it('DON!! given to Pudding go back to the cost area rested when it returns', () => {
    const g = mk({ leader: LDR.blue, characters: [{ card: P, don: 2 }] });
    expect(don(g, 'p1').rested).toBe(0);
    activate(g, at(g, 'p1', 'characters', P));
    expect(don(g, 'p1').rested).toBe(2);
    expect(don(g, 'p1').active).toBe(8);
  });

  it('can be played again for 2 after it was returned, and used again (no once-per-turn limit)', () => {
    const g = mk({ leader: LDR.blue, characters: [P] });
    activate(g, at(g, 'p1', 'characters', P));
    playFromHand(g, P);
    expect(abilities(g, at(g, 'p1', 'characters', P))).toHaveLength(1);
    activate(g, at(g, 'p1', 'characters', P));
    expect(hand(g)).toEqual([P]);
  });

  it('is not offered for a copy in the hand', () => {
    const g = mk({ leader: LDR.blue, hand: [P] });
    g.state = withAbilities(g.state, LDR.blue, []); // ST03-001's own [Activate: Main] is not under test
    expect(g.legal().some((a) => a.type === 'activate')).toBe(false);
    expect(kind(g)).toBe('main');
  });
});
