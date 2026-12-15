/** P-040 Kaido. */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { don, game, payDon, PLAIN_BLUE, PLAIN_PURPLE, trash } from './helpers.ts';
import { char, field, finishAttack, plant } from './helpers-st37.ts';

const ID = 'P-040';

describe('P-040 Kaido', () => {
  const start = (active: number) =>
    game(
      { leader: PLAIN_BLUE, characters: [{ card: ID, rested: true }] },
      {
        leader: PLAIN_PURPLE,
        characters: ['P-152', 'ST37-007'],
        costArea: { active, rested: 0 },
        donDeck: 10 - active,
      },
      { turn: 4, activePlayer: 'p2' },
    );
  const KO = { ko: { from: 'characters', owner: 'opponent' } };
  it("QA: with 10 DON!! on the opponent's field it is not K.O.'d by effects", () => {
    const g = start(10);
    plant(g, 'p2', KO);
    expect(field(g, 'p1')).toEqual([ID]);
  });
  it('QA: nor in battle', () => {
    const g = start(10);
    g.act({ type: 'attack', attacker: char(g, 'p2', 'P-152'), target: char(g, 'p1', ID) });
    finishAttack(g);
    expect(field(g, 'p1')).toEqual([ID]);
  });
  it("with 9 DON!! it is K.O.'d by effects and in battle", () => {
    const g = start(9);
    plant(g, 'p2', KO);
    expect(trash(g, 'p1')).toEqual([ID]);
    const h = start(9);
    h.act({ type: 'attack', attacker: char(h, 'p2', 'P-152'), target: char(h, 'p1', ID) });
    finishAttack(h);
    expect(trash(h, 'p1')).toEqual([ID]);
  });
  it("QA: an opponent who returns DON!! for the K.O. effect no longer has 10, so it is K.O.'d", () => {
    const g = start(10);
    g.state = withAbilities(g.state, g.card(g.leader('p2')).card, [
      {
        id: 'planted',
        kind: 'activate',
        when: 'activateMain',
        cost: [{ donMinus: 6 }],
        effect: [{ do: KO }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'activate', card: g.leader('p2'), ability: 'planted' });
    payDon(g);
    expect(don(g, 'p2')).toMatchObject({ active: 4 });
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
