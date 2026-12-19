/** OP04-088 Hajrudin. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { cards } from '../fixtures/index.ts';
import { activate, canActivate, mk, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-088';

describe('OP04-088 Hajrudin', () => {
  it('has the types {Giant}, {Dressrosa} and {New Giant Pirates} (data fix)', () => {
    expect(cards()(ID)?.types).toEqual(['Giant', 'Dressrosa', 'New Giant Pirates']);
  });

  it('[Activate: Main] rest your Leader: an opposing Character gets -4 cost this turn', () => {
    const g = mk({ leader: OTHER_LEADER, characters: [ID] }, { characters: [V.c6] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(2);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('"up to 1": may choose nobody, the Leader is still rested', () => {
    const g = mk({ leader: OTHER_LEADER, characters: [ID] }, { characters: [V.c6] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('must not be offered with a rested Leader', () => {
    const g = mk({ leader: { card: OTHER_LEADER, rested: true }, characters: [ID] });
    expect(canActivate(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('it is not once per turn and Hajrudin is not rested by it', () => {
    const g = mk({ leader: OTHER_LEADER, characters: [ID] }, { characters: [V.c6] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
  });
});
