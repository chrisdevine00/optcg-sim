/** P-104 Shanks. */
import { describe, expect, it } from 'vitest';
import { accept, payDon, pick, V } from './helpers.ts';
import { withAbilities } from '../../src/testing.ts';
import type { Ability } from '@optcg/cards';
import { endTurn, koBy, mk } from './helpers-prestg2.ts';

const ID = 'P-104';
const ten = { active: 10, rested: 0 };
const five = { active: 5, rested: 0 };
const zone = (g: ReturnType<typeof mk>, p: 'p1' | 'p2') =>
  g.zone(p, 'characters').map((c) => c.card);

describe('P-104 Shanks', () => {
  it("with 10 DON!! on your field (you) the opponent's effects cannot remove it", () => {
    const g = mk(
      { characters: [ID], costArea: ten },
      { costArea: five },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', ID, 'p2');
    expect(zone(g, 'p1')).toEqual([ID]);
  });

  it('with 10 DON!! on the opponent\'s field it is protected too ("either you or your opponent")', () => {
    const g = mk(
      { characters: [ID], costArea: five },
      { costArea: ten },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', ID, 'p2');
    expect(zone(g, 'p1')).toEqual([ID]);
  });

  it("with fewer than 10 DON!! on both fields it can be K.O.'d by an effect", () => {
    const g = mk(
      { characters: [ID], costArea: five },
      { costArea: five },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', ID, 'p2');
    expect(zone(g, 'p1')).toEqual([]);
  });

  it('boundary: 9 DON!! each is not enough', () => {
    const nine = { active: 9, rested: 0 };
    const g = mk(
      { characters: [ID], costArea: nine },
      { costArea: nine },
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(g, 'p1', ID, 'p2');
    expect(zone(g, 'p1')).toEqual([]);
  });

  it('your own effects can still remove it', () => {
    const g = mk({ characters: [ID], costArea: ten }, { costArea: five });
    koBy(g, 'p1', ID, 'p1');
    expect(zone(g, 'p1')).toEqual([]);
  });

  it("QA-PROMO Q30: the opponent's DON!! −1 that brings the count from 10 to 9 lets the same effect K.O. it", () => {
    const g = mk({ costArea: ten, characters: [V.c3] }, { characters: [ID], costArea: five });
    g.state = withAbilities(g.state, V.c3, [
      {
        id: 'ragnaraku',
        kind: 'activate',
        when: 'activateMain',
        cost: [{ donMinus: 1 }],
        effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } } }],
      } as Ability,
    ]);
    g.act({ type: 'activate', card: g.find('p1', 'characters', V.c3), ability: 'ragnaraku' });
    if (g.legal().some((a) => a.type === 'optional')) accept(g);
    payDon(g);
    // a lone candidate is taken without a pick
    if (g.legal().some((a) => a.type === 'pick')) pick(g, [g.find('p2', 'characters', ID)]);
    expect(zone(g, 'p2')).toEqual([]);
  });

  it('while protected (you have 10) the same effect cannot K.O. it', () => {
    const g = mk({ costArea: ten, characters: [V.c3] }, { characters: [ID], costArea: five });
    g.state = withAbilities(g.state, V.c3, [
      {
        id: 'k',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } } }],
      } as Ability,
    ]);
    g.act({ type: 'activate', card: g.find('p1', 'characters', V.c3), ability: 'k' });
    // p2 has only 5 DON!! but p1 has 10: protected
    if (g.legal().some((a) => a.type === 'pick')) pick(g, [g.find('p2', 'characters', ID)]);
    expect(zone(g, 'p2')).toEqual([ID]);
    endTurn(g);
  });
});
