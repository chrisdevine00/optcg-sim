/**
 * ST13-001 Sabo (Leader, 5000, 4 Life).
 * "[DON!! x1][Activate: Main][Once Per Turn] You may add 1 of your Characters with a cost of 3 or
 * more and 7000 power or more to the top of your Life cards face-up: Up to 1 of your Characters
 * gains +2000 power until the start of your next turn."
 * Q&A (ST13 Q1): a Character with base power 6000 raised to 7000 by DON!! may be added.
 */
import { describe, expect, it } from 'vitest';
import { act, at, chars, endTurn, kind, pos } from './helpers-st37-38.ts';
import { abilities, accept, choose, choices, chooseNone } from './kit.ts';
import { lifeOf, offeredCards, power } from './helpers-st10-14-ind-g3.ts';

const S = 'ST13-001';
const KING = 'OP02-006'; // cost 5, 7000
const HAJ = 'OP01-018'; // cost 4, 6000
const MARCO = 'OP01-023'; // cost 3, 5000
const SUNNY = 'P-015'; // cost 1, 3000

const LIFE4 = ['OP02-060', 'OP02-060', 'OP02-060', 'OP02-060'];

type Ch = string | { card: string; don?: number };

function sabo(characters: Ch[], don = 1, spare = 9) {
  return pos({
    leader: { card: S, don },
    costArea: { active: spare, rested: 0 },
    characters,
    life: LIFE4,
  });
}

/** Activate the Leader ability and say yes to the optional cost if it is asked. */
function useIt(g: ReturnType<typeof sabo>) {
  const [ability] = abilities(g, g.leader('p1'));
  if (!ability) throw new Error('not offered');
  act(g, { type: 'activate', card: g.leader('p1'), ability });
  if (kind(g) === 'optional') accept(g);
}

const offeredAbility = (g: ReturnType<typeof sabo>) => abilities(g, g.leader('p1')).length > 0;

describe('ST13-001 Sabo', () => {
  it('adds a Character with cost 3+ and 7000+ power to the top of Life face-up (4 Life becomes 5)', () => {
    const g = sabo([KING, SUNNY]);
    useIt(g);
    expect(lifeOf(g)[0]).toEqual([KING, true]);
    expect(lifeOf(g)).toHaveLength(5);
    expect(chars(g)).toEqual([SUNNY]);
  });

  it('the +2000 goes to up to 1 of your Characters; the Character added to Life is not offered, nor the Leader', () => {
    const g = sabo([KING, SUNNY, MARCO]);
    useIt(g);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([MARCO, SUNNY].sort());
    choose(g, [at(g, 'p1', 'characters', SUNNY)]);
    expect(power(g, at(g, 'p1', 'characters', SUNNY))).toBe(5000);
    expect(power(g, at(g, 'p1', 'characters', MARCO))).toBe(5000);
    expect(power(g, g.leader('p1'))).toBe(6000); // 5000 + 1 DON!! only
  });

  it('"up to 1": the power target may be declined, the cost stays paid', () => {
    const g = sabo([KING, SUNNY]);
    useIt(g);
    chooseNone(g);
    expect(power(g, at(g, 'p1', 'characters', SUNNY))).toBe(3000);
    expect(lifeOf(g)).toHaveLength(5);
  });

  it('is only available with a DON!! card given to the Leader [DON!! x1]', () => {
    const g = sabo([KING, SUNNY], 0);
    expect(offeredAbility(g)).toBe(false);
    const g2 = sabo([KING, SUNNY], 1);
    expect(offeredAbility(g2)).toBe(true);
  });

  it('Q1: a 6000 base power Character raised to 7000 by a given DON!! card may be added', () => {
    const g = sabo([{ card: HAJ, don: 1 }, SUNNY], 1, 8);
    useIt(g);
    expect(lifeOf(g)[0]).toEqual([HAJ, true]);
    expect(chars(g)).toEqual([SUNNY]);
  });

  it('a Character with 6000 power and no DON!! (cost 4) cannot be the cost: nothing is added', () => {
    const g = sabo([HAJ, SUNNY]);
    if (offeredAbility(g)) {
      useIt(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(lifeOf(g)).toHaveLength(4);
    expect(chars(g).sort()).toEqual([HAJ, SUNNY].sort());
    expect(power(g, at(g, 'p1', 'characters', SUNNY))).toBe(3000);
  });

  it('a 5000 power cost-3 Character does not qualify either (power under 7000)', () => {
    const g = sabo([MARCO, SUNNY]);
    if (offeredAbility(g)) {
      useIt(g);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(lifeOf(g)).toHaveLength(4);
    expect(chars(g).sort()).toEqual([MARCO, SUNNY].sort());
  });

  it('with two qualifying Characters, the player chooses which goes to Life', () => {
    const g = sabo([KING, { card: HAJ, don: 1 }, SUNNY], 1, 8);
    useIt(g);
    // Either the engine asks which to add, or the question is about the power target.
    if (kind(g) === 'choose' && offeredCards(g).includes(KING) && offeredCards(g).includes(HAJ)) {
      choose(g, [at(g, 'p1', 'characters', HAJ)]);
      expect(lifeOf(g)[0]).toEqual([HAJ, true]);
      expect(chars(g)).toContain(KING);
    } else {
      throw new Error(`no choice of which Character to add: ${offeredCards(g)}`);
    }
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = sabo([KING, KING, SUNNY]);
    useIt(g);
    choose(g, [at(g, 'p1', 'characters', KING)]); // which King is added to Life
    if (kind(g) === 'choose') chooseNone(g);
    expect(kind(g)).toBe('main');
    expect(offeredAbility(g)).toBe(false);
    expect(lifeOf(g)).toHaveLength(5);
  });

  it('+2000 lasts until the start of your next turn: still there in the opponent turn, gone when mine starts', () => {
    const g = sabo([KING, SUNNY]);
    useIt(g);
    choose(g, [at(g, 'p1', 'characters', SUNNY)]);
    const sunny = at(g, 'p1', 'characters', SUNNY);
    expect(power(g, sunny)).toBe(5000);
    endTurn(g); // p2 Main
    expect(g.decider).toBe('p2');
    expect(power(g, sunny)).toBe(5000);
    endTurn(g); // back to p1
    expect(g.decider).toBe('p1');
    expect(power(g, sunny)).toBe(3000);
  });

  it('the Life card added is face-up and the other Life cards stay face-down', () => {
    const g = sabo([KING, SUNNY]);
    useIt(g);
    expect(lifeOf(g).map(([, f]) => f)).toEqual([true, false, false, false, false]);
    void choices;
  });
});
