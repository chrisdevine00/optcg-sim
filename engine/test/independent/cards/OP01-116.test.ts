/**
 * OP01-116 Artificial Devil Fruit SMILE (Purple Event, cost 2, {Animal Kingdom Pirates}/{SMILE}).
 * "[Main] Look at 5 cards from the top of your deck; play up to 1 "SMILE" type Character card with a
 * cost of 3 or less. Then, place the rest at the bottom of your deck in any order.
 * [Trigger] Activate this card's [Main] effect."
 * Scenery: OP01-104 Speed (SMILE, cost 2), OP01-113 Holedem (SMILE, cost 3), OP01-108 Hitokiri Kamazo
 * (SMILE, cost 4), OP01-101 Sasaki ({Animal Kingdom Pirates} only, cost 3), OP01-105 Bao Huang (SMILE,
 * cost 2, [On Play] reveals 2 cards of the opponent's hand).
 * Q&A: a card played by this effect has its [On Play] activate.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  choices,
  choose,
  chooseNone,
  deckOf,
  donOf,
  hand,
  kind,
  mine,
  offeredCards,
  play,
  SC,
  theirs,
  theyAttack,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-116';
const SPEED = 'OP01-104';
const HOLEDEM = 'OP01-113';
const KAMAZO = 'OP01-108';
const SASAKI = 'OP01-101';
const BAO = 'OP01-105';
const F = SC.gordon;

/** p1's deck, top first, and the Event in hand with 5 active DON!!. Stops after the Event is played. */
function game(deck: string[], p1: Parameters<typeof mine>[0] = {}) {
  const g = mine({ hand: [U], deck, costArea: { active: 5, rested: 0 }, ...p1 });
  play(g, g.find('p1', 'hand', U));
  return g;
}

/** Finish any "place the rest" ordering the engine asks for, taking the first option. */
function settle(g: ReturnType<typeof mine>) {
  for (let i = 0; i < 10 && g.decider === 'p1'; i++) {
    const d = g.legal();
    const o = d.find((a) => a.type === 'order') ?? d.find((a) => a.type === 'done');
    if (!o || kind(g) === 'main') break;
    g.act(o);
  }
}

describe('OP01-116 Artificial Devil Fruit SMILE', () => {
  it('plays a SMILE Character with cost 2 from the top 5 and the Event goes to the trash', () => {
    const g = game([F, SPEED, F, F, F, F, F]);
    choose(g, [g.find('p1', 'deck', SPEED)]);
    settle(g);
    expect(chars(g, 'p1')).toEqual([SPEED]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('offers SMILE Characters with cost 3 or less only: Speed (2) and Holedem (3), not Kamazo (4)', () => {
    const g = game([KAMAZO, SPEED, HOLEDEM, F, F, F, F]);
    expect(offeredCards(g)).toEqual([HOLEDEM, SPEED].sort());
  });

  it('a non-SMILE Character is not offered (Sasaki is {Animal Kingdom Pirates} only)', () => {
    const g = game([SASAKI, SPEED, F, F, F, F]);
    expect(offeredCards(g)).toEqual([SPEED]);
  });

  it('only the top 5 cards are looked at: a SMILE card in 6th place is not offered', () => {
    const g = game([F, F, F, F, F, SPEED, F]);
    expect(kind(g) === 'choose' ? offeredCards(g) : []).toEqual([]);
  });

  it('a card in 5th place is within the top 5', () => {
    const g = game([F, F, F, F, SPEED, F, F]);
    expect(offeredCards(g)).toEqual([SPEED]);
  });

  it('the played Character enters active and without paying its cost', () => {
    const g = game([HOLEDEM, F, F, F, F, F]);
    choose(g, [g.find('p1', 'deck', HOLEDEM)]);
    settle(g);
    expect(g.card(g.find('p1', 'characters', HOLEDEM)).rested).toBe(false);
    // 2 DON!! paid the Event; Holedem's cost 3 was not paid.
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
  });

  it('"up to 1": may play nothing, then all 5 cards go to the bottom', () => {
    const g = game([SPEED, HOLEDEM, F, F, F, SC.sai, SC.marco]);
    chooseNone(g);
    settle(g);
    expect(chars(g, 'p1')).toEqual([]);
    const d = deckOf(g);
    expect(d).toHaveLength(7);
    expect(d.slice(0, 2)).toEqual([SC.sai, SC.marco]);
    expect([...d.slice(2)].sort()).toEqual([F, F, F, HOLEDEM, SPEED].sort());
  });

  it('with no SMILE Character in the top 5 all 5 cards go to the bottom (Q&A)', () => {
    const g = game([SASAKI, KAMAZO, F, F, F, SC.sai, SC.marco]);
    settle(g);
    expect(chars(g, 'p1')).toEqual([]);
    const d = deckOf(g);
    expect(d.slice(0, 2)).toEqual([SC.sai, SC.marco]);
    expect([...d.slice(2)].sort()).toEqual([F, F, F, KAMAZO, SASAKI].sort());
  });

  it('the 4 cards not played go to the bottom; the deck keeps its size minus the played card', () => {
    const g = game([SPEED, SASAKI, F, F, F, SC.sai, SC.marco]);
    choose(g, [g.find('p1', 'deck', SPEED)]);
    settle(g);
    const d = deckOf(g);
    expect(d).toHaveLength(6);
    expect(d.slice(0, 2)).toEqual([SC.sai, SC.marco]);
  });

  it('Q&A: a played Character’s [On Play] activates (Bao Huang reveals the opponent’s hand cards)', () => {
    const g = mine(
      { hand: [U], deck: [BAO, F, F, F, F, F], costArea: { active: 5, rested: 0 } },
      { hand: [SC.sai, SC.marco] },
    );
    play(g, g.find('p1', 'hand', U));
    choose(g, [g.find('p1', 'deck', BAO)]);
    settle(g);
    const revealed = g.events.filter((e) => e.type === 'CardRevealed');
    expect(revealed.length).toBeGreaterThan(0);
  });

  it('with 5 Characters on the field a played SMILE Character forces a trash first', () => {
    const five = [SC.gordon, SC.sai, SC.marco, SC.sunny, SC.hajrudin];
    const g = game([SPEED, F, F, F, F, F], { characters: five });
    choose(g, [g.find('p1', 'deck', SPEED)]);
    if (kind(g) === 'choose' && choices(g).length) choose(g, [g.find('p1', 'characters', SC.sai)]);
    settle(g);
    expect(chars(g, 'p1')).toHaveLength(5);
    expect(chars(g, 'p1')).toContain(SPEED);
  });

  it('[Trigger]: activating it from Life runs the [Main] effect', () => {
    const g = theirs(
      { life: [U, F, F, F], deck: [SPEED, F, F, F, F, F], costArea: { active: 3, rested: 0 } },
      { characters: [SC.marco] },
    );
    theyAttack(g, SC.marco);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'deck', SPEED)]);
    settle(g);
    expect(chars(g, 'p1')).toEqual([SPEED]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
