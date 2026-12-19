/**
 * OP01-030 In Two Years!! At the Sabaody Archipelago!! (Red Event, cost 1, {Straw Hat Crew}).
 * "[Main] Look at 5 cards from the top of your deck; reveal up to 1 "Straw Hat Crew" type Character
 * card and add it to your hand. Then, place the rest at the bottom of your deck in any order.
 * [Trigger] Activate this card's [Main] effect."
 * Official Q&A: the card added may be a non-red {Straw Hat Crew} Character; if no card qualifies, all
 * the cards looked at go to the bottom of the deck in any order.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  at,
  cardsOf,
  choices,
  chooseNone,
  deck,
  donOf,
  fillTo,
  hand,
  kind,
  NF,
  playFromHand,
  pos,
  run,
  SC1,
  trash,
} from './helpers-op01-ind-g2.ts';

const EV = 'OP01-030';
const FILLER = 'ST05-007';
const SHC_6TH = 'OP02-039';

// Top 5: Sai, Usopp (green SHC Character), Marco, the SHC Event (not a Character), Sanji (red SHC Character).
const TOP = [SC1.c2, SC1.shc3, SC1.c3, SC1.shcEvent, SC1.shc1];
const withDeck = (top: string[]) => pos({ hand: [EV], deck: fillTo(top, 10, FILLER) });

describe('OP01-030 In Two Years!! At the Sabaody Archipelago!!', () => {
  it('[Main]: only the "Straw Hat Crew" Characters among the top 5 are offered (the Event of that type is not)', () => {
    const g = withDeck([...TOP, SHC_6TH]);
    playFromHand(g, EV);
    expect(kind(g)).toBe('choose');
    const offered = cardsOf(g, choices(g));
    expect(offered).toEqual([SC1.shc3, SC1.shc1].sort());
  });

  it('only the top 5 are looked at: a 6th-card Straw Hat Crew Character is not offered', () => {
    const g = withDeck([...TOP, SHC_6TH]);
    playFromHand(g, EV);
    expect(cardsOf(g, choices(g))).not.toContain(SHC_6TH);
  });

  it('the chosen card goes to my hand and the other 4 go to the bottom of the deck', () => {
    const g = withDeck([...TOP, SHC_6TH]);
    playFromHand(g, EV);
    run(g, { prefer: [SC1.shc1] });
    expect(hand(g)).toEqual([SC1.shc1]);
    expect(deck(g)).toHaveLength(9);
    // The old 6th card is now on top; the 4 cards not taken are the bottom 4, in some order.
    expect(deck(g)[0]).toBe(SHC_6TH);
    expect(deck(g).slice(-4).sort()).toEqual([SC1.c2, SC1.shc3, SC1.c3, SC1.shcEvent].sort());
  });

  it('Q&A: a non-red Straw Hat Crew Character can be added (green Usopp)', () => {
    const g = withDeck(TOP);
    playFromHand(g, EV);
    run(g, { prefer: [SC1.shc3] });
    expect(hand(g)).toEqual([SC1.shc3]);
  });

  it('"up to 1": only one card is added even though two qualify', () => {
    const g = withDeck(TOP);
    playFromHand(g, EV);
    run(g, { prefer: [SC1.shc3, SC1.shc1] });
    expect(hand(g)).toHaveLength(1);
    expect(deck(g)).toHaveLength(9);
  });

  it('"up to 1": may add nothing; all 5 cards go to the bottom and the hand stays empty', () => {
    const g = withDeck(TOP);
    playFromHand(g, EV);
    chooseNone(g);
    run(g, {});
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g).slice(-5).sort()).toEqual([...TOP].sort());
  });

  it('Q&A: with no qualifying card all 5 looked-at cards go to the bottom in any order, the rest of the deck moves up', () => {
    const g = withDeck([SC1.c2, SC1.c3, SC1.shcEvent, NF.p3000, NF.p5000, SHC_6TH]);
    playFromHand(g, EV);
    run(g, {});
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g)[0]).toBe(SHC_6TH);
    expect(deck(g).slice(-5).sort()).toEqual(
      [SC1.c2, SC1.c3, SC1.shcEvent, NF.p3000, NF.p5000].sort(),
    );
  });

  it('costs 1 DON!! and the Event goes to the trash', () => {
    const g = withDeck(TOP);
    playFromHand(g, EV);
    run(g, {});
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    expect(trash(g)).toEqual([EV]);
  });

  it('[Trigger]: from Life it looks at the top 5 and adds a Straw Hat Crew Character', () => {
    const g = pos(
      { life: [EV, 'OP02-060', 'OP02-060'], deck: fillTo(TOP, 10, FILLER) },
      { characters: [SC1.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', SC1.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    run(g, { prefer: [SC1.shc3] });
    expect(hand(g)).toEqual([SC1.shc3]);
    expect(deck(g)).toHaveLength(9);
  });
});
