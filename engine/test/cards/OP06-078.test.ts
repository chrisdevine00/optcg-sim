/** OP06-078 GERMA 66 (Event). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, play, PLAIN_PURPLE, V } from './helpers.ts';
import { canPick, mk } from './helpers-op06g3.ts';
import { cardsOf, finishOrder } from './helpers-luffyace.ts';
import { damageGame } from './helpers-hancock-rosi.ts';

const ID = 'OP06-078';
const NIJI = 'OP06-064'; // {GERMA 66}
const SORA = 'OP06-063'; // {Kingdom of GERMA}
const STAGE = 'OP06-079'; // {Kingdom of GERMA} Stage
// Top 5: a second [GERMA 66] Event (excluded by name), a {GERMA 66} Character, a vanilla, a {Kingdom of GERMA} Stage, a vanilla; 6th: {Kingdom of GERMA}.
const deck = [ID, NIJI, V.c1, STAGE, V.c2, SORA];

describe('OP06-078 GERMA 66', () => {
  it('[Main] look at 5, reveal up to 1 card with a type including "GERMA" other than [GERMA 66] and add it to your hand; the rest at the bottom', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', NIJI))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', STAGE))).toBe(true); // a Stage counts: any card
    expect(canPick(g, g.find('p1', 'deck', ID))).toBe(false); // [GERMA 66] itself
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', NIJI)]);
    expect(hand(g, 'p1')).toEqual([NIJI]);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(NIJI);
    finishOrder(g);
    const after = cardsOf(g, 'p1', 'deck');
    expect(after[0]).toBe(SORA); // the 6th card was not looked at
    expect([...after.slice(1)].sort()).toEqual([ID, V.c1, STAGE, V.c2].sort());
  });

  it('only the top 5 are looked at: a {Kingdom of GERMA} card in 6th place is not offered', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', SORA))).toBe(false);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')[0]).toBe(SORA);
  });

  it('may take nothing even with a match in the 5 cards', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(deck.length);
  });

  it('takes at most 1 card', () => {
    const g = mk({ hand: [ID], deck });
    play(g, ID);
    pick(g, [g.find('p1', 'deck', NIJI)]);
    expect(canPick(g, g.find('p1', 'deck', STAGE))).toBe(false);
  });

  it('[Trigger]: draws 1 card', () => {
    const g = damageGame(ID, { leader: PLAIN_PURPLE, hand: [] }, {});
    g.act({ type: 'trigger', activate: true });
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toHaveLength(1);
  });
});
