/**
 * OP03-104 Shirley (Yellow Character, cost 3, 3000, Counter +1000, <Wisdom>, {Merfolk}).
 * "[Blocker] [On Play] Look at up to 1 card from the top of your or your opponent's Life cards, and
 *  place it at the top or bottom of the Life cards."
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import { blockers, hasKeyword, lifeCards, mine, script, theirs, V } from './helpers-op03-ind-g5.ts';

const SH = 'OP03-104';
const MINE = [V.komachiyo, V.c2, V.c3];
const THEIRS = [V.c4, V.c5, V.c6];

function game() {
  return mine({ hand: [SH], life: MINE }, { life: THEIRS });
}
function cast(answers: string[]) {
  const g = game();
  play(g, g.find('p1', 'hand', SH));
  script(g, 'p1', answers);
  return g;
}

describe('OP03-104 Shirley: [Blocker]; [On Play] look at a Life top card, place it top or bottom', () => {
  it('has [Blocker] and may block', () => {
    const g = theirs({ characters: [SH] }, { characters: [V.c3] });
    expect(hasKeyword(g, g.find('p1', 'characters', SH), 'Blocker')).toBe(true);
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    expect(blockers(g)).toEqual([g.find('p1', 'characters', SH)]);
  });

  it('your Life, placed at the bottom: the top card moves to the bottom', () => {
    const g = cast(['you', 'bottom']);
    expect(lifeCards(g)).toEqual([V.c2, V.c3, V.komachiyo]);
    expect(lifeCards(g, 'p2')).toEqual(THEIRS);
  });

  it('your Life, placed at the top: the order does not change', () => {
    const g = cast(['you', 'top']);
    expect(lifeCards(g)).toEqual(MINE);
  });

  it('the opponent’s Life, placed at the bottom: only their order changes', () => {
    const g = cast(['opponent', 'bottom']);
    expect(lifeCards(g, 'p2')).toEqual([V.c5, V.c6, V.c4]);
    expect(lifeCards(g)).toEqual(MINE);
  });

  it('the opponent’s Life, placed at the top: nothing changes', () => {
    const g = cast(['opponent', 'top']);
    expect(lifeCards(g, 'p2')).toEqual(THEIRS);
    expect(lifeCards(g)).toEqual(MINE);
  });

  it('"up to 1": may look at nothing, so no Life moves', () => {
    const g = cast(['none']);
    expect(lifeCards(g)).toEqual(MINE);
    expect(lifeCards(g, 'p2')).toEqual(THEIRS);
  });

  it('the number of Life cards never changes', () => {
    const g = cast(['you', 'bottom']);
    expect(lifeCards(g)).toHaveLength(3);
    expect(lifeCards(g, 'p2')).toHaveLength(3);
  });

  it('only the top card is looked at: bottom placement moves that one, not the others', () => {
    const g = cast(['opponent', 'bottom']);
    expect(lifeCards(g, 'p2')[0]).toBe(V.c5);
    expect(lifeCards(g, 'p2')[2]).toBe(V.c4);
  });

  it('Shirley is on the field after the effect', () => {
    const g = cast(['none']);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([SH]);
  });
});
