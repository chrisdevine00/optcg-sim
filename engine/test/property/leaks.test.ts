/**
 * Hidden-information leak properties (ADR 0005, ARCHITECTURE §2.7; review findings M2-01..M2-03,
 * M2-10). Games start from real meta decks with injected [Trigger] scripts on a third of the card
 * ids and some Life cards face up, so damage decisions and visible-to-hidden-to-visible moves occur.
 *
 * 1. Indistinguishability: permuting the cards hidden from a viewer, including a Life card waiting
 *    on a damage decision, changes neither that viewer's view, nor its search skeleton (M5a), nor
 *    `autoSkip` for an observing human.
 * 2. Events: the same action from both states projects to the same events for that viewer (card
 *    ids aside, which legitimate reveals may show).
 * 3. Linkage: a card that passed through a zone hidden from a viewer never shows that viewer a
 *    handle it showed before, in views or in projected events.
 */
import fc from 'fast-check';
import { SCRIPTED_IDS } from '@optcg/cards';
import { describe, expect, it } from 'vitest';
import {
  autoSkip,
  createFromScenario,
  createGame,
  ENGINE_VERSION,
  cardsVersionOf,
  project,
  projectEvents,
  projectForSearch,
  reduce,
  scriptsVersionOf,
  nextInt,
  seedRng,
  shuffle,
  type Action,
  type CardPlacement,
  type GameEvent,
  type GameRecord,
  type GameState,
  type PlayerId,
} from '../../src/index.ts';
import { CARD_FIELDS, INSTANCE_ID_ANYWHERE } from '../../src/draft.ts';
import type { ZoneName } from '../../src/api.ts';
import { canSee, viewOrder } from '../../src/project.ts';
import { internals, withAbilities } from '../../src/testing.ts';
import type { State } from '../../src/state.ts';
import { cards } from '../fixtures/index.ts';
import { metaDecks, standardDecksFor } from '../support/decks.ts';
import { playFrom, type RandomGame } from '../support/random-game.ts';
import { LinkTracker } from '../support/link-tracker.ts';
import { checkForeignDecision } from '../support/foreign-decision.ts';
import { BASE_SEED, entropyFor, propertySeed } from '../support/seed.ts';

const RUNS = Math.max(30, Math.ceil(Number(process.env.ENGINE_GAMES ?? 500) / 15));
const PLAYERS: PlayerId[] = ['p1', 'p2'];

/** Give a third of these cards a stub [Trigger], so damage decisions occur in every game. */
function stubTriggers(state: GameState, main: string[], rng: number): [GameState, number] {
  for (const id of [...new Set(main)].sort()) {
    let v: number;
    [v, rng] = nextInt(rng, 3);
    if (v !== 0) continue;
    // A stub [Trigger] puts damage decisions in every game, but never replaces a real script: it
    // is added only to cards with no [Trigger] of their own (review M4b-09).
    const real = (state as unknown as State).defs[id]?.abilities ?? [];
    if (real.some((ab) => ab.kind === 'trigger')) continue;
    state = withAbilities(state, id, [
      ...(real as Parameters<typeof withAbilities>[2]),
      { id: 't', kind: 'trigger', effect: [{ op: 'emit', label: 'trig' }] },
    ]);
  }
  return [state, rng];
}

/**
 * A server game (`GameSetup.entropy`) from the first deal, between a first-generation scripted
 * archetype and any meta list, with the same stub [Trigger]s.
 */
function entropyGame(
  seed: number,
  keepStates = true,
  onEvents?: (ev: GameEvent[], after: GameState) => void,
): RandomGame {
  const all = metaDecks();
  const scripted = all.filter((d) => d.leader === 'OP17-039' || d.leader === 'OP17-058');
  const a = scripted[seed % scripted.length]!;
  const [i, r0] = nextInt(seedRng(seed), all.length);
  const b = all[i]!;
  const setup = {
    seed,
    entropy: entropyFor(seed),
    decks: { p1: { leader: a.leader, main: a.main }, p2: { leader: b.leader, main: b.main } },
  };
  const dealt = createGame({ ...setup, cards: cards() }).state;
  const [state, rng] = stubTriggers(dealt, [...a.main, ...b.main], r0);
  const record: GameRecord = {
    versions: {
      engine: ENGINE_VERSION,
      cards: cardsVersionOf(state),
      scripts: scriptsVersionOf(state),
    },
    start: { setup },
    actions: [],
  };
  return playFrom(state, record, rng, { seed, keepStates, invariants: false, onEvents });
}

/** A turn-1 game from two meta decks with scripted [Trigger]s and some face-up Life. */
export function leakGame(
  seed: number,
  keepStates = true,
  onEvents?: (ev: GameEvent[], after: GameState) => void,
  /** Both seats play random Standard-legal decks (`standardDecksFor(seed)`) instead of meta lists. */
  standard = false,
  /**
   * Meta mode only: draw from the first `metaLimit` lists. A seed that pins one position (below)
   * names it against the 36 lists of the first twelve archetypes, so adding archetypes to the
   * fixture (EB02-010 and OP18-021, M11 Track C) does not move it.
   */
  metaLimit?: number,
): RandomGame {
  let rng = seedRng(seed);
  const all = standard ? standardDecksFor(seed) : metaDecks().slice(0, metaLimit);
  const pickDeck = (): number => {
    let v: number;
    [v, rng] = nextInt(rng, all.length);
    return v;
  };
  // One game in three has a side that plays a first-generation scripted archetype (Rocks or Kaido,
  // M2-19); the others draw both decks from every list, so M4b archetypes meet each other.
  const scripted = all
    .map((d, i) => (d.leader === 'OP17-039' || d.leader === 'OP17-058' ? i : -1))
    .filter((i) => i >= 0);
  const a = standard
    ? 0
    : seed % 3 === 0
      ? scripted[((seed / 3) % scripted.length) | 0]!
      : pickDeck();
  const b = standard ? 1 : pickDeck();
  const spec = (i: number) => {
    let main: string[];
    [main, rng] = shuffle(all[i]!.main, rng);
    const life: CardPlacement[] = main.slice(5, 9).map((card) => {
      let v: number;
      [v, rng] = nextInt(rng, 3);
      return { card, faceUp: v === 0 };
    });
    return { leader: all[i]!.leader, hand: main.slice(0, 5), life, deck: main.slice(9) };
  };
  const scenario = {
    seed,
    turn: 1,
    activePlayer: 'p1' as const,
    firstPlayer: 'p1' as const,
    phase: 'refresh' as const,
    p1: spec(a),
    p2: spec(b),
  };
  let state = createFromScenario({ ...scenario, cards: cards() }).state;
  [state, rng] = stubTriggers(state, [...all[a]!.main, ...all[b]!.main], rng);
  const record: GameRecord = {
    versions: {
      engine: ENGINE_VERSION,
      cards: cardsVersionOf(state),
      scripts: scriptsVersionOf(state),
    },
    start: { scenario },
    actions: [],
  };
  return playFrom(state, record, rng, { seed, keepStates, invariants: false, onEvents });
}

/** Ids `viewer` cannot see. A Life card on a damage decision is hidden from the non-owner only. */
function hiddenFrom(s: State, viewer: PlayerId): string[] {
  // A damage frame at any depth (an effect frame can sit on it, as with `damageDealt`): its owner
  // has seen the Life card being checked (as `determinize.ts` does).
  const pending = new Set<string>();
  for (const f of s.stack) if (f.f === 'damage' && f.pending) pending.add(f.pending);
  return Object.keys(s.cards).filter(
    (id) => !canSee(s, id, viewer) && !(pending.has(id) && s.cards[id]!.owner === viewer),
  );
}

function permuted(s: State, viewer: PlayerId, order: number[]): State {
  const cardsCopy = { ...s.cards };
  for (const owner of PLAYERS) {
    const ids = hiddenFrom(s, viewer).filter((id) => s.cards[id]!.owner === owner);
    const printed = ids.map((id) => s.cards[id]!.card);
    const perm = ids
      .map((_, i) => i)
      .sort((x, y) => (order[x % order.length] ?? 0) - (order[y % order.length] ?? 0) || x - y);
    ids.forEach((id, i) => (cardsCopy[id] = { ...cardsCopy[id]!, card: printed[perm[i]!]! }));
  }
  return { ...s, cards: cardsCopy };
}

/** Does this projected event show the viewer a card that was hidden from them? */
const isReveal = (e: GameEvent): boolean =>
  e.type === 'CardRevealed' ||
  e.type === 'TriggerRevealed' ||
  (e.type === 'CardMoved' &&
    (e.revealed === true || (e.instance === undefined && e.newInstance !== undefined)));

/** Projected events up to and including the first one that shows the viewer a hidden card. */
function untilReveal(events: GameEvent[]): GameEvent[] {
  const i = events.findIndex(isReveal);
  return i < 0 ? events : events.slice(0, i + 1);
}

const stripCards = (events: GameEvent[]): string =>
  JSON.stringify(events.map(({ card: _c, lki: _l, targetCard: _t, label: _x, ...rest }) => rest));

/** Log what reproduces a failing Standard-deck game, then rethrow. */
function logStandard(seed: number, e: unknown): never {
  const [da, db] = standardDecksFor(seed);
  console.error(
    `[standard leaks] FAILED seed=${seed} (PROPERTY_SEED=${BASE_SEED})\n` +
      `p1 ${da.leader}: ${da.main.join(',')}\np2 ${db.leader}: ${db.main.join(',')}`,
  );
  throw e;
}

describe.each(['meta', 'standard', 'entropy'] as const)(
  'hidden-information leak properties (%s games)',
  (mode) => {
    const standard = mode === 'standard';
    const game = (seed: number, keep = true, on?: (ev: GameEvent[], after: GameState) => void) =>
      mode === 'entropy' ? entropyGame(seed, keep, on) : leakGame(seed, keep, on, standard);
    /** Run a property body; a Standard-deck failure logs the seed and decks first. */
    const guard = (seed: number, body: () => void): void => {
      try {
        body();
      } catch (e) {
        if (standard) logStandard(seed, e);
        throw e;
      }
    };
    it('views and observed autoSkip are invariant under hidden permutations, including a pending damage card (M2-01, M2-02)', () => {
      let damageStates = 0;
      let secretChoices = 0;
      let forcedChecks = 0;
      let foreignMains = 0;
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 0x7fffffff }),
          fc.array(fc.nat(), { minLength: 64, maxLength: 64 }),
          (seed, order) =>
            guard(seed, () => {
              const g0 = game(seed);
              g0.states.forEach((g, i) => {
                const k = internals(g).decision;
                if (i % 3 !== 0 && k?.kind !== 'trigger' && !k?.secret) return;
                const s = internals(g);
                if (s.decision?.kind === 'trigger') damageStates++;
                if (s.decision?.secret && s.decision.kind === 'choose') secretChoices++;
                for (const viewer of PLAYERS) {
                  const other = permuted(s, viewer, order) as unknown as GameState;
                  expect(JSON.stringify(project(other, viewer))).toBe(
                    JSON.stringify(project(g, viewer)),
                  );
                  // M5a: the AI's search skeleton is as blind as the view (ADR 0005). Permuting card
                  // ids after the fact cannot reach text the engine derived from them (a prompt naming
                  // a Life card): skeleton-diff.test.ts compares reachable pairs for that (M5a-02).
                  expect(JSON.stringify(projectForSearch(other, viewer).skeleton)).toBe(
                    JSON.stringify(projectForSearch(g, viewer).skeleton),
                  );
                  // M7 WP3: the skeleton of a foreign decision is the view's public shape (a foreign
                  // Main stays searchable), never the decision itself.
                  const shape = checkForeignDecision(g, viewer);
                  if (shape.kind === 'main') foreignMains++;
                  expect(shape.problems).toEqual([]);
                  if (s.decision && s.decision.player !== viewer)
                    expect(autoSkip(other, { observedByOtherHuman: true })).toEqual(
                      autoSkip(g, { observedByOtherHuman: true }),
                    );
                  // The same action from both states projects to the same events for the viewer.
                  const action = g0.record.actions[i];
                  // Playing a card, a Counter or an activated [Trigger] reveals the card: skip those.
                  if (!action || action.type === 'playCard' || action.type === 'counter') continue;
                  if (action.type === 'trigger' && action.activate) continue;
                  let a: GameEvent[];
                  let b: GameEvent[];
                  let ra: GameState;
                  let rb: GameState;
                  try {
                    ({ events: a, state: ra } = reduce(g, action));
                    ({ events: b, state: rb } = reduce(other, action));
                  } catch {
                    continue; // the action needs a hidden card the permutation changed
                  }
                  // The decision that follows, asked of the other player, must pause (or not) the same
                  // way whatever the hidden cards are, unless a hidden card was revealed (M2-19).
                  const pv = projectEvents(a, viewer);
                  const nextDec = internals(ra).decision;
                  if (nextDec && nextDec.player !== viewer && !pv.some(isReveal)) {
                    expect(autoSkip(rb, { observedByOtherHuman: true })).toEqual(
                      autoSkip(ra, { observedByOtherHuman: true }),
                    );
                    forcedChecks++;
                  }
                  // Once a hidden card is revealed to the viewer, what follows may legitimately depend
                  // on which card it was (a reveal's condition, a play's [On Play]): compare up to and
                  // including the first reveal.
                  const pa = untilReveal(projectEvents(a, viewer));
                  const pb = untilReveal(projectEvents(b, viewer)).slice(0, pa.length);
                  // Card ids too must match before the reveal (a leaked id would differ, M4a-06);
                  // only the reveal itself may show a different card.
                  const head =
                    pa.length > 0 && isReveal(pa[pa.length - 1]!) ? pa.length - 1 : pa.length;
                  expect(JSON.stringify(pb.slice(0, head))).toBe(JSON.stringify(pa.slice(0, head)));
                  expect(stripCards(pb.slice(head))).toBe(stripCards(pa.slice(head)));
                }
              });
            }),
        ),
        {
          numRuns: RUNS,
          seed: propertySeed({ meta: 200, standard: 210, entropy: 220 }[mode]),
          endOnFailure: standard,
        },
      );
      expect(damageStates).toBeGreaterThan(0);
      // Choices over hidden zones were exercised, including observed autoSkip on them (M2-19).
      if (SCRIPTED_IDS.has('OP17-039')) expect(secretChoices).toBeGreaterThan(0);
      expect(forcedChecks).toBeGreaterThan(0);
      expect(foreignMains).toBeGreaterThan(0);
    }, 600_000);

    it('a handle never links a card across a zone hidden from the viewer, and no projected event holds a raw id (M2-03, M2-17)', () => {
      let rawChecked = 0;
      let returns = 0;
      let exempted = 0;
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 0x7fffffff }), (seed) =>
          guard(seed, () => {
            const t = new LinkTracker(`seed ${seed}`);
            const observeState = (g: GameState): void => {
              const s = internals(g);
              for (const v of PLAYERS) {
                const view = project(g, v);
                for (const p of PLAYERS) {
                  for (const [zone, list] of Object.entries(view.zones[p])) {
                    // The view lists the other player's hand with a card being played first.
                    const ids = viewOrder(s, v, p, zone as ZoneName).ids;
                    list.forEach((vc, i) => {
                      const id = ids[i];
                      if (!id) return;
                      if (vc.card === null) t.hiddenInView(v, id, zone);
                      else t.shownInView(v, id, vc.handle, `${p}.${zone}`);
                    });
                  }
                }
              }
            };
            game(seed, false, (events: GameEvent[], after) => {
              for (const v of PLAYERS) {
                const projected = projectEvents(events, v);
                // M2-17: no projected event carries a raw instance id, live or dead.
                const raw = JSON.stringify(projected).match(INSTANCE_ID_ANYWHERE);
                if (raw)
                  throw new Error(`seed ${seed}: raw instance id ${raw[0]} projected to ${v}`);
                rawChecked++;
                projected.forEach((pe, i) => {
                  const raw = events[i]!;
                  for (const f of CARD_FIELDS) {
                    const h = pe[f];
                    const id = raw[f];
                    if (typeof h === 'string' && typeof id === 'string' && h !== id) {
                      t.note(v, id, h, `event ${raw.type}.${f}`);
                      if (raw.type === 'CardRevealed')
                        t.revealed(v, id, h, (raw as { from?: string }).from);
                    }
                  }
                });
              }
              observeState(after);
            });
            returns += t.returns;
            exempted += t.exempted;
          }),
        ),
        {
          numRuns: RUNS,
          seed: propertySeed({ meta: 300, standard: 310, entropy: 320 }[mode]),
          endOnFailure: standard,
          // Pinned: a deck top revealed in place by OP11-073 (G44) and milled later by OP14-081
          // repeats its handle, which the tracker must allow (it is a known card, not a relink).
          examples: standard ? [[1045752502]] : [],
        },
      );
      expect(exempted).toBeGreaterThanOrEqual(0);
      expect(returns).toBeGreaterThan(0); // cards did come back from hidden zones
      expect(rawChecked).toBeGreaterThan(0);
    }, 600_000);
  },
);

export type { Action };

// Regression for the 2026-11-28 nightly (seed 1249377595): a non-replacement modifier whose source
// went to a hidden zone made the opponent's Main opaque to search. Revert: map `mods` unchanged in
// `projectForSearch` (determinize.ts) and these fail.
describe('a modifier whose source went hidden keeps the opponent’s Main searchable', () => {
  const g0 = leakGame(1249377595, true, undefined, false, 36);

  it('the game reaches that position: p1 watching p2’s Main with a modifier from a now-hidden card', () => {
    const g = g0.states[111]!;
    const s = internals(g);
    expect(s.decision).toMatchObject({ kind: 'main', player: 'p2' });
    const sk = projectForSearch(g, 'p1').skeleton;
    const mods = (sk.state as unknown as { mods: { source: string | null; kind: string }[] }).mods;
    expect(mods.some((m) => m.kind !== 'replacement' && m.source === '$gone')).toBe(true);
  });

  it('every foreign decision in the game has the right opacity and the view’s public shape', () => {
    const problems: string[] = [];
    g0.states.forEach((g, i) => {
      for (const viewer of ['p1', 'p2'] as const) {
        for (const p of checkForeignDecision(g, viewer).problems)
          problems.push(`${i} ${viewer}: ${p}`);
      }
    });
    expect(problems).toEqual([]);
  });
});
