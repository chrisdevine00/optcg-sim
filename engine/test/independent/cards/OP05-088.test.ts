/**
 * OP05-088 Mansherry (Character, Black, cost 1, 0 power, Counter +1000, types Dressrosa / The Tontattas).
 *
 * Card text (cards/data):
 *   "[Activate:Main] (1) (You may rest the specified number of DON!! cards in your cost area.) You
 *    may rest this Character and place 2 cards from your trash at the bottom of your deck in any
 *    order: Add up to 1 black Character card with a cost of 3 to 5 from your trash to your hand."
 *
 * Rules: costs are paid before the effect resolves, so the 2 placed cards are gone from the trash
 * when the target is chosen. "Up to 1" allows 0 (CR 8-4-4-1). A rested Character cannot pay "rest
 * this Character". Needs 1 active DON!! and 2 trash cards to pay.
 */
import { describe, expect, it } from 'vitest';
import { fill } from '../helpers.ts';
import {
  abilities,
  activate,
  canActivate,
  choose,
  chooseNone,
  kind,
  myTurn,
  reachablePickSets,
  side,
} from './kit.ts';
import { cards, don, orderFirst, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';
import { decision } from '../helpers.ts';

const MAN = 'OP05-088';
const FILL = SC.mohji;

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocodile, FILL, {
      characters: [MAN],
      trash: [SC.nero, SC.sai, SC.marco],
      costArea: { active: 1, rested: 0 },
      deck: [SC.thatch, SC.kingdew, ...fill(FILL, 3)],
      ...p1,
    }),
    side(SC.luffy, SC.sunny),
  );
}

/** Activate and pay: rest the DON!!, then place the two named trash cards. */
function pay(g: ReturnType<typeof game>, placed: string[], order = true) {
  activate(g, g.find('p1', 'characters', MAN));
  // With exactly 2 candidates the engine may pick for the player (no decision).
  if (kind(g) === 'choose')
    choose(
      g,
      placed.map((c) => g.find('p1', 'trash', c)),
    );
  if (order) orderFirst(g);
}

describe('OP05-088 Mansherry: [Activate:Main] (1), rest this, place 2 trash cards: add a black cost 3-5 Character', () => {
  it('happy path: DON!! rested, Mansherry rested, two cards to the bottom of the deck, Nero to hand', () => {
    const g = game();
    pay(g, [SC.sai, SC.marco]);
    choose(g, [g.find('p1', 'trash', SC.nero)]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.nero]);
    expect(cards(g, 'p1', 'trash')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', MAN)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
    const deck = cards(g, 'p1', 'deck');
    expect(deck.slice(0, 2)).toEqual([SC.thatch, SC.kingdew]);
    expect(sorted(deck.slice(-2))).toEqual(sorted([SC.sai, SC.marco]));
    expect(deck).toHaveLength(7);
  });

  it('only black Characters with cost 3 to 5 are offered (not cost 1, 2, 6; not red; not Events)', () => {
    const g = game({
      trash: [
        SC.nero,
        SC.kumadori,
        SC.jabra,
        SC.komille,
        SC.doberman,
        SC.crocus,
        SC.hajrudin,
        'OP03-096',
        SC.sai,
        SC.marco,
      ],
    });
    pay(g, [SC.sai, SC.marco]);
    const sets = [...reachablePickSets(g)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual(sorted([SC.nero, SC.kumadori, SC.jabra]));
  });

  it('the two placed cards are paid before the choice, so they cannot be the card added', () => {
    const g = game({ trash: [SC.nero, SC.jabra] });
    pay(g, [SC.nero, SC.jabra]);
    expect(decision(g)?.kind).not.toBe('choose');
    expect(cards(g, 'p1', 'hand')).toEqual([]);
    expect(cards(g, 'p1', 'trash')).toEqual([]);
  });

  it('"up to 1": adding nothing still keeps the costs paid', () => {
    const g = game();
    pay(g, [SC.sai, SC.marco]);
    chooseNone(g);
    expect(cards(g, 'p1', 'hand')).toEqual([]);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.nero]);
    expect(g.card(g.find('p1', 'characters', MAN)).rested).toBe(true);
  });

  it('no activation without an active DON!!', () => {
    const g = game({ costArea: { active: 0, rested: 1 } });
    expect(canActivate(g, g.find('p1', 'characters', MAN))).toBe(false);
  });

  it('no activation with fewer than 2 cards in the trash', () => {
    const g = game({ trash: [SC.nero] });
    expect(canActivate(g, g.find('p1', 'characters', MAN))).toBe(false);
  });

  it('no activation while Mansherry is rested', () => {
    const g = game({ characters: [{ card: MAN, rested: true }] });
    expect(canActivate(g, g.find('p1', 'characters', MAN))).toBe(false);
  });

  it('after one use Mansherry is rested, so it cannot be activated a second time', () => {
    const g = game({
      trash: [SC.nero, SC.sai, SC.marco, SC.jabra, SC.kumadori],
      costArea: { active: 2, rested: 0 },
    });
    pay(g, [SC.sai, SC.marco]);
    choose(g, [g.find('p1', 'trash', SC.nero)]);
    expect(abilities(g, g.find('p1', 'characters', MAN))).toEqual([]);
  });

  it('"in any order": the two placed cards can end in either order at the bottom of the deck', () => {
    const seen = new Set<string>();
    for (const first of [SC.sai, SC.marco]) {
      const g = game({ deck: [SC.thatch] });
      pay(g, [SC.sai, SC.marco], false);
      // The order decision (if the engine asks one) is answered preferring `first` on the deck's top side.
      for (let i = 0; i < 4 && decision(g)?.kind === 'order'; i++) {
        const opts = g.legal().filter((a) => a.type === 'order');
        const pick =
          opts.find((a) => a.type === 'order' && g.card(a.first).card === first) ?? opts[0]!;
        g.act(pick);
      }
      const deck = cards(g, 'p1', 'deck');
      if (decision(g)?.kind === 'choose') choose(g, [g.find('p1', 'trash', SC.nero)]);
      seen.add(cards(g, 'p1', 'deck').slice(1).join(','));
      expect(deck.length).toBe(3);
    }
    expect(seen.size).toBe(2);
  });
});
