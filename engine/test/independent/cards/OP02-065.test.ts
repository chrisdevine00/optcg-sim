/**
 * OP02-065 Mr.3(Galdino) (Blue Character, cost 4, 5000, Counter 1000, types Impel Down / Former
 * Baroque Works).
 *
 * Card text: "[Blocker] [End of Your Turn] You may trash 1 card from your hand: Set this Character as
 * active."
 *
 * Q&A (OP02-065 / OP02-049): with Leader [Emporio.Ivankov], Mr.3's [End of Your Turn] can be
 * resolved first so the hand reaches 0 cards and the Leader then draws 2.
 * Rules: [End of Your Turn] fires only at the end of its controller's own turn.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, endTurn } from '../helpers.ts';
import {
  accept,
  BLUE,
  count,
  decline,
  myTurn,
  offered,
  outcomes,
  payWith,
  RED,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';

const M = 'OP02-065';

function game(hand: string[], leader: string = SC.crocLeader, rested = true) {
  return myTurn(
    side(leader, BLUE, { hand, characters: [{ card: M, rested }] }),
    side(SC.luffy, RED),
  );
}

describe('OP02-065 Mr.3: [Blocker]', () => {
  it('has [Blocker] and can block an attack on the Leader', () => {
    const g = theirTurn(
      side(SC.crocLeader, BLUE, { characters: [M] }),
      side(SC.luffy, RED, { characters: [VAN.hajrudin] }),
    );
    const m = g.find('p1', 'characters', M);
    expect(g.card(m).keywords).toContain('Blocker');
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.leader('p1'));
    expect(blockers(g)).toEqual([m]);
    act(g, { type: 'block', blocker: m });
    expect(g.card(m).rested).toBe(true);
  });
});

describe('OP02-065 Mr.3: [End of Your Turn] trash 1: set this Character as active', () => {
  it('a rested Mr.3 becomes active when you pay by trashing 1 card', () => {
    const g = game([VAN.sai, VAN.marco]);
    const m = g.find('p1', 'characters', M);
    endTurn(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.sai)]);
    expect(g.card(m).rested).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'trash')).toBe(1);
  });

  it('"You may": declining leaves Mr.3 rested and the hand unchanged', () => {
    const g = game([VAN.sai, VAN.marco]);
    const m = g.find('p1', 'characters', M);
    endTurn(g);
    decline(g);
    expect(g.card(m).rested).toBe(true);
    expect(count(g, 'p1', 'hand')).toBe(2);
  });

  it('with an empty hand the cost cannot be paid: Mr.3 stays rested', () => {
    const g = game([]);
    const m = g.find('p1', 'characters', M);
    endTurn(g);
    if (offered(g, 'p1')) accept(g);
    expect(g.card(m).rested).toBe(true);
  });

  it('exactly 1 card is trashed', () => {
    const g = game([VAN.sai, VAN.marco, VAN.thatch]);
    endTurn(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', VAN.marco)]);
    expect(count(g, 'p1', 'trash')).toBe(1);
    expect(count(g, 'p1', 'hand')).toBe(2);
  });

  it('does not fire at the end of the opponent’s turn', () => {
    const g = theirTurn(
      side(SC.crocLeader, BLUE, { hand: [VAN.sai], characters: [{ card: M, rested: true }] }),
      side(SC.luffy, RED),
    );
    endTurn(g);
    expect(offered(g, 'p1')).toBe(false);
  });

  it('Q&A: with the Leader [Emporio.Ivankov] it can be resolved first so the Leader then draws 2', () => {
    const g = game([VAN.sai], SC.ivankovLeader);
    endTurn(g);
    const out = outcomes(g, 'p1', (x) => String(count(x, 'p1', 'hand')));
    // Ivankov's "if" (an empty hand) pins the set: from a 1-card hand the reachable sizes are exactly
    // 0 (Mr.3 trashed, Ivankov not resolved or no draw), 1 (declined) and 2 (Mr.3 first, then the
    // Leader draws 2), never 3. An always-true Leader would draw 2 whatever the hand.
    expect([...out].sort()).toEqual(['0', '1', '2']);
  });
});
