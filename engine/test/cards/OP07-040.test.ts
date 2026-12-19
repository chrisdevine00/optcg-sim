/** OP07-040 Crocodile. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, hand, none, pick, play } from './helpers.ts';
import { BLUE_LEADER, canPick, game, PLAIN_PURPLE, V } from './helpers-op07g1.ts';

const ID = 'OP07-040';

const start = (active = 5) =>
  game(
    {
      leader: BLUE_LEADER,
      hand: [ID],
      characters: [V.c1, V.c3],
      costArea: { active, rested: 0 },
    },
    { leader: PLAIN_PURPLE, characters: [V.c2, V.c4] },
  );

describe('OP07-040 Crocodile', () => {
  it("[On Play] you may rest 1 DON!!: return up to 1 Character with a cost of 2 or less to the owner's hand", () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 5 });
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true); // either player's
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // cost 3
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 6
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([V.c2]); // the owner's hand
  });

  it('your own Character goes to your hand', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('declining pays nothing and returns nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 4 });
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": the DON!! is rested even when no Character is chosen', () => {
    const g = start();
    play(g, ID);
    accept(g);
    none(g);
    expect(don(g, 'p1').active).toBe(0);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with no active DON!! left after paying for Crocodile the cost cannot be paid', () => {
    const g = start(4);
    play(g, ID);
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
