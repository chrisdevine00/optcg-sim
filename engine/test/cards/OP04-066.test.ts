/** OP04-066 Miss.Valentine(Mikita). */
import { describe, expect, it } from 'vitest';
import { BLUE, hand, none, pick, play, PURPLE } from './helpers.ts';
import { BW_CARD, canPick, damageWith, ids, mk, settle, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-066';
/** [Former Baroque Works] is a type that includes "Baroque Works" (OP02-053 Crocodile). */
const FORMER = 'OP02-053';
const DECK = [BLUE, FORMER, ID, PURPLE, BW_CARD, BW_CARD, BLUE];
const start = (deck = DECK) => mk({ leader: WS_LEADER, hand: [ID], deck }, undefined, 2);

describe('OP04-066 Miss.Valentine(Mikita)', () => {
  it('[On Play] looks at 5 and adds up to 1 card with a type including "Baroque Works"', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'deck', BW_CARD)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([BW_CARD]);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
    // The 6th and 7th cards were not looked at and stay on top.
    expect(ids(g, 'p1', 'deck').slice(0, 2)).toEqual([BW_CARD, BLUE]);
  });

  it('a type that merely includes the words counts ({Former Baroque Works})', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'deck', FORMER)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([FORMER]);
  });

  it('Q42: another [Miss.Valentine(Mikita)] may be taken; a non-Baroque Works card and the 6th card may not', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', BLUE))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', BW_CARD, 1))).toBe(false);
  });

  it('"up to 1": may take nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    settle(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
  });

  it('Q43: [Trigger] DON!! −1 plays the card (not optional once paid)', () => {
    const g = damageWith(ID, { leader: WS_LEADER, costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
