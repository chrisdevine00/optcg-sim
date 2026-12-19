/** ST05-005 Carina. QA-ST05 Q2. */
import { describe, expect, it } from 'vitest';
import { canUse, don, FILM1, hand, mk, pick, trash, use, V, canPick } from './helpers-st0109g3.ts';

const ID = 'ST05-005';
const start = (mine = 3, theirs = 5, handCards: string[] = [FILM1, V.c1]) =>
  mk(
    { characters: [ID], hand: handCards, costArea: { active: mine, rested: 0 } },
    { costArea: { active: theirs, rested: 0 } },
  );
const carina = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('ST05-005 Carina', () => {
  it('[Activate: Main] rest this, trash 1 {FILM} card: with fewer DON!! than the opponent, adds 2 DON!! rested', () => {
    const g = start();
    use(g, carina(g), 'activate');
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'hand', FILM1)]);
    expect(g.card(carina(g)).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([FILM1]);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2, deck: 5 });
  });

  it('QA Q2: with 1 card in the DON!! deck it adds that 1', () => {
    const g = start(9, 10);
    use(g, carina(g), 'activate');
    pick(g, [g.find('p1', 'hand', FILM1)]);
    expect(don(g, 'p1')).toMatchObject({ rested: 1, deck: 0 });
  });

  it('with as many DON!! as the opponent the cost is paid but nothing is added', () => {
    const g = start(5, 5);
    use(g, carina(g), 'activate');
    pick(g, [g.find('p1', 'hand', FILM1)]);
    expect(trash(g, 'p1')).toEqual([FILM1]);
    expect(don(g, 'p1')).toMatchObject({ rested: 0, deck: 5 });
  });

  it('[Once Per Turn]: not twice; and not without a {FILM} card in hand', () => {
    const g = start();
    expect(canUse(g, carina(g), 'activate')).toBe(true);
    const h = start(3, 5, [V.c1]);
    expect(canUse(h, carina(h), 'activate')).toBe(false);
    use(g, carina(g), 'activate');
    pick(g, [g.find('p1', 'hand', FILM1)]);
    expect(canUse(g, carina(g), 'activate')).toBe(false);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
