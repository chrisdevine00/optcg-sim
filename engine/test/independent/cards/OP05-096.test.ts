/**
 * OP05-096 I Bid 500 Million!! (Event, Black, cost 3, type Celestial Dragons).
 *
 * Card text (cards/data):
 *   "[Main] Choose one:
 *      - K.O. up to 1 of your opponent's Characters with a cost of 1 or less.
 *      - Return up to 1 of your opponent's Characters with a cost of 1 or less to the owner's hand.
 *      - Place up to 1 of your opponent's Characters with a cost of 1 or less at the top or bottom of
 *        their Life cards face-up. Then, if you have a [Celestial Dragons] type Character, draw 1 card."
 *   "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 6 or less, or return it to
 *    the owner's hand."
 *
 * Rules: the mode is chosen as the effect starts; each mode's target is "up to 1" (CR 8-4-4-1). The
 * draw belongs to the third mode (it is the "Then" of that bullet). A Character placed in Life is
 * face-up (CR 3-10-2-1) and adds a Life card to its owner.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock } from '../helpers.ts';
import {
  branch,
  choose,
  chooseNone,
  kind,
  myTurn,
  reachablePickSets,
  side,
  theirTurn,
} from './kit.ts';
import { cards, optionIds, pickOpt, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const BID = 'OP05-096';

function cast(p1: Partial<PlayerSpec> = {}, p2Chars: string[] = [SC.komille, SC.sai]) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [BID],
      costArea: { active: 3, rested: 0 },
      deck: [SC.marco, ...fill(SC.mohji, 5)],
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { characters: p2Chars }),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', BID) });
  return g;
}
/** The mode ids in the order printed. */
const MODE = { ko: '0', bounce: '1', life: '2' } as const;

describe('OP05-096 I Bid 500 Million!!: [Main] choose one (K.O. / return / place in Life), cost 1 or less', () => {
  it('three modes are offered', () => {
    const g = cast();
    expect(kind(g)).toBe('choose');
    expect(optionIds(g)).toHaveLength(3);
  });

  it('mode 1: K.O. a cost-1 Character (a cost-2 Character is not offered)', () => {
    const g = cast();
    pickOpt(g, MODE.ko);
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sets).toEqual([SC.komille]);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    expect(cards(g, 'p2', 'characters')).toEqual([SC.sai]);
    expect(cards(g, 'p2', 'trash')).toEqual([SC.komille]);
  });

  it("mode 2: return a cost-1 Character to its owner's hand", () => {
    const g = cast();
    pickOpt(g, MODE.bounce);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    expect(cards(g, 'p2', 'hand')).toEqual([SC.komille]);
    expect(cards(g, 'p2', 'characters')).toEqual([SC.sai]);
  });

  it("mode 3: place a cost-1 Character on top of the opponent's Life face-up; Life goes up by 1", () => {
    const g = cast();
    const before = g.zone('p2', 'life').length;
    pickOpt(g, MODE.life);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    expect(optionIds(g).sort()).toEqual(['bottom', 'top']);
    pickOpt(g, 'top');
    const life = g.zone('p2', 'life');
    expect(life).toHaveLength(before + 1);
    expect(life[0]!.card).toBe(SC.komille);
    expect(life[0]!.faceUp).toBe(true);
    expect(cards(g, 'p2', 'characters')).toEqual([SC.sai]);
  });

  it("mode 3 bottom: the Character goes under the opponent's Life cards, face-up", () => {
    const g = cast();
    pickOpt(g, MODE.life);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    pickOpt(g, 'bottom');
    const life = g.zone('p2', 'life');
    expect(life[life.length - 1]!.card).toBe(SC.komille);
    expect(life[life.length - 1]!.faceUp).toBe(true);
  });

  it('mode 3 with a {Celestial Dragons} Character on my field: draw 1 card afterwards', () => {
    const g = cast({ characters: [SC.jalmac] });
    pickOpt(g, MODE.life);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    pickOpt(g, 'top');
    expect(cards(g, 'p1', 'hand')).toEqual([SC.marco]);
  });

  it('mode 3 without a {Celestial Dragons} Character: no draw', () => {
    const g = cast({ characters: [SC.sai] });
    pickOpt(g, MODE.life);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    pickOpt(g, 'top');
    expect(cards(g, 'p1', 'hand')).toEqual([]);
  });

  // Settled in the OP-05 engine wave: the script now closes the third bullet with the draw.
  it("mode 1 does not draw even with a {Celestial Dragons} Character (the draw is mode 3's)", () => {
    const g = cast({ characters: [SC.jalmac] });
    pickOpt(g, MODE.ko);
    choose(g, [g.find('p2', 'characters', SC.komille)]);
    expect(cards(g, 'p1', 'hand')).toEqual([]);
  });

  it('"up to 1": choosing no target does nothing', () => {
    const g = cast();
    pickOpt(g, MODE.ko);
    chooseNone(g);
    expect(cards(g, 'p2', 'characters')).toHaveLength(2);
  });
});

describe("OP05-096 [Trigger]: K.O. a cost-6-or-less Character, or return it to the owner's hand", () => {
  function trig(p2Chars: string[]) {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { life: [BID, ...fill(SC.mohji, 3)], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny, { characters: p2Chars }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    return g;
  }
  const outcome = (g: TestGame) =>
    `${cards(g, 'p2', 'characters')}|${cards(g, 'p2', 'trash')}|${cards(g, 'p2', 'hand')}`;

  it('both outcomes are reachable for a cost-6 Character: K.O. (trash) and return (hand)', () => {
    const g = trig([SC.thatch]);
    const seen = new Set<string>();
    const walk = (game: TestGame, depth: number) => {
      if (depth === 0 || kind(game) === 'main' || game.decider !== 'p1') {
        seen.add(outcome(game));
        return;
      }
      for (const a of game.legal()) {
        if (a.type === 'concede') continue;
        const b = branch(game);
        b.act(a);
        walk(b, depth - 1);
      }
    };
    walk(g, 6);
    expect(seen.has(`|${SC.thatch}|`)).toBe(true);
    expect(seen.has(`|${''}|${SC.thatch}`)).toBe(true);
  });

  it('a cost-7 Character is not a legal target (cost 6 or less only)', () => {
    const g = trig([SC.littleOars, SC.thatch]);
    const sets = new Set<string>();
    for (const x of [...reachablePickSets(g, 2)]) sets.add(x);
    expect([...sets].join('|')).not.toContain(SC.littleOars);
  });

  it('the Trigger card goes to the trash after it resolves', () => {
    const g = trig([SC.thatch]);
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const p = g.legal().find((a) => a.type === 'pick' || a.type === 'done');
      if (!p) break;
      g.act(p);
    }
    expect(sorted(cards(g, 'p1', 'trash'))).toContain(BID);
  });
});
