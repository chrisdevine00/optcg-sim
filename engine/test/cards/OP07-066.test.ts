/** OP07-066 Tony Tony.Chopper. */
import { describe, expect, it } from 'vitest';
import { dec, don, option, play } from './helpers.ts';
import { game, PLAIN_BLUE, PURPLE_LEADER } from './helpers-op07g1.ts';

const ID = 'OP07-066';

const start = (mine: number, theirs: number, leaderDon = 0) =>
  game(
    {
      leader: { card: PURPLE_LEADER, don: leaderDon },
      hand: [ID],
      costArea: { active: mine, rested: 0 },
      donDeck: 10 - mine - leaderDon,
    },
    { leader: PLAIN_BLUE, costArea: { active: theirs, rested: 0 } },
  );

describe('OP07-066 Tony Tony.Chopper', () => {
  it('[Blocker] is a printed keyword', () => {
    const g = game({ leader: PURPLE_LEADER, characters: [ID] }, { leader: PLAIN_BLUE });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[On Play] with DON!! on your field equal to or less than your opponent's, adds up to 1 DON!! from your DON!! deck, rested", () => {
    const g = start(3, 3);
    play(g, ID);
    option(g, '1');
    // 3 - 2 rested to pay (cost 2) -> 1 active, 2 rested, +1 rested added
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 3, deck: 6 });
  });

  it('"up to 1": may add none', () => {
    const g = start(3, 4);
    play(g, ID);
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2, deck: 7 });
  });

  it('more DON!! on your field than your opponent: nothing is added', () => {
    const g = start(4, 3);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 2, deck: 6 });
  });

  it('DON!! given to your Leader count as on your field', () => {
    const g = start(3, 3, 1); // 3 + 1 given = 4 > 3
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
  });
});
