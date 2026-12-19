/**
 * OP03-099 Charlotte Katakuri (Leader, Yellow, 5000, 5 Life, {Big Mom Pirates}).
 * "[DON!! x1] [When Attacking] Look at up to 1 card from the top of your or your opponent's Life
 * cards, and place it at the top or bottom of the Life cards. Then, this Leader gains +1000 power
 * during this battle."
 * Q&A: the +1000 applies even if there are no Life cards to look at, and if the Life card looked at
 * is face-up (it may be placed face-up on top or bottom).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, decision, kind, myTurn, pickOpt, pow, SC, side } from './helpers-op03-ind-g1.ts';

const KATA = 'OP03-099';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}, leaderDon = 1) {
  const g = myTurn(
    side({ card: KATA, don: leaderDon } as never, SC.c1, {
      life: [SC.c1, SC.c2, SC.c3],
      ...p1,
    }),
    side(SC.croc, SC.mohji, { life: [SC.c4, SC.c5, SC.c6], ...p2 }),
  );
  act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
}

const lifeIds = (g: ReturnType<typeof game>, p: 'p1' | 'p2') =>
  g.zone(p, 'life').map((c) => c.instance);

/** Drive the effect: look at the top card of `whose` Life and place it at `where`. */
function look(g: ReturnType<typeof game>, whose: 'p1' | 'p2', where: 'top' | 'bottom') {
  for (let i = 0; i < 6 && kind(g) === 'choose'; i++) {
    const ids = decision(g)?.options?.map((o) => o.id) ?? [];
    if (ids.includes('you')) {
      if (whose === 'p1' || !ids.includes('opponent'))
        pickOpt(g, whose === 'p1' ? 'you' : 'opponent');
      else pickOpt(g, 'opponent');
    } else if (ids.includes(where)) pickOpt(g, where);
    else if (ids.includes('none')) pickOpt(g, 'none');
    else break;
  }
}

describe('OP03-099 Katakuri: [DON!! x1] [When Attacking] look at a Life card, put it top or bottom; +1000 this battle', () => {
  it('happy path: my top Life card can be moved to the bottom, and the Leader gets +1000', () => {
    const g = game();
    const [a, b, c] = lifeIds(g, 'p1');
    look(g, 'p1', 'bottom');
    expect(lifeIds(g, 'p1')).toEqual([b, c, a]);
    expect(pow(g, g.leader('p1'))).toBe(7000);
  });

  it('placing it on top leaves the Life order unchanged', () => {
    const g = game();
    const before = lifeIds(g, 'p1');
    look(g, 'p1', 'top');
    expect(lifeIds(g, 'p1')).toEqual(before);
    expect(pow(g, g.leader('p1'))).toBe(7000);
  });

  it('the opponent’s top Life card can be looked at and sent to the bottom', () => {
    const g = game();
    const [a, b, c] = lifeIds(g, 'p2');
    look(g, 'p2', 'bottom');
    expect(lifeIds(g, 'p2')).toEqual([b, c, a]);
    expect(lifeIds(g, 'p1')).toHaveLength(3);
  });

  it('the effect only moves one card: Life counts are unchanged on both sides', () => {
    const g = game();
    look(g, 'p1', 'bottom');
    expect(g.life('p1')).toBe(3);
    expect(g.life('p2')).toBe(3);
  });

  it('Q&A: with no Life cards on either side the Leader still gains +1000', () => {
    const g = game({ life: [] }, { life: [] });
    look(g, 'p1', 'top');
    expect(pow(g, g.leader('p1'))).toBe(7000);
  });

  it('Q&A: a face-up Life card can be looked at and stays face-up when moved to the bottom', () => {
    const g = game({ life: [{ card: SC.c1, faceUp: true } as never, SC.c2] });
    const first = lifeIds(g, 'p1')[0]!;
    look(g, 'p1', 'bottom');
    expect(lifeIds(g, 'p1')[1]).toBe(first);
    expect(g.card(first).faceUp).toBe(true);
    expect(pow(g, g.leader('p1'))).toBe(7000);
  });

  it('[DON!! x1]: with no DON!! given there is no effect and no bonus', () => {
    const g = game({}, {}, 0);
    expect(kind(g)).toBe('block');
    expect(pow(g, g.leader('p1'))).toBe(5000);
  });

  it('the +1000 lasts only this battle', () => {
    const g = game();
    look(g, 'p1', 'top');
    act(g, { type: 'block', blocker: null });
    expect(pow(g, g.leader('p1'))).toBe(7000);
    act(g, { type: 'endCounter' });
    for (let i = 0; i < 4 && kind(g) !== 'main'; i++) {
      if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    }
    expect(pow(g, g.leader('p1'))).toBe(6000); // 5000 + 1000 for the given DON!!
  });

  it('"up to 1": looking at nothing still gives +1000', () => {
    const g = game();
    pickOpt(g, 'none');
    expect(pow(g, g.leader('p1'))).toBe(7000);
  });
});
