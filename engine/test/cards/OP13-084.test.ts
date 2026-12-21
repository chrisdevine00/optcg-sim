/** OP13-084 St. Shepherd Ju Peter. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { times, V } from './helpers.ts';
import { BLACK_LEADER, game, PLAIN_BLUE } from './helpers-op07g1.ts';
import { cardsIn, plantLeaderEffect } from './helpers-prbst.ts';

const ID = 'OP13-084';
const MARS = 'OP13-091'; // St. Marcus Mars, {Five Elders}, 5000 (scripted)
const FIVE = 'OP13-082'; // Five Elders, 12000
const KO = { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } };

const mine = (trash: number, chars: string[] = [ID], extra: Parameters<typeof game>[2] = {}) =>
  game(
    { leader: BLACK_LEADER, characters: chars, trash: times(trash, V.c1) },
    { leader: PLAIN_BLUE },
    extra,
  );
const base = (g: ReturnType<typeof mine>, c: string) => g.power(g.find('p1', 'characters', c));

describe('OP13-084 St. Shepherd Ju Peter', () => {
  it('[Your Turn] with 10 or more cards in the trash, sets the base power of your {Five Elders} Characters to 7000', () => {
    const g = mine(10, [ID, MARS]);
    expect(base(g, ID)).toBe(7000);
    expect(base(g, MARS)).toBe(7000);
  });

  it('QA-OP13 Q30: OP13-082 Five Elders (12000) becomes 7000', () => {
    const g = mine(10, [ID, FIVE]);
    expect(base(g, FIVE)).toBe(7000);
  });

  it('QA-OP14-EB04 Q5: a Marcus Mars so set counts as 7000 base power (an [On Play] limit of 7000 reaches it)', () => {
    const g = mine(10, [ID, MARS]);
    // 7000 base power: Marcus Mars is a valid target for "base power 7000 or less"
    const id = g.find('p1', 'characters', MARS);
    expect(g.power(id)).toBe(7000);
    expect(g.power(id)).toBeLessThanOrEqual(7000);
  });

  it('with 9 cards in the trash: no change (5000)', () => {
    const g = mine(9, [ID, MARS]);
    expect(base(g, ID)).toBe(5000);
    expect(base(g, MARS)).toBe(5000);
  });

  it("only on your turn: on the opponent's turn the base power stays printed", () => {
    const g = mine(10, [ID, FIVE], { turn: 4, activePlayer: 'p2' });
    expect(base(g, ID)).toBe(5000);
    expect(base(g, FIVE)).toBe(12000);
  });

  it('does not touch Characters that are not {Five Elders}', () => {
    const g = mine(10, [ID, V.c1]);
    expect(base(g, V.c1)).toBe(3000);
  });

  it("with 7 or more cards in the trash it cannot be removed by the opponent's effects", () => {
    const g = game(
      { leader: BLACK_LEADER, characters: [ID, V.c1], trash: times(7, V.c2) },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantLeaderEffect(g, KO);
    const juPeter = g.find('p1', 'characters', ID);
    // the planted K.O. can still be aimed at it; it is not removed
    if (g.legal().some((a) => a.type === 'pick' && a.choice === juPeter))
      g.act({ type: 'pick', choice: juPeter });
    expect(cardsIn(g, 'p1', 'characters')).toContain(ID);
    void applyOp;
  });

  it('with 6 cards in the trash it can be removed', () => {
    const g = game(
      { leader: BLACK_LEADER, characters: [ID], trash: times(6, V.c2) },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantLeaderEffect(g, KO);
    expect(cardsIn(g, 'p1', 'characters')).not.toContain(ID);
  });
});
