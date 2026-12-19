/**
 * Review m6b-OP-08 R4: "Why?" counts the player's other attackers still able to attack. A Character
 * whose attack costs 2 hand cards (OP08-043 Edward.Newgate) is not one of them while its owner holds
 * fewer than 2. Fails with the `attackCost` check removed from `battleFacts` (ai/src/search/why.ts).
 */
import { describe, expect, it } from 'vitest';
import { battleFacts } from '../src/search/why.ts';
import {
  dec,
  game,
  payDon,
  play,
  PLAIN_PURPLE,
  PURPLE,
  V,
} from '../../engine/test/cards/helpers.ts';
import { cardMap } from './support.ts';

const NEWGATE = 'OP08-043';

/** p1 plays Newgate; on p2's turn the Leader attacks, with V.c2 (taxed) still active. */
const battle = (p2Hand: string[]) => {
  const g = game(
    {
      leader: 'ST22-001',
      hand: [NEWGATE],
      life: [PURPLE, PURPLE],
      costArea: { active: 10, rested: 0 },
    },
    { leader: PLAIN_PURPLE, characters: [V.c2], hand: p2Hand, costArea: { active: 8, rested: 0 } },
  );
  play(g, NEWGATE);
  payDon(g);
  g.act({ type: 'endTurn' });
  const c2 = g.find('p2', 'characters', V.c2);
  expect(g.card(c2).attackCost?.hand).toBe(2);
  g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
  expect(dec(g)?.kind).toBe('block');
  const f = battleFacts(g.state, 'p1', { cards: cardMap(), playbook: null, first: true });
  return f!.readyOthers.map((o) => o.card);
};

describe('"Why?" and the attack price (review m6b-OP-08 R4)', () => {
  it('a taxed Character whose owner holds 1 card is not counted as a ready attacker', () => {
    expect(battle([])).toEqual([]);
  });

  it('with 2 cards in hand it is counted', () => {
    expect(battle([PURPLE])).toEqual([V.c2]);
  });
});
