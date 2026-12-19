/**
 * P-059 The World's Continuation (Green Event, cost 2, {FILM}/{Music}).
 * "[Counter] If your Leader is [Uta], you may return any number of Characters on your field to the
 *  owner's hand. Up to 1 of your Leader or Character cards gains +2000 power during this battle for
 *  every returned Character."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  choose,
  chooseNone,
  chars,
  decision,
  hand,
  kind,
  LD,
  offered,
  passBlock,
  pos,
  S,
  useCounter,
  VN,
  canFinish,
} from './helpers-p2-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const EV = 'P-059';

/** p2 attacks p1's Leader (5000) with a 7000 Character; p1 stops in the Counter Step with the Event. */
function counterStep(
  leader: string = S.utaLeader,
  chs: string[] = [S.film3, S.film2],
  atk = VN.c5,
) {
  const g = pos({ leader, hand: [EV], characters: chs }, { characters: [atk] }, 'p2');
  act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', atk), target: g.leader('p1') });
  passBlock(g);
  expect(kind(g)).toBe('counter');
  useCounter(g, at(g, 'p1', 'hand', EV), g.leader('p1'));
  return g;
}

/** Return these Characters, then boost `target`; stops at whatever decision follows. */
function resolve(g: TestGame, returned: string[], target: string | null) {
  if (kind(g) === 'choose' && returned.length)
    choose(
      g,
      returned.map((c) => at(g, 'p1', 'characters', c)),
    );
  else if (kind(g) === 'choose') chooseNone(g);
  if (kind(g) === 'choose' && target) choose(g, [target]);
  else if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
}
const life = (g: TestGame) => g.zone('p1', 'life').length;

describe("P-059 The World's Continuation", () => {
  it('offers my Characters to return', () => {
    const g = counterStep();
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([S.film3, S.film2].sort());
  });

  it('return 2 Characters: the Leader gets +4000 (9000) and survives a 7000 attack', () => {
    const g = counterStep();
    resolve(g, [S.film3, S.film2], g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('main');
    expect(life(g)).toBe(3);
  });

  it('the returned Characters go to my hand', () => {
    const g = counterStep();
    resolve(g, [S.film3, S.film2], g.leader('p1'));
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1').sort()).toEqual([S.film2, S.film3].sort());
  });

  it('return 1 Character: +2000 only (7000 ties the 7000 attacker, so the attacker wins: 1 damage)', () => {
    const g = counterStep();
    resolve(g, [S.film3], g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(chars(g, 'p1')).toEqual([S.film2]);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    // The Leader took damage: its Life card waits in the Trigger step (Mohji has no [Trigger]).
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: false });
    expect(life(g)).toBe(2);
  });

  it('"may": returning no Characters gives no power', () => {
    const g = counterStep();
    resolve(g, [], g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(chars(g, 'p1').sort()).toEqual([S.film2, S.film3].sort());
  });

  it('the +2000 per Character can go to a Character: a rested 4000 Character attacked by a 5000 Character survives with +2000', () => {
    const g = pos(
      { leader: S.utaLeader, hand: [EV], characters: [S.film3, { card: S.film2, rested: true }] },
      { characters: [VN.c3] },
      'p2',
    );
    const target = at(g, 'p1', 'characters', S.film2); // 4000 power, rested, attacked
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c3), target });
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', EV), target);
    // return the active Usopp (the Character that is not being attacked)
    choose(g, [at(g, 'p1', 'characters', S.film3)]);
    expect(offered(g)).toContain(S.film2);
    choose(g, [target]);
    expect(g.power(target)).toBe(6000);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).toEqual([S.film2]);
    expect(g.power(target)).toBe(4000); // the boost is over with the battle
  });

  it('a Leader that is not [Uta]: nothing is returned and no power is given', () => {
    const g = counterStep(LD.luffy);
    expect(chars(g, 'p1').sort()).toEqual([S.film2, S.film3].sort());
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the boost lasts for this battle only', () => {
    const g = counterStep();
    resolve(g, [S.film3, S.film2], g.leader('p1'));
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(decision(g)?.player).toBe('p2');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with no Characters on my field it returns none and the Leader gets nothing', () => {
    const g = counterStep(S.utaLeader, []);
    resolve(g, [], g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
