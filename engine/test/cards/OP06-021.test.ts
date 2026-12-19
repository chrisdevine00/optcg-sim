/** OP06-021 Perona (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, option, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP06-021';
const AB = 'activate';

const start = (theirs: string[] = [V.c3, V.c5]) => {
  const g = mk({ leader: ID }, { characters: theirs });
  activate(g, g.leader('p1'), AB);
  expectDecision(g, 'choose', 'p1');
  return g;
};
const modes = (g: ReturnType<typeof mk>) => (dec(g)?.options ?? []).map((o) => o.id);

describe('OP06-021 Perona', () => {
  it('[Activate: Main] choose one: rest up to 1 opponent Character with cost 4 or less', () => {
    const g = start([V.c3, V.c5]);
    option(g, modes(g)[0]!);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
  });

  it('or give up to 1 opponent Character -1 cost this turn', () => {
    const g = start([V.c3]);
    option(g, modes(g)[1]!);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(2);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
  });

  it('"up to 1": either mode may pick nobody', () => {
    const g = start();
    option(g, modes(g)[0]!);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('Once Per Turn', () => {
    const g = start();
    option(g, modes(g)[0]!);
    none(g);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('only opponent Characters are targets', () => {
    const g = mk({ leader: ID, characters: [V.c1] }, { characters: [V.c1] });
    activate(g, g.leader('p1'), AB);
    option(g, modes(g)[1]!);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
  });
});
