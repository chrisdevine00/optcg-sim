/**
 * OP04-022 Eric (Green Character, cost 1, 2000, Counter +1000, <Slash>, {East Blue}).
 * "[Activate:Main] You may rest this Character: Rest up to 1 of your opponent's Characters with a
 * cost of 1 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  at,
  canActivate,
  activate,
  choose,
  chooseNone,
  isRested,
  kind,
  offeredIds,
  pos,
  rested,
  S,
} from './helpers-op04-ind-g2.ts';

const E = 'OP04-022';

describe('OP04-022 Eric', () => {
  it('rests itself as the cost and rests the chosen cost-1 Character', () => {
    const g = pos({ characters: [E] }, { characters: [S.c1] });
    activate(g, at(g, 'p1', 'characters', E));
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', S.c1)]);
    expect(isRested(g, at(g, 'p1', 'characters', E))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c1))).toBe(true);
  });

  it('offers only opposing Characters with cost 1 or less (2 and 3 are not offered)', () => {
    const g = pos({ characters: [E] }, { characters: [S.c1, S.c2, S.c3] });
    activate(g, at(g, 'p1', 'characters', E));
    expect(offeredIds(g)).toEqual([S.c1]);
  });

  it('"up to 1": may choose nothing; Eric stays rested (the cost was paid)', () => {
    const g = pos({ characters: [E] }, { characters: [S.c1] });
    activate(g, at(g, 'p1', 'characters', E));
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c1))).toBe(false);
    expect(isRested(g, at(g, 'p1', 'characters', E))).toBe(true);
  });

  it('the cost is paid on activation: Eric is already rested while the target is being chosen', () => {
    const g = pos({ characters: [E] }, { characters: [S.c1] });
    const eric = at(g, 'p1', 'characters', E);
    const [ability] = abilities(g, eric);
    act(g, { type: 'activate', card: eric, ability: ability! });
    if (kind(g) === 'optional') accept(g);
    expect(kind(g)).toBe('choose');
    expect(isRested(g, eric)).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c1))).toBe(false);
  });

  it('rests only one of two cost-1 Characters', () => {
    const g = pos({ characters: [E] }, { characters: [S.c1, 'OP02-060'] });
    activate(g, at(g, 'p1', 'characters', E));
    choose(g, [at(g, 'p2', 'characters', S.c1)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c1))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', 'OP02-060'))).toBe(false);
  });

  it('cannot be activated when Eric is already rested (the cost cannot be paid)', () => {
    const g = pos({ characters: [rested(E)] }, { characters: [S.c1] });
    expect(canActivate(g, at(g, 'p1', 'characters', E))).toBe(false);
  });

  it('can be activated only once a turn in practice: after resting Eric it is not offered again', () => {
    const g = pos({ characters: [E] }, { characters: [S.c1] });
    const eric = at(g, 'p1', 'characters', E);
    activate(g, eric);
    chooseNone(g);
    expect(canActivate(g, eric)).toBe(false);
  });

  it('can be activated the turn Eric is played (resting is not an attack)', () => {
    const g = pos({ characters: [{ card: E, playedThisTurn: true }] }, { characters: [S.c1] });
    expect(canActivate(g, at(g, 'p1', 'characters', E))).toBe(true);
  });

  it('a Character with cost 1 that is the opponent’s only target is rested, Leader and cost 2 untouched', () => {
    const g = pos({ characters: [E] }, { characters: [S.c1, S.c2] });
    activate(g, at(g, 'p1', 'characters', E));
    choose(g, [at(g, 'p2', 'characters', S.c1)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c2))).toBe(false);
    expect(isRested(g, g.leader('p2'))).toBe(false);
    void accept;
  });
});
