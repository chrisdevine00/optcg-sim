/** OP07-048 Donquixote Doflamingo. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, dec, decline, don, expectDecision, times } from './helpers.ts';
import { activate, ids, mk, offeredAb, WL } from './helpers-op07g3.ts';

const ID = 'OP07-048';
const start = (top: string, don2 = { active: 2, rested: 0 }) =>
  mk({ characters: [ID], deck: [top, ...times(8, BLUE)], costArea: don2 });
const use = (g: ReturnType<typeof start>) =>
  activate(g, g.find('p1', 'characters', ID), 'activate');
/** Settle an order decision if one is open. */
const settle = (g: ReturnType<typeof start>) => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};

describe('OP07-048 Donquixote Doflamingo', () => {
  it('reveals the top card; a Warlord Character of cost 4 or less may be played rested', () => {
    const g = start(WL.c2);
    use(g);
    expect(g.eventsOfType('CardRevealed').some((e) => e.reason === 'effect')).toBe(true);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    settle(g);
    const c = g.find('p1', 'characters', WL.c2);
    expect(g.card(c).rested).toBe(true);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 2 });
  });

  it('declining the play places the revealed card at the bottom of the deck ("then place the rest")', () => {
    const g = start(WL.c2);
    use(g);
    decline(g);
    settle(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(WL.c2);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
  });

  it('a Warlord with cost 5 or more is not offered and goes to the bottom', () => {
    const g = start(WL.c6);
    use(g);
    settle(g);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(WL.c6);
  });

  it('a card that is not a Warlord (the cost 4 limit aside) goes to the bottom without a prompt', () => {
    const g = start(BLUE);
    use(g);
    settle(g);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(BLUE);
  });

  it('[Once Per Turn], needs 2 active DON!!', () => {
    const g = start(WL.c2);
    use(g);
    accept(g);
    settle(g);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
    const h = start(WL.c2, { active: 1, rested: 1 });
    expect(offeredAb(h, h.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
