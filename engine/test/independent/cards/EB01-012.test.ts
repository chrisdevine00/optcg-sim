/**
 * EB01-012 Cavendish (Character, Green, cost 5, 6000, Counter +1000, {Beautiful Pirates}/{Supernovas}).
 *
 * Card text (cards/data):
 *   "[On Play]/[When Attacking] If your Leader has the [Supernovas] type and you have no other
 *    [Cavendish] Characters, set up to 2 of your DON!! cards as active."
 *
 * Q&A Q5: another Character named [Cavendish] (even a different card, OP01-008 in the question)
 * on the field stops the effect: "no other [Cavendish]" is checked by name.
 * Scenery: OP10-105 Cavendish (Yellow, cost 6, 8000, vanilla) is "another [Cavendish]".
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  choose,
  don,
  endBattle,
  inst,
  kind,
  LD,
  myTurn,
  playFromHand,
  side,
  T,
} from './helpers-eb01-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';

const ME = 'EB01-012';

/** Answer a pending DON!! choice (a count or a set of DON!! cards) with the most possible. */
function takeAll(g: ReturnType<typeof myTurn>) {
  for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
    const d = g.legal().find((a) => a.type === 'pick');
    if (!d) {
      g.act({ type: 'done' });
      break;
    }
    g.act(d);
  }
}

function playGame(leader: string, rested: number, chars: PlayerSpec['characters'] = []) {
  return myTurn(
    side(leader, C.gordon, { hand: [ME], characters: chars, costArea: { active: 5, rested } }),
    side(LD.kaido, C.mohji),
  );
}

describe('EB01-012 Cavendish [On Play]', () => {
  it('Supernovas Leader, no other Cavendish: sets up to 2 rested DON!! active', () => {
    const g = playGame(LD.kid, 4);
    playFromHand(g, ME);
    takeAll(g);
    // 5 DON!! rested to pay, then 2 of the 9 rested ones set active.
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 7 });
  });

  it('a Leader that is not {Supernovas} (Kinemon): nothing happens', () => {
    const g = playGame(LD.kinemon, 4);
    playFromHand(g, ME);
    expect(kind(g)).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 9 });
  });

  it('another [Cavendish] Character on the field (same card): nothing happens', () => {
    const g = playGame(LD.kid, 4, [ME]);
    playFromHand(g, ME);
    expect(kind(g)).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 9 });
  });

  it('Q5: a differently printed [Cavendish] (OP10-105) also blocks it, the name decides', () => {
    const g = playGame(LD.kid, 4, [T.cavendishOther]);
    playFromHand(g, ME);
    expect(kind(g)).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 9 });
  });

  it('with no DON!! rested before the play, the 5 DON!! just paid are rested and 2 of them are set active', () => {
    const g = playGame(LD.kid, 0);
    playFromHand(g, ME);
    takeAll(g);
    expect(don(g, 'p1').active).toBe(2);
  });

  it('a Character with another name does not block it', () => {
    const g = playGame(LD.kid, 2, [C.c3]);
    playFromHand(g, ME);
    takeAll(g);
    expect(don(g, 'p1').active).toBe(2);
  });
});

describe('EB01-012 Cavendish [When Attacking]', () => {
  function attackGame(leader: string, chars: PlayerSpec['characters'] = []) {
    return myTurn(
      side(leader, C.gordon, {
        characters: [ME, ...(chars ?? [])],
        costArea: { active: 1, rested: 6 },
      }),
      side(LD.kaido, C.mohji, { characters: [{ card: C.c3, rested: true }] }),
    );
  }

  it('attacking with a Supernovas Leader: sets up to 2 DON!! active', () => {
    const g = attackGame(LD.kid);
    attack(g, inst(g, 'p1', 'characters', ME), inst(g, 'p2', 'characters', C.c3));
    takeAll(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 4 });
    endBattle(g);
  });

  it('not with a non-Supernovas Leader', () => {
    const g = attackGame(LD.kinemon);
    attack(g, inst(g, 'p1', 'characters', ME), inst(g, 'p2', 'characters', C.c3));
    expect(kind(g)).toBe('block');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 6 });
  });

  it('not when another [Cavendish] is on the field', () => {
    const g = attackGame(LD.kid, [T.cavendishOther]);
    attack(g, inst(g, 'p1', 'characters', ME), inst(g, 'p2', 'characters', C.c3));
    expect(kind(g)).toBe('block');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 6 });
    void choose;
  });
});
