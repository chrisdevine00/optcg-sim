/** ST37-007 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { BLUE, none, pick, play } from './helpers.ts';
import { ALA_LEADER, canActivate, canAttack, char, mine, offered } from './helpers-st37.ts';

const ID = 'ST37-007';

describe('ST37-007 Monkey.D.Luffy', () => {
  const BIG11 = 'P-152';
  const start = (theirs: string[], cards = [BLUE, BLUE]) =>
    mine({ leader: ALA_LEADER, characters: [ID], hand: cards }, { characters: theirs });
  const act = (g: ReturnType<typeof start>) =>
    g.act({ type: 'activate', card: char(g, 'p1', ID), ability: 'activate' });
  it('has [Rush]: it attacks on the turn it is played', () => {
    const g = mine({ leader: ALA_LEADER, hand: [ID] });
    play(g, ID);
    expect(canAttack(g, char(g, 'p1', ID), g.leader('p2'))).toBe(true);
  });
  it('trash 1 card: negates a Character with 10000 power or less for the turn; 12000 is not offered', () => {
    const g = start(['ST37-006', BIG11]);
    act(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(offered(g)).toEqual(['ST37-006']);
    const t = char(g, 'p2', 'ST37-006');
    pick(g, [t]);
    expect(g.card(t).negated).toBe(true);
    g.act({ type: 'endTurn' });
    expect(g.card(t).negated).toBeFalsy();
  });
  it('is once per turn and needs a card in hand', () => {
    const g = start(['ST37-006']);
    act(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    none(g);
    expect(canActivate(g, char(g, 'p1', ID), 'activate')).toBe(false);
    const empty = start(['ST37-006'], []);
    expect(canActivate(empty, char(empty, 'p1', ID), 'activate')).toBe(false);
  });
});
