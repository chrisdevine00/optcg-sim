/**
 * OP03-031 Pearl (Green Character, cost 2, 2000, Counter +1000, {Krieg Pirates}/{East Blue}).
 * "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 * target of the attack.)"
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  blockers,
  canCounterWith,
  charsOf,
  finishBattle,
  isRest,
  kind,
  OPP,
  p2Swing,
  pos,
  restedC,
  trashOf,
  useCounter,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-031';

describe('OP03-031 Pearl', () => {
  it('can block an attack on my Leader: it is offered as a blocker', () => {
    const g = pos({ characters: [X] }, { characters: [OPP.c3] }, 'p2');
    p2Swing(g, OPP.c3);
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', X)]);
  });

  it('blocking rests Pearl and the attack goes to Pearl, so no Life is lost', () => {
    const g = pos({ characters: [X] }, { characters: [OPP.c3] }, 'p2');
    p2Swing(g, OPP.c3);
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', X) });
    expect(isRest(g, 'p1', X)).toBe(true);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('Pearl (2000) is K.O.’d when it blocks a stronger attacker', () => {
    const g = pos({ characters: [X] }, { characters: [OPP.c3] }, 'p2');
    p2Swing(g, OPP.c3);
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', X) });
    act(g, { type: 'endCounter' });
    expect(charsOf(g, 'p1')).toEqual([]);
    expect(trashOf(g, 'p1')).toEqual([X]);
  });

  it('a rested Pearl cannot block', () => {
    const g = pos({ characters: [restedC(X)] }, { characters: [OPP.c3] }, 'p2');
    p2Swing(g, OPP.c3);
    expect(blockers(g)).toEqual([]);
  });

  it('it can also block an attack aimed at another of my Characters', () => {
    const g = pos({ characters: [restedC(OPP.c1), X] }, { characters: [OPP.c3] }, 'p2');
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', OPP.c3),
      target: at(g, 'p1', 'characters', OPP.c1),
    });
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', X)]);
  });

  it('declining to block leaves Pearl active and the Leader takes the hit', () => {
    const g = pos({ characters: [X] }, { characters: [OPP.c3] }, 'p2');
    p2Swing(g, OPP.c3);
    finishBattle(g);
    expect(isRest(g, 'p1', X)).toBe(false);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('Counter +1000 from hand: a 5000 attacker no longer hits a 5000 Leader (6000)', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c3] }, 'p2');
    p2Swing(g, OPP.c3);
    act(g, { type: 'block', blocker: null });
    expect(canCounterWith(g, at(g, 'p1', 'hand', X))).toBe(true);
    useCounter(g, at(g, 'p1', 'hand', X), g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('it can block with power to spare: a 1000-power attacker does not K.O. Pearl', () => {
    const g = pos({ characters: [X] }, { characters: ['OP07-006'] }, 'p2'); // Sterry, 1000
    p2Swing(g, 'OP07-006');
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', X) });
    act(g, { type: 'endCounter' });
    expect(charsOf(g, 'p1')).toEqual([X]);
  });

  it('the Block Step is not forced: Pearl is just a candidate', () => {
    const g = pos({ characters: [X] }, { characters: [OPP.c3] }, 'p2');
    p2Swing(g, OPP.c3);
    expect(g.legal().some((a) => a.type === 'block' && a.blocker === null)).toBe(true);
  });
});
