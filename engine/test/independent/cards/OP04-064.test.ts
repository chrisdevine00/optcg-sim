/**
 * OP04-064 Ms. All Sunday (Purple Character, cost 5, 5000, no Counter, {Baroque Works}).
 * "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it. Then, if you have 6 or more
 * DON!! cards on your field, draw 1 card."
 * "[Trigger] DON!! −2 (...): Play this card."
 * Official Q&A: a Trigger DON!! −2 cannot be paid without playing the card.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  charIds,
  decline,
  deckIds,
  donOf,
  fillN,
  handIds,
  LD,
  lifeIds,
  mine,
  offered,
  payDon,
  playCard,
  SC,
  takeMost,
  theirs,
  toCounterStep,
  toDamage,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-064';
const deck = [SC.c5, ...fillN(SC.g1, 14)];

function onPlay(active: number, rested = 0) {
  const g = mine({ hand: [ME], deck, costArea: { active, rested } }, {}, LD.akpPurple);
  playCard(g, ME);
  takeMost(g);
  return g;
}
function fromTrigger(total: number) {
  const g = theirs(
    { life: [ME, SC.g1, SC.g1], deck, costArea: { active: total, rested: 0 } },
    {},
    LD.akpPurple,
  );
  toCounterStep(g);
  toDamage(g);
  act(g, { type: 'trigger', activate: true });
  return g;
}

describe('OP04-064 Ms. All Sunday', () => {
  it('[On Play] adds 1 DON!! from the DON!! deck, rested', () => {
    const g = onPlay(5);
    const d = donOf(g, 'p1');
    expect(d.deck).toBe(4);
    expect(d.rested).toBe(6);
    expect(d.active).toBe(0);
  });

  it('with 6 DON!! on the field after adding (5 paid + 1 added), she draws 1 card', () => {
    const g = onPlay(5);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(deckIds(g)).toHaveLength(14);
  });

  it('DON!! deck empty (10 on the field): no DON!! can be added but the field has 6 or more, so she draws', () => {
    const g = onPlay(10);
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(handIds(g)).toEqual([SC.c5]);
  });

  it('[Trigger] DON!! −2: she is played; DON!! 7 → 5 → add 1 → 6: draws (Q&A count)', () => {
    const g = fromTrigger(7);
    takeMost(g);
    expect(charIds(g)).toEqual([ME]);
    expect(donOf(g, 'p1').deck).toBe(4);
    expect(handIds(g)).toEqual([SC.c5]);
  });

  it('[Trigger] DON!! 6 → 4 → add 1 → 5: fewer than 6, no draw', () => {
    const g = fromTrigger(6);
    takeMost(g);
    expect(charIds(g)).toEqual([ME]);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)[0]).toBe(SC.c5);
  });

  it('[Trigger] the printed cost 5 is not paid, only DON!! −2', () => {
    const g = fromTrigger(4);
    takeMost(g);
    expect(charIds(g)).toEqual([ME]);
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('[Trigger] not activated: she goes to hand, no DON!! returned', () => {
    const g = theirs(
      { life: [ME, SC.g1, SC.g1], deck, costArea: { active: 7, rested: 0 } },
      {},
      LD.akpPurple,
    );
    toCounterStep(g);
    toDamage(g);
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g)).toEqual([ME]);
    expect(charIds(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(3);
    expect(lifeIds(g)).toHaveLength(2);
  });

  it('Q&A: after the [Trigger] is activated the DON!! −2 cannot be paid without playing her', () => {
    const g = theirs(
      { life: [ME, SC.g1, SC.g1], deck, costArea: { active: 7, rested: 0 } },
      {},
      LD.akpPurple,
    );
    toCounterStep(g);
    toDamage(g);
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 2);
    takeMost(g);
    expect(charIds(g)).toEqual([ME]);
    void decline;
  });
});
