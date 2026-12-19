/** OP01-069 Caesar Clown. */
import { describe, expect, it } from 'vitest';
import { none, pick } from './helpers.ts';
import { koByEffect, mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-069';
const SMILEY = 'OP01-072';

describe('OP01-069 Caesar Clown', () => {
  it('[On K.O.] plays up to 1 [Smiley] from your deck, then shuffles it', () => {
    const g = mk({ characters: [ID], deck: [V.c1, SMILEY, V.c2] });
    koByEffect(g, 'p1', ID);
    pick(g, [g.find('p1', 'deck', SMILEY)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([SMILEY]);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(0);
  });

  it('only a card named [Smiley] can be played', () => {
    const g = mk({ characters: [ID], deck: [V.c1, SMILEY, V.c2] });
    koByEffect(g, 'p1', ID);
    const picks = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(picks).toEqual([g.find('p1', 'deck', SMILEY)]);
    none(g);
  });

  it('"up to 1": with nothing played the deck is still shuffled', () => {
    const g = mk({ characters: [ID], deck: [V.c1, SMILEY, V.c2] });
    koByEffect(g, 'p1', ID);
    none(g);
    expect(g.zone('p1', 'characters')).toEqual([]);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(0);
  });

  it('with no [Smiley] in the deck nothing is played', () => {
    const g = mk({ characters: [ID], deck: [V.c1, V.c2] });
    koByEffect(g, 'p1', ID);
    none(g);
    expect(g.zone('p1', 'characters')).toEqual([]);
  });
});
