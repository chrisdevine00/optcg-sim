/**
 * OP06-035 Hody Jones (Character, Green, cost 7, 8000, no Counter, types Fish-Man / New Fish-Man Pirates).
 *
 * Card text: "[Rush] (This card can attack on the turn in which it is played.)
 * [On Play] Rest up to a total of 2 of your opponent's Characters or DON!! cards. Then, add 1 card
 * from the top of your Life cards to your hand."
 *
 * Rules: [Rush] (CR 10-1-2?); "up to a total of 2" shares one limit between Characters and DON!!
 * (CR 8-4-4-1); the Life card is added without damage. Official Q&A (OP06-035): playing it with a
 * {New Fish-Man Pirates} Leader still adds the Life card.
 * Scenery: OP06-020 Hody Jones Leader (New Fish-Man Pirates).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, donChoices, kind } from './kit.ts';
import { handOf, lifeOf, myTurn, restedOf, SC, side } from './helpers-op06-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';
import { queries } from '@optcg/engine';

const HODY = 'OP06-035';

function game(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = SC.luffy,
) {
  const g = myTurn(
    side(leader, SC.sunny, {
      hand: [HODY],
      costArea: { active: 7, rested: 0 },
      life: [SC.c1, SC.c2, SC.c3, SC.c4],
      ...p1,
    }),
    side(SC.croc, SC.c1, {
      characters: [SC.c4, SC.c5, SC.c2],
      costArea: { active: 0, rested: 0 },
      ...p2,
    }),
  );
  play(g, g.find('p1', 'hand', HODY));
  return g;
}

describe('OP06-035 Hody Jones: [Rush]; [On Play] rest up to a total of 2 opposing Characters or DON!!, then add a Life card to hand', () => {
  it('[Rush]: can attack the turn it is played', () => {
    const g = game();
    chooseNone(g);
    const h = g.find('p1', 'characters', HODY);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === h)).toBe(true);
  });

  it('happy path: rests 2 opposing Characters, then the top Life card goes to hand', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', SC.c4), g.find('p2', 'characters', SC.c5)]);
    expect(restedOf(g, 'p2', SC.c4)).toBe(true);
    expect(restedOf(g, 'p2', SC.c5)).toBe(true);
    expect(restedOf(g, 'p2', SC.c2)).toBe(false);
    expect(g.life('p1')).toBe(3);
    expect(handOf(g)).toEqual([SC.c1]);
    expect(lifeOf(g)).toEqual([SC.c2, SC.c3, SC.c4]);
  });

  it('Characters of any cost can be chosen', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([SC.c2, SC.c4, SC.c5].sort());
    chooseNone(g);
  });

  // Was two `it.fails` (DISAGREEMENTS-OP-06-g2.md): the old `play` helper answered this effect's choice as a cost.
  it('the 2 may be 1 Character and 1 DON!! (a shared total)', () => {
    const g = game({}, { costArea: { active: 3, rested: 0 } });
    expect(donChoices(g).length).toBeGreaterThan(0);
    g.act({ type: 'pick', choice: g.find('p2', 'characters', SC.c5) });
    g.act({ type: 'pick', choice: donChoices(g)[0]! });
    expect(restedOf(g, 'p2', SC.c5)).toBe(true);
    expect(queries.don(g.state, 'p2').rested).toBe(1);
    expect(queries.don(g.state, 'p2').active).toBe(2);
    expect(g.life('p1')).toBe(3);
  });

  it('the opponent having active DON!! does not take the choice away: 2 Characters can still be chosen', () => {
    const g = game({}, { costArea: { active: 3, rested: 0 } });
    expect(kind(g)).toBe('choose');
    g.act({ type: 'pick', choice: g.find('p2', 'characters', SC.c4) });
    g.act({ type: 'pick', choice: g.find('p2', 'characters', SC.c5) });
    expect(restedOf(g, 'p2', SC.c4)).toBe(true);
    expect(restedOf(g, 'p2', SC.c5)).toBe(true);
    expect(queries.don(g.state, 'p2').rested).toBe(0);
  });

  it('2 DON!! cards can be rested instead of Characters', () => {
    const g = game({}, { costArea: { active: 3, rested: 0 } });
    if (kind(g) === 'choose') {
      for (let i = 0; i < 2 && donChoices(g).length; i++)
        g.act({ type: 'pick', choice: donChoices(g)[0]! });
    }
    expect(queries.don(g.state, 'p2').rested).toBe(2);
    expect(restedOf(g, 'p2', SC.c4)).toBe(false);
  });

  it('"up to": resting only 1 Character is allowed', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(restedOf(g, 'p2', SC.c5)).toBe(true);
    expect(restedOf(g, 'p2', SC.c4)).toBe(false);
    expect(queries.don(g.state, 'p2').rested).toBe(0);
  });

  it('choosing nothing still adds the Life card ("Then")', () => {
    const g = game();
    chooseNone(g);
    expect(g.life('p1')).toBe(3);
    expect(handOf(g)).toEqual([SC.c1]);
  });

  it('the total is 2: a third Character is never rested', () => {
    const g = game();
    choose(g, [g.find('p2', 'characters', SC.c4), g.find('p2', 'characters', SC.c5)]);
    const rested = g.zone('p2', 'characters').filter((c) => c.rested);
    expect(rested).toHaveLength(2);
  });

  it('own Characters are not offered', () => {
    const g = game({ characters: [SC.c3] });
    expect(choiceCards(g)).not.toContain(SC.c3);
    chooseNone(g);
  });

  it('Q&A: with a {New Fish-Man Pirates} Leader the Life card is still added', () => {
    const g = game({}, {}, 'OP06-020');
    chooseNone(g);
    expect(g.life('p1')).toBe(3);
    expect(handOf(g)).toEqual([SC.c1]);
  });

  it('with no Life cards the rests still happen and nothing is added', () => {
    const g = game({ life: [] });
    choose(g, [g.find('p2', 'characters', SC.c4), g.find('p2', 'characters', SC.c5)]);
    expect(restedOf(g, 'p2', SC.c4)).toBe(true);
    expect(handOf(g)).toEqual([]);
  });
});
