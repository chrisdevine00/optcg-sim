/**
 * OP08-061 Charlotte Oven (Character, Purple, cost 5, 6000, Counter +1000, Big Mom Pirates).
 *
 * Card text: "[When Attacking] DON!! −1 (You may return the specified number of DON!! cards from your
 * field to your DON!! deck.): K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { attack } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  donOf,
  kind,
  LEAD,
  myTurn,
  offered,
  payDon,
  RED,
  side,
} from './kit.ts';
import { BM, charsOf, LD, NO, trashOf } from './helpers-op08-ind-g3.ts';

const OVEN = 'OP08-061';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(LD.katakuri, NO.gordon1, {
      characters: [OVEN],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [NO.sai2, NO.yamakaji3, NO.hajrudin4], ...p2 }),
  );
  attack(g, g.find('p1', 'characters', OVEN), g.leader('p2'));
  return g;
}

describe('OP08-061 Charlotte Oven: [When Attacking] DON!! −1: K.O. up to 1 opposing Character cost <= 3', () => {
  it('happy path: pay DON!! −1 and K.O. a cost-3 Character', () => {
    const g = game();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', NO.yamakaji3)]);
    expect(trashOf(g, 'p2')).toEqual([NO.yamakaji3]);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('cost limit: cost 2 and 3 are offered, the cost-4 Character is not', () => {
    const g = game();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    expect(choiceCards(g).sort()).toEqual([NO.sai2, NO.yamakaji3].sort());
  });

  it('only the opponent’s Characters are offered, not your own cheap ones', () => {
    const g = game({ characters: [OVEN, NO.sai2] });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    expect(choiceCards(g).sort()).toEqual([NO.sai2, NO.yamakaji3].sort());
    expect(charsOf(g, 'p1')).toContain(NO.sai2);
  });

  it('"up to 1": only one Character is K.O.d even with two eligible', () => {
    const g = game();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', NO.sai2)]);
    expect(trashOf(g, 'p2')).toEqual([NO.sai2]);
    expect(charsOf(g, 'p2')).toHaveLength(2);
  });

  it('choosing none K.O.s nothing, but the DON!! −1 was paid', () => {
    const g = game();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(trashOf(g, 'p2')).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('declining the DON!! −1: nothing is returned and nothing is K.O.d', () => {
    const g = game();
    if (offered(g, 'p1')) decline(g);
    expect(donOf(g, 'p1').deck).toBe(7);
    expect(trashOf(g, 'p2')).toEqual([]);
  });

  it('with no DON!! on your field the cost cannot be paid: no K.O.', () => {
    const g = game({ costArea: { active: 0, rested: 0 } });
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    }
    expect(trashOf(g, 'p2')).toEqual([]);
  });

  it('an opposing Character with cost 3 or less is K.O.d, so [On K.O.] cards react (Baron Tamago example is in its own file); the attack continues afterwards', () => {
    const g = game({}, { characters: [BM.tamago] });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', BM.tamago)]);
    expect(trashOf(g, 'p2')).toEqual([BM.tamago]);
    expect(['block', 'counter', 'main', 'choose', 'optional', 'trigger']).toContain(kind(g));
  });
});
