/**
 * ST37-017 I'm Gonna Defeat You!!! (Red Event, cost 6, {Alabasta}/{Straw Hat Crew}).
 * "[Main] If you only have {Alabasta} type Characters, trash up to 1 of your opponent's Characters
 *  with 10000 base power or less.
 *  [Trigger] Give up to 1 of your opponent's Leader or Character cards -3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  AL,
  act,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  SHRINK,
  trash,
  VN,
  restedDon,
} from './helpers-st37-38.ts';

const EV = 'ST37-017';

describe('ST37-017 [Main]', () => {
  it('only {Alabasta} Characters: trashes (not K.O.s) a Character with 10000 base power or less; 12000 is not offered', () => {
    const g = pos({ hand: [EV], characters: [AL.c2] }, { characters: [VN.c8, VN.c10, VN.c3] });
    playFromHand(g, EV);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c8].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c8)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c10, VN.c3].sort());
    expect(trash(g, 'p2')).toEqual([VN.c8]);
    expect(g.eventsOfType('KO')).toHaveLength(0);
    expect(restedDon(g, 'p1')).toBe(6);
  });

  it('a non-{Alabasta} Character of mine: nothing happens', () => {
    const g = pos({ hand: [EV], characters: [AL.c2, VN.c1] }, { characters: [VN.c3] });
    playFromHand(g, EV);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g)).toEqual([EV]);
  });

  it('ZERO Characters: "only {Alabasta}" is false, nothing happens', () => {
    const g = pos({ hand: [EV], characters: [] }, { characters: [VN.c3] });
    playFromHand(g, EV);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('"up to 1": may trash nothing', () => {
    const g = pos({ hand: [EV], characters: [AL.c2] }, { characters: [VN.c3] });
    playFromHand(g, EV);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('uses BASE power: a 12000 Character reduced to 9000 is not a legal target', () => {
    const g = pos({ hand: [SHRINK.power3000, EV], characters: [AL.c2] }, { characters: [VN.c10] });
    playFromHand(g, SHRINK.power3000);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c10)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c10))).toBe(9000);
    playFromHand(g, EV);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c10]);
  });
});

describe('ST37-017 [Trigger]', () => {
  function triggerGame() {
    const g = pos({ life: [EV, VN.mohji, VN.mohji] }, { characters: [VN.c4, VN.c5] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c4), target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it("offers the opponent's Leader and Characters; -3000 power this turn", () => {
    const g = triggerGame();
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    const ids = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(ids.sort()).toEqual(
      [g.leader('p2'), at(g, 'p2', 'characters', VN.c4), at(g, 'p2', 'characters', VN.c5)].sort(),
    );
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(2000);
  });

  it('the reduction ends with the turn', () => {
    const g = triggerGame();
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c5))).toBe(4000);
    while (kind(g) !== 'main' || g.decider !== 'p2') {
      if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
      else break;
    }
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(at(g, 'p2', 'characters', VN.c5))).toBe(7000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = triggerGame();
    chooseNone(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });
});
