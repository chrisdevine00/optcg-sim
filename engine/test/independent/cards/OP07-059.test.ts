/**
 * OP07-059 Foxy (Leader, Purple, 5000, 5 Life, Foxy Pirates).
 *
 * Card text (cards/data):
 *   "[When Attacking] DON!! −3 (You may return the specified number of DON!! cards from your field
 *    to your DON!! deck.): If you have 3 or more [Foxy Pirates] type Characters, select your
 *    opponent's rested Leader and up to 1 Character card. The selected cards will not become active
 *    in your opponent's next Refresh Phase."
 *
 * Rulings: Q17 (the Leader and 1 rested Character, 2 cards in all, may be selected), Q18 (with the
 * opponent's Leader active, 1 of their rested Characters may still be selected).
 */
import { describe, expect, it } from 'vitest';
import { type InstanceId } from '@optcg/engine';
import { attack } from '../helpers.ts';
import { accept, choose, decline, donOf, myTurn, offered, payDon, settleYes, VAN } from './kit.ts';
import { CARD, endTurn, LEAD, PURPLE, RED, side } from './helpers-op07-ind-g1.ts';

const FOXY = 'OP07-059';

function game(
  opts: {
    mine?: string[];
    active?: number;
    leaderRested?: boolean;
    oppChars?: { card: string; rested?: boolean }[];
  } = {},
) {
  return myTurn(
    side(FOXY, PURPLE, {
      characters: opts.mine ?? [CARD.komei, CARD.komei, CARD.komei],
      costArea: { active: opts.active ?? 3, rested: 0 },
    }),
    {
      ...side(LEAD.luffy, RED, {
        characters: opts.oppChars ?? [
          { card: VAN.marco, rested: true },
          { card: VAN.sai, rested: true },
        ],
      }),
      leader: { card: LEAD.luffy, rested: opts.leaderRested ?? true },
    },
  );
}

/** Attack, pay DON!! −3 and pick `target` (or nobody). */
function fire(g: ReturnType<typeof game>, target: InstanceId | null) {
  attack(g, g.leader('p1'), g.leader('p2'));
  accept(g);
  payDon(g, 3);
  if (target) choose(g, [target]);
  else settleYes(g, 'p1');
}

describe('OP07-059 Foxy: [When Attacking] DON!! −3, 3+ Foxy Pirates: opponent’s rested Leader and up to 1 Character stay rested', () => {
  it('happy path: DON!! −3 paid, selected Leader and Character stay rested through the opponent’s Refresh Phase', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    const sai = g.find('p2', 'characters', VAN.sai);
    fire(g, marco);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, deck: 10 });
    endTurn(g); // p1 ends; p2's turn: Refresh Phase has run
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(g.card(marco).rested).toBe(true);
    expect(g.card(sai).rested).toBe(false);
  });

  it('Q17: the rested Leader and 1 rested Character, 2 cards in all, are both selected', () => {
    const g = game();
    const sai = g.find('p2', 'characters', VAN.sai);
    fire(g, sai);
    endTurn(g);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(g.card(sai).rested).toBe(true);
  });

  it('Q18: with the opponent’s Leader active, 1 rested Character can still be selected', () => {
    const g = game({ leaderRested: false });
    const marco = g.find('p2', 'characters', VAN.marco);
    fire(g, marco);
    endTurn(g);
    expect(g.card(marco).rested).toBe(true);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('the rested Leader is locked with exactly 1 Character; the other rested Character refreshes', () => {
    const g = game();
    attack(g, g.leader('p1'), g.leader('p2'));
    accept(g);
    payDon(g, 3);
    settleYes(g, 'p1');
    // settleYes takes the first offered pick; only 1 Character is lockable, so the other refreshes.
    endTurn(g);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    const stillRested = g.zone('p2', 'characters').filter((c) => c.rested);
    expect(stillRested).toHaveLength(1);
  });

  it('with only 2 [Foxy Pirates] Characters (plus a non-Foxy one) nothing is locked', () => {
    const g = game({ mine: [CARD.komei, CARD.komei, VAN.mohji] });
    attack(g, g.leader('p1'), g.leader('p2'));
    if (offered(g, 'p1')) {
      accept(g);
      payDon(g, 3);
    }
    settleYes(g, 'p1');
    endTurn(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
    expect(g.zone('p2', 'characters').every((c) => !c.rested)).toBe(true);
  });

  it('DON!! −3 cannot be paid with only 2 DON!! on the field: nothing is offered, nothing locked', () => {
    const g = game({ active: 2 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(false);
    settleYes(g, 'p1');
    endTurn(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('declining the DON!! −3 keeps the DON!! and locks nothing', () => {
    const g = game();
    attack(g, g.leader('p1'), g.leader('p2'));
    decline(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    endTurn(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('the lock lasts one Refresh Phase only: Leader and Character refresh a turn later', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    fire(g, marco);
    endTurn(g); // p2 turn: still rested
    expect(g.card(marco).rested).toBe(true);
    endTurn(g); // p2 ends, p1's turn
    endTurn(g); // p1 ends, p2's next Refresh Phase
    expect(g.card(marco).rested).toBe(false);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('[When Attacking] only: with 3 Foxy Pirates but no attack, no effect is offered', () => {
    const g = game();
    expect(offered(g, 'p1')).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });
});
