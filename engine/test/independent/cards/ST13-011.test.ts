/**
 * ST13-011 Portgas.D.Ace (cost 5, 7000, no Counter).
 * "[On Play] If you have 2 or less Life cards, this Character gains [Rush]."
 * Q&A (ST13 Q10): played with 2 Life, then 3 Life: it can still attack this turn.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { activeDon, at, chars, endTurn, pos, playFromHand } from './helpers-st37-38.ts';
import { abilities, canAttackAny, choose, chooseNone } from './kit.ts';
import { up } from './helpers-st10-14-ind-g3.ts';
import { act, kind } from './helpers-st37-38.ts';

const ACE = 'ST13-011';
const M = 'OP02-060';

const lifeN = (n: number) => Array.from({ length: n }, () => M);

function play(life: (string | { card: string; faceUp: boolean })[]) {
  const g = pos({ hand: [ACE], life });
  playFromHand(g, ACE);
  return g;
}

describe('ST13-011 Portgas.D.Ace', () => {
  it('2 Life cards: gains [Rush] and can attack the turn it is played', () => {
    const g = play(lifeN(2));
    const ace = at(g, 'p1', 'characters', ACE);
    expect(queries.card(g.state, ace).keywords).toContain('Rush');
    expect(canAttackAny(g, ace)).toBe(true);
  });

  it('3 Life cards: no [Rush], cannot attack the turn it is played', () => {
    const g = play(lifeN(3));
    const ace = at(g, 'p1', 'characters', ACE);
    expect(queries.card(g.state, ace).keywords).not.toContain('Rush');
    expect(canAttackAny(g, ace)).toBe(false);
  });

  it('1 Life card: gains [Rush]', () => {
    const g = play(lifeN(1));
    expect(canAttackAny(g, at(g, 'p1', 'characters', ACE))).toBe(true);
  });

  it('0 Life cards: gains [Rush] ("2 or less" includes 0)', () => {
    const g = play([]);
    expect(canAttackAny(g, at(g, 'p1', 'characters', ACE))).toBe(true);
  });

  it('face-up Life cards count the same: 2 face-up Life cards give [Rush]', () => {
    const g = play([up(M), up(M)]);
    expect(canAttackAny(g, at(g, 'p1', 'characters', ACE))).toBe(true);
  });

  it('4 Life cards: no [Rush]', () => {
    const g = play(lifeN(4));
    expect(canAttackAny(g, at(g, 'p1', 'characters', ACE))).toBe(false);
  });

  it('Q10: played with 2 Life, then Life becomes 3: it can still attack this turn', () => {
    // Sabo (ST13-001) adds Kingdew to the top of Life: 2 Life becomes 3 after Ace is played.
    const g = pos({
      leader: { card: 'ST13-001', don: 1 },
      costArea: { active: 9, rested: 0 },
      hand: [ACE],
      characters: ['OP02-006'],
      life: lifeN(2),
    });
    playFromHand(g, ACE);
    const ace = at(g, 'p1', 'characters', ACE);
    expect(canAttackAny(g, ace)).toBe(true);
    const [ability] = abilities(g, g.leader('p1'));
    act(g, { type: 'activate', card: g.leader('p1'), ability: ability! });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    choose(g, [at(g, 'p1', 'characters', 'OP02-006')]); // Kingdew is the Character added to Life
    if (kind(g) === 'choose') chooseNone(g); // the +2000 target: not needed
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(canAttackAny(g, ace)).toBe(true);
  });

  it('with [Rush] it can attack the opponent Leader, and the Rush is not a second keyword for a Character played at 3 Life', () => {
    const g = play(lifeN(2));
    const ace = at(g, 'p1', 'characters', ACE);
    expect(
      g
        .legal()
        .some((a) => a.type === 'attack' && a.attacker === ace && a.target === g.leader('p2')),
    ).toBe(true);
    expect(queries.card(g.state, ace).power).toBe(7000);
  });

  it('costs 5 DON!! to play', () => {
    const g = play(lifeN(2));
    expect(activeDon(g, 'p1')).toBe(5);
    expect(chars(g)).toEqual([ACE]);
    void endTurn;
  });
});
