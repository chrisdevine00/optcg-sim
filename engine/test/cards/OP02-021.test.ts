/** OP02-021 Seaquake. */
import { describe, expect, it } from 'vitest';
import { dec, game, none, PLAIN_BLUE, pick, play, V } from './helpers.ts';
import { withAbilities } from '../../src/testing.ts';
import { ids, trigGame } from './helpers-prbst.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'OP02-021';
const start = (leader = 'OP02-001') => {
  const g = game(
    { leader, hand: [ID], costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c1, V.c2] },
  );
  if (leader === 'OP02-001') g.state = withAbilities(g.state, 'OP02-001', []);
  return g;
};

describe('OP02-021 Seaquake', () => {
  it('[Main]: with a "Whitebeard Pirates" Leader, K.O.s up to 1 opposing Character with 3000 power or less', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
  });

  it('must not fire with a Leader of another type (the Event is still played)', () => {
    const g = start('ST01-001');
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toHaveLength(2);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('[Trigger]: -3000 power on up to 1 opposing Leader or Character', () => {
    const g = trigGame(ID, {}, [V.c3]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(2000);
  });

  it('[Trigger]: may target the opposing Leader, or nothing', () => {
    const g = trigGame(ID, {}, [V.c3]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.leader('p2'))).toBe(true);
    pick(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(2000);
  });
});
