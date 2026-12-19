/**
 * OP05-112 Captain McKinley (Character, Yellow, cost 3, 3000, Counter +1000, [Blocker], type Sky Island).
 *
 * Card text (cards/data):
 *   "[Blocker] [On K.O.] Play up to 1 [Sky Island] type Character card with a cost of 1 from your
 *    hand."
 *
 * Rules: [Blocker] (CR 10-1-1). [On K.O.] fires when it is K.O.'d (in battle or by an effect); "up to
 * 1" allows 0 (CR 8-4-4-1); the played card is a {Sky Island} Character with cost exactly 1 and enters
 * active (no "rested"), paying no cost.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, fill, passBlock } from '../helpers.ts';
import { choose, chooseNone, kind, reachablePickSets, side, theirTurn } from './kit.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const MCK = 'OP05-112';
const PAGAYA = 'OP05-109'; // Yellow, cost 1, Sky Island
const CONIS = 'OP05-104'; // Yellow, cost 1, Sky Island ([On Play] optional cost)

/** p2's Thatch (8000) attacks McKinley (rested, 3000) and K.O.s it. */
function ko(p1: Partial<PlayerSpec> = {}, attackerCard: string = SC.thatch) {
  const g = theirTurn(
    side(SC.crocodile, SC.mohji, {
      characters: [{ card: MCK, rested: true }],
      hand: [PAGAYA, SC.holly, SC.mohji, SC.nero],
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny, { characters: [attackerCard] }),
  );
  attack(g, g.find('p2', 'characters', attackerCard), g.find('p1', 'characters', MCK));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP05-112 Captain McKinley: [Blocker]; [On K.O.] play a cost-1 {Sky Island} Character from hand', () => {
  it('only {Sky Island} Characters with cost 1 are offered (not Holly cost 3, not a cost-1 non-Sky Island)', () => {
    const g = ko();
    expect(kind(g)).toBe('choose');
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sets).toEqual([PAGAYA]);
  });

  it('happy path: Pagaya is played from hand, active, and McKinley is in the trash', () => {
    const g = ko();
    choose(g, [g.find('p1', 'hand', PAGAYA)]);
    const p = g.find('p1', 'characters', PAGAYA);
    expect(g.card(p).rested).toBe(false);
    expect(cards(g, 'p1', 'trash')).toEqual([MCK]);
    expect(sorted(cards(g, 'p1', 'hand'))).toEqual(sorted([SC.holly, SC.mohji, SC.nero]));
  });

  it('two eligible cards: either one can be chosen, but only one is played', () => {
    const g = ko({ hand: [PAGAYA, CONIS, SC.holly] });
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '').sort();
    expect(sets).toEqual(sorted([PAGAYA, CONIS]));
    choose(g, [g.find('p1', 'hand', PAGAYA)]);
    expect(cards(g, 'p1', 'characters')).toEqual([PAGAYA]);
    expect(cards(g, 'p1', 'hand')).toContain(CONIS);
  });

  it('"up to 1": choosing nothing plays nothing', () => {
    const g = ko();
    chooseNone(g);
    expect(cards(g, 'p1', 'characters')).toEqual([]);
    expect(cards(g, 'p1', 'hand')).toContain(PAGAYA);
  });

  it('no eligible card in hand: nothing is played', () => {
    const g = ko({ hand: [SC.holly, SC.mohji] });
    expect(
      kind(g) === 'choose' ? [...reachablePickSets(g, 1)].filter((x) => x !== '') : [],
    ).toEqual([]);
    expect(cards(g, 'p1', 'characters')).toEqual([]);
  });

  it('the played card pays no DON!! (cost area stays empty)', () => {
    const g = ko({ costArea: { active: 0, rested: 0 } });
    choose(g, [g.find('p1', 'hand', PAGAYA)]);
    expect(cards(g, 'p1', 'characters')).toEqual([PAGAYA]);
  });

  it('no [On K.O.] when McKinley survives (a 2000-power attacker, McKinley has 3000)', () => {
    const g = ko({}, 'OP17-050');
    expect(kind(g)).not.toBe('choose');
    expect(cards(g, 'p1', 'characters')).toEqual([MCK]);
  });

  it('[Blocker]: McKinley may block an attack on the Leader', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { characters: [MCK], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny, { characters: [SC.sai] }),
    );
    attack(g, g.find('p2', 'characters', SC.sai), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', MCK)]);
  });

  it("blocking and being K.O.'d still fires [On K.O.]", () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { characters: [MCK], hand: [PAGAYA], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny, { characters: [SC.thatch] }),
    );
    attack(g, g.find('p2', 'characters', SC.thatch), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', MCK) });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', PAGAYA)]);
    expect(cards(g, 'p1', 'characters')).toEqual([PAGAYA]);
  });
});
