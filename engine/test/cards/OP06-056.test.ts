/** OP06-056 Ama no Murakumo Sword. */
import { describe, expect, it } from 'vitest';
import { project, projectEvents } from '../../src/index.ts';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, mk, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-056';
const opp = () => ({ characters: [V.c1, V.c2, V.c3, V.c1] });

const g_answer = (g: ReturnType<typeof mk>, card: string) =>
  g.act(g.legal().find((a) => a.type === 'order' && g.card(a.first).card === card)!);

describe('OP06-056 Ama no Murakumo Sword', () => {
  it("[Main] places up to 1 opponent Character with a cost of 2 or less and up to 1 with a cost of 1 or less at the bottom of its owner's deck", () => {
    const g = mk({ hand: [ID] }, opp());
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    // Second pick: cost 1 or less, never the one already chosen.
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1, 0)]);
    // Q25: the owner of the cards decides the order.
    const d = dec(g);
    if (d?.kind === 'order') expect(d.player).toBe('p2');
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3, V.c1]);
    expect(g.zone('p2', 'deck')).toHaveLength(12);
  });

  it('Q25: the owner of the two cards chooses their order', () => {
    const g = mk({ hand: [ID] }, opp());
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    pick(g, [g.find('p2', 'characters', V.c1, 0)]);
    expectDecision(g, 'order', 'p2');
  });

  it('Q26: the player using the card is not told the order (events and views are identical for both answers)', () => {
    const run = () => {
      const g = mk({ hand: [ID] }, opp());
      play(g, ID);
      pick(g, [g.find('p2', 'characters', V.c2)]);
      pick(g, [g.find('p2', 'characters', V.c1, 0)]);
      expectDecision(g, 'order', 'p2');
      return g;
    };
    const a = run();
    const b = run();
    const from = a.events.length;
    g_answer(a, V.c2);
    g_answer(b, V.c1);
    const seen = (g: ReturnType<typeof run>) =>
      JSON.stringify(projectEvents(g.events.slice(from), 'p1'));
    expect(seen(a)).toBe(seen(b));
    expect(JSON.stringify(project(a.state, 'p1'))).toBe(JSON.stringify(project(b.state, 'p1')));
    expect(
      a
        .zone('p2', 'deck')
        .slice(-2)
        .map((c) => c.card),
    ).toEqual([V.c2, V.c1]);
    expect(
      b
        .zone('p2', 'deck')
        .slice(-2)
        .map((c) => c.card),
    ).toEqual([V.c1, V.c2]);
  });

  it('a cost 2 card cannot fill the cost 1 or less slot', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c2, V.c3] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    // No second candidate: the effect ends.
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });

  it('both are "up to 1": may take only the cost 1 slot, or none', () => {
    const g = mk({ hand: [ID] }, opp());
    play(g, ID);
    none(g);
    pick(g, [g.find('p2', 'characters', V.c1, 1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c1);
  });

  it("[Trigger] activates this card's [Main] effect", () => {
    const g = damageGame(ID, { leader: RED_LEADER }, { characters: [V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c2)]);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7]);
  });
});
