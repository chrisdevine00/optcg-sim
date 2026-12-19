/**
 * OP07-093 Rob Lucci (Character, Black, cost 5, 6000, Counter +1000, type CP0).
 *
 * Card text (cards/data):
 *   "[On Play] You may place 3 cards from your trash at the bottom of your deck in any order: Your
 *    opponent trashes 1 card from their hand. Then, you may place up to 1 card from your
 *    opponent's trash at the bottom of their deck."
 *
 * Rules: the opponent chooses the card they trash from their own hand (CR 8-4-?: the player who
 * trashes from hand chooses). Q24: the player using this card chooses which card of the opponent's
 * trash is placed, and it goes to the bottom of the owner's deck.
 */
import { describe, expect, it } from 'vitest';
import { decision, play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decider,
  decline,
  kind,
  offered,
  payWith,
  VAN,
} from './kit.ts';
import { C, mine, orderBy } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const MY_TRASH = [VAN.sai, VAN.marco, VAN.hajrudin, VAN.kingdew];

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return mine(
    { hand: [C.lucciChar], costArea: { active: 5, rested: 0 }, trash: MY_TRASH, ...p1 },
    { hand: [VAN.mohji, VAN.thatch], trash: [VAN.gordon, VAN.sunny], ...p2 },
  );
}

/** Play, accept the cost and pay with the first three trash cards. */
function start(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', C.lucciChar));
  if (offered(g, 'p1')) accept(g);
  payWith(
    g,
    g
      .zone('p1', 'trash')
      .slice(0, 3)
      .map((c) => c.instance),
  );
  orderBy(g);
}

describe('OP07-093 Rob Lucci: [On Play] place 3 from trash: opponent trashes 1, then bottom-deck 1 of theirs', () => {
  it('happy path: 3 cards go to the bottom of my deck, the opponent trashes 1, I bottom-deck 1 of theirs', () => {
    const g = game();
    const myDeck = g.zone('p1', 'deck').length;
    const theirDeck = g.zone('p2', 'deck').length;
    start(g);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(myDeck + 3);
    // The opponent chooses what to trash.
    expect(decider(g)).toBe('p2');
    choose(g, [g.find('p2', 'hand', VAN.thatch)]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([VAN.mohji]);
    // Then the user picks one card from the opponent's trash.
    expect(decider(g)).toBe('p1');
    choose(g, [g.find('p2', 'trash', VAN.gordon)]);
    expect(g.zone('p2', 'deck')).toHaveLength(theirDeck + 1);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(VAN.gordon);
    expect(g.zone('p2', 'trash')).toHaveLength(2);
  });

  it('the cost accepts any cards from the trash, not only CP cards', () => {
    const g = game();
    start(g);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-3)
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.sai, VAN.marco, VAN.hajrudin].sort());
  });

  it('Q24: the player using the card chooses from the opponent’s trash, including the card just trashed from hand', () => {
    const g = game({}, { hand: [VAN.thatch], trash: [] });
    start(g);
    expect(decider(g)).toBe('p2');
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'hand', VAN.thatch)]);
    expect(decider(g)).toBe('p1');
    expect(choiceCards(g)).toEqual([VAN.thatch]);
    choose(g, [g.find('p2', 'trash', VAN.thatch)]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(VAN.thatch);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
  });

  it('the opponent’s trash choice offers only the opponent’s trash cards', () => {
    const g = game({}, { hand: [VAN.thatch], trash: [VAN.gordon, VAN.sunny] });
    start(g);
    choose(g, [g.find('p2', 'hand', VAN.thatch)]);
    expect(choiceCards(g).sort()).toEqual([VAN.gordon, VAN.sunny, VAN.thatch].sort());
  });

  it('"up to 1": the opponent’s trash can be left alone, and the hand trash still happened', () => {
    const g = game();
    start(g);
    choose(g, [g.find('p2', 'hand', VAN.mohji)]);
    chooseNone(g);
    expect(g.zone('p2', 'trash')).toHaveLength(3);
    expect(g.zone('p2', 'hand')).toHaveLength(1);
  });

  it('"You may": declining places nothing and the opponent keeps their hand', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.lucciChar));
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.zone('p1', 'trash')).toHaveLength(4);
    expect(g.zone('p2', 'hand')).toHaveLength(2);
    expect(decision(g)).toMatchObject({ kind: 'main' });
  });

  it('with fewer than 3 cards in my trash the cost cannot be paid and the opponent trashes nothing', () => {
    const g = game({ trash: [VAN.sai, VAN.marco] });
    play(g, g.find('p1', 'hand', C.lucciChar));
    if (offered(g, 'p1')) {
      try {
        accept(g);
      } catch {
        /* the engine may refuse the accept */
      }
    }
    expect(g.zone('p2', 'hand')).toHaveLength(2);
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });

  it('opponent with an empty hand trashes nothing; the follow-up pick still comes from their trash', () => {
    const g = game({}, { hand: [], trash: [VAN.gordon] });
    start(g);
    if (kind(g) === 'choose') {
      expect(decider(g)).toBe('p1');
      choose(g, [g.find('p2', 'trash', VAN.gordon)]);
      expect(g.zone('p2', 'deck').at(-1)!.card).toBe(VAN.gordon);
    }
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });

  it('with the opponent’s hand and trash both empty after cost, nothing more is asked', () => {
    const g = game({}, { hand: [], trash: [] });
    start(g);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });
});
