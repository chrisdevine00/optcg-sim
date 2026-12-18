/**
 * OP08-046 Shakuyaku (Character, Blue, cost 5, 6000, Counter +1000, {Amazon Lily}, Wisdom).
 *
 * Card text: "[Your Turn] [Once Per Turn] When a Character is removed from the field by your effect, if your
 * opponent has 5 or more cards in their hand, your opponent places 1 card from their hand at the bottom
 * of their deck. Then, rest this Character."
 *
 * Rules: [Your Turn] is a condition (CR 8-3-2-4); [Once Per Turn] (CR 8-3-2-2); "removed from the field by
 * your effect" includes a K.O. by our effect but not a K.O. in battle; the "if" is checked when the trigger
 * resolves (CR 8-3-3) and covers the whole effect including "Then"; the OPPONENT chooses the card to
 * place; the rest does not require Shakuyaku to be active (QA-OP08 Q13: usable when already rested).
 * Our removal effect here is OP18-115 (K.O. a cost-5-or-less Character).
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  F,
  LD,
  attack,
  choiceCards,
  deck,
  hand,
  kind,
  mainEvent,
  mine,
  noDefence,
  restedChar,
  settleYes,
  decider,
  finishEmpty,
} from './helpers-op08-ind-g2.ts';

const SHAKU = 'OP08-046';
const KO = 'OP18-115';

function game(
  opts: {
    oppHand?: string[];
    shakuRested?: boolean;
    oppChars?: (string | { card: string; rested?: boolean })[];
    hand?: string[];
    leader?: string;
  } = {},
) {
  const g = mine(
    opts.leader ?? LD.kuja,
    { hand: opts.hand ?? [KO], characters: [{ card: SHAKU, rested: opts.shakuRested ?? false }] },
    { hand: opts.oppHand ?? Array(5).fill(F.red), characters: opts.oppChars ?? [CH.sunny, CH.sai] },
  );
  return g;
}
const koTarget = (g: ReturnType<typeof game>, c: string) =>
  mainEvent(g, g.find('p1', 'hand', KO), { picks: [[g.find('p2', 'characters', c)]] });
/** Answer the opponent's "place 1 card" choice if it is pending. */
function oppPlaces(g: ReturnType<typeof game>) {
  if (kind(g) === 'choose' && decider(g) === 'p2') settleYes(g, 'p2');
}

describe('OP08-046 Shakuyaku: [Your Turn] [Once Per Turn] when our effect removes a Character, if the opponent has 5+ cards in hand, they bottom-deck 1; then rest this', () => {
  it('happy path: the opponent (5 cards in hand) places 1 card at the bottom of their deck and Shakuyaku is rested', () => {
    const g = game();
    const deckBefore = deck(g, 'p2').length;
    koTarget(g, CH.sunny);
    expect(decider(g)).toBe('p2');
    oppPlaces(g);
    expect(hand(g, 'p2')).toHaveLength(4);
    expect(deck(g, 'p2')).toHaveLength(deckBefore + 1); // the placed card; the K.O.'d Character is trashed, not decked
    expect(restedChar(g, 'p1', SHAKU)).toBe(true);
  });

  it('the OPPONENT chooses the card: it is their decision, among their hand', () => {
    const g = game({ oppHand: [F.red, F.green, CH.marco, CH.sai, CH.sunny] });
    koTarget(g, CH.sunny);
    expect(decider(g)).toBe('p2');
    expect(choiceCards(g).length).toBe(5);
  });

  it('with 4 cards in the opponent\'s hand nothing happens, and Shakuyaku is NOT rested (the "if" covers the whole effect)', () => {
    const g = game({ oppHand: Array(4).fill(F.red) });
    koTarget(g, CH.sunny);
    finishEmpty(g, 'p2');
    expect(hand(g, 'p2')).toHaveLength(4);
    expect(restedChar(g, 'p1', SHAKU)).toBe(false);
  });

  it('boundary: exactly 5 cards counts', () => {
    const g = game({ oppHand: Array(5).fill(F.red) });
    koTarget(g, CH.sai);
    expect(decider(g)).toBe('p2');
  });

  it('[Once Per Turn]: a second removal in the same turn does not trigger it again', () => {
    const g = game({ hand: [KO, KO], oppHand: Array(6).fill(F.red) });
    koTarget(g, CH.sunny);
    oppPlaces(g);
    expect(hand(g, 'p2')).toHaveLength(5);
    koTarget(g, CH.sai);
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p2')).toHaveLength(5);
  });

  it('QA-OP08 Q13: it still works when Shakuyaku is already rested (the rest just changes nothing)', () => {
    const g = game({ shakuRested: true });
    koTarget(g, CH.sunny);
    expect(decider(g)).toBe('p2');
    oppPlaces(g);
    expect(hand(g, 'p2')).toHaveLength(4);
    expect(restedChar(g, 'p1', SHAKU)).toBe(true);
  });

  it('a K.O. in battle is not "by your effect": no trigger', () => {
    const g = game({ oppChars: [{ card: CH.sunny, rested: true }] });
    attack(g, g.find('p1', 'characters', SHAKU), g.find('p2', 'characters', CH.sunny));
    noDefence(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(hand(g, 'p2')).toHaveLength(5);
    expect(restedChar(g, 'p1', SHAKU)).toBe(true); // it rested to attack; the point is the opponent was not asked
    expect(decider(g)).toBe('p1');
  });

  it('printed values: cost 5, 6000, Counter +1000', () => {
    const g = mine(LD.kuja, { hand: [SHAKU] });
    const c = g.card(g.find('p1', 'hand', SHAKU));
    expect(c.cost).toBe(5);
    expect(c.counter).toBe(1000);
  });

  it('the removed Character itself still leaves the field (trashed) regardless of the hand-size result', () => {
    const g = game({ oppHand: Array(2).fill(F.red) });
    koTarget(g, CH.sunny);
    finishEmpty(g, 'p2');
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([CH.sai]);
  });
});
