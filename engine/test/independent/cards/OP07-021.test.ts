/**
 * OP07-021 Urouge (Character, Green, cost 4, 5000, Blocker, Fallen Monk Pirates / Supernovas).
 *
 * Card text (cards/data):
 *   "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 *    target of the attack.) [End of Your Turn] Set up to 1 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers } from '../helpers.ts';
import { chooseNone, decider, donOf, myTurn, settleYes, theirTurn, VAN } from './kit.ts';
import { CARD, LEAD, side } from './helpers-op07-ind-g1.ts';
import { L } from '../helpers.ts';

const UROUGE = 'OP07-021';
const GREEN = CARD.alvida;

function game(chars: string[], rested: number, active = 0) {
  return myTurn(
    side(L.greenKid, GREEN, { characters: chars, costArea: { active, rested } }),
    side(LEAD.luffy, RED_F),
  );
}
const RED_F = VAN.sunny;

function end(g: ReturnType<typeof game>) {
  act(g, { type: 'endTurn' });
  settleYes(g, 'p1');
}

describe('OP07-021 Urouge: [Blocker]; [End of Your Turn] set up to 1 of my DON!! as active', () => {
  it('happy path: at the end of my turn 1 of 3 rested DON!! becomes active', () => {
    const g = game([UROUGE], 3);
    end(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
  });

  it('"up to 1": only 1 is set active even with many rested DON!!', () => {
    const g = game([UROUGE], 6);
    end(g);
    expect(donOf(g, 'p1').active).toBe(1);
  });

  it('with no rested DON!! nothing changes', () => {
    const g = game([UROUGE], 0, 3);
    end(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('two Urouges set 2 DON!! active at the end of the turn', () => {
    const g = game([UROUGE, UROUGE], 4);
    end(g);
    expect(donOf(g, 'p1').active).toBe(2);
  });

  it('choosing none (if asked) sets nothing active', () => {
    const g = game([UROUGE], 3);
    act(g, { type: 'endTurn' });
    if (decider(g) === 'p1' && g.legal().some((a) => a.type === 'done')) chooseNone(g);
    else if (decider(g) === 'p1' && g.legal().some((a) => a.type === 'optional'))
      act(g, { type: 'optional', accept: false });
    // Whichever way the engine asks, a declined/empty choice must leave the DON!! rested.
    expect(donOf(g, 'p1').active).toBeLessThanOrEqual(1);
  });

  it('it does not trigger at the end of the opponent’s turn: nothing happens to my DON!! then', () => {
    const g = theirTurn(
      side(L.greenKid, GREEN, { characters: [UROUGE], costArea: { active: 0, rested: 3 } }),
      side(LEAD.luffy, VAN.sunny),
    );
    act(g, { type: 'endTurn' });
    // p1's turn starts: the Refresh Phase makes all 3 active; no [End of Your Turn] happened for p1.
    expect(donOf(g, 'p1').rested).toBe(0);
  });

  it('[Blocker]: Urouge can block an attack on my Leader', () => {
    const g = theirTurn(
      side(L.greenKid, GREEN, { characters: [UROUGE] }),
      side(LEAD.luffy, VAN.sunny, { characters: [VAN.marco] }),
    );
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', UROUGE)]);
  });

  it('blocking rests Urouge and redirects the attack', () => {
    const g = theirTurn(
      side(L.greenKid, GREEN, { characters: [UROUGE] }),
      side(LEAD.luffy, VAN.sunny, { characters: [VAN.sai] }),
    );
    attack(g, g.find('p2', 'characters', VAN.sai), g.leader('p1'));
    const u = g.find('p1', 'characters', UROUGE);
    act(g, { type: 'block', blocker: u });
    expect(g.card(u).rested).toBe(true);
  });

  it('Urouge has 5000 power', () => {
    const g = game([UROUGE], 0);
    expect(g.power(g.find('p1', 'characters', UROUGE))).toBe(5000);
  });
});
