/**
 * OP07-026 Jewelry Bonney (Character, Green, cost 5, 6000, Bonney Pirates / Supernovas).
 *
 * Card text (cards/data):
 *   "[On Play] Up to 1 of your opponent's rested Character or DON!! cards will not become active in
 *    your opponent's next Refresh Phase."
 *
 * Rulings: Q10 (an active DON!! of the opponent cannot be chosen), Q11 (a DON!! given to an
 * opponent's Character cannot be chosen).
 */
import { describe, expect, it } from 'vitest';
import { act, decision, play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  kind,
  donOf,
  myTurn,
  RED,
  settleYes,
  VAN,
} from './kit.ts';
import { CARD, endTurn, LEAD, side } from './helpers-op07-ind-g1.ts';
import { L } from '../helpers.ts';

const BONNEY = 'OP07-026';
const GREEN = CARD.alvida;

function game(opp: Parameters<typeof side>[2] = {}, mine: Parameters<typeof side>[2] = {}) {
  return myTurn(
    side(L.greenKid, GREEN, { hand: [BONNEY], costArea: { active: 5, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED, opp),
  );
}

function playBonney(g: ReturnType<typeof game>, which: 'char' | 'don' = 'char') {
  play(g, g.find('p1', 'hand', BONNEY));
  // "Character or DON!!" is a choose-one: 0 = a rested Character, 1 = a rested DON!!.
  if (decision(g)?.purpose === 'mode')
    act(g, { type: 'pick', choice: { option: which === 'char' ? '0' : '1' } });
}

describe('OP07-026 Jewelry Bonney: [On Play] up to 1 opposing rested Character or DON!! will not become active next Refresh Phase', () => {
  it('happy path: a rested Character stays rested through the opponent’s next Refresh Phase', () => {
    const g = game({
      characters: [
        { card: VAN.marco, rested: true },
        { card: VAN.sai, rested: true },
      ],
    });
    const marco = g.find('p2', 'characters', VAN.marco);
    const sai = g.find('p2', 'characters', VAN.sai);
    playBonney(g);
    choose(g, [marco]);
    endTurn(g);
    expect(g.card(marco).rested).toBe(true);
    expect(g.card(sai).rested).toBe(false);
  });

  it('a rested DON!! of the opponent is locked: it stays rested after their Refresh Phase', () => {
    const g = game({ costArea: { active: 0, rested: 3 } });
    playBonney(g, 'don');
    settleYes(g, 'p1');
    endTurn(g);
    // The Refresh Phase makes 2 of the 3 rested DON!! active; the locked one stays rested.
    expect(donOf(g, 'p2').rested).toBe(1);
  });

  it('Q10: with only ACTIVE DON!! on the opponent’s field there is no legal DON!! target (nothing is asked)', () => {
    const g = game({ costArea: { active: 3, rested: 0 } });
    playBonney(g, 'don');
    expect(kind(g)).toBe('main');
    endTurn(g);
    expect(donOf(g, 'p2').rested).toBe(0);
  });

  it('Q10: an active DON!! is never locked: with 2 active and 1 rested DON!!, exactly the rested one stays rested', () => {
    const g = game({ costArea: { active: 2, rested: 1 } });
    playBonney(g, 'don');
    settleYes(g, 'p1');
    endTurn(g);
    expect(donOf(g, 'p2').rested).toBe(1);
  });

  it('Q11: a DON!! given to an opponent’s Character cannot be chosen (no target: nothing is asked)', () => {
    const g = game({
      characters: [{ card: VAN.marco, don: 2, rested: true }],
      costArea: { active: 0, rested: 0 },
    });
    playBonney(g, 'don');
    expect(kind(g)).toBe('main');
  });

  it('only RESTED Characters are offered: an active Character is not', () => {
    const g = game({ characters: [VAN.marco, { card: VAN.sai, rested: true }] });
    playBonney(g);
    expect(choiceCards(g)).toEqual([VAN.sai]);
  });

  it('my own rested Characters are not offered', () => {
    const g = game(
      { characters: [{ card: VAN.sai, rested: true }] },
      { characters: [{ card: VAN.hajrudin, rested: true }] },
    );
    playBonney(g);
    expect(choiceCards(g)).toEqual([VAN.sai]);
  });

  it('"up to 1": choosing nothing locks nothing', () => {
    const g = game({ characters: [{ card: VAN.marco, rested: true }] });
    const marco = g.find('p2', 'characters', VAN.marco);
    playBonney(g);
    chooseNone(g);
    endTurn(g);
    expect(g.card(marco).rested).toBe(false);
  });

  it('it lasts one Refresh Phase only: the Character refreshes the turn after', () => {
    const g = game({ characters: [{ card: VAN.marco, rested: true }] });
    const marco = g.find('p2', 'characters', VAN.marco);
    playBonney(g);
    choose(g, [marco]);
    endTurn(g);
    expect(g.card(marco).rested).toBe(true);
    endTurn(g);
    endTurn(g);
    expect(g.card(marco).rested).toBe(false);
  });
});
