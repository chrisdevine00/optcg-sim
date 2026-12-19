/** OP05-099 Amazon: [On Your Opponent's Attack] rest this Character: your opponent may trash 1 card from the top of their Life; if they do not, give up to 1 of their Leader or Character cards -2000 power. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  expectDecision,
  game,
  none,
  option,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'OP05-099';

// p2 attacks p1's Leader with a 9000 Character; p1's Amazon is active.
const start = (oppLife: string[]) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [ID] },
    { leader: PLAIN_BLUE, characters: [V.c7, V.c1], life: oppLife },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  return g;
};

describe('OP05-099 Amazon', () => {
  it('the opponent trashes the top card of their Life, and then nothing else happens', () => {
    const g = start([V.c1, V.c2, V.c3]);
    accept(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expectDecision(g, 'choose', 'p2');
    option(g, '0');
    expect(g.zone('p2', 'life').map((c) => c.card)).toEqual([V.c2, V.c3]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
  });

  it('if they do not, you give up to 1 of their Leader or Characters -2000 this turn (chosen by you)', () => {
    const g = start([V.c1, V.c2]);
    accept(g);
    option(g, '1');
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(7000);
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });

  it('"up to 1": the -2000 may go to nobody', () => {
    const g = start([PURPLE]);
    accept(g);
    option(g, '1');
    none(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
  });

  it('with no Life card they cannot trash one: no choice is asked, the -2000 is given (reading R10)', () => {
    const g = start([]);
    accept(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(7000);
  });

  it('"You may rest this Character": declining the cost does nothing and leaves it active', () => {
    const g = start([PURPLE, PURPLE]);
    decline(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
  });
});
