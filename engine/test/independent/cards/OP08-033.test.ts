/**
 * OP08-033 Roddy (Character, Green, cost 1, 2000, Counter +1000, {Minks}, Slash).
 *
 * Card text: "[On Play] If your Leader has the [Minks] type and your opponent has 7 or more rested cards,
 * K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less."
 *
 * Rules: "rested cards" are every rested card of the opponent in play: Leader, Characters, Stage and
 * DON!! cards; both conditions are checked on resolution (CR 8-3-3); cost limit 2 inclusive; only rested
 * Characters; "up to 1" may pick none (CR 8-4-4-1).
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  F,
  LD,
  choiceCards,
  choose,
  chooseNone,
  kind,
  myTurn,
  playCard,
  side,
  trash,
} from './helpers-op08-ind-g2.ts';
import type { PlayerSpec } from '@optcg/engine';

const RODDY = 'OP08-033';

function game(
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.minks,
  p1: Partial<PlayerSpec> = {},
) {
  const g = myTurn(
    side(leader, F.green, { hand: [RODDY], costArea: { active: 10, rested: 0 }, ...p1 }),
    side(LD.luffy, F.red, {
      characters: [
        { card: CH.sunny, rested: true },
        { card: CH.sai, rested: true },
        { card: CH.marco, rested: true },
        CH.komachiyo,
      ],
      costArea: { active: 0, rested: 7 },
      ...p2,
    }),
  );
  playCard(g, RODDY);
  return g;
}
const gone = (g: ReturnType<typeof game>, c: string) =>
  !g.zone('p2', 'characters').some((x) => x.card === c);

describe('OP08-033 Roddy: [On Play] Minks Leader, opponent has 7+ rested cards: K.O. up to 1 rested Character cost <=2', () => {
  it("happy path: with 7+ rested cards the chosen rested Character is K.O.'d", () => {
    const g = game(); // 7 rested DON!! + 3 rested Characters
    choose(g, [g.find('p2', 'characters', CH.sai)]);
    expect(gone(g, CH.sai)).toBe(true);
    expect(trash(g, 'p2')).toEqual([CH.sai]);
    expect(gone(g, CH.sunny)).toBe(false);
  });

  it('candidates: rested cost <=2 only (rested cost 3 and the active cost-1 Character are not offered)', () => {
    const g = game();
    expect(choiceCards(g)).toEqual([CH.sunny, CH.sai].sort());
  });

  it("a Leader without the {Minks} type: nothing is asked, nobody is K.O.'d", () => {
    const g = game({}, LD.kid);
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('only 6 rested cards: nothing is asked (3 rested Characters + 3 rested DON!!)', () => {
    const g = game({ costArea: { active: 4, rested: 3 } });
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('rested Characters count toward the 7: 6 rested DON!! + 1 rested Character is enough', () => {
    const g = game({
      characters: [{ card: CH.sunny, rested: true }],
      costArea: { active: 4, rested: 6 },
    });
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', CH.sunny)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('active cards do not count: 6 rested DON!! with many active Characters is still 6', () => {
    const g = game({
      characters: [CH.sunny, CH.sai, CH.marco, CH.hajrudin],
      costArea: { active: 4, rested: 6 },
    });
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('"up to 1": may K.O. nothing; and a second Character can never be K.O.\'d', () => {
    const g = game();
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
    const h = game();
    choose(h, [h.find('p2', 'characters', CH.sunny)]);
    expect(h.zone('p2', 'characters')).toHaveLength(3);
  });

  it("only the opponent's rested cards count: our own rested cards do not", () => {
    const g = game({ costArea: { active: 4, rested: 3 } }, LD.minks, {
      characters: [
        { card: CH.sunny, rested: true },
        { card: CH.sai, rested: true },
      ],
      costArea: { active: 3, rested: 7 },
    });
    expect(kind(g)).toBe('main');
  });

  it('a rested opposing Leader counts as a rested card: Leader + 3 rested Characters + 3 rested DON!! = 7', () => {
    const g = myTurn(
      side(LD.minks, F.green, { hand: [RODDY], costArea: { active: 10, rested: 0 } }),
      side({ card: LD.luffy, rested: true } as unknown as string, F.red, {
        characters: [
          { card: CH.sunny, rested: true },
          { card: CH.sai, rested: true },
          { card: CH.marco, rested: true },
        ],
        costArea: { active: 4, rested: 3 },
      }),
    );
    playCard(g, RODDY);
    expect(kind(g)).toBe('choose');
  });
});
