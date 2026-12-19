/**
 * ST11-001 Uta (Leader, Green, 5000, 5 Life, {FILM}).
 * "[DON!! x1] [When Attacking] [Once Per Turn] Reveal 1 card from the top of your deck and add up to
 *  1 [FILM] type card to your hand. Then, place the rest at the bottom of your deck."
 * Official Q&A: if the revealed card is added to the hand, there is nothing left to place at the bottom.
 *
 * Scenery: P-015 Sunny-Kun and ST05-007 Gordon are {FILM}; OP02-060 Mohji and OP01-023 Marco are not.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  choose,
  chooseNone,
  choices,
  deck,
  endBattle,
  hand,
  kind,
  pos,
  ST10,
  VN,
  X,
} from './helpers-st10-14-ind-g1.ts';
import { attack } from '../helpers.ts';

const FILM = X.sunny; // P-015, {FILM}
const NON = VN.mohji; // OP02-060, no FILM type

/** p1: Uta Leader with 1 DON!! attached, deck with the given top cards then filler. */
function uta(top: string[], don = 1, p1: Record<string, unknown> = {}) {
  return pos(
    {
      leader: { card: ST10.uta, don },
      costArea: { active: 10 - don, rested: 0 },
      deck: [...top, ...Array(10 - top.length).fill(VN.gordon)],
      ...p1,
    },
    {},
  );
}

describe('ST11-001 Uta', () => {
  it('top card is {FILM}: it is offered and added to my hand', () => {
    const g = uta([FILM]);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('choose');
    expect(choices(g)).toHaveLength(1);
    expect(g.card(choices(g)[0]!).card).toBe(FILM);
    choose(g, choices(g));
    expect(hand(g)).toEqual([FILM]);
    expect(deck(g)).toHaveLength(9);
  });

  it('Q&A: when the card is added, nothing is placed at the bottom (the deck just loses its top card)', () => {
    const g = uta([FILM, NON]);
    attack(g, g.leader('p1'), g.leader('p2'));
    choose(g, choices(g));
    const d = deck(g);
    expect(d).toHaveLength(9);
    expect(d[0]).toBe(NON);
    expect(d.at(-1)).toBe(VN.gordon);
  });

  it('top card is not {FILM}: nothing to add, the card goes to the bottom of the deck', () => {
    const g = uta([NON, FILM]);
    attack(g, g.leader('p1'), g.leader('p2'));
    if (kind(g) === 'choose') {
      expect(choices(g)).toEqual([]);
      chooseNone(g);
    }
    expect(hand(g)).toEqual([]);
    const d = deck(g);
    expect(d).toHaveLength(10);
    expect(d.at(-1)).toBe(NON);
    expect(d[0]).toBe(FILM);
  });

  it('"up to 1": may decline a {FILM} card, which then goes to the bottom of the deck', () => {
    const g = uta([FILM]);
    attack(g, g.leader('p1'), g.leader('p2'));
    chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g)).toHaveLength(10);
    expect(deck(g).at(-1)).toBe(FILM);
  });

  it('reveals only 1 card: a {FILM} card second from the top is not touched', () => {
    const g = uta([NON, FILM, FILM]);
    attack(g, g.leader('p1'), g.leader('p2'));
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(deck(g).slice(0, 2)).toEqual([FILM, FILM]);
  });

  it('[DON!! x1]: with no DON!! attached nothing happens', () => {
    const g = uta([FILM], 0);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(deck(g)).toHaveLength(10);
    expect(hand(g)).toEqual([]);
  });

  it('[DON!! x1]: with 2 DON!! attached it still works', () => {
    const g = uta([FILM], 2);
    attack(g, g.leader('p1'), g.leader('p2'));
    choose(g, choices(g));
    expect(hand(g)).toEqual([FILM]);
  });

  it('the card is revealed (shown to the opponent)', () => {
    const g = uta([FILM]);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(g.eventsOfType('CardRevealed').some((e) => e['card'] === FILM)).toBe(true);
  });

  it('the attack goes on after the effect and may be defended', () => {
    const g = uta([FILM]);
    attack(g, g.leader('p1'), g.leader('p2'));
    choose(g, choices(g));
    expect(kind(g)).toBe('block');
    endBattle(g);
    expect(g.life('p2')).toBe(2);
  });

  it('only fires when Uta (the Leader) attacks: a {FILM} Character attacking does nothing', () => {
    const g = pos(
      {
        leader: { card: ST10.uta, don: 1 },
        costArea: { active: 9, rested: 0 },
        characters: [FILM],
        deck: [FILM, ...Array(9).fill(VN.gordon)],
      },
      {},
    );
    attack(g, at(g, 'p1', 'characters', FILM), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(hand(g)).toEqual([]);
  });
});
