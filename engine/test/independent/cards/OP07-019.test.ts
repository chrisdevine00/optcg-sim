/**
 * OP07-019 Jewelry Bonney (Leader, Green, 5000, 5 Life, Bonney Pirates / Supernovas).
 *
 * Card text (cards/data):
 *   "[On Your Opponent's Attack] [Once Per Turn] (1) (You may rest the specified number of DON!!
 *    cards in your cost area.): Rest up to 1 of your opponent's Leader or Character cards."
 *
 * Rulings: Q8 (the first attack may be skipped and the effect used on the second attack: the
 * once-per-turn limit counts uses, not attacks).
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock } from '../helpers.ts';
import {
  accept,
  chooseNone,
  choiceCards,
  decline,
  choose,
  donOf,
  offered,
  payDon,
  RED,
  myTurn,
  theirTurn,
  VAN,
} from './kit.ts';
import { LEAD, side } from './helpers-op07-ind-g1.ts';

const BONNEY = 'OP07-019';

function game(active = 3) {
  return theirTurn(
    side(BONNEY, RED, { costArea: { active, rested: 0 } }),
    side(LEAD.luffy, RED, { characters: [VAN.marco, VAN.sai] }),
  );
}

describe('OP07-019 Jewelry Bonney: [On Your Opponent’s Attack] [Once Per Turn] (1): rest up to 1 opposing Leader or Character', () => {
  it('happy path: a Character that is not attacking is rested, 1 DON!! is rested to pay', () => {
    const g = game();
    const sai = g.find('p2', 'characters', VAN.sai);
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    expect(g.card(sai).rested).toBe(false);
    choose(g, [sai]);
    expect(g.card(sai).rested).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
  });

  it('the Leader is a legal target as well as Characters; own cards are not offered', () => {
    const g = game();
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g).sort()).toEqual([LEAD.luffy, VAN.marco, VAN.sai].sort());
  });

  it('resting the opponent’s Leader works while a Character attacks', () => {
    const g = game();
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    accept(g);
    payDon(g, 1);
    expect(g.card(g.leader('p2')).rested).toBe(false);
    choose(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).rested).toBe(true);
  });

  it('"up to 1": choosing nothing rests nothing', () => {
    const g = game();
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).rested).toBe(false);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it('[Once Per Turn]: it is not offered again on the opponent’s second attack', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    const sai = g.find('p2', 'characters', VAN.sai);
    attack(g, marco, g.leader('p1'));
    accept(g);
    payDon(g, 1);
    choose(g, [marco]);
    passBlock(g);
    g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    attack(g, sai, g.leader('p1'));
    expect(offered(g, 'p1')).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
  });

  it('Q8: declining on the first attack keeps the use for the second attack', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    const sai = g.find('p2', 'characters', VAN.sai);
    attack(g, marco, g.leader('p1'));
    decline(g);
    passBlock(g);
    g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    attack(g, sai, g.leader('p1'));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    choose(g, [sai]);
    expect(g.card(sai).rested).toBe(true);
  });

  it('cost (1): with no active DON!! to rest the effect is not offered', () => {
    const g = game(0);
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(false);
  });

  it('only on the opponent’s attack: when p1 itself attacks, nothing is offered to p1', () => {
    const g = myTurn(
      side(BONNEY, RED, { costArea: { active: 3, rested: 0 } }),
      side(LEAD.luffy, RED, { characters: [{ card: VAN.sai, rested: true }] }),
    );
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });
});
