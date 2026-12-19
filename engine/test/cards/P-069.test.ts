/** P-069 Koala (the text of EB01-007). */
import { describe, expect, it } from 'vitest';
import { don, game, pick, PLAIN_BLUE, V } from './helpers.ts';
import { offered } from './helpers-st37.ts';

const ID = 'P-069';
const A = 'give-don';
const start = (costArea = { active: 3, rested: 2 }) =>
  game({ leader: PLAIN_BLUE, characters: [ID, V.c1], costArea }, { leader: PLAIN_BLUE });
const act = (g: ReturnType<typeof start>) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', ID), ability: A });
const can = (g: ReturnType<typeof start>) =>
  g.legal().some((a) => a.type === 'activate' && a.card === g.find('p1', 'characters', ID));

describe('P-069 Koala', () => {
  it('[Activate: Main] [Once Per Turn]: gives 1 rested DON!! to a Character', () => {
    const g = start();
    act(g);
    expect(offered(g)).toEqual([ID, PLAIN_BLUE, V.c1].sort());
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
  });

  it('or to your Leader', () => {
    const g = start();
    act(g);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('once per turn: not offered a second time', () => {
    const g = start();
    act(g);
    pick(g, [g.leader('p1')]);
    expect(can(g)).toBe(false);
  });

  it('only rested DON!! can be given: with none rested nothing is given', () => {
    const g = start({ active: 5, rested: 0 });
    act(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
  });

  it("cannot give to the opponent's cards", () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [ID], costArea: { active: 3, rested: 2 } },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    act(g);
    expect(offered(g)).not.toContain(V.c2);
  });
});
