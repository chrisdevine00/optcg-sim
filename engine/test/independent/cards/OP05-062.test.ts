/**
 * OP05-062 O-Nami (Character, Purple, cost 1, 1000, Counter +1000, Straw Hat Crew).
 *
 * Card text: "If you have 10 DON!! cards on your field, this Character gains [Blocker]."
 * Official Q&A: played with 10 DON!!, later at 9 or fewer it cannot [Blocker].
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import { blockers, mine, theirs } from './helpers-op05-ind-g3.ts';
import { attack as atk } from '../helpers.ts';

const ME = 'OP05-062';
const def = (active: number, extra: object = {}) =>
  theirs(
    { characters: [ME], costArea: { active, rested: 0 }, ...extra },
    { characters: ['OP02-006'] },
  );
function hit(g: ReturnType<typeof def>) {
  atk(g, g.find('p2', 'characters', 'OP02-006'), g.leader('p1'));
}

describe('OP05-062 O-Nami', () => {
  it('10 DON!! on the field: it can be declared as a blocker', () => {
    const g = def(10);
    hit(g);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('9 DON!!: no [Blocker]', () => {
    const g = def(9);
    hit(g);
    expect(blockers(g)).toEqual([]);
  });

  it('Q&A: with 9 DON!! it has no [Blocker] even if it was played at 10', () => {
    const g = def(9, { characters: [{ card: ME, playedThisTurn: true }] });
    hit(g);
    expect(blockers(g)).toEqual([]);
  });

  it('DON!! given to a card count as on the field (9 in the cost area + 1 given to the Leader)', () => {
    const g = theirs(
      {
        characters: [ME],
        leader: { card: 'ST04-001', don: 1 },
        costArea: { active: 9, rested: 0 },
        donDeck: 0,
      },
      { characters: ['OP02-006'] },
    );
    hit(g);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('rested DON!! count too (5 active + 5 rested = 10)', () => {
    const g = theirs(
      { characters: [ME], costArea: { active: 5, rested: 5 } },
      { characters: ['OP02-006'] },
    );
    hit(g);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('the Character view lists [Blocker] only at 10 DON!!', () => {
    const a = def(10);
    const b = def(8);
    expect(a.card(a.find('p1', 'characters', ME)).keywords).toContain('Blocker');
    expect(b.card(b.find('p1', 'characters', ME)).keywords).not.toContain('Blocker');
  });

  it('on my own turn it also has [Blocker] at 10 DON!! (unconditional on the turn)', () => {
    const g = mine({ characters: [ME], costArea: { active: 10, rested: 0 } });
    expect(g.card(g.find('p1', 'characters', ME)).keywords).toContain('Blocker');
  });

  it('a rested O-Nami cannot block even at 10 DON!!', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true }], costArea: { active: 10, rested: 0 } },
      { characters: ['OP02-006'] },
    );
    hit(g);
    expect(blockers(g)).toEqual([]);
  });
});
void attack;
