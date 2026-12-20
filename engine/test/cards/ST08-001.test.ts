/** ST08-001 Monkey.D.Luffy (Leader). QA-ST08 Q1. */
import { describe, expect, it } from 'vitest';
import { dec, don, game, koBy, PLAIN_BLUE, pick, play, V } from './helpers-st0109g5.ts';

const ID = 'ST08-001';
const SHANKS = 'ST08-005'; // [On Play] trash 1 card: K.O. all Characters with a cost of 1 or less
const start = (p1: object = {}, p2: object = {}, extra: object = {}) =>
  game(
    { leader: ID, costArea: { active: 5, rested: 3 }, ...p1 },
    { leader: PLAIN_BLUE, characters: [V.c1], ...p2 },
    extra,
  );
/** K.O. `card` of `who` by p1's effect and take the DON!! when offered ("up to 1": the Leader). */
const ko = (
  g: ReturnType<typeof start>,
  who: 'p1' | 'p2',
  card: string,
  by: 'p1' | 'p2' = 'p1',
) => {
  koBy(g, who, card, by);
  if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
};
const given = (g: ReturnType<typeof start>) => g.card(g.leader('p1')).don;

describe('ST08-001 Monkey.D.Luffy', () => {
  it("[Your Turn] when an opponent's Character is K.O.'d, gives 1 rested DON!! to this Leader", () => {
    const g = start();
    ko(g, 'p2', V.c1);
    expect(given(g)).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 2 });
    expect(dec(g)?.kind).toBe('main');
  });

  it("also when your own Character is K.O.'d", () => {
    const g = start({ characters: [V.c2] });
    ko(g, 'p1', V.c2);
    expect(given(g)).toBe(1);
  });

  it('there is no [Once Per Turn]: each K.O. gives a DON!!', () => {
    const g = start({ characters: [V.c2] }, { characters: [V.c1, V.c3] });
    ko(g, 'p2', V.c1);
    ko(g, 'p2', V.c3);
    ko(g, 'p1', V.c2);
    expect(given(g)).toBe(3);
  });

  it("Q1: two Characters K.O.'d at the same time give two DON!!", () => {
    const g = start(
      { hand: [SHANKS, V.c5], costArea: { active: 9, rested: 1 } },
      { characters: [V.c1, V.c1] },
    );
    play(g, SHANKS);
    g.act({ type: 'optional', accept: true });
    pick(g, [g.find('p1', 'hand', V.c5)]);
    pick(g, [g.leader('p1')]);
    pick(g, [g.leader('p1')]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(given(g)).toBe(2);
  });

  it('only gives a DON!! that is rested: with none rested nothing is given', () => {
    const g = start({ costArea: { active: 8, rested: 0 } });
    koBy(g, 'p2', V.c1, 'p1');
    expect(given(g)).toBe(0);
    expect(dec(g)?.kind).toBe('main');
  });

  it("does not trigger on the opponent's turn", () => {
    const g = start(
      { characters: [V.c2] },
      { characters: [V.c1] },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', V.c2, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(given(g)).toBe(0);
  });
});
