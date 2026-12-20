/**
 * ST03-004 Gecko Moria (Character, Blue, cost 4, 5000, Counter +1000, {The Seven Warlords of the Sea}/{Thriller Bark Pirates}).
 * "[On Play] Add up to 1 "The Seven Warlords of the Sea" or "Thriller Bark Pirates" type Character
 * with a cost of 4 or less other than [Gecko Moria] from your trash to your hand."
 * Official Q&A (ledger Q43): no card named [Gecko Moria] may be added.
 * Scenery in the trash: ST03-002 Weevil (Warlords, 3), ST03-014 Teach (Warlords, 4), OP01-077 Perona
 * (Thriller Bark, 1), OP02-055 Mihawk (Warlords, 6), ST06-009 Fullbody (Navy, 2), ST03-015 Sables (Event, Warlords).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  choose,
  chooseNone,
  choices,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  SC,
  settleChooses,
  trash,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-004';
const TEACH = 'ST03-014';
const PERONA = 'OP01-077';
const SABLES = 'ST03-015';

function play(trashCards: string[]) {
  const g = pos({ hand: [U], trash: trashCards });
  playFromHand(g, U);
  return g;
}

describe('ST03-004 Gecko Moria', () => {
  it('offers Warlords and Thriller Bark Characters of cost 4 or less (4 is the boundary)', () => {
    const g = play([SC.warlord3, TEACH, PERONA]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([SC.warlord3, TEACH, PERONA].sort());
  });

  it('does not offer cost 5 or more, other types, or Events', () => {
    const g = play([SC.warlord6, SC.navy2, SABLES, PERONA]);
    expect(offered(g)).toEqual([PERONA]);
  });

  it('adds the chosen card from the trash to my hand', () => {
    const g = play([SC.warlord3, TEACH]);
    choose(g, [at(g, 'p1', 'trash', TEACH)]);
    expect(hand(g)).toEqual([TEACH]);
    expect(trash(g)).toEqual([SC.warlord3]);
  });

  it('(Q43) another [Gecko Moria] in the trash cannot be added', () => {
    const g = play([U, PERONA]);
    expect(offered(g)).toEqual([PERONA]);
  });

  it('only a [Gecko Moria] in the trash: nothing can be added', () => {
    const g = play([U]);
    expect(choices(g)).toEqual([]);
    settleChooses(g);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([U]);
  });

  it('"up to 1": may add nothing', () => {
    const g = play([TEACH]);
    chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([TEACH]);
  });

  it('only 1 card is added even if several qualify', () => {
    const g = play([SC.warlord3, TEACH, PERONA]);
    choose(g, [at(g, 'p1', 'trash', PERONA)]);
    expect(hand(g)).toHaveLength(1);
    expect(trash(g)).toHaveLength(2);
  });

  it('only my own trash is searched, not the opponent’s', () => {
    const g = pos({ hand: [U], trash: [PERONA] }, { trash: [TEACH, SC.warlord3] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([PERONA]);
  });

  it('empty trash: the card is still played and nothing is added', () => {
    const g = play([]);
    settleChooses(g);
    expect(hand(g)).toEqual([]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([U]);
  });
});
