/**
 * OP07-002 Ain (Character, Red, cost 7, 6000, FILM / Neo Navy).
 *
 * Card text (cards/data):
 *   "[On Play] Set the power of up to 1 of your opponent's Characters to 0 during this turn."
 *
 * Rulings: Q4 (a [Counter] +1000 used on a Character whose power is set to 0 makes it 1000 in that
 * battle: later boosts apply on top of the 0).
 */
import { describe, expect, it } from 'vitest';
import { attack, play, passBlock } from '../helpers.ts';
import {
  abilities,
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  myTurn,
  offered,
  RED,
  useCounter,
  VAN,
  BLUE,
} from './kit.ts';
import { endTurn } from './helpers-op07-ind-g1.ts';
import { LEAD, side } from './helpers-op07-ind-g1.ts';

const AIN = 'OP07-002';

function game(opp: Parameters<typeof side>[2] = {}, mine: Parameters<typeof side>[2] = {}) {
  return myTurn(
    side(LEAD.luffy, RED, { hand: [AIN], costArea: { active: 7, rested: 0 }, ...mine }),
    side(LEAD.crocodile, BLUE, {
      characters: [VAN.marco, { card: VAN.sai, rested: true }],
      ...opp,
    }),
  );
}

function playAin(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', AIN));
  if (offered(g, 'p1')) accept(g);
}

describe('OP07-002 Ain: [On Play] set up to 1 opposing Character’s power to 0 this turn', () => {
  it('happy path: Marco (5000) becomes 0 power', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    expect(g.power(marco)).toBe(5000);
    playAin(g);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(0);
  });

  it('only the chosen Character is changed', () => {
    const g = game();
    playAin(g);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.find('p2', 'characters', VAN.sai))).toBe(4000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('only opposing Characters are offered (not the Leader, not my own Characters)', () => {
    const g = game({}, { characters: [VAN.hajrudin] });
    playAin(g);
    expect(choiceCards(g).sort()).toEqual([VAN.marco, VAN.sai].sort());
  });

  it('"up to 1": choosing nobody changes nothing', () => {
    const g = game();
    playAin(g);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('"during this turn": the power is back to 5000 on the opponent’s turn', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    playAin(g);
    choose(g, [marco]);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });

  it('Q4: a rested Character at 0 power attacked by my Leader gets +1000 from a Counter: 1000, not 0', () => {
    const g = game({ hand: [VAN.mohji] });
    const sai = g.find('p2', 'characters', VAN.sai);
    playAin(g);
    choose(g, [sai]);
    expect(g.power(sai)).toBe(0);
    attack(g, g.leader('p1'), sai);
    passBlock(g);
    useCounter(g, g.find('p2', 'hand', VAN.mohji), sai);
    expect(g.power(sai)).toBe(1000);
  });

  it('with no opposing Characters there is nothing to choose and Ain still enters play', () => {
    const g = game({ characters: [] });
    playAin(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([AIN]);
  });

  it('declining an offered optional use (if the engine offers one) leaves power unchanged', () => {
    const g = game();
    play(g, g.find('p1', 'hand', AIN));
    if (offered(g, 'p1')) decline(g);
    // Either the effect is mandatory-with-choice (then choose none) or it was declined: no change.
    if (g.legal().some((a) => a.type === 'done')) chooseNone(g);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('it is an [On Play]: Ain on the field offers no activation', () => {
    const g = game({}, { hand: [], characters: [AIN] });
    expect(abilities(g, g.find('p1', 'characters', AIN))).toEqual([]);
  });
});
