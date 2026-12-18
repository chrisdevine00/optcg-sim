/**
 * Review m6b-OP-08 (finding R1): OP08-043 Edward.Newgate's attack cost outlives Newgate ("until the
 * end of your opponent's next turn", CR 6-x durations do not end when the source leaves). When the
 * opponent removes Newgate on their turn and then attacks with a selected Character, `beginAttack`
 * (engine/src/flow.ts) pushes the cost frame with `m.source` (Newgate's old instance id, now gone
 * from the field) and `d.card(card)` throws "Unknown card instance". The attack action crashes the
 * reducer. Fixed in the review's fix round: the attacker stands in as the cost frame's card.
 */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { dec, game, payDon, pick, play, PLAIN_PURPLE, PURPLE, trash, V } from './helpers.ts';

const NEWGATE = 'OP08-043';
const setup = () =>
  game(
    {
      leader: 'ST22-001',
      hand: [NEWGATE],
      life: [PURPLE, PURPLE],
      costArea: { active: 10, rested: 0 },
    },
    {
      leader: PLAIN_PURPLE,
      characters: [V.c2],
      hand: [PURPLE, PURPLE],
      costArea: { active: 8, rested: 0 },
    },
  );

describe('OP08-043 after Newgate has left the field (review R1)', () => {
  it('the opponent K.O.s Newgate, then attacks: the attack still costs 2 and does not throw', () => {
    const g = setup();
    play(g, NEWGATE);
    payDon(g);
    const ng = g.find('p1', 'characters', NEWGATE);
    g.act({ type: 'endTurn' });
    g.state = applyOp(g.state, { op: 'ko', card: ng, by: 'p2' }).state;
    const c2 = g.find('p2', 'characters', V.c2);
    expect(g.card(c2).attackCost?.hand).toBe(2);
    g.act({ type: 'attack', attacker: c2, target: g.leader('p1') });
    // p2 drew for the turn: 3 cards in hand, 2 of them trashed.
    expect(g.zone('p2', 'hand')).toHaveLength(3);
    pick(
      g,
      g
        .zone('p2', 'hand')
        .slice(0, 2)
        .map((c) => c.instance),
    );
    expect(trash(g, 'p2')).toHaveLength(2);
    expect(g.zone('p2', 'hand')).toHaveLength(1);
    expect(dec(g)?.kind).toBe('block');
  });
});
