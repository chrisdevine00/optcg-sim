/** EB01-044 Funkfreed. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-044';
const SPANDAM = 'OP03-086'; // [Spandam] 2000

describe('EB01-044 Funkfreed', () => {
  it('[Activate: Main] rest this Character: a [Spandam] Character gains +3000 power this turn', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID, SPANDAM] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'characters', SPANDAM)]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', SPANDAM))).toBe(5000);
  });

  it('only a [Spandam] named Character is a target (not this card, another Character or the Leader)', () => {
    const g = mk(
      { leader: RED_LEADER, characters: [ID, SPANDAM, V.c3] },
      { characters: [SPANDAM] },
    );
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'characters', SPANDAM))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', SPANDAM))).toBe(false); // yours only
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });

  it('"up to 1": the target may be left (the cost is still paid)', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID, SPANDAM] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(g.power(g.find('p1', 'characters', SPANDAM))).toBe(2000);
    expectDecision(g, 'main', 'p1');
  });

  it('not offered while this Character is rested', () => {
    const g = mk({ leader: RED_LEADER, characters: [{ card: ID, rested: true }, SPANDAM] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('the +3000 lasts the turn and only one Spandam gets it', () => {
    const g = mk({ leader: RED_LEADER, characters: [ID, SPANDAM, SPANDAM] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'characters', SPANDAM, 0)]);
    expect(g.power(g.find('p1', 'characters', SPANDAM, 0))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', SPANDAM, 1))).toBe(2000);
  });
});
