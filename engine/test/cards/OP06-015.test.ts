/** OP06-015 Lily Carnation. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, trash, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP06-015';
const AB = 'activate';
const FILM3 = 'P-015'; // 3000
const FILM5 = 'ST05-012'; // 5000
const FILM6 = 'OP07-007'; // 6000

const start = (chars: string[] = [ID, V.c4], tr: string[] = [FILM3, FILM5, FILM6, V.c2]) =>
  mk({ characters: chars, trash: tr });

describe('OP06-015 Lily Carnation', () => {
  it('[Activate: Main] trash a Character with 6000 power or more: play a {FILM} Character with 2000 to 5000 power from your trash rested', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    // The only Character with 6000 power or more is taken as the cost without a question.
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'trash', FILM5)]);
    const played = g.find('p1', 'characters', FILM5);
    expect(g.card(played).rested).toBe(true);
    expect(trash(g, 'p1')).toContain(V.c4);
  });

  it('boundary: 3000 and 5000 are playable, 6000 and a non-{FILM} card are not', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'trash', FILM3))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', FILM5))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', FILM6))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(false);
  });

  it('the cost needs a Character with 6000 power or more (Lily herself has 0): not offered without one', () => {
    const g = start([ID, V.c3]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('"up to 1": after paying the cost the play may be declined', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('Once Per Turn', () => {
    const g = start([ID, V.c4, V.c5]);
    activate(g, g.find('p1', 'characters', ID), AB);
    pick(g, [g.find('p1', 'characters', V.c4)]);
    pick(g, [g.find('p1', 'trash', FILM5)]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
