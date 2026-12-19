/** OP08-107 Nitro. */
import { describe, expect, it } from 'vitest';
import { none, pick } from './helpers.ts';
import { activate, canPick, mk, offeredAb, V } from './helpers-op08g4.ts';
import { withAbilities } from '../../src/testing.ts';

const ID = 'OP08-107';
const AB = 'activate';
const PUDDING = 'OP03-112'; // Character named [Charlotte Pudding]
const PUDDING_LEADER = 'OP08-058';
const start = (extra = {}) => {
  const g = mk({ characters: [ID, PUDDING, V.c3], ...extra });
  g.state = withAbilities(g.state, PUDDING, []);
  if (extra && 'leader' in extra) g.state = withAbilities(g.state, PUDDING_LEADER, []);
  return g;
};

describe('OP08-107 Nitro', () => {
  it('[Activate: Main]: rest this Character: up to 1 [Charlotte Pudding] gains +2000 power during this turn', () => {
    const g = start();
    const t = g.find('p1', 'characters', PUDDING);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    pick(g, [t]);
    expect(g.power(t)).toBe(4000); // 2000 + 2000
    g.act({ type: 'endTurn' });
    expect(g.power(t)).toBe(2000);
  });

  it('only a card named [Charlotte Pudding] is a candidate', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'characters', PUDDING))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false); // the Leader here is not Pudding
  });

  it('reading R10: a Leader named [Charlotte Pudding] is a candidate too', () => {
    const g = start({ leader: PUDDING_LEADER });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('"up to 1": Nitro stays rested when nobody is chosen', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', PUDDING))).toBe(2000);
  });

  it('cannot be activated while rested', () => {
    const g = mk({ characters: [{ card: ID, rested: true }, PUDDING] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
