/**
 * ST37-015 You're the One Who's a Minnow!!! (Red Event, cost 1, {Alabasta}/{Straw Hat Crew}).
 * "[Counter] If you only have {Alabasta} type Characters, up to 1 of your Leader or Character cards
 *  gains +4000 power during this battle.
 *  [Trigger] Trash up to 1 of your opponent's Characters with 5000 power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  AL,
  act,
  at,
  atMain,
  canCounterWith,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  decision,
  hand,
  kind,
  offered,
  pos,
  trash,
  useCounter,
  VN,
  restedDon,
} from './helpers-st37-38.ts';

const EV = 'ST37-015';

/** p2's 6000 Character attacks p1's Leader (5000); p1 reaches the Counter Step. */
function counterStep(p1chars: string[], hasEvent = true) {
  const g = pos({ characters: p1chars, hand: hasEvent ? [EV] : [] }, { characters: [VN.c4] }, 'p2');
  act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c4), target: g.leader('p1') });
  act(g, { type: 'block', blocker: null });
  expect(kind(g)).toBe('counter');
  return g;
}

function finish(g: ReturnType<typeof pos>) {
  act(g, { type: 'endCounter' });
  while (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
}

describe('ST37-015 [Counter]', () => {
  it('only {Alabasta} Characters: +4000 to the Leader this battle stops a 6000 attack', () => {
    const g = counterStep([AL.c2]);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    finish(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(trash(g)).toEqual([EV]);
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('can boost a Character instead of the Leader', () => {
    const g = pos(
      { characters: [{ card: AL.c2, rested: true }], hand: [EV] },
      { characters: [VN.c4] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c4),
      target: at(g, 'p1', 'characters', AL.c2),
    });
    act(g, { type: 'block', blocker: null });
    useCounter(g, g.find('p1', 'hand', EV), at(g, 'p1', 'characters', AL.c2));
    chooseIfAsked(g, [at(g, 'p1', 'characters', AL.c2)]);
    expect(g.power(at(g, 'p1', 'characters', AL.c2))).toBe(8000);
    finish(g);
    expect(chars(g, 'p1')).toEqual([AL.c2]);
  });

  it('the boost ends with the battle', () => {
    const g = counterStep([AL.c2]);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    finish(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('a non-{Alabasta} Character on my field: no boost, the Leader takes the hit', () => {
    const g = counterStep([AL.c2, VN.c3]);
    if (canCounterWith(g, g.find('p1', 'hand', EV))) {
      useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
    finish(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('ZERO Characters: "only {Alabasta}" is false, so no boost', () => {
    const g = counterStep([]);
    if (canCounterWith(g, g.find('p1', 'hand', EV))) {
      useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
    finish(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('"up to 1": may pick no target (event is spent)', () => {
    const g = counterStep([AL.c2]);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    finish(g);
    expect(hand(g)).not.toContain(EV);
    expect(trash(g)).toEqual([EV]);
  });
});

describe('ST37-015 [Trigger]', () => {
  function triggerGame(p2chars: string[]) {
    const g = pos({ life: [EV, VN.mohji, VN.mohji] }, { characters: [VN.c4, ...p2chars] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c4), target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    return g;
  }

  it('trashes an opposing Character with 5000 power or less (5000 yes, 6000 no), not K.O.', () => {
    const g = triggerGame([VN.c3, VN.c5]);
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([VN.c3]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c4, VN.c5].sort());
    expect(trash(g, 'p2')).toEqual([VN.c3]);
    expect(g.eventsOfType('KO')).toHaveLength(0);
    expect(trash(g, 'p1')).toEqual([EV]);
  });

  it('"up to 1": may trash nothing', () => {
    const g = triggerGame([VN.c3]);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('declining the [Trigger] adds the card to hand', () => {
    const g = triggerGame([VN.c3]);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([EV]);
    expect(chars(g, 'p2')).toHaveLength(2);
    void decision;
  });
});
