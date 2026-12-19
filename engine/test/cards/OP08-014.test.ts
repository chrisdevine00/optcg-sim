/** OP08-014 Wapol. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, V } from './helpers.ts';
import { attackLeader, canPick, choose, finishBattle, kind, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP08-014';
const board = (p2: string[] = [V.c4]) =>
  mk(
    RED,
    { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
    { characters: p2 },
  );

describe('OP08-014 Wapol', () => {
  it('[DON!! x1][When Attacking]: -2000 to an opposing Character this turn, then +2000 to itself until the end of the opponent next turn', () => {
    const g = board();
    const me = g.find('p1', 'characters', ID);
    const base = g.power(me)!;
    attackLeader(g, me);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c4));
    const foe = g.find('p2', 'characters', V.c4);
    expect(g.power(foe)).toBe(4000);
    expect(g.power(me)).toBe(base + 2000);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.power(me)).toBe(base - 1000 + 2000); // the opponent's turn: no DON!! bonus, the +2000 stays
    expect(g.power(foe)).toBe(6000); // -2000 was this turn only
    g.act({ type: 'endTurn' });
    expect(g.power(me)).toBe(6000);
  });

  it('QA-OP08 Q3: the +2000 still happens when the opponent has no Character', () => {
    const g = board([]);
    const me = g.find('p1', 'characters', ID);
    const base = g.power(me)!;
    attackLeader(g, me);
    if (kind(g) === 'choose') none(g);
    expect(g.power(me)).toBe(base + 2000);
  });

  it('"up to 1": may pick nobody and still gain +2000', () => {
    const g = board();
    const me = g.find('p1', 'characters', ID);
    const base = g.power(me)!;
    attackLeader(g, me);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
    expect(g.power(me)).toBe(base + 2000);
  });

  it('must not fire without a DON!! given', () => {
    const g = mk(RED, { characters: [ID] }, { characters: [V.c4] });
    const me = g.find('p1', 'characters', ID);
    attackLeader(g, me);
    expect(kind(g)).toBe('block');
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
    expect(g.power(me)).toBe(6000);
  });
});
