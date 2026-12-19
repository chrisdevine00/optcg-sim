/**
 * OP07-090 Morgans (Character, Black, cost 2, 2000, Counter +1000, Journalist).
 *
 * Card text (cards/data):
 *   "[On Play] Your opponent trashes 1 card from their hand and reveals their hand. Then, your
 *    opponent draws 1 card."
 *
 * Rulings: QA OP07-090 Q22: the card the opponent draws after the reveal is not revealed.
 * Information: the opponent's remaining hand cards are shown to Morgans' controller (the view's
 * `known` map keyed by the hand handle); the drawn card is not; the opponent learns nothing about
 * the controller's hand.
 */
import { describe, expect, it } from 'vitest';
import { project, projectEvents } from '@optcg/engine';
import { act, decision, endTurn, fill } from '../helpers.ts';
import { choices, decider, kind, myTurn, sortedIds } from './kit.ts';
import { CARD, knownHand, LEAD, RED, shownHand, side, VAN } from './helpers-op07-ind-g5.ts';

const DECK = [VAN.kingdew, VAN.thatch, ...fill(RED, 12)];

function game(p2Hand: string[], p1Hand: string[] = [CARD.morgans, VAN.komachiyo]) {
  return myTurn(
    side(LEAD.crocodile, RED, { hand: p1Hand, costArea: { active: 3, rested: 0 } }),
    side(LEAD.luffy, RED, { hand: p2Hand, deck: DECK }),
  );
}

function playMorgans(g: ReturnType<typeof game>) {
  const before = g.events.length;
  act(g, { type: 'playCard', card: g.find('p1', 'hand', CARD.morgans) });
  return before;
}

/** The opponent (p2) picks `card` from the trash prompt, if asked. */
function trashPick(g: ReturnType<typeof game>, card: string) {
  expect(decider(g)).toBe('p2');
  expect(kind(g)).toBe('choose');
  act(g, { type: 'pick', choice: g.find('p2', 'hand', card) });
}

describe('OP07-090 Morgans: [On Play] opponent trashes 1, reveals their hand, draws 1', () => {
  it('the opponent chooses which card to trash; exactly 1 is trashed and 1 is drawn (hand size unchanged)', () => {
    const g = game([VAN.marco, VAN.sai, VAN.hajrudin]);
    playMorgans(g);
    // The opponent owes the choice, and may pick any of their 3 cards.
    expect(decider(g)).toBe('p2');
    expect(choices(g).sort()).toEqual(
      g
        .zone('p2', 'hand')
        .map((c) => c.instance)
        .sort(),
    );
    trashPick(g, VAN.sai);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([VAN.sai]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.hajrudin, VAN.kingdew, VAN.marco].sort());
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('the draw is the top card of the opponent’s deck, after the trash', () => {
    const g = game([VAN.marco, VAN.sai]);
    playMorgans(g);
    trashPick(g, VAN.marco);
    expect(g.zone('p2', 'deck')).toHaveLength(13);
    expect(sortedIds(g, 'p2', 'hand')).toContain(VAN.kingdew);
  });

  it('reveal: after the trash, Morgans’ controller knows every card left in the opponent’s hand', () => {
    const g = game([VAN.marco, VAN.sai, VAN.hajrudin]);
    expect(knownHand(g, 'p1', 'p2')).toEqual([null, null, null]);
    playMorgans(g);
    trashPick(g, VAN.marco);
    const known = knownHand(g, 'p1', 'p2');
    expect(known.filter((c) => c !== null).sort()).toEqual([VAN.hajrudin, VAN.sai].sort());
  });

  it('Q22: the card drawn after the reveal is not known to the controller (exactly one unknown card)', () => {
    const g = game([VAN.marco, VAN.sai, VAN.hajrudin]);
    playMorgans(g);
    trashPick(g, VAN.marco);
    const known = knownHand(g, 'p1', 'p2');
    expect(known).toHaveLength(3);
    expect(known.filter((c) => c === null)).toHaveLength(1);
    expect(known).not.toContain(VAN.kingdew);
    // The hidden card is the one just drawn: it is in the hand but nobody told p1 which.
    const view = JSON.stringify(project(g.state, 'p1'));
    expect(view).not.toContain(`"${VAN.kingdew}"`);
  });

  it('Q22: the draw event does not name the drawn card to Morgans’ controller', () => {
    const g = game([VAN.marco, VAN.sai]);
    const before = playMorgans(g);
    trashPick(g, VAN.marco);
    const seen = JSON.stringify(projectEvents(g.events.slice(before), 'p1'));
    expect(seen).not.toContain(VAN.kingdew);
    // The revealed card, on the other hand, is named (it was revealed).
    expect(seen).toContain(VAN.sai);
  });

  it('the opponent learns nothing: Morgans’ controller’s hand stays hidden from them', () => {
    const g = game([VAN.marco, VAN.sai]);
    playMorgans(g);
    trashPick(g, VAN.marco);
    expect(knownHand(g, 'p2', 'p1')).toEqual([null]);
    expect(shownHand(g, 'p2', 'p1').every((c) => c.card === null)).toBe(true);
  });

  it('the cards stay known to the controller while they remain in the hand (next turn)', () => {
    const g = game([VAN.marco, VAN.sai, VAN.hajrudin]);
    playMorgans(g);
    trashPick(g, VAN.marco);
    endTurn(g);
    const known = knownHand(g, 'p1', 'p2').filter((c) => c !== null);
    expect(known.sort()).toEqual([VAN.hajrudin, VAN.sai].sort());
  });

  it('empty hand: nothing to trash or reveal, and the opponent still draws 1', () => {
    const g = game([]);
    playMorgans(g);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(sortedIds(g, 'p2', 'trash')).toEqual([]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.kingdew]);
    expect(knownHand(g, 'p1', 'p2')).toEqual([null]);
  });

  it('1 card in hand: it is trashed (no choice needed), the hand is revealed empty, then 1 is drawn unseen', () => {
    const g = game([VAN.marco]);
    playMorgans(g);
    if (decider(g) === 'p2') act(g, { type: 'pick', choice: g.find('p2', 'hand', VAN.marco) });
    expect(sortedIds(g, 'p2', 'trash')).toEqual([VAN.marco]);
    expect(sortedIds(g, 'p2', 'hand')).toEqual([VAN.kingdew]);
    expect(knownHand(g, 'p1', 'p2')).toEqual([null]);
  });
});
