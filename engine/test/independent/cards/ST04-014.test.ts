/**
 * ST04-014 Lead Performer "Disaster" (Event, Purple, cost 4, {Animal Kingdom Pirates}).
 * "[Main] Draw 1 card, then add up to 1 DON!! card from your DON!! deck and set it as active.
 *  [Trigger] Activate this card's [Main] effect."
 * Official Q&A: can be activated with no cards in the DON!! deck.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  deck,
  donOf,
  FILM,
  hand,
  kind,
  NF,
  passBlock,
  playFromHand,
  pos,
  run,
  trash,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-014';
const DECK = [FILM.p4000, NF.p5000, NF.p5000];
const room = { costArea: { active: 8, rested: 0 } };

describe('ST04-014 Lead Performer "Disaster"', () => {
  it('[Main]: draws 1 card and adds 1 DON!! set as active', () => {
    const g = pos({ hand: [U], deck: DECK, ...room });
    playFromHand(g, U);
    run(g);
    expect(hand(g)).toEqual([FILM.p4000]);
    expect(deck(g)).toHaveLength(2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 4, deck: 1 });
  });

  it('the Event goes to the trash after use', () => {
    const g = pos({ hand: [U], deck: DECK, ...room });
    playFromHand(g, U);
    run(g);
    expect(trash(g)).toEqual([U]);
  });

  it('"up to 1": only 1 DON!! is added although 2 are in the DON!! deck', () => {
    const g = pos({ hand: [U], deck: DECK, ...room });
    playFromHand(g, U);
    run(g);
    expect(donOf(g, 'p1').deck).toBe(1);
  });

  it('Q&A: with an empty DON!! deck the card can be used, it still draws 1', () => {
    const g = pos({ hand: [U], deck: DECK });
    expect(donOf(g, 'p1').deck).toBe(0);
    playFromHand(g, U);
    run(g);
    expect(hand(g)).toEqual([FILM.p4000]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, rested: 4, deck: 0 });
  });

  it('cannot be played with only 3 active DON!! (cost 4)', () => {
    const g = pos({ hand: [U], deck: DECK, costArea: { active: 3, rested: 0 } });
    const ev = at(g, 'p1', 'hand', U);
    expect(g.legal().some((a) => a.type === 'playCard' && a.card === ev)).toBe(false);
  });

  it('[Trigger]: activating it from Life draws 1 and adds 1 active DON!!', () => {
    const g = pos(
      { life: [U, VN.mohji, VN.mohji], deck: DECK, costArea: { active: 8, rested: 0 } },
      { characters: [VN.c3] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    run(g);
    expect(hand(g)).toEqual([FILM.p4000]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 0, deck: 1 });
    expect(trash(g)).toEqual([U]);
  });
});
