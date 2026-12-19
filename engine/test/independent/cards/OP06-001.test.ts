/**
 * OP06-001 Uta (Leader, Purple/Red, 5000, 4 Life, {FILM}).
 * "[When Attacking] You may trash 1 "FILM" type card from your hand: Give up to 1 of your opponent's
 * Characters -2000 power during this turn. Then, add up to 1 DON!! card from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  decision,
  endBattle,
  endTurn,
  FILM,
  hand,
  kind,
  LEADER,
  NF,
  offered,
  pos,
  pw,
  restedDon,
  run,
  trash,
  activeDon,
  where,
} from './helpers-op06-ind-g1.ts';

const UTA = LEADER.uta;

/** p1 (Uta) holds `handCards`; p2 has two Characters (4000 / 5000). 5 DON!! in the cost area, 5 in the DON!! deck. */
function game(handCards: string[], p2chars: string[] = [NF.p4000, NF.p5000]) {
  return pos(
    { leader: UTA, hand: handCards, costArea: { active: 5, rested: 0 } },
    { characters: p2chars },
  );
}

describe('OP06-001 Uta', () => {
  it('trashing a FILM card from hand: the chosen opposing Character gets -2000 this turn, then 1 DON!! is added rested', () => {
    const g = game([FILM.p3000, NF.p3000]);
    const target = at(g, 'p2', 'characters', NF.p5000);
    attack(g, g.leader('p1'), g.leader('p2'));
    run(g, { prefer: [at(g, 'p1', 'hand', FILM.p3000), target] });
    expect(trash(g)).toEqual([FILM.p3000]);
    expect(pw(g, target)).toBe(3000);
    expect(pw(g, at(g, 'p2', 'characters', NF.p4000))).toBe(4000);
    expect(restedDon(g, 'p1')).toBe(1);
    expect(activeDon(g, 'p1')).toBe(5);
    expect(kind(g)).not.toBe('optional');
  });

  it('the cost is a "you may": declining gives no -2000 and adds no DON!!', () => {
    const g = game([FILM.p3000]);
    const target = at(g, 'p2', 'characters', NF.p5000);
    attack(g, g.leader('p1'), g.leader('p2'));
    run(g, { say: 'no' });
    expect(trash(g)).toEqual([]);
    expect(hand(g)).toEqual([FILM.p3000]);
    expect(pw(g, target)).toBe(5000);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('only a FILM card can pay: with no FILM card in hand nothing is trashed and nothing happens', () => {
    const g = game([NF.p3000, NF.p4000]);
    const target = at(g, 'p2', 'characters', NF.p5000);
    attack(g, g.leader('p1'), g.leader('p2'));
    run(g, { prefer: [target] });
    expect(trash(g)).toEqual([]);
    expect(hand(g).sort()).toEqual([NF.p3000, NF.p4000].sort());
    expect(pw(g, target)).toBe(5000);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('with FILM and non-FILM cards in hand, only the FILM card is offered as the cost', () => {
    const g = game([FILM.p3000, NF.p3000]);
    attack(g, g.leader('p1'), g.leader('p2'));
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([FILM.p3000]);
  });

  it('"1 card": with two FILM cards in hand exactly one is trashed', () => {
    const g = game([FILM.p3000, FILM.p5000]);
    const target = at(g, 'p2', 'characters', NF.p5000);
    attack(g, g.leader('p1'), g.leader('p2'));
    run(g, { prefer: [at(g, 'p1', 'hand', FILM.p5000), target] });
    expect(trash(g)).toEqual([FILM.p5000]);
    expect(hand(g)).toEqual([FILM.p3000]);
  });

  it("targets: only the opponent's Characters (not their Leader, not my own Characters)", () => {
    const g = pos(
      {
        leader: UTA,
        hand: [FILM.p3000],
        characters: [NF.p6000],
        costArea: { active: 5, rested: 0 },
      },
      { characters: [NF.p4000, NF.p5000] },
    );
    attack(g, g.leader('p1'), g.leader('p2'));
    run(g, { prefer: [at(g, 'p1', 'hand', FILM.p3000)], max: 2 });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([NF.p4000, NF.p5000].sort());
  });

  it("the -2000 lasts this turn only: the Character is back to full power on the opponent's turn", () => {
    const g = game([FILM.p3000]);
    const target = at(g, 'p2', 'characters', NF.p5000);
    attack(g, g.leader('p1'), g.leader('p2'));
    run(g, { prefer: [at(g, 'p1', 'hand', FILM.p3000), target] });
    endBattle(g);
    expect(pw(g, target)).toBe(3000);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, target)).toBe(5000);
  });

  it('"Then, add up to 1 DON!!": with no opposing Character to target, the cost is paid and the DON!! is still added rested', () => {
    const g = game([FILM.p3000], []);
    attack(g, g.leader('p1'), g.leader('p2'));
    run(g, { prefer: [at(g, 'p1', 'hand', FILM.p3000)] });
    expect(trash(g)).toEqual([FILM.p3000]);
    expect(restedDon(g, 'p1')).toBe(1);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('with an empty DON!! deck the -2000 still applies and no DON!! is added', () => {
    const g = pos(
      { leader: UTA, hand: [FILM.p3000], costArea: { active: 10, rested: 0 } },
      { characters: [NF.p5000] },
    );
    const target = at(g, 'p2', 'characters', NF.p5000);
    attack(g, g.leader('p1'), g.leader('p2'));
    run(g, { prefer: [at(g, 'p1', 'hand', FILM.p3000), target] });
    expect(pw(g, target)).toBe(3000);
    expect(restedDon(g, 'p1')).toBe(0);
    expect(activeDon(g, 'p1')).toBe(10);
    void where;
    void decision;
  });
});
