/**
 * OP06-011 Tot Musica (Red Character, cost 5, 6000, Counter +1000, {FILM}).
 * "[Activate: Main] [Once Per Turn] You may rest 1 of your [Uta] cards: This Character gains +5000
 * power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  choose,
  endTurn,
  kind,
  LEADER,
  offered,
  pos,
  pw,
  restedOf,
  run,
} from './helpers-op06-ind-g1.ts';

const TOT = 'OP06-011';
/** OP09-002 Uta: Red Character, cost 1, 2000, {FILM}. Named [Uta]. */
const UTA_CHAR = 'OP09-002';

describe('OP06-011 Tot Musica', () => {
  it('resting my [Uta] Leader gives Tot Musica +5000 power this turn', () => {
    const g = pos({ leader: LEADER.uta, characters: [TOT] });
    const t = at(g, 'p1', 'characters', TOT);
    activate(g, t);
    run(g);
    expect(restedOf(g, g.leader('p1'))).toBe(true);
    expect(pw(g, t)).toBe(11000);
  });

  it('a non-[Uta] Leader cannot pay: no boost', () => {
    const g = pos({ leader: LEADER.luffy, characters: [TOT] });
    const t = at(g, 'p1', 'characters', TOT);
    if (canActivate(g, t)) {
      activate(g, t);
      run(g);
    }
    expect(pw(g, t)).toBe(6000);
    expect(restedOf(g, g.leader('p1'))).toBe(false);
  });

  it('a rested [Uta] cannot be rested again: no boost', () => {
    const g = pos({ leader: { card: LEADER.uta, rested: true }, characters: [TOT] });
    const t = at(g, 'p1', 'characters', TOT);
    if (canActivate(g, t)) {
      activate(g, t);
      run(g);
    }
    expect(pw(g, t)).toBe(6000);
  });

  it('an [Uta] Character counts as an [Uta] card: resting it pays and the Leader stays active', () => {
    const g = pos({ leader: LEADER.luffy, characters: [TOT, UTA_CHAR] });
    const t = at(g, 'p1', 'characters', TOT);
    activate(g, t);
    run(g);
    expect(restedOf(g, at(g, 'p1', 'characters', UTA_CHAR))).toBe(true);
    expect(restedOf(g, g.leader('p1'))).toBe(false);
    expect(pw(g, t)).toBe(11000);
  });

  it('a Leader named [Uta] of another colour (ST11-001) also pays', () => {
    const g = pos({ leader: LEADER.utaGreen, characters: [TOT] });
    const t = at(g, 'p1', 'characters', TOT);
    activate(g, t);
    run(g);
    expect(pw(g, t)).toBe(11000);
  });

  it('with two [Uta] cards I choose which one to rest', () => {
    const g = pos({ leader: LEADER.uta, characters: [TOT, UTA_CHAR] });
    const t = at(g, 'p1', 'characters', TOT);
    activate(g, t);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([LEADER.uta, UTA_CHAR].sort());
      choose(g, [at(g, 'p1', 'characters', UTA_CHAR)]);
    }
    expect(restedOf(g, at(g, 'p1', 'characters', UTA_CHAR))).toBe(true);
    expect(restedOf(g, g.leader('p1'))).toBe(false);
    expect(pw(g, t)).toBe(11000);
  });

  it('[Once Per Turn]: not offered again after use', () => {
    const g = pos({ leader: LEADER.uta, characters: [TOT, UTA_CHAR] });
    const t = at(g, 'p1', 'characters', TOT);
    activate(g, t);
    run(g);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, t)).toBe(false);
    expect(pw(g, t)).toBe(11000);
  });

  it('+5000 lasts this turn only', () => {
    const g = pos({ leader: LEADER.uta, characters: [TOT] });
    const t = at(g, 'p1', 'characters', TOT);
    activate(g, t);
    run(g);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, t)).toBe(6000);
  });

  it('the +5000 stacks with DON!! given to it (6000 + 1000 + 5000)', () => {
    const g = pos({ leader: LEADER.uta, characters: [{ card: TOT, don: 1 }] });
    const t = at(g, 'p1', 'characters', TOT);
    activate(g, t);
    run(g);
    expect(pw(g, t)).toBe(12000);
  });
});
