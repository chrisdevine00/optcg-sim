/**
 * ST04-002 Ulti (Character, Purple, cost 4, 5000, Counter +2000, {Animal Kingdom Pirates}).
 * "[On Play] DON!! -1: Play up to 1 [Page One] card with a cost of 4 or less from your hand."
 * Official Q&A (ledger Q56): Ulti can be played with no [Page One] in hand (nothing happens).
 * Scenery: ST04-012 Page One (Purple, cost 4, 6000, vanilla), OP08-092 Page One (cost 5), ST04-007 Sheepshead (cost 2).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  chars,
  choose,
  chooseNone,
  decline,
  donDeckSize,
  donField,
  hand,
  kind,
  offered,
  payDon,
  playFromHand,
  pos,
  restedDon,
  settleChooses,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST04-002';
const PAGE = 'ST04-012';
const PAGE5 = 'OP08-092';
const OTHER = 'ST04-007';

/** Play Ulti and answer the "you may DON!! -1" question; stops at the effect's own choice. */
function play(
  handCards: string[],
  say: 'yes' | 'no' = 'yes',
  costArea = { active: 10, rested: 0 },
) {
  const g = pos({ hand: [U, ...handCards], costArea });
  playFromHand(g, U);
  if (kind(g) === 'optional') (say === 'yes' ? accept : decline)(g);
  if (say === 'yes') payDon(g, 1);
  return g;
}

describe('ST04-002 Ulti', () => {
  it('DON!! -1: one DON!! goes back to the DON!! deck', () => {
    const g = play([PAGE]);
    settleChooses(g);
    expect(donField(g, 'p1')).toBe(9);
    expect(donDeckSize(g, 'p1')).toBe(1);
  });

  it('offers only [Page One] cards with cost 4 or less: cost 4 yes, cost 5 and other names no', () => {
    const g = play([PAGE, PAGE5, OTHER]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([PAGE]);
  });

  it('plays the chosen [Page One] from my hand onto the field, active', () => {
    const g = play([PAGE, OTHER]);
    choose(g, [g.find('p1', 'hand', PAGE)]);
    expect(chars(g).sort()).toEqual([PAGE, U].sort());
    expect(hand(g)).toEqual([OTHER]);
    expect(g.card(at(g, 'p1', 'characters', PAGE)).rested).toBe(false);
  });

  it('the DON!! -1 is an optional cost: declining it returns no DON!! and plays nothing', () => {
    const g = play([PAGE], 'no');
    settleChooses(g);
    expect(chars(g)).toEqual([U]);
    expect(hand(g)).toEqual([PAGE]);
    expect(donDeckSize(g, 'p1')).toBe(0);
  });

  it('(Q56) with no [Page One] in hand Ulti is still played and nothing else happens', () => {
    const g = play([OTHER, PAGE5]);
    settleChooses(g);
    expect(chars(g)).toEqual([U]);
    expect(hand(g).sort()).toEqual([OTHER, PAGE5].sort());
  });

  it('"up to 1": may play nothing, the DON!! -1 is still paid', () => {
    const g = play([PAGE]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g)).toEqual([U]);
    expect(donField(g, 'p1')).toBe(9);
  });

  it('plays only 1 even with two [Page One] in hand', () => {
    const g = play([PAGE, PAGE]);
    choose(g, [g.find('p1', 'hand', PAGE)]);
    expect(chars(g).filter((c) => c === PAGE)).toHaveLength(1);
    expect(hand(g)).toEqual([PAGE]);
  });

  it('the played [Page One] is a free play: only Ulti’s own cost 4 is rested', () => {
    const g = play([PAGE]);
    choose(g, [g.find('p1', 'hand', PAGE)]);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('DON!! -1 can be paid with a rested DON!! (Ulti’s own cost leaves only rested ones)', () => {
    const g = play([PAGE], 'yes', { active: 4, rested: 0 });
    choose(g, [g.find('p1', 'hand', PAGE)]);
    expect(donField(g, 'p1')).toBe(3);
    expect(chars(g)).toContain(PAGE);
  });
});
