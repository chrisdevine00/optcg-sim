/** OP02-004 Edward.Newgate. */
import { describe, expect, it } from 'vitest';
import { ids } from './helpers-op14g4.ts';
import { BLUE, game, hand, none, PLAIN_BLUE, pick, play, times, V } from './helpers.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { attack, finishBattle, mk5, withDon } from './helpers-op14g1.ts';
import { offeredAb } from './helpers-w3s.ts';

const ID = 'OP02-004';
const lifeCost: Ability = {
  id: 'pay',
  kind: 'activate',
  when: 'activateMain',
  cost: [{ lifeToHand: { from: 'top', n: 1 } }],
  effect: [{ do: { draw: 1 } }],
} as unknown as Ability;

const start = () => {
  const g = game(
    {
      leader: 'OP02-001',
      hand: [ID],
      life: times(3, BLUE),
      characters: [V.c1],
      costArea: { active: 10, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
  g.state = withAbilities(g.state, 'OP02-001', []);
  g.state = withAbilities(g.state, V.c1, [lifeCost]);
  return g;
};

describe('OP02-004 Edward.Newgate', () => {
  it('[On Play]: your Leader gains +2000 power', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('QA-OP02 Q4: then a "add 1 Life card to your hand" cost cannot be paid this turn', () => {
    const g = start();
    expect(offeredAb(g, g.find('p1', 'characters', V.c1), 'pay')).toBe(true);
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(offeredAb(g, g.find('p1', 'characters', V.c1), 'pay')).toBe(false);
    expect(g.life('p1')).toBe(3);
  });

  it('"Then" applies even when the +2000 is declined (up to 1)', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(offeredAb(g, g.find('p1', 'characters', V.c1), 'pay')).toBe(false);
  });

  it('[DON!! x2][When Attacking]: K.O.s up to 1 opposing Character with 3000 power or less', () => {
    const g = mk5({ characters: [withDon(ID, 2)] }, { characters: [V.c1, V.c2] });
    attack(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
    finishBattle(g);
  });

  it('must not fire with only 1 DON!! given', () => {
    const g = mk5({ characters: [withDon(ID, 1)] }, { characters: [V.c1] });
    attack(g, g.find('p1', 'characters', ID));
    finishBattle(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
