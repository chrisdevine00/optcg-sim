/** ST37-002 Usopp. */
import { describe, expect, it } from 'vitest';
import { none, passBlock, pick, PLAIN_BLUE, trash, V } from './helpers.ts';
import { ALA_LEADER, attacked, char, koByBattle, offered, P2000 } from './helpers-st37.ts';

const ID = 'ST37-002';

describe('ST37-002 Usopp', () => {
  it('is a [Blocker]', () => {
    const g = attacked({ leader: ALA_LEADER, characters: [ID] });
    expect(g.isLegal({ type: 'block', blocker: char(g, 'p1', ID), player: 'p1' })).toBe(true);
  });
  it("[On K.O.] K.O.s up to 1 of the opponent's Characters with 2000 power or less", () => {
    const g = koByBattle({ leader: ALA_LEADER }, ID, { characters: [P2000, V.c1] });
    expect(offered(g)).toEqual([P2000]);
    pick(g, [char(g, 'p2', P2000)]);
    expect(trash(g, 'p2')).toEqual([P2000]);
  });
  it('may choose nothing', () => {
    const g = koByBattle({ leader: ALA_LEADER }, ID, { characters: [P2000] });
    none(g);
    expect(trash(g, 'p2')).toEqual([]);
  });
  it('counters for +1000 (official card list; the data source showed none)', () => {
    const g = attacked({ leader: PLAIN_BLUE, hand: [ID] });
    passBlock(g);
    const before = g.power(g.leader('p1'))!;
    g.act({ type: 'counter', card: g.find('p1', 'hand', ID), target: g.leader('p1') });
    expect(g.power(g.leader('p1'))).toBe(before + 1000);
  });
});
