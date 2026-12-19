/**
 * OP05-119 Monkey.D.Luffy: [On Play] DON!! -10: place all of your Characters except this Character
 * at the bottom of your deck in any order; then take an extra turn after this one (OP-05 wave G6).
 * [Activate: Main] [Once Per Turn] (1): add up to 1 DON!! card and set it as active.
 */
import { describe, expect, it } from 'vitest';
import {
  cardsVersionOf,
  checkInvariants,
  ENGINE_VERSION,
  scriptsVersionOf,
  createGame,
  legalActions,
  queries,
  reduce,
  replay,
  summaryHash,
  type Action,
  type GameEvent,
  type GameRecord,
  type GameState,
} from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import { cards } from '../fixtures/index.ts';
import {
  accept,
  addMost,
  dec,
  decline,
  don,
  game,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
} from './helpers.ts';

const ID = 'OP05-119';
const mk = (opts: { don?: number; chars?: string[]; donDeck?: number } = {}) =>
  game(
    {
      leader: PLAIN_PURPLE,
      hand: [ID],
      characters: opts.chars ?? [V.c1, V.c2],
      costArea: { active: opts.don ?? 10, rested: 0 },
      ...(opts.donDeck !== undefined ? { donDeck: opts.donDeck } : {}),
    },
    { leader: PLAIN_BLUE, characters: [V.c3] },
    { turn: 9, activePlayer: 'p1' },
  );
type G = ReturnType<typeof mk>;
const playLuffy = (g: G) => g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
const orderAll = (g: G) => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};
const turn = (g: G) => queries.turn(g.state);
const chars = (g: G) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP05-119 Monkey.D.Luffy', () => {
  it('[On Play] DON!! -10: the other Characters go to the deck bottom in the order you choose; then an extra turn', () => {
    const g = mk();
    playLuffy(g);
    expect(dec(g)?.kind).toBe('optional');
    accept(g);
    expect(dec(g)?.kind).toBe('order');
    orderAll(g);
    expect(chars(g)).toEqual([ID]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c2].sort());
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 0 });
    expect(g.events.some((e) => e.type === 'ExtraTurnGranted' && e.player === 'p1')).toBe(true);
    g.act({ type: 'endTurn' });
    // The extra turn: Refresh, Draw and DON!! Phases as usual.
    expect(turn(g)).toMatchObject({ number: 10, activePlayer: 'p1', phase: 'main', extra: true });
    expect(don(g, 'p1').active).toBe(2);
    // Luffy was played last turn: it may attack now.
    expect(
      g.isLegal({
        type: 'attack',
        attacker: g.find('p1', 'characters', ID),
        target: g.leader('p2'),
        player: 'p1',
      }),
    ).toBe(true);
    g.act({ type: 'endTurn' });
    expect(turn(g)).toMatchObject({ number: 11, activePlayer: 'p2' });
    expect(turn(g).extra).toBeUndefined();
  });

  it('reading R18: the extra turn is taken even when no other Character was placed', () => {
    const g = mk({ chars: [] });
    playLuffy(g);
    accept(g);
    g.act({ type: 'endTurn' });
    expect(turn(g)).toMatchObject({ activePlayer: 'p1', extra: true });
  });

  it('"DON!! -10" is a cost: declined, nothing moves and the turn passes as usual', () => {
    const g = mk();
    playLuffy(g);
    decline(g);
    expect(chars(g)).toEqual([V.c1, V.c2, ID]);
    g.act({ type: 'endTurn' });
    expect(turn(g).activePlayer).toBe('p2');
  });

  it('[Activate: Main] (1): adds 1 active DON!! from the DON!! deck; [Once Per Turn]', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID], costArea: { active: 2, rested: 0 }, donDeck: 8 },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'activate', card: g.find('p1', 'characters', ID), ability: 'add-don' });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
    expect(
      g.isLegal({
        type: 'activate',
        card: g.find('p1', 'characters', ID),
        ability: 'add-don',
        player: 'p1',
      }),
    ).toBe(false);
  });

  it('a -2000 "until the end of your opponent\'s next turn" given before it lasts through the opponent\'s turn after the extra turn', () => {
    const g = mk();
    // p1's earlier effect on p2's Character (an opponent's-next-turn debuff), then Luffy.
    g.state = debuffUntilOpponentsNextTurn(g);
    playLuffy(g);
    accept(g);
    orderAll(g);
    const c3 = () => g.power(g.find('p2', 'characters', V.c3));
    expect(c3()).toBe(3000);
    g.act({ type: 'endTurn' }); // extra turn 10
    expect(c3()).toBe(3000);
    g.act({ type: 'endTurn' }); // p2's turn 11
    expect(c3()).toBe(3000);
    g.act({ type: 'endTurn' }); // p1's turn 12
    expect(c3()).toBe(5000);
  });

  it('a full game: Luffy takes an extra turn, play goes on, and the game finishes and replays', () => {
    const vanillas = [
      V.c1,
      V.c2,
      V.c3,
      V.c4,
      V.c5,
      V.c6,
      V.c7,
      'EB01-032',
      'EB02-034',
      'OP07-067',
      'OP12-067',
    ];
    const four = (ids: string[]) => ids.flatMap((id) => [id, id, id, id]);
    const p1 = {
      leader: PLAIN_PURPLE,
      main: [...four([ID, ...vanillas]), 'OP09-063', 'OP09-063'].slice(0, 50),
    };
    const p2 = {
      leader: PLAIN_PURPLE,
      main: [...four([...vanillas, 'OP09-063']), 'OP10-073', 'OP10-073'],
    };
    const setup = { seed: 7, decks: { p1, p2 } };
    let state: GameState = createGame({ ...setup, cards: cards() }).state;
    const start = state;
    const actions: Action[] = [];
    const events: GameEvent[] = [];
    let luffyPlayed = false;
    for (let n = 0; n < 4000 && !queries.result(state); n++) {
      expect(checkInvariants(state)).toEqual([]);
      const legal = legalActions(state).filter((a) => a.type !== 'concede');
      const d = queries.decision(state)!;
      let a: Action | undefined;
      if (d.kind === 'main') {
        const me = d.player;
        const plays = legal.filter((x) => x.type === 'playCard');
        const handCard = (x: Action) =>
          x.type === 'playCard' ? queries.card(state, x.card).card : '';
        const donOnField = queries.don(state, me).active + queries.don(state, me).rested;
        if (me === 'p1' && !luffyPlayed && donOnField >= 10)
          a = plays.find((x) => handCard(x) === ID);
        if (!a && me === 'p1' && luffyPlayed)
          a = legal.find(
            (x) =>
              x.type === 'attack' && x.target === queries.zone(state, 'p2', 'leader')[0]!.instance,
          );
        if (!a && !(me === 'p1' && !luffyPlayed && donOnField >= 8))
          a = plays.find((x) => handCard(x) !== ID);
        a ??= legal.find((x) => x.type === 'endTurn');
        if (a?.type === 'playCard' && handCard(a) === ID) luffyPlayed = true;
      } else if (d.kind === 'optional') a = legal.find((x) => x.type === 'optional' && x.accept);
      else if (d.kind === 'block') a = legal.find((x) => x.type === 'block' && x.blocker === null);
      else if (d.kind === 'trigger') a = legal.find((x) => x.type === 'trigger' && !x.activate);
      a ??= legal[0]!;
      const step = reduce(state, a);
      events.push(...step.events);
      actions.push(a);
      state = step.state;
    }
    expect(events.some((e) => e.type === 'ExtraTurnGranted')).toBe(true);
    const extraStart = events.findIndex((e) => e.type === 'TurnStarted' && e.extra === true);
    expect(extraStart).toBeGreaterThan(-1);
    expect(events[extraStart]!.player).toBe('p1');
    const after = events.slice(extraStart + 1).find((e) => e.type === 'TurnStarted');
    expect(after?.player).toBe('p2');
    expect(queries.result(state)).toMatchObject({ winner: 'p1' });
    // The record replays to the same state.
    const record: GameRecord = {
      versions: {
        engine: ENGINE_VERSION,
        cards: cardsVersionOf(start),
        scripts: scriptsVersionOf(start),
      },
      start: { setup },
      actions,
    };
    expect(summaryHash(replay(record, cards()).state)).toBe(summaryHash(state));
    expect(summaryHash(start)).not.toBe(summaryHash(state));
  });
});

function debuffUntilOpponentsNextTurn(g: G): GameState {
  return applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'power',
      target: g.find('p2', 'characters', V.c3),
      amount: -2000,
      duration: { kind: 'untilEndOfOpponentsNextEndPhase', player: 'p1', after: 9 },
      controller: 'p1',
    },
  }).state;
}
