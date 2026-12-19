/**
 * OP03-015 Lim (Character, Red, cost 3, 2000, no Counter, {ODYSSEY}, [Blocker]).
 * "[Blocker] [Opponent's Turn] When this Character is K.O.'d, give up to 1 of your opponent's
 * Leader or Character cards −2000 power during this turn."
 * Scenery (opponent): OP01-018 Hajrudin (6000) attacks; OP01-023 Marco (5000) is another target.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  blockers,
  choose,
  chooseNone,
  choices,
  kind,
  rested,
  SC,
  side,
  theirTurn,
  useCounter,
} from './helpers-op03-ind-g1.ts';

const LIM = 'OP03-015';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return theirTurn(
    side(SC.luffy, SC.c1, { characters: [LIM], ...p1 }),
    side(SC.croc, SC.mohji, { characters: [SC.c4, SC.c3], ...p2 }),
  );
}

/** Hajrudin (6000) attacks my Leader and Lim blocks: Lim (2000) is K.O.'d. */
function blockedKo(g: ReturnType<typeof game>) {
  act(g, {
    type: 'attack',
    attacker: g.find('p2', 'characters', SC.c4),
    target: g.leader('p1'),
  });
  act(g, { type: 'block', blocker: g.find('p1', 'characters', LIM) });
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
}

describe('OP03-015 Lim: [Blocker]; [Opponent’s Turn] when K.O.’d, an opposing Leader or Character gets -2000 power this turn', () => {
  it('[Blocker]: Lim can be chosen to block', () => {
    const g = game();
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c4), target: g.leader('p1') });
    expect(blockers(g)).toEqual([g.find('p1', 'characters', LIM)]);
  });

  it('happy path: when K.O.’d while blocking, the attacker gets -2000 power', () => {
    const g = game();
    blockedKo(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(g.power(g.find('p2', 'characters', SC.c4))).toBe(4000);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('the opponent’s Leader can be chosen as well as their Characters, but not my own cards', () => {
    const g = game({ characters: [LIM, SC.c3] });
    blockedKo(g);
    const ids = choices(g);
    expect(ids).toContain(g.leader('p2'));
    expect(ids).toContain(g.find('p2', 'characters', SC.c3));
    expect(ids).toContain(g.find('p2', 'characters', SC.c4));
    expect(ids).not.toContain(g.leader('p1'));
    expect(ids).not.toContain(g.find('p1', 'characters', SC.c3));
    chooseNone(g);
  });

  it('the opponent’s Leader loses 2000 when chosen', () => {
    const g = game();
    blockedKo(g);
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(3000);
  });

  it('"up to 1": no target may be chosen', () => {
    const g = game();
    blockedKo(g);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', SC.c4))).toBe(6000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('only one card is affected', () => {
    const g = game();
    blockedKo(g);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', SC.c4))).toBe(6000);
  });

  it('it also fires when a rested Lim is attacked and K.O.’d without blocking', () => {
    const g = game({ characters: [rested(LIM)] });
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c4),
      target: g.find('p1', 'characters', LIM),
    });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', SC.c4)]);
    expect(g.power(g.find('p2', 'characters', SC.c4))).toBe(4000);
  });

  it('it does not fire if Lim survives (two Counters make it 4000 against a 3000 attacker)', () => {
    const g = game(
      { characters: [{ card: LIM, rested: true }], hand: [SC.c1, SC.c1] },
      { characters: [SC.c1] },
    );
    const lim = g.find('p1', 'characters', LIM);
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c1), target: lim });
    act(g, { type: 'block', blocker: null });
    useCounter(g, g.find('p1', 'hand', SC.c1, 0), lim);
    useCounter(g, g.find('p1', 'hand', SC.c1, 0), lim);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(kind(g)).toBe('main');
  });

  it('the reduction lasts for the rest of the turn, past the battle', () => {
    const g = game();
    blockedKo(g);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(3000);
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(3000);
  });
});
