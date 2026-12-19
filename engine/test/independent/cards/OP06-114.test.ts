/**
 * OP06-114 Wyper (Yellow Character, cost 5, 7000, no Counter, Ranged, {Sky Island}/{Shandian Warrior}).
 * Text: "[On Play] You may place 1 Stage with a cost of 1 at the bottom of the owner's deck: Look at 5 cards
 * from the top of your deck; reveal up to 1 [Upper Yard] or [Shandian Warrior] type card and add it to your
 * hand. Then, place the rest at the bottom of your deck in any order."
 * Official Q&A: Q53 the opponent's Stage with a cost of 1 may be the one placed at the bottom of their deck.
 */
import { describe, expect, it } from 'vitest';
import { act, C, decision, drive, mine, n, offeredIds, STG, zone } from './helpers-op06-ind-g5.ts';

const WYP = 'OP06-114';
const UY = 'OP05-117'; // Upper Yard (Yellow Stage, cost 1): matches by NAME
const GEN = 'OP06-105'; // Genbo: {Sky Island}/{Shandian Warrior}
const KAM = 'OP15-103'; // another {Shandian Warrior} Character, cost 3
const F = ['OP01-010', 'OP01-012', 'OP01-023', 'OP01-018', 'OP02-006', 'OP02-007', 'OP02-020'];

function play(g: ReturnType<typeof mine>, s: Parameters<typeof drive>[2] = {}) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', WYP) });
  drive(g, 'p1', s);
}

/** Top 5 (top first): F0 F1 GEN F2 F3, then F4 F5 F6 below. */
const deck = [F[0]!, F[1]!, GEN, F[2]!, F[3]!, F[4]!, F[5]!, F[6]!];

describe('OP06-114 Wyper: place a cost-1 Stage at the bottom, look at 5, take an [Upper Yard] / {Shandian Warrior}', () => {
  it('adds the {Shandian Warrior} card to the hand and puts the other four at the bottom', () => {
    const g = mine({ hand: [WYP], stage: STG.one, deck }, {});
    play(g, { picks: [[g.find('p1', 'deck', GEN)]] });
    expect(zone(g, 'p1', 'hand')).toEqual([GEN]);
    expect(zone(g, 'p1', 'deck').slice(0, 3)).toEqual([F[4], F[5], F[6]]);
    // below: the Stage placed as the cost, then the four looked-at cards that were not taken
    expect(zone(g, 'p1', 'deck')[3]).toBe(STG.one);
    expect(zone(g, 'p1', 'deck').slice(4).sort()).toEqual([F[0], F[1], F[2], F[3]].sort());
    expect(zone(g, 'p1', 'stage')).toEqual([]);
  });

  it('a card named [Upper Yard] qualifies by name', () => {
    const g = mine({ hand: [WYP], stage: STG.one, deck: [UY, ...deck.slice(1)] }, {});
    play(g, { picks: [[g.find('p1', 'deck', UY)]] });
    expect(zone(g, 'p1', 'hand')).toEqual([UY]);
  });

  it('only matching cards among the five are offered', () => {
    const g = mine(
      { hand: [WYP], stage: STG.one, deck: [UY, F[0]!, GEN, F[1]!, KAM, F[2]!, F[3]!] },
      {},
    );
    act(g, { type: 'playCard', card: g.find('p1', 'hand', WYP) });
    // the optional cost is accepted; then the reveal choice is open
    for (let i = 0; i < 3 && decision(g)?.kind === 'optional'; i++)
      act(g, { type: 'optional', accept: true });
    expect(offeredIds(g)).toEqual([UY, GEN, KAM].sort());
  });

  it('"up to 1": with several matches in the five only one may be added', () => {
    const g = mine(
      { hand: [WYP], stage: STG.one, deck: [UY, F[0]!, GEN, F[1]!, KAM, F[2]!, F[3]!] },
      {},
    );
    act(g, { type: 'playCard', card: g.find('p1', 'hand', WYP) });
    for (let i = 0; i < 3 && decision(g)?.kind === 'optional'; i++)
      act(g, { type: 'optional', accept: true });
    act(g, { type: 'pick', choice: g.find('p1', 'deck', GEN) });
    expect(offeredIds(g)).not.toContain(UY);
    expect(offeredIds(g)).not.toContain(KAM);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'hand')).toEqual([GEN]);
    expect(zone(g, 'p1', 'deck')).toContain(UY);
    expect(zone(g, 'p1', 'deck')).toContain(KAM);
  });

  it('a matching card below the fifth is not seen and stays in the deck', () => {
    const g = mine(
      { hand: [WYP], stage: STG.one, deck: [F[0]!, F[1]!, F[2]!, F[3]!, F[4]!, GEN, F[5]!] },
      {},
    );
    play(g);
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(zone(g, 'p1', 'deck')).toContain(GEN);
    // GEN was not among the looked-at five, so it is still where it was relative to the top
    expect(zone(g, 'p1', 'deck')[0]).toBe(GEN);
  });

  it('may take nothing: all five go to the bottom', () => {
    const g = mine({ hand: [WYP], stage: STG.one, deck }, {});
    play(g, { picks: [[]] });
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(n(g, 'p1', 'deck')).toBe(deck.length + 1);
    expect(zone(g, 'p1', 'deck').slice(0, 3)).toEqual([F[4], F[5], F[6]]);
  });

  it('the cost declined ("You may"): the Stage stays, nothing is looked at', () => {
    const g = mine({ hand: [WYP], stage: STG.one, deck }, {});
    play(g, { use: [false] });
    expect(zone(g, 'p1', 'stage')).toEqual([STG.one]);
    expect(zone(g, 'p1', 'deck')).toEqual(deck);
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(zone(g, 'p1', 'characters')).toEqual([WYP]);
  });

  it('with no cost-1 Stage nothing happens, but Wyper is still played', () => {
    const g = mine({ hand: [WYP], deck }, {});
    play(g);
    expect(zone(g, 'p1', 'deck')).toEqual(deck);
    expect(zone(g, 'p1', 'hand')).toEqual([]);
    expect(zone(g, 'p1', 'characters')).toEqual([WYP]);
  });

  it('a Stage with a cost of 2 is not a valid cost', () => {
    const g = mine({ hand: [WYP], stage: STG.two, deck }, {});
    play(g);
    expect(zone(g, 'p1', 'stage')).toEqual([STG.two]);
    expect(zone(g, 'p1', 'deck')).toEqual(deck);
  });

  it("Q53: the opponent's cost-1 Stage goes to the bottom of THEIR deck, and we still look at 5", () => {
    const d2 = ['OP02-007', 'OP02-020', 'EB02-004'];
    const g = mine({ hand: [WYP], deck }, { stage: STG.oneB, deck: d2 });
    play(g, { picks: [[g.find('p1', 'deck', GEN)]] });
    expect(zone(g, 'p2', 'stage')).toEqual([]);
    expect(zone(g, 'p2', 'deck')).toEqual([...d2, STG.oneB]);
    expect(zone(g, 'p1', 'hand')).toEqual([GEN]);
    expect(zone(g, 'p1', 'deck')).not.toContain(STG.oneB);
  });
});
