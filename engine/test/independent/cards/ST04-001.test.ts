/**
 * ST04-001 Kaido (Leader, Purple, 5000, 5 Life, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[Activate: Main] [Once Per Turn] DON!! -7: Trash up to 1 of your opponent's Life cards."
 * Official Q&A (ledger Q55): with no opponent Life nothing happens, it is not a win.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  canFinish,
  choices,
  donDeckSize,
  donField,
  hand,
  kind,
  LD,
  payDon,
  pos,
  trash,
  VN,
  act,
  endTurn,
} from './helpers-st0109-ind-g2.ts';
import { result } from '../helpers.ts';

const L = LD.kaido;

/** Activate and pay; if the engine asks which Life card (or whether), answer with the first offer. */
function use(g: ReturnType<typeof pos>) {
  activate(g, g.leader('p1'));
  payDon(g, 7);
  for (let i = 0; i < 4 && kind(g) !== 'main'; i++) {
    const c = choices(g);
    if (kind(g) === 'choose' && c.length) act(g, { type: 'pick', choice: c[0]! });
    else if (kind(g) === 'choose' && canFinish(g)) act(g, { type: 'done' });
    else break;
  }
}

describe('ST04-001 Kaido', () => {
  it('[Activate: Main] is offered with 7 or more DON!! on the field', () => {
    const g = pos({ leader: L }, {});
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
  });

  it('DON!! -7: seven DON!! return to the DON!! deck', () => {
    const g = pos({ leader: L }, {});
    use(g);
    expect(donField(g, 'p1')).toBe(3);
    expect(donDeckSize(g, 'p1')).toBe(7);
  });

  it("trashes 1 of the opponent's Life cards: Life 3 -> 2, the card goes to their trash", () => {
    const g = pos({ leader: L }, { life: [VN.c1, VN.c2, VN.c3] });
    use(g);
    expect(g.life('p2')).toBe(2);
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('only 1 Life card is trashed, never more', () => {
    const g = pos({ leader: L }, { life: [VN.c1, VN.c2, VN.c3, VN.c4, VN.c5] });
    use(g);
    expect(g.life('p2')).toBe(4);
  });

  it('it is not damage: my own Life is untouched and no Life [Trigger] is offered', () => {
    const g = pos({ leader: L }, { life: ['ST02-015', VN.c2, VN.c3] });
    use(g);
    expect(kind(g)).toBe('main');
    expect(g.life('p1')).toBe(3);
  });

  it('(Q55) with no Life cards in the opponent’s area it can be used and nothing happens: no win', () => {
    const g = pos({ leader: L }, { life: [] });
    activate(g, g.leader('p1'));
    payDon(g, 7);
    for (let i = 0; i < 3 && kind(g) === 'choose' && canFinish(g); i++) act(g, { type: 'done' });
    expect(g.life('p2')).toBe(0);
    expect(result(g)).toBeFalsy();
    expect(kind(g)).toBe('main');
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = pos({ leader: L }, { life: [VN.c1, VN.c2, VN.c3] });
    use(g);
    expect(abilities(g, g.leader('p1'))).toHaveLength(0);
    expect(g.life('p2')).toBe(2);
  });

  it('with only 6 DON!! on the field the DON!! -7 cost cannot be paid: not offered', () => {
    const g = pos({ leader: L, costArea: { active: 6, rested: 0 } }, {});
    expect(abilities(g, g.leader('p1'))).toHaveLength(0);
  });

  it('is an [Activate: Main]: not available in the opponent’s turn', () => {
    const g = pos({ leader: L }, {});
    endTurn(g);
    expect(abilities(g, g.leader('p1'))).toHaveLength(0);
  });
});
