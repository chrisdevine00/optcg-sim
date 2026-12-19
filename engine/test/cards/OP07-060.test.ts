/** OP07-060 Itomimizu. */
import { describe, expect, it } from 'vitest';
import { don, option } from './helpers.ts';
import { activate, game, offeredAb, PLAIN_BLUE, PURPLE_LEADER } from './helpers-op07g1.ts';
import { dec } from './helpers.ts';

const ID = 'OP07-060';
const FOXY_LEADER = 'OP07-059';

const start = (leader: string, chars: string[] = [ID]) =>
  game({ leader, characters: chars, costArea: { active: 3, rested: 0 } }, { leader: PLAIN_BLUE });

describe('OP07-060 Itomimizu', () => {
  it('[Activate: Main] [Once Per Turn]: with a {Foxy Pirates} Leader and no other [Itomimizu], adds up to 1 DON!! from the DON!! deck, rested', () => {
    const g = start(FOXY_LEADER);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('"up to 1": may add none', () => {
    const g = start(FOXY_LEADER);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('with another [Itomimizu] on your field nothing is added (the ability is still spent)', () => {
    const g = start(FOXY_LEADER, [ID, ID]);
    const first = g.find('p1', 'characters', ID, 0);
    activate(g, first, 'activate');
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
    expect(offeredAb(g, first, 'activate')).toBe(false);
  });

  it('with a Leader that is not {Foxy Pirates} nothing is added', () => {
    const g = start(PURPLE_LEADER);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('is Once Per Turn', () => {
    const g = start(FOXY_LEADER);
    const c = g.find('p1', 'characters', ID);
    activate(g, c, 'activate');
    option(g, '1');
    expect(offeredAb(g, c, 'activate')).toBe(false);
  });
});
