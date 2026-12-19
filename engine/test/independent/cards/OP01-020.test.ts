/**
 * OP01-020 Hyogoro (Red Character, cost 2, 3000, Counter +1000, Strike, {Land of Wano}).
 * "[Activate: Main] You may rest this Character: Up to 1 of your Leader or Character cards gains
 * +2000 power during this turn."
 * Official Q&A: the "You may rest this Character:" effect can be activated on the turn it is played.
 */
import { describe, expect, it } from 'vitest';
import { endTurn } from '../helpers.ts';
import {
  activate,
  at,
  canActivate,
  choices,
  chooseNone,
  kind,
  NF,
  pos,
  pw,
  restedOf,
  run,
} from './helpers-op01-ind-g2.ts';

const H = 'OP01-020';

describe('OP01-020 Hyogoro', () => {
  it('[Activate: Main] rests Hyogoro and gives my Leader +2000 power (5000 to 7000)', () => {
    const g = pos({ characters: [H] });
    const h = at(g, 'p1', 'characters', H);
    activate(g, h);
    run(g, { prefer: [g.leader('p1')] });
    expect(restedOf(g, h)).toBe(true);
    expect(pw(g, g.leader('p1'))).toBe(7000);
  });

  it('can target one of my Characters instead (+2000)', () => {
    const g = pos({ characters: [H, NF.p5000] });
    const t = at(g, 'p1', 'characters', NF.p5000);
    activate(g, at(g, 'p1', 'characters', H));
    run(g, { prefer: [t] });
    expect(pw(g, t)).toBe(7000);
    expect(pw(g, g.leader('p1'))).toBe(5000);
  });

  it('offers my Leader and my Characters (Hyogoro included), never the opponent’s cards', () => {
    const g = pos({ characters: [H, NF.p5000] }, { characters: [NF.p4000] });
    activate(g, at(g, 'p1', 'characters', H));
    expect(kind(g)).toBe('choose');
    const offered = choices(g);
    expect(offered).toContain(g.leader('p1'));
    expect(offered).toContain(at(g, 'p1', 'characters', NF.p5000));
    expect(offered).toContain(at(g, 'p1', 'characters', H));
    expect(offered).not.toContain(g.leader('p2'));
    expect(offered).not.toContain(at(g, 'p2', 'characters', NF.p4000));
  });

  it('"up to 1": choosing nobody still pays the cost (Hyogoro rests) and nothing gets +2000', () => {
    const g = pos({ characters: [H, NF.p5000] });
    const h = at(g, 'p1', 'characters', H);
    activate(g, h);
    chooseNone(g);
    expect(restedOf(g, h)).toBe(true);
    expect(pw(g, g.leader('p1'))).toBe(5000);
    expect(pw(g, at(g, 'p1', 'characters', NF.p5000))).toBe(5000);
  });

  it('Q&A: can be activated on the turn it is played (rest cost has no summoning sickness)', () => {
    const g = pos({ characters: [{ card: H, playedThisTurn: true }] });
    expect(canActivate(g, at(g, 'p1', 'characters', H))).toBe(true);
    activate(g, at(g, 'p1', 'characters', H));
    run(g, { prefer: [g.leader('p1')] });
    expect(pw(g, g.leader('p1'))).toBe(7000);
  });

  it('cannot be activated while Hyogoro is already rested (the cost cannot be paid)', () => {
    const g = pos({ characters: [{ card: H, rested: true }] });
    expect(canActivate(g, at(g, 'p1', 'characters', H))).toBe(false);
  });

  it('the +2000 lasts only this turn: gone during the opponent’s turn', () => {
    const g = pos({ characters: [H] });
    activate(g, at(g, 'p1', 'characters', H));
    run(g, { prefer: [g.leader('p1')] });
    expect(pw(g, g.leader('p1'))).toBe(7000);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, g.leader('p1'))).toBe(5000);
  });

  it('it is not a once-per-turn effect on its own, but resting is the cost: a second activation needs Hyogoro active again', () => {
    const g = pos({ characters: [H] });
    const h = at(g, 'p1', 'characters', H);
    activate(g, h);
    run(g, { prefer: [g.leader('p1')] });
    expect(canActivate(g, h)).toBe(false);
  });
});
