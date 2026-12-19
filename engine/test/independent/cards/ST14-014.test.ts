/**
 * ST14-014 Gum-Gum Giant Rifle (Black Event, cost 1, {Straw Hat Crew}).
 * "[Counter] If you have a Character with a cost of 8 or more, up to 1 of your Leader or Character
 *  cards gains +3000 power during this battle."
 * "[Trigger] Add up to 1 of your Character cards with a cost of 2 or less from your trash to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chooseNone,
  closeEmpty,
  don,
  hand,
  hitLeader,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  S,
  SH,
  trash,
  VN,
} from './helpers-st10-14-ind-g2.ts';

const GR = 'ST14-014';
/** p2 attacks p1's Leader (5000) with a 6000 Character; p1 reaches the Counter Step. */
function counterStep(
  mine: (string | { card: string; don?: number })[] = [],
  leader: string | { card: string; don: number } = LDR.black,
) {
  const g = mk({ leader, hand: [GR], characters: mine }, { characters: [S.c4] }, 'p2');
  attack(g, at(g, 'p2', 'characters', S.c4), g.leader('p1'));
  act(g, { type: 'block', blocker: null });
  return g;
}
const use = (g: ReturnType<typeof mk>) =>
  act(
    g,
    g.legal().find((a) => a.type === 'activate')!,
  );

describe('ST14-014 Gum-Gum Giant Rifle', () => {
  it('[Counter] with an 8-cost Character: the Leader gets +3000 (5000 -> 8000) during this battle', () => {
    const g = counterStep([SH.c8]);
    use(g);
    pick(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(don(g, 'p1').rested).toBe(1);
    expect(trash(g, 'p1')).toEqual([GR]);
  });

  it('the boosted Leader beats the 6000 attacker: no Life is lost', () => {
    const g = counterStep([SH.c8]);
    use(g);
    pick(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('can boost a Character instead', () => {
    const g = counterStep([SH.c8]);
    use(g);
    pick(g, at(g, 'p1', 'characters', SH.c8));
    expect(g.power(at(g, 'p1', 'characters', SH.c8))).toBe(12000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('without an 8-cost Character (a 7-cost one) there is no +3000', () => {
    const g = counterStep([SH.c7]);
    if (g.legal().some((a) => a.type === 'activate')) {
      use(g);
      closeEmpty(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with no Character at all there is no +3000', () => {
    const g = counterStep([]);
    if (g.legal().some((a) => a.type === 'activate')) {
      use(g);
      closeEmpty(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("the Leader ST14-001's +1 cost makes a printed 7-cost Character count", () => {
    const g = counterStep([SH.c7], { card: LDR.luffyB, don: 1 });
    use(g);
    pick(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000); // 5000 + 3000, +1000 from the Leader's own 8-cost clause (no DON!! power on the opponent's turn)
  });

  it('"up to 1": the boost may be skipped', () => {
    const g = counterStep([SH.c8]);
    use(g);
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: adds a Character with cost 2 or less from the trash to the hand', () => {
    const g = mk(
      { leader: LDR.black, life: [GR, VN.mohji, VN.mohji], trash: [S.c2, S.c3, S.c1] },
      { characters: [S.c6] },
      'p2',
    );
    hitLeader(g, at(g, 'p2', 'characters', S.c6));
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([S.c1, S.c2].sort());
    pick(g, at(g, 'p1', 'trash', S.c2));
    expect(hand(g)).toEqual([S.c2]);
    expect(trash(g, 'p1').sort()).toEqual([GR, S.c1, S.c3].sort());
  });

  it('[Trigger]: a cost-3 Character alone cannot be added; "up to 1" may take nothing', () => {
    const g = mk(
      { leader: LDR.black, life: [GR, VN.mohji, VN.mohji], trash: [S.c3, S.c2] },
      { characters: [S.c6] },
      'p2',
    );
    hitLeader(g, at(g, 'p2', 'characters', S.c6));
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(hand(g)).toEqual([]);
  });

  it('[Trigger] has no cost: no DON!! is rested', () => {
    const g = mk(
      { leader: LDR.black, life: [GR, VN.mohji, VN.mohji], trash: [S.c1] },
      { characters: [S.c6] },
      'p2',
    );
    hitLeader(g, at(g, 'p2', 'characters', S.c6));
    act(g, { type: 'trigger', activate: true });
    pick(g, at(g, 'p1', 'trash', S.c1));
    expect(don(g, 'p1').rested).toBe(0);
  });
});
