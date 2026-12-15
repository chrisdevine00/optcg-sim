/**
 * ST37-016 You Still Don't Get It!! (Red Event, cost 1, {Alabasta}/{Straw Hat Crew}).
 * "[Main] If your Leader has the {Alabasta} type, K.O. up to 1 of your opponent's Characters with
 *  3000 base power or less.
 *  [Counter] Your Leader gains +3000 power during this battle."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  canCounterWith,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  SHRINK,
  trash,
  useCounter,
  VN,
} from './helpers-st37-38.ts';

const EV = 'ST37-016';

describe('ST37-016 [Main]', () => {
  it('Alabasta Leader: offers base power 3000 or less (3000 yes, 4000 no) and K.O.s the choice', () => {
    const g = pos({ leader: LD.vivi, hand: [EV] }, { characters: [VN.c1, VN.c2, VN.c3] });
    playFromHand(g, EV);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1]);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c2, VN.c3].sort());
    expect(trash(g, 'p2')).toEqual([VN.c1]);
    expect(trash(g)).toEqual([EV]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = pos({ leader: LD.vivi, hand: [EV] }, { characters: [VN.c1] });
    playFromHand(g, EV);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(trash(g)).toEqual([EV]);
  });

  it('non-Alabasta Leader: the Event resolves with no effect and no question', () => {
    const g = pos({ leader: LD.luffy, hand: [EV] }, { characters: [VN.c1] });
    playFromHand(g, EV);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
    expect(trash(g)).toEqual([EV]);
  });

  it('uses BASE power: a 5000 Character reduced to 2000 this turn is not a legal target', () => {
    const g = pos({ leader: LD.vivi, hand: [SHRINK.power3000, EV] }, { characters: [VN.c3] });
    playFromHand(g, SHRINK.power3000);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(2000);
    playFromHand(g, EV);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('no legal target: nothing is asked', () => {
    const g = pos({ leader: LD.vivi, hand: [EV] }, { characters: [VN.c4] });
    playFromHand(g, EV);
    expect(atMain(g)).toBe(true);
  });
});

describe('ST37-016 [Counter]', () => {
  function attacked(attacker: string, leader: string = LD.vivi) {
    const g = pos({ leader, hand: [EV] }, { characters: [attacker] }, 'p2');
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', attacker),
      target: g.leader('p1'),
    });
    act(g, { type: 'block', blocker: null });
    return g;
  }
  const use = (g: ReturnType<typeof pos>) => {
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
  };
  const finish = (g: ReturnType<typeof pos>) => {
    act(g, { type: 'endCounter' });
    while (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
  };

  it('Leader +3000: a 7000 attacker (below 8000) is stopped', () => {
    const g = attacked(VN.c5);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(8000);
    finish(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(trash(g)).toEqual([EV]);
  });

  it('boundary: an 8000 attacker ties with the boosted 8000 Leader and the attack lands', () => {
    const g = attacked(VN.c6);
    use(g);
    finish(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('works with a non-Alabasta Leader too (no condition on the Counter)', () => {
    const g = attacked(VN.c5, LD.luffy);
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(true);
    use(g);
    finish(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the boost ends with the battle', () => {
    const g = attacked(VN.c5);
    use(g);
    finish(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(hand(g)).toEqual([]);
  });
});
