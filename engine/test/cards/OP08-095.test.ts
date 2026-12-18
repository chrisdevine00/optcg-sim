/** OP08-095 Iron Body Fang Flash. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import { canPick, mk, triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-095';
const trashOf = (n: number) => Array.from({ length: n }, () => V.c1);

describe('OP08-095 Iron Body Fang Flash', () => {
  it('[Main]: with 10 or more cards in the trash, up to 1 Character gains +2000 until the end of your opponent\'s next turn', () => {
    const g = mk({ hand: [ID], characters: [V.c3], trash: trashOf(9) });
    const c = g.find('p1', 'characters', V.c3);
    play(g, ID); // the Event itself reaches the trash first: 10 cards
    pick(g, [c]);
    expect(g.power(c)).toBe(7000);
    g.act({ type: 'endTurn' });
    expect(g.power(c)).toBe(7000);
    g.act({ type: 'endTurn' });
    expect(g.power(c)).toBe(5000);
  });

  it('with 8 cards in the trash (9 with the Event) nothing happens', () => {
    const g = mk({ hand: [ID], characters: [V.c3], trash: trashOf(8) });
    play(g, ID);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('only Characters (not the Leader) can be chosen; "up to 1" may be declined', () => {
    const g = mk({ hand: [ID], characters: [V.c3], trash: trashOf(10) });
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    none(g);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('[Trigger]: up to 1 of your Leader or Character cards gains +2000 power during this turn (no trash condition)', () => {
    const g = triggerGame(ID, { characters: [V.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
