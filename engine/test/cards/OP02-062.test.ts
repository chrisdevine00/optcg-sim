/** OP02-062 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, hand, none, pick, play, trash, V } from './helpers.ts';
import { attackLeader, canPick, choose, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-062';
const hasDouble = (g: ReturnType<typeof mk>, id: string) =>
  g.card(g.find('p1', 'characters', id)).keywords.includes('Double Attack');

describe('OP02-062 Monkey.D.Luffy', () => {
  it('[On Play]: trash 2 cards from hand: returns a Character with a cost of 4 or less to its owner’s hand, then gains [Double Attack]', () => {
    const g = mk(RED, { hand: [ID, V.c1, V.c2] }, { characters: [V.c4, V.c5] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4 is allowed
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(hand(g, 'p2')).toEqual([V.c4]);
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c2].sort());
    expect(hasDouble(g, ID)).toBe(true);
  });

  it('may return your own Character (Q39)', () => {
    const g = mk(RED, { hand: [ID, V.c1, V.c2], characters: [V.c3] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    choose(g, g.find('p1', 'characters', V.c3));
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('"up to 1": returning nobody still gives [Double Attack] (Q41)', () => {
    const g = mk(RED, { hand: [ID, V.c1, V.c2] }, { characters: [V.c4] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    none(g);
    expect(hasDouble(g, ID)).toBe(true);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('with fewer than 2 cards in hand the cost cannot be paid and nothing happens; Luffy is still played (Q40)', () => {
    const g = mk(RED, { hand: [ID, V.c1] }, { characters: [V.c4] });
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(hasDouble(g, ID)).toBe(false);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('QA-OP02 Q40: it can attack with fewer than 2 cards in hand, but the [When Attacking] cannot be activated', () => {
    const g = mk(RED, { characters: [ID], hand: [V.c1] }, { characters: [V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(hasDouble(g, ID)).toBe(false);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p2')).toEqual([]);
    expectDecision(g, 'block', 'p2');
  });

  it('the cost may be declined: no cards are trashed', () => {
    const g = mk(RED, { hand: [ID, V.c1, V.c2] }, { characters: [V.c4] });
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(hasDouble(g, ID)).toBe(false);
  });

  it('[When Attacking]: the same effect', () => {
    const g = mk(RED, { characters: [ID], hand: [V.c1, V.c2] }, { characters: [V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    choose(g, g.find('p2', 'characters', V.c3));
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(hasDouble(g, ID)).toBe(true);
    expectDecision(g, 'block', 'p2');
  });
});
