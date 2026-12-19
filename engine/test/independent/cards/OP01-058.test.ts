/**
 * OP01-058 Punk Gibson (Green Event, cost 2, {Kid Pirates}/{Supernovas}).
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle.
 * Then, rest up to 1 of your opponent's Characters with a cost of 4 or less.
 * [Trigger] Rest up to 1 of your opponent's Characters."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  hand,
  hitRevealsTrigger,
  kind,
  offered,
  pos,
  restedDon,
  takeHit,
  toCounterStep,
  trash,
  useCounter,
  VN,
  type Side,
} from './helpers-op01-ind-g3.ts';

const E = 'OP01-058';
const isRested = (g: ReturnType<typeof pos>, card: string) =>
  g.card(at(g, 'p2', 'characters', card)).rested;

/** p2's 8000 power Thatch-class attacker (VN.c6) attacks p1's Leader; p1 holds the Event. */
function counterGame(p2Others: Side['characters'] = []) {
  const g = pos({ hand: [E] }, { characters: [VN.c6, ...p2Others] }, 'p2');
  toCounterStep(g, VN.c6);
  return g;
}
const use = (g: ReturnType<typeof pos>, target: string) => {
  useCounter(g, at(g, 'p1', 'hand', E), target);
  chooseIfAsked(g, [target]);
};

describe('OP01-058 Punk Gibson: [Counter]', () => {
  it('+4000 on the Leader: an 8000 attacker no longer hits the 9000 Leader (3 Life kept)', () => {
    const g = counterGame();
    use(g, g.leader('p1'));
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    takeHit(g);
    expect(g.life('p1')).toBe(3);
  });

  it('+4000 can go to a Character instead: a rested 5000 Character survives an 8000 attacker at 9000', () => {
    const g = pos(
      { hand: [E], characters: [{ card: VN.c3, rested: true }] },
      { characters: [VN.c6] },
      'p2',
    );
    const marco = at(g, 'p1', 'characters', VN.c3);
    toCounterStep(g, VN.c6, marco);
    use(g, marco);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(marco)).toBe(9000);
    act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).toEqual([VN.c3]);
  });

  it('costs 2 DON!! and the Event is trashed', () => {
    const g = counterGame();
    use(g, g.leader('p1'));
    if (kind(g) === 'choose') chooseNone(g);
    expect(restedDon(g, 'p1')).toBe(2);
    expect(trash(g, 'p1')).toEqual([E]);
    expect(hand(g)).toEqual([]);
  });

  it('"Then, rest up to 1": rests an opponent Character with cost 4 or less (cost 4 is the boundary)', () => {
    const g = counterGame([VN.c4]);
    use(g, g.leader('p1'));
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(isRested(g, VN.c4)).toBe(true);
  });

  it('a cost 5 Character is not offered, nor the cost 6 attacker', () => {
    const g = counterGame([VN.c5, VN.c2]);
    use(g, g.leader('p1'));
    expect(offered(g)).toEqual([VN.c2]);
  });

  it('"up to 1": may rest nothing, the +4000 still applies', () => {
    const g = counterGame([VN.c2]);
    use(g, g.leader('p1'));
    chooseNone(g);
    expect(isRested(g, VN.c2)).toBe(false);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('only one Character is rested even with two eligible', () => {
    const g = counterGame([VN.c2, VN.c3]);
    use(g, g.leader('p1'));
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(isRested(g, VN.c2)).toBe(true);
    expect(isRested(g, VN.c3)).toBe(false);
  });
});

describe('OP01-058 Punk Gibson: [Trigger]', () => {
  const A = VN.c3;
  const trig = (others: Side['characters']) =>
    pos({ life: [E, VN.mohji, VN.mohji] }, { characters: [A, ...(others ?? [])] }, 'p2');

  it('rests an opponent Character of any cost (cost 8 included)', () => {
    const g = trig([VN.c8]);
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', VN.c8)]);
    expect(isRested(g, VN.c8)).toBe(true);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('"up to 1": may rest nothing', () => {
    const g = trig([VN.c8]);
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(isRested(g, VN.c8)).toBe(false);
  });

  it('the opponent’s Leader is not a target (Characters only)', () => {
    const g = pos({ life: [E, VN.mohji] }, { characters: [A] }, 'p2');
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: true });
    // The attacker is the only (already rested) Character, so nothing useful can be chosen.
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('declining the [Trigger]: the Event goes to the hand and nothing is rested', () => {
    const g = trig([VN.c8]);
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: false });
    expect(isRested(g, VN.c8)).toBe(false);
    expect(hand(g, 'p1')).toEqual([E]);
    expect(atMain(g, 'p2')).toBe(true);
  });
});
