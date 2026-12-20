/** ST02-005 Killer. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play, V } from './helpers.ts';
import { canPick, cardsOf, start, trigGame } from './helpers-a10g4.ts';

const ID = 'ST02-005';
const main = (oppChars: { card: string; rested?: boolean }[]) =>
  start({ hand: [ID] }, { characters: oppChars });

describe('ST02-005 Killer', () => {
  it("[On Play]: K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less (boundary)", () => {
    const g = main([{ card: V.c3, rested: true }, { card: V.c4, rested: true }, { card: V.c1 }]);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // cost 3
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false); // active
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(cardsOf(g, 'p2', 'characters')).toEqual([V.c4, V.c1]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = main([{ card: V.c1, rested: true }]);
    play(g, ID);
    none(g);
    expect(cardsOf(g, 'p2', 'characters')).toEqual([V.c1]);
  });

  it('must not fire on active Characters: nothing is asked', () => {
    const g = main([{ card: V.c1 }]);
    play(g, ID);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(cardsOf(g, 'p2', 'characters')).toEqual([V.c1]);
  });

  it('[Trigger]: play this card (and its [On Play] then fires)', () => {
    const g = trigGame(ID, {}, [{ card: V.c1, rested: true }]);
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p1', 'characters')).toEqual([ID]);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(cardsOf(g, 'p2', 'characters')).toEqual([V.c7]);
  });
});
