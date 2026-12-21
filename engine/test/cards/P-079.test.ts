/** P-079 Lim. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';

const ID = 'P-079';
const LUCCI = 'OP09-038'; // vanilla {ODYSSEY}
const rested = (card: string) => ({ card, rested: true });
const mk = (chars: (string | { card: string; rested?: boolean })[]) =>
  game({ leader: PLAIN_PURPLE, characters: chars }, { leader: PLAIN_BLUE });
const endTurn = (g: ReturnType<typeof mk>) => g.act({ type: 'endTurn' });

describe('P-079 Lim', () => {
  it('has [Blocker]', () => {
    const g = mk([ID]);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[End of Your Turn] with 2 or more rested {ODYSSEY} Characters (itself included) sets this Character as active', () => {
    const g = mk([rested(ID), rested(LUCCI)]);
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
  });

  it('with only 1 rested {ODYSSEY} Character (itself) it stays rested', () => {
    const g = mk([rested(ID), LUCCI]);
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('non-{ODYSSEY} rested Characters do not count', () => {
    const g = mk([rested(ID), rested('OP02-084'), rested('OP02-080')]);
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('only Lim is set active: the other rested {ODYSSEY} Characters stay rested', () => {
    const g = mk([rested(ID), rested(LUCCI), rested(LUCCI)]);
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', LUCCI, 0)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', LUCCI, 1)).rested).toBe(true);
  });
});
