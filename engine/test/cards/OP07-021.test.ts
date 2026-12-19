/** OP07-021 Urouge. */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, option } from './helpers.ts';
import { game, GREEN_LEADER, PLAIN_BLUE } from './helpers-op07g1.ts';

const ID = 'OP07-021';

const start = (active: number, rested: number) =>
  game(
    { leader: GREEN_LEADER, characters: [ID], costArea: { active, rested } },
    { leader: PLAIN_BLUE },
  );

describe('OP07-021 Urouge', () => {
  it('[Blocker] is a printed keyword', () => {
    const g = start(0, 0);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[End of Your Turn]: sets up to 1 of your DON!! cards as active', () => {
    const g = start(1, 3);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'choose', 'p1');
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 2 });
  });

  it('"up to 1": may set none', () => {
    const g = start(1, 3);
    g.act({ type: 'endTurn' });
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 3 });
  });

  it('with no rested DON!! nothing is asked and nothing changes', () => {
    const g = start(4, 0);
    g.act({ type: 'endTurn' });
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0 });
    expectDecision(g, 'main', 'p2');
  });

  it("works on your own turn only: it does not fire at the end of the opponent's turn", () => {
    const g = game(
      { leader: GREEN_LEADER, characters: [ID], costArea: { active: 0, rested: 2 } },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'endTurn' });
    expectDecision(g, 'main', 'p1'); // no prompt: it is p1's own turn that starts
  });
});
