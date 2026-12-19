/**
 * OP08-081 Guernica (Character, Black, cost 1, 2000, Counter +1000, Strike, type CP0).
 *
 * Card text: "[When Attacking] You may place 3 cards with a type including "CP" from your trash at
 * the bottom of your deck in any order: K.O. up to 1 of your opponent's Characters with a cost of 0."
 *
 * No printed Character has cost 0, so targets are made by OP08-083 Sheepshead ("[DON!! x1] [Your
 * Turn] Give all of your opponent's Characters −1 cost"): a cost-1 Character becomes cost 0.
 * A cost never reads below 0 (CR 1-3-6-2).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { attack } from '../helpers.ts';
import {
  accept,
  activate,
  choiceCards,
  choose,
  chooseNone,
  decline,
  kind,
  LEAD,
  myTurn,
  offered,
  payWith,
  RED,
  side,
} from './kit.ts';
import { CP, deckOf, LD, NO, settleOrder, trashOf } from './helpers-op08-ind-g3.ts';

const GUE = 'OP08-081';
const SHEEP = 'OP08-083';

function game(p1: Partial<PlayerSpec> = {}, sheep = true) {
  const g = myTurn(
    side(LD.blackLuffy, NO.sterry2, {
      characters: sheep ? [GUE, { card: SHEEP, don: 1 }] : [GUE],
      trash: [CP.kumadori, CP.nero, CP.jerry, NO.sai2],
      deck: [NO.hajrudin4, NO.yamakaji3, NO.tbone3],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [NO.mohji1, NO.sunny1, NO.sai2, NO.yamakaji3] }),
  );
  attack(g, g.find('p1', 'characters', GUE), g.leader('p2'));
  return g;
}

/** Say yes and place the three CP cards. */
function pay(g: ReturnType<typeof game>) {
  if (offered(g, 'p1')) accept(g);
  payWith(g, [
    g.find('p1', 'trash', CP.kumadori),
    g.find('p1', 'trash', CP.nero),
    g.find('p1', 'trash', CP.jerry),
  ]);
  settleOrder(g);
}

describe('OP08-081 Guernica: [When Attacking] place 3 CP cards from trash at the deck bottom: K.O. a cost-0 Character', () => {
  it('happy path: three CP cards go to the deck bottom and a cost-0 Character is K.O.d', () => {
    const g = game();
    pay(g);
    expect(choiceCards(g).sort()).toEqual([NO.mohji1, NO.sunny1].sort());
    choose(g, [g.find('p2', 'characters', NO.mohji1)]);
    expect(trashOf(g, 'p2')).toEqual([NO.mohji1]);
    expect(deckOf(g).slice(0, 3)).toEqual([NO.hajrudin4, NO.yamakaji3, NO.tbone3]);
    expect(deckOf(g).slice(3).sort()).toEqual([CP.jerry, CP.kumadori, CP.nero].sort());
    expect(trashOf(g)).toEqual([NO.sai2]);
  });

  it('only a cost-0 Character is a target: the cost-1 (after −1) and cost-2 Characters are not', () => {
    const g = game();
    pay(g);
    expect(choiceCards(g)).not.toContain(NO.sai2);
    expect(choiceCards(g)).not.toContain(NO.yamakaji3);
  });

  it('with no cost-0 Character the cost may still be paid but there is nothing to K.O.', () => {
    const g = game({}, false);
    pay(g);
    expect(choiceCards(g)).toEqual([]);
    expect(trashOf(g, 'p2')).toEqual([]);
  });

  it('"up to 1": only one cost-0 Character is K.O.d', () => {
    const g = game();
    pay(g);
    choose(g, [g.find('p2', 'characters', NO.sunny1)]);
    expect(trashOf(g, 'p2')).toEqual([NO.sunny1]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('choosing none K.O.s nothing, but the three cards were placed', () => {
    const g = game();
    pay(g);
    chooseNone(g);
    expect(trashOf(g, 'p2')).toEqual([]);
    expect(deckOf(g)).toHaveLength(6);
  });

  it('"you may": declining leaves the trash and deck untouched and K.O.s nothing', () => {
    const g = game();
    if (offered(g, 'p1')) decline(g);
    expect(trashOf(g)).toHaveLength(4);
    expect(deckOf(g)).toHaveLength(3);
    expect(trashOf(g, 'p2')).toEqual([]);
  });

  it('it needs 3 CP cards: with only 2 in the trash the cost cannot be paid', () => {
    const g = game({ trash: [CP.kumadori, CP.nero, NO.sai2, NO.hajrudin4] });
    if (offered(g, 'p1'))
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    expect(trashOf(g, 'p2')).toEqual([]);
    expect(deckOf(g)).toHaveLength(3);
  });

  it('"type includes CP": CP9, CP6 and CP0 cards all count, and non-CP cards in the trash are not offered', () => {
    const g = game({ trash: [CP.kumadori, CP.maha, CP.jerry, NO.sai2, NO.sterry2] });
    if (offered(g, 'p1')) accept(g);
    payWith(g, [
      g.find('p1', 'trash', CP.kumadori),
      g.find('p1', 'trash', CP.maha),
      g.find('p1', 'trash', CP.jerry),
    ]);
    settleOrder(g);
    expect(kind(g)).toBe('choose');
    expect(trashOf(g).sort()).toEqual([NO.sai2, NO.sterry2].sort());
  });

  it('a cost made 0 by another effect (Sasaki −2 on a cost-2 Character) makes it a target too', () => {
    const g = myTurn(
      side(LD.blackLuffy, NO.sterry2, {
        characters: [GUE, 'OP08-082'],
        trash: [CP.kumadori, CP.nero, CP.jerry],
        costArea: { active: 2, rested: 0 },
      }),
      side(LEAD.luffy, RED, { characters: [NO.sai2, NO.yamakaji3] }),
    );
    activate(g, g.find('p1', 'characters', 'OP08-082'));
    choose(g, [g.find('p2', 'characters', NO.sai2)]);
    attack(g, g.find('p1', 'characters', GUE), g.leader('p2'));
    pay(g);
    expect(choiceCards(g)).toEqual([NO.sai2]);
  });
});
