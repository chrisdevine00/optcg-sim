/** OP07-051 Boa Hancock. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { BLUE_LEADER, canPick, game, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-051';
const LUFFY = 'ST08-011'; // a Character named [Monkey.D.Luffy], cost 3

const start = () =>
  game(
    { leader: BLUE_LEADER, hand: [ID], characters: [V.c1], costArea: { active: 6, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c4, V.c2, LUFFY, V.c5] },
  );
const canAttack = (g: ReturnType<typeof start>, c: string) =>
  g.isLegal({
    type: 'attack',
    attacker: g.find('p2', 'characters', c),
    target: g.leader('p1'),
    player: 'p2',
  });

describe('OP07-051 Boa Hancock', () => {
  it("[On Play] up to 1 of your opponent's Characters other than [Monkey.D.Luffy] cannot attack until the end of your opponent's next turn", () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', LUFFY))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false); // the opponent's only
    pick(g, [g.find('p2', 'characters', V.c4)]);
    none(g); // the second sentence: place nothing
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c4)).toBe(false); // restricted during p2's next turn
    expect(canAttack(g, V.c5)).toBe(true);
    expect(canAttack(g, LUFFY)).toBe(true);
  });

  it("the restriction ends with that turn: the Character can attack on the opponent's turn after", () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    none(g);
    g.act({ type: 'endTurn' }); // p2's turn
    g.act({ type: 'endTurn' }); // p1's turn
    g.act({ type: 'endTurn' }); // p2's turn 6
    expect(canAttack(g, V.c4)).toBe(true);
  });

  it("then places up to 1 Character with a cost of 1 or less (either player's) at the bottom of its owner's deck", () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true); // your own
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // cost 2
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c1);
  });

  it('the two sentences are independent: the placement works with no Character restricted', () => {
    const g = start();
    play(g, ID);
    none(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
