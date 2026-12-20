/** ST01-015 Gum-Gum Jet Pistol. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play, trash, V } from './helpers.ts';
import { buff } from './helpers-op11g1.ts';
import { canPick, cardsOf, start, trigGame } from './helpers-a10g4.ts';

const ID = 'ST01-015';
const main = (oppChars: string[]) =>
  start({ hand: [ID], characters: [V.c3] }, { characters: oppChars });

describe('ST01-015 Gum-Gum Jet Pistol', () => {
  it("[Main]: K.O. up to 1 of your opponent's Characters with 6000 power or less (boundary)", () => {
    const g = main([V.c4, V.c5]);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // 6000
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // 7000
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // your own
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(cardsOf(g, 'p2', 'characters')).toEqual([V.c5]);
    expect(trash(g, 'p2')).toEqual([V.c4]);
  });

  it('Q11: reads current power: a Character raised above 6000 cannot be chosen', () => {
    const g = main([V.c3, V.c5]);
    buff(g, g.find('p2', 'characters', V.c3), 3000, 'p2');
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
  });

  it('"up to 1": may K.O. nothing; with no eligible Character nothing is asked', () => {
    const g = main([V.c4]);
    play(g, ID);
    none(g);
    expect(cardsOf(g, 'p2', 'characters')).toEqual([V.c4]);
    const h = main([V.c5, V.c6]);
    play(h, ID);
    expect(dec(h)?.kind).not.toBe('choose');
    expect(cardsOf(h, 'p2', 'characters')).toEqual([V.c5, V.c6]);
  });

  it("[Trigger]: activate this card's [Main] effect", () => {
    const g = trigGame(ID, {}, [V.c4]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(cardsOf(g, 'p2', 'characters')).toEqual([V.c7]);
  });
});
