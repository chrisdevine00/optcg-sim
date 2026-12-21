/** OP15-022 Brook (Leader). Held wave G3 (`rules.deckOutAtEndOfTurn`). */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import { dec, endCounter, game, passBlock, pick, PLAIN_BLUE, times, V } from './helpers.ts';

const ID = 'OP15-022'; // Leader, 5000

type G = ReturnType<typeof game>;
const mk = (deck: number, extra: Parameters<typeof game>[2] = {}, p2Life = 3): G =>
  game(
    { leader: ID, deck: times(deck, V.c1), characters: [{ card: V.c2, rested: true }] },
    { leader: PLAIN_BLUE, life: times(p2Life, V.c3) },
    extra,
  );
const use = (g: G) => g.act({ type: 'activate', card: g.leader('p1'), ability: 'mill-ready' });
const charRested = (g: G): boolean => g.zone('p1', 'characters')[0]!.rested;
const negate = (g: G, turn: number): void => {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'negate',
      target: g.leader('p1'),
      duration: { kind: 'thisTurn', turn },
      controller: 'p2',
    },
  }).state;
};

describe('OP15-022 Brook', () => {
  it('trashes 4; with cards left, nothing is set active (control); [Once Per Turn]', () => {
    const g = mk(6);
    use(g);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
    expect(g.zone('p1', 'trash')).toHaveLength(4);
    expect(charRested(g)).toBe(true);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(g.legal().some((a) => a.type === 'activate' && a.card === g.leader('p1'))).toBe(false);
  });

  it('QA-OP15 Brook row 2: with 3 cards, all are trashed and a Character is set active; the game goes on', () => {
    const g = mk(3);
    use(g);
    expect(g.zone('p1', 'deck')).toHaveLength(0);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(charRested(g)).toBe(false);
    expect(queries.result(g.state)).toBeNull();
    expect(queries.deckOutDue(g.state)).toEqual(['p1']);
  });

  it('RL-26, QA-OP15 Brook row 1: it loses at the end of the turn its deck became 0', () => {
    const g = mk(3);
    use(g);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    g.act({ type: 'endTurn' });
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out at end of turn' });
  });

  it("its deck reaches 0 on the opponent's turn: it loses at the end of that turn (R9)", () => {
    const g = mk(1, { turn: 4, activePlayer: 'p2' });
    g.state = applyOp(g.state, { op: 'draw', player: 'p1', n: 1 }).state;
    expect(queries.result(g.state)).toBeNull();
    g.act({ type: 'endTurn' });
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out at end of turn' });
  });

  it('QA-OP10 OP10-098: negated when the deck reaches 0, it loses at once', () => {
    const g = mk(3);
    negate(g, 3);
    g.state = applyOp(g.state, { op: 'millBoth', n: 3 }).state;
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out' });
  });

  it('owner (2026-12-21): negated later that turn while the deck is at 0, it loses at once', () => {
    const g = mk(3);
    use(g);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(queries.result(g.state)).toBeNull();
    negate(g, 3);
    expect(queries.result(g.state)).toEqual({ winner: 'p2', reason: 'deck out' });
  });

  it('it defeats the opponent before its turn ends: it wins', () => {
    const g = mk(3, {}, 0);
    use(g);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expect(queries.result(g.state)).toMatchObject({ winner: 'p1' });
  });
});
