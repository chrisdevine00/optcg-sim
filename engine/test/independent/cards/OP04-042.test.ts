/**
 * OP04-042 Ipponmatsu (Blue Character, cost 2, 1000, Counter +1000, <Wisdom>, {East Blue}).
 * "[On Play] Up to 1 of your "Slash" attribute Characters gains +3000 power during this turn.
 * Then, trash 1 card from the top of your deck."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  choose,
  chooseNone,
  finishBattle,
  kind,
  offeredIds,
  playFromHand,
  pos,
  S,
} from './helpers-op04-ind-g2.ts';

const I = 'OP04-042';
// Slash: OP01-012 Sai (S.c2, 4000) and OP04-022 Eric (2000). Special: OP01-023 Marco (S.c3).
const ERIC = 'OP04-022';
const DECK = [S.c5, S.c6, S.c7, S.c1];

describe('OP04-042 Ipponmatsu', () => {
  it('+3000 power to a chosen "Slash" Character (4000 -> 7000)', () => {
    const g = pos({ hand: [I], characters: [S.c2], deck: DECK }, {});
    playFromHand(g, I);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'characters', S.c2)]);
    expect(g.power(at(g, 'p1', 'characters', S.c2))).toBe(7000);
  });

  it('offers only own "Slash" Characters: not Special ones, not Ipponmatsu (Wisdom), not the opponent’s', () => {
    const g = pos(
      { hand: [I], characters: [S.c2, S.c3, ERIC], deck: DECK },
      { characters: ['OP01-012'] },
    );
    playFromHand(g, I);
    expect(offeredIds(g)).toEqual([S.c2, ERIC].sort());
  });

  it('then trashes 1 card from the top of the deck', () => {
    const g = pos({ hand: [I], characters: [S.c2], deck: DECK }, {});
    playFromHand(g, I);
    choose(g, [at(g, 'p1', 'characters', S.c2)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([S.c5]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([S.c6, S.c7, S.c1]);
  });

  it('trashes exactly 1, not more', () => {
    const g = pos({ hand: [I], characters: [S.c2], deck: DECK }, {});
    playFromHand(g, I);
    choose(g, [at(g, 'p1', 'characters', S.c2)]);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('"up to 1": choosing nobody gives no boost; the top card is still trashed', () => {
    const g = pos({ hand: [I], characters: [S.c2], deck: DECK }, {});
    playFromHand(g, I);
    chooseNone(g);
    expect(g.power(at(g, 'p1', 'characters', S.c2))).toBe(4000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([S.c5]);
  });

  it('with no "Slash" Character the top card is still trashed', () => {
    const g = pos({ hand: [I], characters: [S.c3], deck: DECK }, {});
    playFromHand(g, I);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([S.c5]);
    expect(g.power(at(g, 'p1', 'characters', S.c3))).toBe(5000);
  });

  it('boosts only 1 of two "Slash" Characters', () => {
    const g = pos({ hand: [I], characters: [S.c2, ERIC], deck: DECK }, {});
    playFromHand(g, I);
    choose(g, [at(g, 'p1', 'characters', ERIC)]);
    expect(g.power(at(g, 'p1', 'characters', ERIC))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', S.c2))).toBe(4000);
  });

  it('the boost lasts the whole turn (still 7000 after a battle) and ends with it', () => {
    const g = pos(
      { hand: [I], characters: [S.c2], deck: DECK },
      { characters: [{ card: S.c3, rested: true }] },
    );
    playFromHand(g, I);
    choose(g, [at(g, 'p1', 'characters', S.c2)]);
    attack(g, at(g, 'p1', 'characters', S.c2), at(g, 'p2', 'characters', S.c3));
    finishBattle(g);
    expect(g.power(at(g, 'p1', 'characters', S.c2))).toBe(7000);
    act(g, { type: 'endTurn' });
    expect(g.power(at(g, 'p1', 'characters', S.c2))).toBe(4000);
  });

  it('an empty deck: nothing to trash and nothing breaks', () => {
    const g = pos({ hand: [I], characters: [S.c2], deck: [] }, {});
    playFromHand(g, I);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', S.c2)]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });
});
