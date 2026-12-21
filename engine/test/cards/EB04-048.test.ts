/** EB04-048 Rob Lucci. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, hand, pick, play, times, V } from './helpers.ts';
import { BLACK_LEADER, game, PLAIN_BLUE } from './helpers-op07g1.ts';

const ID = 'EB04-048';
const CP0_LEADER = 'OP07-079'; // {CP0}
const CP9_LEADER = 'OP03-076'; // {CP9}

const onField = (leader: string, trash: number) =>
  game({ leader, characters: [ID], trash: times(trash, V.c1) }, { leader: PLAIN_BLUE });
const lucci = (g: ReturnType<typeof onField>) => g.card(g.find('p1', 'characters', ID));

describe('EB04-048 Rob Lucci', () => {
  it('with a {CP0} Leader: +1000 power and +2 cost for every 5 cards in the trash', () => {
    const g = onField(CP0_LEADER, 10);
    expect(lucci(g).power).toBe(8000);
    expect(lucci(g).cost).toBe(8);
  });

  it('a {CP9} Leader works too ("type includes CP")', () => {
    const g = onField(CP9_LEADER, 5);
    expect(lucci(g).power).toBe(7000);
    expect(lucci(g).cost).toBe(6);
  });

  it('counts only full groups of 5 (4 cards: no bonus; 9 cards: one)', () => {
    expect(lucci(onField(CP0_LEADER, 4)).power).toBe(6000);
    expect(lucci(onField(CP0_LEADER, 4)).cost).toBe(4);
    expect(lucci(onField(CP0_LEADER, 9)).power).toBe(7000);
    expect(lucci(onField(CP0_LEADER, 9)).cost).toBe(6);
  });

  it('with a Leader whose type does not include "CP": no bonus', () => {
    const g = onField(BLACK_LEADER, 10);
    expect(lucci(g).power).toBe(6000);
    expect(lucci(g).cost).toBe(4);
  });

  it('[On Play] you may trash 1 of your Characters: draw 1 card', () => {
    const g = game(
      { leader: BLACK_LEADER, hand: [ID], characters: [V.c1], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    const before = hand(g, 'p1').length;
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expect(hand(g, 'p1')).toHaveLength(before - 1 + 1);
  });

  it('QA-OP07 Q20 (same cost on OP07-085): Lucci himself may be the Character trashed', () => {
    const g = game(
      { leader: BLACK_LEADER, hand: [ID], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    const before = hand(g, 'p1').length;
    play(g, ID);
    accept(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    expect(hand(g, 'p1')).toHaveLength(before - 1 + 1);
  });

  it('declining the cost draws nothing', () => {
    const g = game(
      { leader: BLACK_LEADER, hand: [ID], characters: [V.c1], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    const before = hand(g, 'p1').length;
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toHaveLength(before - 1);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expectDecision(g, 'main', 'p1');
  });
});
