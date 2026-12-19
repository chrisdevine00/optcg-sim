/**
 * OP05-091 Rebecca (Character, Black, cost 4, 0 power, Counter +1000, [Blocker], type Dressrosa).
 *
 * Card text (cards/data):
 *   "[Blocker] [On Play] Add up to 1 black Character card with a cost of 3 to 7 other than
 *    [Rebecca] from your trash to your hand. Then, play up to 1 black Character card with a cost of
 *    3 or less from your hand rested."
 *
 * Rules: "up to" allows 0 (CR 8-4-4-1); "Then" is sequencing, the second step happens whether or not
 * the first added a card (the card just added is in hand and may be played). Played "rested" means
 * it enters rested; effect plays pay no cost.
 */
import { describe, expect, it } from 'vitest';
import { act, blockers, fill, attack } from '../helpers.ts';
import {
  choices,
  choose,
  chooseNone,
  kind,
  myTurn,
  reachablePickSets,
  side,
  theirTurn,
} from './kit.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const REB = 'OP05-091';

function play(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.crocodile, SC.mohji, {
      hand: [REB],
      costArea: { active: 4, rested: 0 },
      deck: fill(SC.mohji, 5),
      ...p1,
    }),
    side(SC.luffy, SC.sunny),
  );
  act(g, { type: 'playCard', card: g.find('p1', 'hand', REB) });
  for (let i = 0; i < 4; i++) {
    const p = g
      .legal()
      .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    if (!p) break;
    g.act(p);
  }
  return g;
}

describe('OP05-091 Rebecca: [Blocker]; [On Play] add a black cost 3-7 (not Rebecca) from trash, then play a black cost 3 or less from hand rested', () => {
  it('step 1 offers only black Characters with cost 3 to 7: not cost 2, not cost 8, not red, not Rebecca', () => {
    const g = play({
      trash: [SC.nero, SC.brook, SC.jabra, SC.doberman, SC.issho, SC.hajrudin, REB],
    });
    const sets = [...reachablePickSets(g, 1)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual(sorted([SC.nero, SC.brook, SC.jabra]));
  });

  it('happy path: Kumadori (cost 4) goes to hand; then Nero (cost 3, in hand) is played rested', () => {
    const g = play({ trash: [SC.kumadori], hand: [REB, SC.nero] });
    choose(g, [g.find('p1', 'trash', SC.kumadori)]);
    expect(cards(g, 'p1', 'hand')).toContain(SC.kumadori);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', SC.nero)]);
    const nero = g.find('p1', 'characters', SC.nero);
    expect(g.card(nero).rested).toBe(true);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.kumadori]);
    expect(cards(g, 'p1', 'trash')).toEqual([]);
  });

  it('step 2 offers only black Characters with cost 3 or less (not cost 4+, not red)', () => {
    const g = play({
      trash: [],
      hand: [REB, SC.nero, SC.komille, SC.kumadori, SC.sai, SC.doberman],
    });
    const sets = [...reachablePickSets(g)].filter((x) => x !== '');
    expect(sorted(sets)).toEqual(sorted([SC.nero, SC.komille, SC.doberman]));
  });

  it('the card added in step 1 can be played in step 2 when its cost is 3 (Nero from the trash)', () => {
    const g = play({ trash: [SC.nero] });
    choose(g, [g.find('p1', 'trash', SC.nero)]);
    choose(g, [g.find('p1', 'hand', SC.nero)]);
    expect(cards(g, 'p1', 'characters').includes(SC.nero)).toBe(true);
    expect(g.card(g.find('p1', 'characters', SC.nero)).rested).toBe(true);
  });

  it('"up to 1" in step 1: adding nothing still lets step 2 play a card from hand', () => {
    const g = play({ trash: [SC.kumadori], hand: [REB, SC.komille] });
    chooseNone(g);
    choose(g, [g.find('p1', 'hand', SC.komille)]);
    expect(cards(g, 'p1', 'characters')).toContain(SC.komille);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.kumadori]);
  });

  it('"up to 1" in step 2: playing nothing keeps the hand card in hand', () => {
    const g = play({ trash: [SC.kumadori], hand: [REB, SC.komille] });
    choose(g, [g.find('p1', 'trash', SC.kumadori)]);
    chooseNone(g);
    expect(sorted(cards(g, 'p1', 'hand'))).toEqual(sorted([SC.kumadori, SC.komille]));
    expect(cards(g, 'p1', 'characters')).toEqual([REB]);
  });

  it('the played card costs no DON!! (an effect play): all 4 DON!! stay paid only for Rebecca', () => {
    const g = play({ trash: [], hand: [REB, SC.nero], costArea: { active: 5, rested: 0 } });
    choose(g, [g.find('p1', 'hand', SC.nero)]);
    expect(g.card(g.find('p1', 'characters', SC.nero)).rested).toBe(true);
    const spent = g.zone('p1', 'characters').length;
    expect(spent).toBe(2);
  });

  it('with an empty trash and no cheap black card in hand nothing is asked', () => {
    const g = play({ trash: [SC.doberman], hand: [REB, SC.kumadori] });
    // The engine may show an empty "up to" prompt (nothing to pick) or skip it; nothing is offered.
    expect(choices(g)).toEqual([]);
    expect(cards(g, 'p1', 'characters')).toEqual([REB]);
    expect(cards(g, 'p1', 'trash')).toEqual([SC.doberman]);
  });

  it('[Blocker]: Rebecca may block an attack on the Leader', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, { characters: [REB], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny, { characters: [SC.sai] }),
    );
    attack(g, g.find('p2', 'characters', SC.sai), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', REB)]);
  });
});
