/**
 * OP02-085 Magellan (Purple Character, cost 5, 6000, no Counter, type Impel Down).
 *
 * Card text: "[On Play] DON!! −1 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): Your opponent returns 1 DON!! card from their field to their DON!! deck.
 * [Opponent's Turn] When this Character is K.O.'d, your opponent returns 2 DON!! cards from their
 * field to their DON!! deck."
 *
 * Official Q&A: the opponent chooses which DON!! they return (OP02-085 Q1, "Your opponent chooses
 * which cards to return"); DON!! given to the opponent's Leader or Characters can be returned (OP02-082
 * Q, same wording for the opponent's DON!!). The K.O. clause works only on the opponent's turn.
 */
import { describe, expect, it } from 'vitest';
import { act, attack } from '../helpers.ts';
import {
  accept,
  C,
  decline,
  decider,
  decisionKind,
  donChoices,
  donOf,
  kind,
  LD,
  mine,
  OP,
  payDon,
  theirs,
} from './helpers-op02-ind-g4.ts';
import { play } from '../helpers.ts';

const ME = OP.magellan;

function playIt(p2 = {}) {
  const g = mine({ hand: [ME] }, p2);
  play(g, g.find('p1', 'hand', ME));
  return g;
}

/** p2 (with the given DON!!) attacks p1's rested Magellan with a 6000 Character and K.O.s it. */
function koOnTheirTurn(p2Don = { active: 4, rested: 2 }) {
  const g = theirs(
    { characters: [{ card: ME, rested: true }] },
    { characters: [C.c4], costArea: p2Don },
  );
  attack(g, g.find('p2', 'characters', C.c4), g.find('p1', 'characters', ME));
  act(g, { type: 'block', blocker: null });
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP02-085 Magellan: [On Play] DON!! −1: the opponent returns 1 DON!!', () => {
  it('the opponent’s DON!! field shrinks by 1 and their DON!! deck grows by 1', () => {
    const g = playIt({ costArea: { active: 3, rested: 0 } });
    accept(g);
    payDon(g, 1);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 8, active: 2, rested: 0 });
  });

  it('costs me exactly 1 DON!! (returned to my DON!! deck), on top of the 5 rested to play it', () => {
    const g = playIt({ costArea: { active: 3, rested: 0 } });
    accept(g);
    payDon(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 1, active: 4, rested: 5 });
  });

  it('Q&A: the opponent, not I, chooses which of their DON!! to return', () => {
    const g = playIt({ costArea: { active: 3, rested: 2 } });
    accept(g);
    payDon(g, 1);
    expect(kind(g)).toBe('choose');
    expect(decider(g)).toBe('p2');
    expect(donChoices(g).length).toBeGreaterThan(0);
    payDon(g, 1, 'costRested');
    expect(donOf(g, 'p2')).toMatchObject({ rested: 1, active: 3 });
  });

  it('the opponent may return an active DON!! instead', () => {
    const g = playIt({ costArea: { active: 3, rested: 2 } });
    accept(g);
    payDon(g, 1);
    payDon(g, 1, 'costActive');
    expect(donOf(g, 'p2')).toMatchObject({ rested: 2, active: 2 });
  });

  it('Q&A: a DON!! given to the opponent’s Leader can be returned', () => {
    const g = playIt({ leader: { card: LD.luffy, don: 1 }, costArea: { active: 0, rested: 0 } });
    accept(g);
    payDon(g, 1);
    expect(donOf(g, 'p2')).toMatchObject({ given: 0, deck: 10 });
  });

  it('declining the cost: nobody returns any DON!!', () => {
    const g = playIt({ costArea: { active: 3, rested: 0 } });
    decline(g);
    expect(decisionKind(g)).toBe('main');
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 7, active: 3 });
  });

  it('the opponent with no DON!! on the field returns nothing (and nothing breaks)', () => {
    const g = playIt({ costArea: { active: 0, rested: 0 } });
    accept(g);
    payDon(g, 1);
    expect(donOf(g, 'p2').deck).toBe(10);
    expect(decisionKind(g)).toBe('main');
  });
});

describe('OP02-085 Magellan: [Opponent’s Turn] when K.O.’d, the opponent returns 2 DON!!', () => {
  it('K.O.’d in battle on the opponent’s turn: the opponent returns 2 DON!!', () => {
    const g = koOnTheirTurn();
    payDon(g, 2, 'costActive');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 6, active: 2, rested: 2 });
  });

  it('the opponent chooses which 2 DON!! to return (here: both rested ones)', () => {
    const g = koOnTheirTurn();
    expect(decider(g)).toBe('p2');
    payDon(g, 2, 'costRested');
    expect(donOf(g, 'p2')).toMatchObject({ rested: 0, active: 4, deck: 6 });
  });

  it('with only 1 DON!! on their field the opponent returns that 1', () => {
    const g = koOnTheirTurn({ active: 1, rested: 0 });
    if (kind(g) === 'choose') payDon(g, 1);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 10, active: 0, rested: 0 });
  });

  it('is not K.O.’d (no DON!! returned) when it survives the attack', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true }] },
      { characters: [C.c3], costArea: { active: 4, rested: 2 } },
    );
    attack(g, g.find('p2', 'characters', C.c3), g.find('p1', 'characters', ME));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 4, active: 4, rested: 2 });
  });
});
