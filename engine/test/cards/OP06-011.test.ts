/** OP06-011 Tot Musica. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP06-011';
const AB = 'activate';
const UTA = 'OP06-001';

describe('OP06-011 Tot Musica', () => {
  it('[Activate: Main] rest your [Uta] Leader: +5000 power this turn', () => {
    const g = mk({ leader: UTA, characters: [ID] });
    const id = g.find('p1', 'characters', ID);
    activate(g, id, AB);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.power(id)).toBe(11000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(id)).toBe(6000);
  });

  it('it is not offered without an active [Uta]', () => {
    const g = mk({ characters: [ID] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('it is not offered when your [Uta] is already rested', () => {
    const g = mk({ leader: { card: UTA, rested: true }, characters: [ID] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('Once Per Turn', () => {
    const g = mk({ leader: UTA, characters: [ID] });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('a Character that is not named [Uta] cannot pay the cost', () => {
    const g = mk({ leader: 'OP06-020', characters: [ID, V.c1] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
