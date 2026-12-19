/** OP06-109 Denjiro. */
import { describe, expect, it } from 'vitest';
import {
  dec,
  endCounter,
  game,
  pick,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  V,
} from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { fill, mk, names, plant } from './helpers-op06g4.ts';

const ID = 'OP06-109';
const KO = { ko: { from: 'characters', owner: 'you', pick: { upTo: 1 } } };

const effectKo = (don: number, oppLife: number) => {
  const g = mk(
    { costArea: { active: 5, rested: 0 }, characters: [{ card: ID, don }] },
    { life: fill(oppLife, PURPLE) },
  );
  plant(g, 'p1', KO);
  if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'characters', ID)]);
  return g;
};

describe('OP06-109 Denjiro', () => {
  it('[DON!! x2] with the opponent at 3 Life or less it cannot be K.O.d by effects', () => {
    expect(names(effectKo(2, 3), 'p1', 'characters')).toEqual([ID]);
    expect(names(effectKo(2, 1), 'p1', 'characters')).toEqual([ID]);
  });
  it('with the opponent at 4 Life an effect K.O.s it', () => {
    expect(names(effectKo(2, 4), 'p1', 'characters')).toEqual([]);
  });
  it('with only 1 DON!! given an effect K.O.s it', () => {
    expect(names(effectKo(1, 3), 'p1', 'characters')).toEqual([]);
  });
  it('it can still be K.O.d in battle', () => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        costArea: { active: 3, rested: 0 },
        characters: [{ card: ID, don: 2, rested: true }],
      },
      { leader: PLAIN_PURPLE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', ID),
    });
    passBlock(g);
    endCounter(g);
    expect(names(g, 'p1', 'characters')).toEqual([]);
  });
  it('[Trigger]: plays this card when the opponent has 3 or less Life; not with 4', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: fill(3, PURPLE) });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
    const h = damageGame(ID, { leader: PLAIN_BLUE }, { life: fill(4, PURPLE) });
    h.act({ type: 'trigger', activate: true });
    expect(names(h, 'p1', 'characters')).toEqual([]);
  });
});
