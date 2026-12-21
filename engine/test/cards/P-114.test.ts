/** P-114 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import { endTurn, mk } from './helpers-prestg2.ts';

const ID = 'P-114';
const zoro = (g: ReturnType<typeof mk>) => g.card(g.find('p1', 'characters', ID));

describe('P-114 Roronoa Zoro', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(zoro(g).keywords).toContain('Blocker');
  });

  it('[End of Your Turn]: with an active DON!! card, sets this Character as active', () => {
    const g = mk({ characters: [{ card: ID, rested: true }], costArea: { active: 1, rested: 4 } });
    endTurn(g);
    expect(zoro(g).rested).toBe(false);
  });

  it('with only rested DON!! (none active) it stays rested', () => {
    const g = mk({ characters: [{ card: ID, rested: true }], costArea: { active: 0, rested: 5 } });
    endTurn(g);
    expect(zoro(g).rested).toBe(true);
  });

  it('DON!! given to a card are not active DON!!: they do not count', () => {
    const g = mk({
      leader: { card: 'ST01-001', don: 2 },
      characters: [{ card: ID, rested: true }],
      costArea: { active: 0, rested: 3 },
    });
    endTurn(g);
    expect(zoro(g).rested).toBe(true);
  });

  it("does not fire at the end of the opponent's turn", () => {
    const g = mk({ characters: [{ card: ID, rested: true }], costArea: { active: 0, rested: 0 } });
    endTurn(g); // p2's turn begins; p1's Zoro stays rested through p2's end phase
    endTurn(g);
    expect(zoro(g).rested).toBe(false); // the refresh phase untapped it, not the effect
  });
});
