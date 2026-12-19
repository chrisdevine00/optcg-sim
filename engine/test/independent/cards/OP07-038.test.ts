/**
 * OP07-038 Boa Hancock (Leader, Blue, 5000, 5 Life, Kuja Pirates / Seven Warlords).
 *
 * Card text (cards/data):
 *   "[Your Turn] [Once Per Turn] This effect can be activated when a Character is removed from the
 *    field by your effect. If you have 5 or less cards in your hand, draw 1 card."
 *
 * Scenery: OP07-040 Crocodile's [On Play] ("(1): Return up to 1 Character with a cost of 2 or less
 * to the owner's hand") is the effect that removes a Character from the field.
 *
 * Rulings: Q14 (on my turn I may choose not to draw the first time a Character is removed by my
 * effect and use it the next time instead).
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock, play } from '../helpers.ts';
import {
  accept,
  choose,
  count,
  decider,
  decline,
  myTurn,
  offered,
  payDon,
  RED,
  sortedIds,
  VAN,
  BLUE,
} from './kit.ts';
import { LEAD, side } from './helpers-op07-ind-g1.ts';

const HANCOCK = 'OP07-038';
const CROC = 'OP07-040';

function game(
  hand: string[],
  opp: Parameters<typeof side>[2] = {},
  mine: Parameters<typeof side>[2] = {},
) {
  return myTurn(
    side(HANCOCK, BLUE, { hand, costArea: { active: 10, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED, { characters: [VAN.sai, VAN.komachiyo], ...opp }),
  );
}

/** Play Crocodile and bounce `target`, then let anything left run (the draw). */
function bounce(
  g: ReturnType<typeof game>,
  croc: string,
  target: string,
  drawChoice: 'yes' | 'no' = 'yes',
) {
  play(g, croc);
  accept(g);
  payDon(g, 1);
  choose(g, [target]);
  if (drawChoice === 'yes' && offered(g, 'p1')) accept(g);
  if (drawChoice === 'no' && offered(g, 'p1')) decline(g);
}

describe('OP07-038 Boa Hancock: [Your Turn] [Once Per Turn] a Character removed by my effect: if hand ≤ 5, draw 1', () => {
  it('happy path: Sai bounced by Crocodile → I draw 1 (hand 3 → after play 2 → 3)', () => {
    const g = game([CROC, VAN.mohji, VAN.mohji]);
    const croc = g.find('p1', 'hand', CROC);
    bounce(g, croc, g.find('p2', 'characters', VAN.sai));
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('boundary: exactly 5 cards in hand when the effect resolves → draws', () => {
    const g = game([CROC, ...Array.from({ length: 5 }, () => VAN.mohji)]);
    bounce(g, g.find('p1', 'hand', CROC), g.find('p2', 'characters', VAN.sai));
    expect(count(g, 'p1', 'hand')).toBe(6);
  });

  it('boundary: 6 cards in hand when the effect resolves → no draw', () => {
    const g = game([CROC, ...Array.from({ length: 6 }, () => VAN.mohji)]);
    bounce(g, g.find('p1', 'hand', CROC), g.find('p2', 'characters', VAN.sai));
    expect(count(g, 'p1', 'hand')).toBe(6);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });

  it('my own Character returned by my effect counts too: draws (hand 1 → 0 +1 returned +1 drawn)', () => {
    const g = game([CROC], { characters: [] }, { characters: [VAN.mohji] });
    bounce(g, g.find('p1', 'hand', CROC), g.find('p1', 'characters', VAN.mohji));
    expect(sortedIds(g, 'p1', 'hand')).toHaveLength(2);
    expect(count(g, 'p1', 'deck')).toBe(14);
  });

  it('[Once Per Turn]: a second removal by my effect in the same turn draws nothing more', () => {
    const g = game([CROC, CROC]);
    bounce(g, g.find('p1', 'hand', CROC, 0), g.find('p2', 'characters', VAN.sai));
    const handBefore = count(g, 'p1', 'hand');
    const deckBefore = count(g, 'p1', 'deck');
    bounce(g, g.find('p1', 'hand', CROC), g.find('p2', 'characters', VAN.komachiyo));
    expect(count(g, 'p1', 'hand')).toBe(handBefore - 1);
    expect(count(g, 'p1', 'deck')).toBe(deckBefore);
  });

  it('Q14: declining the draw on the first removal keeps the once-per-turn for the next removal', () => {
    const g = game([CROC, CROC]);
    const deck0 = count(g, 'p1', 'deck');
    bounce(g, g.find('p1', 'hand', CROC, 0), g.find('p2', 'characters', VAN.sai), 'no');
    // If the engine offered the draw, declining must leave the deck untouched.
    expect(count(g, 'p1', 'deck')).toBe(deck0);
    bounce(g, g.find('p1', 'hand', CROC), g.find('p2', 'characters', VAN.komachiyo), 'yes');
    expect(count(g, 'p1', 'deck')).toBe(deck0 - 1);
  });

  it('removal by battle (K.O. in combat) is not "by your effect": no draw', () => {
    const g = game(
      [],
      { characters: [{ card: VAN.sai, rested: true }] },
      { characters: [VAN.hajrudin] },
    );
    const before = count(g, 'p1', 'hand');
    attack(g, g.find('p1', 'characters', VAN.hajrudin), g.find('p2', 'characters', VAN.sai));
    passBlock(g);
    g.act({ type: 'endCounter' });
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(offered(g, 'p1')).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(before);
  });

  it('nothing is removed (Crocodile’s cost paid, no target chosen): no draw', () => {
    const g = game([CROC, VAN.mohji]);
    play(g, g.find('p1', 'hand', CROC));
    accept(g);
    payDon(g, 1);
    if (decider(g) === 'p1' && g.legal().some((a) => a.type === 'done')) g.act({ type: 'done' });
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });

  it('Crocodile’s optional cost declined: nothing is removed, so no draw is offered', () => {
    const g = game([CROC, VAN.mohji]);
    play(g, g.find('p1', 'hand', CROC));
    decline(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });
});
