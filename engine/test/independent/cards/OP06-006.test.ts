/**
 * OP06-006 Saga (Red Character, cost 4, 5000, Counter +2000, {FILM}/{Asuka Island}).
 * "[DON!! x1][When Attacking] This Character gains +1000 power until the start of your next turn.
 * Then, trash 1 of your [FILM] type Characters at the end of this turn."
 * QA-OP06 Q2: if Saga leaves the field after the effect, you still trash 1 of your other {FILM} Characters.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  act,
  at,
  attack,
  chars,
  choices,
  endBattle,
  endTurn,
  FILM,
  kind,
  NF,
  offered,
  pos,
  pw,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const SAGA = 'OP06-006';
const saga = (don: number) => ({ card: SAGA, don });

function swingAtLeader(g: ReturnType<typeof pos>) {
  attack(g, at(g, 'p1', 'characters', SAGA), g.leader('p2'));
  run(g, { max: 3 });
  endBattle(g);
}

describe('OP06-006 Saga', () => {
  it('with 1 DON!! given, attacking gives +1000 power (5000 + 1000 DON!! + 1000)', () => {
    const g = pos({ characters: [saga(1), FILM.p3000] });
    const s = at(g, 'p1', 'characters', SAGA);
    expect(pw(g, s)).toBe(6000);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    expect(pw(g, s)).toBe(7000);
  });

  it('[DON!! x1]: with no DON!! given there is no +1000 and nothing is trashed at the end of the turn', () => {
    const g = pos({ characters: [SAGA, FILM.p3000] });
    const s = at(g, 'p1', 'characters', SAGA);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    expect(pw(g, s)).toBe(5000);
    endBattle(g);
    endTurn(g);
    expect(chars(g).sort()).toEqual([FILM.p3000, SAGA].sort());
    expect(trash(g)).toEqual([]);
  });

  it('[DON!! x1] is "x1 or more": with 2 DON!! given it fires too', () => {
    const g = pos({ characters: [saga(2), FILM.p3000] });
    const s = at(g, 'p1', 'characters', SAGA);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    expect(pw(g, s)).toBe(8000);
  });

  it('the +1000 lasts until the start of my next turn: still there on the opponent\'s turn, gone on mine', () => {
    const g = pos({ characters: [saga(1), FILM.p3000] });
    const s = at(g, 'p1', 'characters', SAGA);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    endBattle(g);
    endTurn(g);
    // End-of-turn trash: pick the other FILM Character so Saga stays.
    run(g, { who: 'p1', prefer: [FILM.p3000] });
    expect(g.decider).toBe('p2');
    expect(chars(g)).toContain(SAGA);
    expect(g.power(at(g, 'p1', 'characters', SAGA))).toBe(6000);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(g.power(at(g, 'p1', 'characters', SAGA))).toBe(5000);
  });

  it('nothing is trashed before the end of the turn', () => {
    const g = pos({ characters: [saga(1), FILM.p3000] });
    swingAtLeader(g);
    expect(kind(g)).toBe('main');
    expect(chars(g).sort()).toEqual([FILM.p3000, SAGA].sort());
    expect(trash(g)).toEqual([]);
  });

  it('at the end of the turn I choose which [FILM] Character: Saga and the other FILM Character are both offered', () => {
    const g = pos({ characters: [saga(1), FILM.p3000, NF.p3000] });
    swingAtLeader(g);
    endTurn(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([FILM.p3000, SAGA].sort());
    expect(choices(g)).not.toContain(at(g, 'p1', 'characters', NF.p3000));
  });

  it('choosing the other FILM Character trashes it and leaves Saga and non-FILM Characters in play', () => {
    const g = pos({ characters: [saga(1), FILM.p3000, NF.p3000] });
    swingAtLeader(g);
    endTurn(g);
    run(g, { who: 'p1', prefer: [FILM.p3000] });
    expect(trash(g)).toEqual([FILM.p3000]);
    expect(chars(g).sort()).toEqual([NF.p3000, SAGA].sort());
  });

  it('with Saga the only [FILM] Character, Saga trashes itself at the end of the turn', () => {
    const g = pos({ characters: [saga(1), NF.p3000] });
    swingAtLeader(g);
    endTurn(g);
    run(g, { who: 'p1' });
    expect(trash(g)).toEqual([SAGA]);
    expect(chars(g)).toEqual([NF.p3000]);
  });

  it('QA-OP06 Q2: Saga leaves the field after the effect (trashed as the cost of [Lily Carnation]): another FILM Character is still trashed at the end of the turn', () => {
    // An attacking Character is never K.O.'d by the Character it fights, so Saga is trashed as the
    // cost of OP06-015 Lily Carnation (Characters with 6000 power or more; Saga is 7000 here).
    const g = pos({ characters: [saga(1), FILM.p3000, 'OP06-015'] });
    const s = at(g, 'p1', 'characters', SAGA);
    attack(g, s, g.leader('p2'));
    run(g, { max: 3 });
    endBattle(g);
    activate(g, at(g, 'p1', 'characters', 'OP06-015'));
    run(g, { prefer: [s] });
    expect(chars(g)).not.toContain(SAGA);
    expect(trash(g)).toContain(SAGA);
    // Saga is back in play only if the player chose to replay it from the trash: here nothing was.
    expect(chars(g).sort()).toEqual([FILM.p3000, 'OP06-015'].sort());
    endTurn(g);
    run(g, { who: 'p1', prefer: [FILM.p3000] });
    expect(chars(g)).toEqual(['OP06-015']);
    expect(trash(g)).toContain(FILM.p3000);
  });
});
