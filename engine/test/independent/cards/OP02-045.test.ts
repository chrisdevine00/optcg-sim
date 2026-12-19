/**
 * OP02-045 Three Sword Style Oni Giri (Green Event, cost 3, {FILM}/{Straw Hat Crew}/{Supernovas}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +6000 power during this battle. Then,
 * play up to 1 Character card with a cost of 3 or less and no base effect from your hand."
 * "[Trigger] Rest up to 1 of your opponent's Leader or Character cards with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  choose,
  chooseIfAsked,
  chooseNone,
  choices,
  don,
  finishBattle,
  GR,
  inZone,
  isRested,
  kind,
  N,
  offeredIds,
  p2AttacksLeader,
  passBlock,
  pos,
  rested,
  useCounter,
  WB2,
} from './helpers-op02-ind-g2.ts';

const E = 'OP02-045';

/** p2's `N.c8` (10000) attacks p1's Leader (5000); p1 holds Oni Giri and `hand`. */
function counterStep(hand: string[] = [], p1: object = {}) {
  const g = pos({ hand: [E, ...hand], ...p1 }, { characters: [N.c8] }, 'p2');
  p2AttacksLeader(g, N.c8);
  passBlock(g);
  return g;
}
const use = (g: ReturnType<typeof counterStep>, target: string) => {
  useCounter(g, at(g, 'p1', 'hand', E), target);
  chooseIfAsked(g, [target]);
};

describe('OP02-045 Three Sword Style Oni Giri', () => {
  it('[Counter]: +6000 on the Leader this battle (5000 -> 11000) stops a 10000 attack; costs 3', () => {
    const g = counterStep();
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(11000);
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
    if (kind(g) === 'choose') chooseNone(g);
    finishBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the +6000 lasts only during the battle', () => {
    const g = counterStep();
    use(g, g.leader('p1'));
    if (kind(g) === 'choose') chooseNone(g);
    finishBattle(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('can boost a Character instead of the Leader', () => {
    const g = pos({ hand: [E], characters: [rested(N.c4)] }, { characters: [N.c8] }, 'p2');
    // p2 attacks the rested 6000 Character; +6000 -> 12000 beats 10000.
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', N.c8),
      target: at(g, 'p1', 'characters', N.c4),
    });
    passBlock(g);
    use(g, at(g, 'p1', 'characters', N.c4));
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(at(g, 'p1', 'characters', N.c4))).toBe(12000);
    finishBattle(g);
    expect(inZone(g, 'p1', 'characters', N.c4)).toBe(true);
  });

  it('then plays a cost-3-or-less Character with no base effect from hand for free', () => {
    const g = counterStep([N.c3]);
    use(g, g.leader('p1'));
    expect(kind(g)).toBe('choose');
    expect(offeredIds(g)).toEqual([N.c3]);
    choose(g, [at(g, 'p1', 'hand', N.c3)]);
    expect(inZone(g, 'p1', 'characters', N.c3)).toBe(true);
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });

  it('"cost of 3 or less": costs 1 and 3 are offered, cost 4 is not', () => {
    const g = counterStep([WB2.sunny1, N.c3, N.c4]);
    use(g, g.leader('p1'));
    expect(offeredIds(g)).toEqual([WB2.sunny1, N.c3].sort());
  });

  it('"no base effect": a Character with an effect (Trafalgar Law, cost 2) is not offered', () => {
    const g = counterStep([GR.law2, N.c2]);
    use(g, g.leader('p1'));
    expect(offeredIds(g)).toEqual([N.c2]);
  });

  it('only Character cards: a cost-3 Event in hand is not offered', () => {
    const g = counterStep([GR.filmEvent, N.c3]);
    use(g, g.leader('p1'));
    expect(offeredIds(g)).toEqual([N.c3]);
  });

  it('"up to 1": may play nothing, and may play only one of two', () => {
    const g = counterStep([N.c3, N.c2]);
    use(g, g.leader('p1'));
    chooseNone(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    const g2 = counterStep([N.c3, N.c2]);
    use(g2, g2.leader('p1'));
    choose(g2, [at(g2, 'p1', 'hand', N.c3)]);
    expect(g2.zone('p1', 'characters')).toHaveLength(1);
  });

  it('the played Character can be the Counter target of the next step? No: it enters after the boost, so the Leader keeps +6000 and the new Character is unboosted', () => {
    const g = counterStep([N.c3]);
    use(g, g.leader('p1'));
    choose(g, [at(g, 'p1', 'hand', N.c3)]);
    expect(g.power(at(g, 'p1', 'characters', N.c3))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(11000);
  });

  it('is a [Counter] Event: cannot be activated from hand in the Main Phase', () => {
    const g = pos({ hand: [E] }, {});
    expect(
      g
        .legal()
        .some(
          (a) =>
            (a.type === 'activate' || a.type === 'playCard') && a.card === at(g, 'p1', 'hand', E),
        ),
    ).toBe(false);
  });

  it('cannot be used with fewer than 3 active DON!!', () => {
    const g = counterStep([], { costArea: { active: 2, rested: 8 } });
    expect(canCounterWith(g, at(g, 'p1', 'hand', E))).toBe(false);
  });

  it('[Trigger]: rests an opponent Character with a cost of 5 or less (cost 6 is not offered)', () => {
    const g = pos({ life: [E, N.c1, N.c1] }, { characters: [N.c8, N.c5, N.c6] }, 'p2');
    p2AttacksLeader(g, N.c8);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    const offered = choices(g).map((i) => g.card(i).card);
    expect(offered).toContain(N.c5);
    expect(offered).not.toContain(N.c6);
    expect(offered).not.toContain(N.c8);
    choose(g, [at(g, 'p2', 'characters', N.c5)]);
    expect(isRested(g, at(g, 'p2', 'characters', N.c5))).toBe(true);
  });

  it('[Trigger]: the text names "Leader or Character", so the opponent Leader can be rested too', () => {
    const g = pos({ life: [E, N.c1, N.c1] }, { characters: [N.c8] }, 'p2');
    p2AttacksLeader(g, N.c8);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(choices(g)).toContain(g.leader('p2'));
    choose(g, [g.leader('p2')]);
    expect(isRested(g, g.leader('p2'))).toBe(true);
  });

  it('[Trigger]: "up to 1" lets you rest nothing, and declining the Trigger rests nothing', () => {
    const g = pos({ life: [E, N.c1, N.c1] }, { characters: [N.c8, N.c5] }, 'p2');
    p2AttacksLeader(g, N.c8);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', N.c5))).toBe(false);
    const g2 = pos({ life: [E, N.c1, N.c1] }, { characters: [N.c8, N.c5] }, 'p2');
    p2AttacksLeader(g2, N.c8);
    passBlock(g2);
    act(g2, { type: 'endCounter' });
    act(g2, { type: 'trigger', activate: false });
    expect(isRested(g2, at(g2, 'p2', 'characters', N.c5))).toBe(false);
  });
});
