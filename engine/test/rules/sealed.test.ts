/**
 * Sealed (owner, 2026-12-04; ADR 0016): the sealed deck rules of Bandai's sealed rules sheet, the
 * six-colour event Leader ("Rainbow Luffy": every card name, type and attribute), and a sealed game
 * that starts, plays to the end and replays from its record.
 */
import { describe, expect, it } from 'vitest';
import { automation, EVENT_LEADER_IDS, playsFully, SCRIPTED_IDS } from '@optcg/cards';
import { EVENT_LEADERS, SEALED_DECK_SIZE, SEALED_LEADER } from '../../src/defs.ts';
import {
  copyLimitFor,
  createGame,
  deckIssues,
  deckSizeFor,
  ENGINE_VERSION,
  replay,
  type GameRecord,
} from '../../src/index.ts';
import { cardsVersionOf, scriptsVersionOf } from '../../src/record.ts';
import { seedRng } from '../../src/rng.ts';
import type { State } from '../../src/state.ts';
import { accept, hand, V } from '../cards/helpers.ts';
import { counterStep, useCounter } from '../cards/helpers-luffyace.ts';
import { mk, PLAIN_PURPLE, VIVI_L } from '../cards/helpers-op18-g1.ts';
import { cards } from '../fixtures/index.ts';
import { playFrom } from '../support/random-game.ts';

/** The engine's own state: a test of the rules may read what the public view does not show. */
const inner = (s: unknown) => s as State;
const times = (n: number, id: string) => Array.from({ length: n }, () => id);
// Forty cards of six colours, one of them six times: only a sealed deck may look like this.
const MAIN = [
  ...times(6, 'OP18-008'), // Red
  ...times(6, 'OP18-034'), // Green
  ...times(6, 'OP18-050'), // Blue
  ...times(6, 'OP18-061'), // Purple
  ...times(6, 'OP18-093'), // Black
  ...times(5, 'OP18-101'), // Black
  ...times(5, 'OP18-113'), // Yellow
];
const codes = (
  leader: string,
  main: string[],
  format: Parameters<typeof deckIssues>[2],
  pool?: string[],
) => deckIssues({ leader, main }, cards(), format, undefined, pool).map((i) => i.code);

describe('the sealed deck rules', () => {
  it('the numbers: 40 cards, no copy limit; a constructed deck keeps 50 and 4', () => {
    expect(deckSizeFor('sealed')).toBe(SEALED_DECK_SIZE);
    expect(SEALED_DECK_SIZE).toBe(40);
    expect(copyLimitFor('sealed')).toBeNull();
    expect(deckSizeFor('standard')).toBe(50);
    expect(copyLimitFor('standard')).toBe(4);
  });

  it('40 cards of any colours and any number of copies, led by the event Leader, is legal', () => {
    expect(MAIN).toHaveLength(40);
    expect(new Set(MAIN.flatMap((id) => cards()(id)!.colors)).size).toBe(6);
    expect(codes(SEALED_LEADER, MAIN, 'sealed')).toEqual([]);
  });

  it('the size is exactly 40', () => {
    expect(codes(SEALED_LEADER, MAIN.slice(1), 'sealed')).toEqual(['size']);
    expect(codes(SEALED_LEADER, [...MAIN, 'OP18-008'], 'sealed')).toEqual(['size']);
  });

  it('a sealed deck is led by an event Leader, and an event Leader leads nothing else', () => {
    expect(codes('OP18-021', MAIN, 'sealed')).toEqual(['eventLeader']);
    for (const id of EVENT_LEADERS) {
      expect(codes(id, MAIN, 'sealed')).toEqual([]);
      for (const format of ['standard', 'extra', 'free'] as const)
        expect(codes(id, MAIN, format), `${id} in ${format}`).toContain('eventLeader');
    }
  });

  it('every card comes from the pool: a card not opened, or more copies than were opened', () => {
    expect(codes(SEALED_LEADER, MAIN, 'sealed', [...MAIN, 'OP18-002'])).toEqual([]);
    const short = [...MAIN];
    short.splice(short.indexOf('OP18-113'), 1);
    expect(codes(SEALED_LEADER, MAIN, 'sealed', short)).toEqual(['notInPool']);
    const issue = deckIssues(
      { leader: SEALED_LEADER, main: MAIN },
      cards(),
      'sealed',
      undefined,
      short,
    )[0]!;
    expect(issue.cards).toEqual(['OP18-113']);
    expect(issue.message).toMatch(/^5 copies of OP18-113 .*: you opened 4\.$/);
    expect(
      deckIssues(
        { leader: SEALED_LEADER, main: MAIN },
        cards(),
        'sealed',
        undefined,
        short.filter((id) => id !== 'OP18-113'),
      )[0]!.message,
    ).toMatch(/is not among the cards you opened\.$/);
  });

  it('a Leader card in the deck is still an error', () => {
    expect(codes(SEALED_LEADER, [...MAIN.slice(1), 'OP18-021'], 'sealed')).toEqual([
      'leaderInDeck',
    ]);
  });
});

describe('the event Leader: every card name, type and attribute', () => {
  it('the three event Leaders are six-colour Leaders with no script, and play fully', () => {
    expect([...EVENT_LEADERS].sort()).toEqual([...EVENT_LEADER_IDS].sort());
    for (const id of EVENT_LEADERS) {
      const c = cards()(id)!;
      expect(c.category).toBe('Leader');
      expect(c.colors).toHaveLength(6);
      expect(SCRIPTED_IDS.has(id)).toBe(false);
      // Their text is rules the engine applies: nothing to script.
      expect(playsFully(automation(c, SCRIPTED_IDS))).toBe(true);
    }
    expect(cards()(SEALED_LEADER)!.life).toBe(5);
  });

  it('"If your Leader has the {Alabasta} type": holds, as it does for an Alabasta Leader', () => {
    const rush = (leader: string) => {
      const g = mk({ leader, characters: ['OP18-008'] });
      return g.card(g.find('p1', 'characters', 'OP18-008')).keywords.includes('Rush');
    };
    expect(rush(SEALED_LEADER)).toBe(true);
    expect(rush(VIVI_L)).toBe(true);
    expect(rush(PLAIN_PURPLE)).toBe(false);
  });

  it('"if your Leader is [Nefeltari Vivi]": holds', () => {
    const g = counterStep(
      {
        leader: SEALED_LEADER,
        hand: ['OP18-020'],
        life: [V.c1, V.c2],
        costArea: { active: 1, rested: 0 },
      },
      { characters: [V.c3] },
    );
    useCounter(g, 'OP18-020');
    accept(g);
    expect(hand(g, 'p1').sort()).toEqual([V.c1, V.c2].sort());
    expect(g.power(g.leader('p2'))).toBe(0);
  });

  it('it is multicoloured, and its printed type and attribute still read as printed', () => {
    const g = mk({ leader: SEALED_LEADER });
    const def = inner(g.state).defs[SEALED_LEADER]!;
    expect(def.allIdentities).toBe(true);
    expect(def.colors).toHaveLength(6);
    expect(def.types).toEqual(['Straw Hat Crew']);
    // A Leader without the rule is unchanged.
    expect(inner(mk({ leader: VIVI_L }).state).defs[VIVI_L]!.allIdentities).toBeUndefined();
  });
});

describe('a sealed game', () => {
  const decks = {
    p1: { leader: SEALED_LEADER, main: MAIN },
    p2: { leader: SEALED_LEADER, main: [...MAIN].reverse() },
  };

  it('does not start as a constructed game, and starts as a sealed one with 5 Life each', () => {
    expect(() => createGame({ seed: 7, decks, cards: cards() })).toThrow(/needs exactly 50/);
    const s = inner(createGame({ seed: 7, decks, cards: cards(), format: 'sealed' }).state);
    expect(s.setup.deckSize).toEqual({ p1: 40, p2: 40 });
    expect(s.setup.donSize).toEqual({ p1: 10, p2: 10 });
  });

  it('plays to the end by random legal moves and replays from its record', () => {
    const setup = { seed: 11, decks, format: 'sealed' as const };
    const state = createGame({ ...setup, cards: cards() }).state;
    const record: GameRecord = {
      versions: {
        engine: ENGINE_VERSION,
        cards: cardsVersionOf(state),
        scripts: scriptsVersionOf(state),
      },
      start: { setup },
      actions: [],
    };
    const played = playFrom(state, record, seedRng(11), { seed: 11 });
    expect(played.capped).toBe(false);
    expect(inner(played.final).result).not.toBeNull();
    const again = replay(played.record, cards());
    expect(inner(again.state).result).toEqual(inner(played.final).result);
    expect(inner(again.state).turn).toBe(inner(played.final).turn);
  });
});
