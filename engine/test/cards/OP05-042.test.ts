/** OP05-042 Issho. */
import { describe, expect, it } from 'vitest';
import { game, none, pick, play, canPick, at, PLAIN_BLUE, V } from './helpers-op05g2.ts';

const ID = 'OP05-042';
const canHit = (g: ReturnType<typeof game>, attacker: string, target: string): boolean =>
  g.isLegal({ type: 'attack', attacker, target, player: 'p2' });

describe('OP05-042 Issho', () => {
  const setup = () =>
    game(
      { leader: 'ST01-001', hand: [ID], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c7, V.c4, V.c3] },
    );

  it("[On Play]: up to 1 of your opponent's Characters with a cost of 7 or less cannot attack until the start of your next turn", () => {
    const g = setup();
    play(g, ID);
    expect(canPick(g, at(g, 'p2', 'characters', V.c7))).toBe(true); // cost 7 is the limit
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    // p2's turn: the chosen Character cannot attack, the others can.
    expect(canHit(g, at(g, 'p2', 'characters', V.c4), g.leader('p1'))).toBe(false);
    expect(canHit(g, at(g, 'p2', 'characters', V.c3), g.leader('p1'))).toBe(true);
  });

  it('lasts until the start of your next turn only: p2 can attack again after that', () => {
    const g = setup();
    play(g, ID);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' }); // p2 ends; p1's next turn starts
    g.act({ type: 'endTurn' }); // p1 ends; p2's next turn
    expect(canHit(g, at(g, 'p2', 'characters', V.c4), g.leader('p1'))).toBe(true);
  });

  it('"up to 1": may be skipped; only one Character is restricted', () => {
    const g = setup();
    play(g, ID);
    none(g);
    g.act({ type: 'endTurn' });
    expect(canHit(g, at(g, 'p2', 'characters', V.c4), g.leader('p1'))).toBe(true);
  });

  it('a cost of 8 or more is not offered; the Leader and your own Characters are not either', () => {
    const g = game(
      { leader: 'ST01-001', hand: [ID], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE, characters: ['OP04-014'] }, // cost 8
    );
    play(g, ID);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });
});
