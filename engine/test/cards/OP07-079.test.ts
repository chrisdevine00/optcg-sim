/** OP07-079 Rob Lucci (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, expectDecision, pick, times, trash } from './helpers.ts';
import { canPick, finishBattle, game, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-079';

const attack = () => {
  const g = game(
    { leader: ID, characters: [V.c1], deck: [V.c4, V.c5, ...times(4, BLUE)] },
    { leader: PLAIN_BLUE, characters: [V.c3, V.c6] },
  );
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
};

describe('OP07-079 Rob Lucci (Leader)', () => {
  it("[When Attacking] you may trash 2 cards from the top of your deck: up to 1 of your opponent's Characters gets −1 cost this turn", () => {
    const g = attack();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(trash(g, 'p1').sort()).toEqual([V.c4, V.c5].sort());
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false); // opponent's Characters only
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(5);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
  });

  it('declining trashes nothing and lowers nothing', () => {
    const g = attack();
    decline(g);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
  });

  it('"up to 1": no Character may be chosen, the 2 cards are still trashed', () => {
    const g = attack();
    accept(g);
    g.act({ type: 'done' });
    expect(trash(g, 'p1')).toHaveLength(2);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
  });

  it('lasts for the turn only', () => {
    const g = attack();
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
  });

  it('with only 1 card in the deck the cost cannot be paid: the ability is not offered', () => {
    const g = game({ leader: ID, deck: [V.c4] }, { leader: PLAIN_BLUE, characters: [V.c6] });
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    expectDecision(g, 'block', 'p2');
    expect(trash(g, 'p1')).toEqual([]);
  });
});
