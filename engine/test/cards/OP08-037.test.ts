/** OP08-037 Garchu. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, dec, hand, play, V } from './helpers.ts';
import { canPick, choose, M1, mk, RED, trigStep } from './helpers-op08g2.ts';

const ID = 'OP08-037';

describe('OP08-037 Garchu', () => {
  it('[Main] rest 1 of your {Minks} Characters: rest up to 1 of your opponent Characters', () => {
    const g = mk(RED, { hand: [ID], characters: [M1, V.c1] }, { characters: [V.c4] });
    play(g, ID);
    accept(g);
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(true); // the only {Minks} is the cost
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
  });

  it('the cost may be declined: nothing is rested', () => {
    const g = mk(RED, { hand: [ID], characters: [M1] }, { characters: [V.c4] });
    play(g, ID);
    decline(g);
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });

  it('with no active {Minks} Character the effect cannot be used (a non-{Minks} Character is no cost)', () => {
    const g = mk(RED, { hand: [ID], characters: [V.c1] }, { characters: [V.c4] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('optional');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false); // the cost cannot be paid
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(false);
  });

  it('[Trigger]: draw 1 card', () => {
    const g = trigStep(ID, { deck: [BLUE, V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });
});
