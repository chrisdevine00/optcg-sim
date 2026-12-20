/**
 * ST04-016 Blast Breath (Event, Purple, cost 1, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[Counter] DON!! −1: Up to 1 of your Leader or Character cards gains +4000 power during this battle."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  chooseIfAsked,
  closeCounter,
  counterStep,
  donOf,
  eventCounterTargets,
  lifeCount,
  NF,
  payCost,
  playFromHand,
  pos,
  useCounter,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-016';

/** p2's Character `attacker` attacks p1's Leader; p1 is in the Counter Step holding Blast Breath. */
const leaderFight = (attacker: string, p1: Record<string, unknown> = {}) =>
  counterStep({ hand: [U], ...p1 }, { characters: [attacker] }, attacker);

function use(g: ReturnType<typeof pos>, target: string) {
  useCounter(g, g.find('p1', 'hand', U), target);
  payCost(g, 1);
  chooseIfAsked(g, [target]);
}

describe('ST04-016 Blast Breath', () => {
  it('without it a 5000 attacker beats the 5000 Leader (control)', () => {
    const { g } = leaderFight(VN.c3);
    closeCounter(g);
    expect(lifeCount(g, 'p1')).toBe(2);
  });

  it('[Counter]: the Leader gains +4000 power, the 5000 attack no longer deals damage', () => {
    const { g } = leaderFight(VN.c3);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
    closeCounter(g);
    expect(lifeCount(g, 'p1')).toBe(3);
  });

  it('the +4000 lasts only during this battle', () => {
    const { g } = leaderFight(VN.c3);
    use(g, g.leader('p1'));
    closeCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('+4000 is not enough against a 10000 power attacker (9000 < 10000): damage is dealt', () => {
    const { g } = leaderFight(NF.p10000);
    use(g, g.leader('p1'));
    closeCounter(g);
    expect(lifeCount(g, 'p1')).toBe(2);
  });

  it('can boost one of my Characters that is being attacked', () => {
    const g = pos(
      { hand: [U], characters: [{ card: VN.c1, rested: true }] },
      { characters: [VN.c3] },
      'p2',
    );
    const mine = at(g, 'p1', 'characters', VN.c1);
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c3), target: mine });
    act(g, { type: 'block', blocker: null });
    use(g, mine);
    expect(g.power(mine)).toBe(7000);
    closeCounter(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('costs 1 DON!! (rested) and DON!! −1 returns 1 DON!! to the DON!! deck', () => {
    const { g } = leaderFight(VN.c3);
    use(g, g.leader('p1'));
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, rested: 1, deck: 1 });
  });

  it('with exactly 1 DON!! on the field it can still be used (the rested one is returned)', () => {
    const { g } = leaderFight(VN.c3, { costArea: { active: 1, rested: 0 } });
    expect(canCounterWith(g, g.find('p1', 'hand', U))).toBe(true);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0, deck: 10 });
  });

  it('targets are my Leader and my Characters only, never the opponent’s', () => {
    const { g } = counterStep(
      { hand: [U], characters: [VN.c2] },
      { characters: [VN.c3, VN.c1] },
      VN.c3,
    );
    const targets = eventCounterTargets(g, g.find('p1', 'hand', U)).sort();
    expect(targets).toEqual([g.leader('p1'), at(g, 'p1', 'characters', VN.c2)].sort());
  });

  it('it is a [Counter] only: it cannot be played in my Main Phase', () => {
    const g = pos({ hand: [U] }, {});
    const ev = at(g, 'p1', 'hand', U);
    expect(
      g.legal().some((a) => (a.type === 'playCard' || a.type === 'activate') && a.card === ev),
    ).toBe(false);
    void playFromHand;
  });
});
