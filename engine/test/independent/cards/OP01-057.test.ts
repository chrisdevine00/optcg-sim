/**
 * OP01-057 Paradise Waterfall (Green Event, cost 1, {Land of Wano}/{Kouzuki Clan}).
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle.
 * Then, set up to 1 of your Characters as active.
 * [Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less."
 * Q&A: setting the attacked Character active does not invalidate the attack (the target is already
 * set). A Blocker set active this way cannot block: the Block Step has ended.
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  act,
  at,
  atMain,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  hitRevealsTrigger,
  kind,
  offered,
  pos,
  S3,
  takeHit,
  toCounterStep,
  trash,
  useCounter,
  VN,
  restedDon,
  hand,
  type Side,
} from './helpers-op01-ind-g3.ts';

const E = 'OP01-057';
const rested = (card: string) => ({ card, rested: true });

describe('OP01-057 Paradise Waterfall: [Counter]', () => {
  it('+2000 on the Leader: a 6000 attacker no longer beats the 5000 Leader (3 Life kept)', () => {
    const g = pos({ hand: [E] }, { characters: [VN.c4] }, 'p2');
    toCounterStep(g, VN.c4);
    useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    takeHit(g);
    expect(g.life('p1')).toBe(3);
  });

  it('without the Event the same 6000 attack does hit (the baseline)', () => {
    const g = pos({ hand: [] }, { characters: [VN.c4] }, 'p2');
    toCounterStep(g, VN.c4);
    takeHit(g);
    expect(g.life('p1')).toBe(2);
  });

  it('costs 1 DON!! and the Event is trashed', () => {
    const g = pos({ hand: [E] }, { characters: [VN.c4] }, 'p2');
    toCounterStep(g, VN.c4);
    useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(restedDon(g, 'p1')).toBe(1);
    expect(activeDon(g, 'p1')).toBe(9);
    expect(trash(g, 'p1')).toEqual([E]);
    expect(hand(g)).toEqual([]);
  });

  it('can boost a Character: a rested 5000 Character attacked by 6000 survives at 7000', () => {
    const g = pos({ hand: [E], characters: [rested(VN.c3)] }, { characters: [VN.c4] }, 'p2');
    const marco = at(g, 'p1', 'characters', VN.c3);
    toCounterStep(g, VN.c4, marco);
    useCounter(g, at(g, 'p1', 'hand', E), marco);
    chooseIfAsked(g, [marco]);
    expect(g.power(marco)).toBe(7000);
    if (kind(g) === 'choose') chooseNone(g);
    act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).toEqual([VN.c3]);
  });

  it('"Then, set up to 1 of your Characters as active": a rested Character becomes active', () => {
    const g = pos({ hand: [E], characters: [rested(VN.c1)] }, { characters: [VN.c4] }, 'p2');
    toCounterStep(g, VN.c4);
    useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c1)).rested).toBe(false);
  });

  it('"up to 1": may set no Character active', () => {
    const g = pos({ hand: [E], characters: [rested(VN.c1)] }, { characters: [VN.c4] }, 'p2');
    toCounterStep(g, VN.c4);
    useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    chooseNone(g);
    expect(g.card(at(g, 'p1', 'characters', VN.c1)).rested).toBe(true);
  });

  it('Q&A: setting the attacked rested Character active does not invalidate the attack: an 8000 attacker still K.O.s it', () => {
    const g = pos({ hand: [E], characters: [rested(VN.c3)] }, { characters: [VN.c6] }, 'p2');
    const marco = at(g, 'p1', 'characters', VN.c3);
    toCounterStep(g, VN.c6, marco);
    useCounter(g, at(g, 'p1', 'hand', E), marco);
    chooseIfAsked(g, [marco]);
    choose(g, [marco]);
    expect(g.card(marco).rested).toBe(false);
    act(g, { type: 'endCounter' });
    // 5000 + 2000 = 7000 < 8000: K.O.'d. The attack was not negated.
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toContain(VN.c3);
  });

  it('Q&A: a rested [Blocker] set active here cannot block this battle (the Block Step is over)', () => {
    const g = pos({ hand: [E], characters: [rested(S3.shachi)] }, { characters: [VN.c4] }, 'p2');
    toCounterStep(g, VN.c4);
    useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    choose(g, [at(g, 'p1', 'characters', S3.shachi)]);
    expect(g.card(at(g, 'p1', 'characters', S3.shachi)).rested).toBe(false);
    expect(g.legal().some((a) => a.type === 'block')).toBe(false);
    expect(kind(g)).toBe('counter');
  });

  it('cannot be used with no active DON!!', () => {
    const g = pos(
      { hand: [E], costArea: { active: 0, rested: 10 } },
      { characters: [VN.c4] },
      'p2',
    );
    toCounterStep(g, VN.c4);
    expect(
      g
        .legal()
        .some(
          (a) =>
            (a.type === 'counter' || a.type === 'activate') && a.card === at(g, 'p1', 'hand', E),
        ),
    ).toBe(false);
  });
});

describe('OP01-057 Paradise Waterfall: [Trigger]', () => {
  // p2's 5000 power Marco (VN.c3) hits the 5000 power Leader and reveals the Event as a Life card.
  const A = VN.c3;
  const trig = (p2Others: Side['characters']) =>
    pos({ life: [E, VN.mohji, VN.mohji] }, { characters: [A, ...(p2Others ?? [])] }, 'p2');

  it('K.O.s a rested opponent Character with cost 4 (the boundary)', () => {
    const g = trig([rested(VN.c4)]);
    hitRevealsTrigger(g, A);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([A]);
    expect(trash(g, 'p2')).toEqual([VN.c4]);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('a rested cost 5 Character and an active cost 2 Character are not targets', () => {
    const g = trig([rested(VN.c5), VN.c2, rested(VN.c1)]);
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: true });
    // The attacker itself is rested now (it attacked) and has cost 3, so it is a legal target too.
    expect(offered(g)).toEqual([A, VN.c1].sort());
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = trig([rested(VN.c2)]);
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('"up to 1": with two eligible Characters only the chosen one is K.O.’d', () => {
    const g = trig([rested(VN.c2), rested(VN.c4)]);
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2').sort()).toEqual([A, VN.c4].sort());
  });

  it('declining the [Trigger]: nothing is K.O.’d and the Event is added to the hand', () => {
    const g = trig([rested(VN.c2)]);
    hitRevealsTrigger(g, A);
    act(g, { type: 'trigger', activate: false });
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([E]);
    expect(atMain(g, 'p2')).toBe(true);
  });
});
