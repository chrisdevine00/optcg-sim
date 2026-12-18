/**
 * OP08-070 Baron Tamago (Character, Purple, cost 3, 4000, Counter +1000, Strike, Big Mom Pirates).
 *
 * Card text: "[Blocker] [On K.O.] DON!! −1 (You may return the specified number of DON!! cards from
 * your field to your DON!! deck.): Play up to 1 [Viscount Hiyoko] with a cost of 5 or less from your
 * hand."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { attack, blockers } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  donOf,
  LEAD,
  offered,
  payDon,
  RED,
  side,
  theirTurn,
} from './kit.ts';
import { BM, charsOf, handOf, LD, NO, strikeBlocked, WB } from './helpers-op08-ind-g3.ts';

const TAM = BM.tamago;

function game(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(LD.kaido, NO.gordon1, {
      characters: [TAM],
      hand: [BM.hiyoko, BM.niwatori],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
  );
  return g;
}
const thatch = (g: ReturnType<typeof game>) => g.find('p2', 'characters', WB.thatch6);
const tam = (g: ReturnType<typeof game>) => g.find('p1', 'characters', TAM);

/** Tamago blocks Thatch and is K.O.d. */
function koTamago(p1: Partial<PlayerSpec> = {}) {
  const g = game(p1);
  strikeBlocked(g, thatch(g), g.leader('p1'), tam(g));
  return g;
}

describe('OP08-070 Baron Tamago: [Blocker]; [On K.O.] DON!! −1: play a [Viscount Hiyoko] cost <= 5 from hand', () => {
  it('[Blocker]: it can be declared as the blocker', () => {
    const g = game();
    attack(g, thatch(g), g.leader('p1'));
    expect(blockers(g)).toEqual([tam(g)]);
  });

  it('happy path: K.O.d, pay DON!! −1, [Viscount Hiyoko] (cost 5) is played from the hand', () => {
    const g = koTamago();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', BM.hiyoko)]);
    expect(charsOf(g)).toEqual([BM.hiyoko]);
    expect(handOf(g)).toEqual([BM.niwatori]);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('only [Viscount Hiyoko] is offered: another Big Mom Pirates card (Count Niwatori, cost 6) is not', () => {
    const g = koTamago();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    expect(choiceCards(g)).toEqual([BM.hiyoko]);
  });

  it('"up to 1": with two Hiyokos in hand only one is played', () => {
    const g = koTamago({ hand: [BM.hiyoko, BM.hiyoko] });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', BM.hiyoko, 0)]);
    expect(charsOf(g)).toEqual([BM.hiyoko]);
    expect(handOf(g)).toEqual([BM.hiyoko]);
  });

  it('choosing none: the DON!! −1 is paid, nothing is played', () => {
    const g = koTamago();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(charsOf(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('the DON!! −1 may be declined: nothing is returned, nothing is played', () => {
    const g = koTamago();
    if (offered(g, 'p1')) decline(g);
    expect(donOf(g, 'p1').deck).toBe(7);
    expect(charsOf(g)).toEqual([]);
  });

  it('the Hiyoko is played without paying its cost of 5 (no DON!! rested)', () => {
    const g = koTamago({ costArea: { active: 3, rested: 0 } });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', BM.hiyoko)]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });

  it('with no DON!! on the field the cost cannot be paid: no Hiyoko', () => {
    const g = koTamago({ costArea: { active: 0, rested: 0 } });
    if (offered(g, 'p1')) {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    }
    expect(charsOf(g)).toEqual([]);
  });
});
