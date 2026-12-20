/**
 * ST07-015 Soul Pocus (Yellow Event, cost 5, {The Four Emperors}/{Big Mom Pirates}).
 * "[Main] Your opponent chooses one:
 *  - Trash 1 card from the top of your opponent's Life cards.
 *  - Add 1 card from the top of your deck to the top of your Life cards.
 *  [Trigger] Activate this card's [Main] effect."
 * Official Q&A: "Trash" hits the top Life card of the player who did not activate; "Add" moves the activating
 * player's deck top onto their own Life; with 0 Life the trash bullet may still be chosen (nothing happens);
 * a [Trigger] under a [Double Attack] resolves before the second damage, and a card added to Life is then
 * the second damage's card.
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  chars,
  decision,
  dons,
  hand,
  kind,
  option,
  optionList,
  passBlock,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST07-015';
const P1_LIFE = ['OP01-023', 'OP02-006', 'OP01-018'];
const P2_LIFE = ['OP01-006', 'OP07-006', 'OP01-077'];
const DECK = [VN.c1, VN.c2, VN.c3, VN.c4, VN.gordon];
const lifeOf = (g: ReturnType<typeof pos>, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);

function game(p2Life: string[] = P2_LIFE) {
  const g = pos(
    { hand: [U], life: P1_LIFE, deck: DECK },
    { life: p2Life, deck: [VN.c5, VN.c6, VN.c7] },
  );
  playFromHand(g, U);
  return g;
}

describe('ST07-015 Soul Pocus', () => {
  it('[Main]: the OPPONENT chooses one of the two bullets', () => {
    const g = game();
    expect(kind(g)).toBe('choose');
    expect(decision(g)?.player).toBe('p2');
    expect(optionList(g)).toHaveLength(2);
  });

  it('costs 5 DON!!: five are rested', () => {
    const g = game();
    option(g, '0');
    expect(dons(g, 'p1').rested).toBe(5);
    expect(dons(g, 'p1').active).toBe(5);
  });

  it('Q&A: the trash bullet trashes the top Life card of the player who did not activate', () => {
    const g = game();
    option(g, '0');
    expect(lifeOf(g, 'p2')).toEqual([P2_LIFE[1], P2_LIFE[2]]);
    expect(trash(g, 'p2')).toEqual([P2_LIFE[0]]);
    expect(lifeOf(g, 'p1')).toEqual(P1_LIFE);
  });

  it("Q&A: the add bullet moves the activating player's deck top onto their own Life", () => {
    const g = game();
    option(g, '1');
    expect(lifeOf(g, 'p1')).toEqual([DECK[0], ...P1_LIFE]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual(DECK.slice(1));
    expect(lifeOf(g, 'p2')).toEqual(P2_LIFE);
  });

  it('Q&A: with 0 Life the opponent may still choose the trash bullet; nothing happens', () => {
    const g = game([]);
    expect(optionList(g)).toHaveLength(2);
    option(g, '0');
    expect(g.life('p2')).toBe(0);
    expect(trash(g, 'p2')).toEqual([]);
    expect(atMain(g)).toBe(true);
  });

  it('the Event goes to the trash after it resolves', () => {
    const g = game();
    option(g, '1');
    expect(trash(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it("[Trigger] Activate this card's [Main]: the attacker (p2) chooses, the card is trashed, not added to hand", () => {
    const g = pos(
      { life: [U, ...P1_LIFE], deck: DECK },
      { characters: [VN.c4], life: P2_LIFE },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(decision(g)?.player).toBe('p2');
    option(g, '1');
    expect(lifeOf(g, 'p1')).toEqual([DECK[0], ...P1_LIFE]);
    expect(trash(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger] trash bullet: the p2 (non-activating) Life top is trashed', () => {
    const g = pos(
      { life: [U, ...P1_LIFE], deck: DECK },
      { characters: [VN.c4], life: P2_LIFE },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    option(g, '0');
    expect(lifeOf(g, 'p2')).toEqual([P2_LIFE[1], P2_LIFE[2]]);
    expect(lifeOf(g, 'p1')).toEqual(P1_LIFE);
  });

  it('[Trigger] declined: the card goes to hand and no mode is asked', () => {
    const g = pos({ life: [U, ...P1_LIFE] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([U]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('Q&A: [Trigger] under [Double Attack] resolves before the 2nd damage; the added Life card takes it', () => {
    const g = pos(
      { life: [U], deck: DECK, hand: [] },
      { characters: ['OP02-087'], life: P2_LIFE },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', 'OP02-087'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    option(g, '1');
    // The second damage now takes the card that was just added to Life.
    for (let i = 0; i < 4 && kind(g) === 'trigger'; i++)
      act(g, { type: 'trigger', activate: false });
    expect(queries.result(g.state)).toBeNull();
    expect(g.life('p1')).toBe(0);
    expect(hand(g, 'p1').sort()).toEqual([DECK[0]!]);
    expect(trash(g, 'p1')).toEqual([U]);
  });
});
