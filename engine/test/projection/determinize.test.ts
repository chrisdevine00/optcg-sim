/**
 * Determinization support (M5a, ADR 0005, ARCHITECTURE §4.3): `projectForSearch` and `determinize`.
 *
 * 1. Round trip: filling every hidden card with the card that is really there gives a state with
 *    the same cards in the same places, the same decision and the same legal actions (in the
 *    viewer's handles), and clean invariants.
 * 2. A wrong fill changes only hidden cards: the decider's legal actions are the same whatever
 *    the hidden cards are (the AI cannot learn anything from them that its view did not show).
 * 3. Opaque skeletons are rare, and `determinize` refuses them.
 * The leak property (permuting hidden cards leaves the skeleton unchanged) is in
 * test/property/leaks.test.ts with the other indistinguishability checks.
 */
import { describe, expect, it } from 'vitest';
import {
  checkInvariants,
  determinize,
  legalActions,
  projectForSearch,
  reduce,
  CannotDeterminize,
  type Action,
  type GameState,
  type PlayerId,
  type SearchView,
} from '../../src/index.ts';
import { internals } from '../../src/testing.ts';
import { accept, dec, endCounter, game, passBlock, PLAIN_BLUE, V } from '../cards/helpers.ts';
import { cards } from '../fixtures/index.ts';
import { metaDecks } from '../support/decks.ts';
import { playRandomGame } from '../support/random-game.ts';

const PLAYERS: PlayerId[] = ['p1', 'p2'];

/** The positional handle → card id map that is really there. */
function trueFill(g: GameState, view: SearchView): Record<string, string> {
  const s = internals(g);
  const out: Record<string, string> = {};
  for (const pos of Object.values(view.skeleton.hidden)) {
    const [p, zone, i] = pos.split('.') as [PlayerId, string, string];
    const list =
      zone === 'resolving'
        ? s.resolving
        : (s.players[p] as unknown as Record<string, string[]>)[zone]!;
    out[pos] = s.cards[list[Number(i)]!]!.card;
  }
  return out;
}

/** Re-express a determinized state's action in the view's handles. */
function toView(a: Action, handles: Record<string, string>): Action {
  return JSON.parse(
    JSON.stringify(a).replace(/\$[a-z0-9]{7}/g, (id) => handles[id] ?? id),
  ) as Action;
}

const strip = ({ intentId: _i, ...a }: Action) => a;
const sortJson = (xs: unknown[]) => xs.map((x) => JSON.stringify(x)).sort();

/** Card ids per zone position, for both players. */
function layout(g: GameState): string {
  const s = internals(g);
  return JSON.stringify(
    PLAYERS.map((p) => {
      const ps = s.players[p];
      return [
        ps.leader,
        ...ps.characters,
        '|',
        ...ps.hand,
        '|',
        ...ps.life,
        '|',
        ...ps.deck,
        '|',
        ...ps.trash,
      ].map((id) =>
        id === '|'
          ? id
          : `${s.cards[id]!.card}${s.cards[id]!.rested ? 'r' : ''}${s.cards[id]!.don}`,
      );
    }),
  );
}

describe('projectForSearch and determinize (M5a)', () => {
  it('round-trips: the true fill rebuilds the same cards, decision and legal actions', () => {
    const decks = metaDecks();
    const scripted = decks
      .map((d, i) => (d.leader === 'OP17-039' || d.leader === 'OP17-058' ? i : -1))
      .filter((i) => i >= 0);
    let checked = 0;
    let opaque = 0;
    for (let g = 0; g < 6; g++) {
      const game = playRandomGame({
        seed: 900 + g,
        decks: [scripted[g % scripted.length]!, scripted[(g + 1) % scripted.length]!],
        keepStates: true,
        invariants: false,
      });
      game.states.forEach((state, i) => {
        if (i % 4 !== 0) return;
        const s = internals(state);
        if (!s.decision) return;
        const viewer = s.decision.player;
        const view = projectForSearch(state, viewer);
        if (view.skeleton.opaque) {
          opaque++;
          expect(() => determinize(view, trueFill(state, view), cards(), 1)).toThrow(
            CannotDeterminize,
          );
          return;
        }
        const det = determinize(view, trueFill(state, view), cards(), 1);
        expect(checkInvariants(det)).toEqual([]);
        expect(layout(det)).toBe(layout(state));
        expect(internals(det).decision?.kind).toBe(s.decision.kind);
        const fromDet = legalActions(det).map((a) => strip(toView(a, view.skeleton.handles)));
        expect(sortJson(fromDet)).toEqual(sortJson(view.actions.map(strip)));
        checked++;
      });
    }
    expect(checked).toBeGreaterThan(200);
    // Opaque skeletons (a public reference to a hidden card) are rare.
    expect(opaque).toBeLessThan(checked / 20);
  });

  it('the decider’s legal actions do not depend on the hidden cards chosen by the fill', () => {
    const decks = metaDecks();
    const kaido = decks.findIndex((d) => d.leader === 'OP17-058');
    const rocks = decks.findIndex((d) => d.leader === 'OP17-039');
    const game = playRandomGame({ seed: 77, decks: [rocks, kaido], keepStates: true });
    let checked = 0;
    game.states.forEach((state, i) => {
      if (i % 3 !== 0) return;
      const s = internals(state);
      if (!s.decision) return;
      const view = projectForSearch(state, s.decision.player);
      if (view.skeleton.opaque) return;
      const fill = trueFill(state, view);
      // Reverse the order of the hidden cards: a different, equally legal guess.
      const keys = Object.keys(fill);
      const values = keys.map((k) => fill[k]!).reverse();
      const wrong = Object.fromEntries(keys.map((k, j) => [k, values[j]!]));
      const a = legalActions(determinize(view, fill, cards(), 3));
      const b = legalActions(determinize(view, wrong, cards(), 3));
      expect(sortJson(b.map(strip))).toEqual(sortJson(a.map(strip)));
      checked++;
    });
    expect(checked).toBeGreaterThan(50);
  });

  it('refuses a fill that leaves a hidden card out', () => {
    const decks = metaDecks();
    const game = playRandomGame({ seed: 5, decks: [0, 1], keepStates: true });
    const state = game.states[30]!;
    const view = projectForSearch(state, internals(state).decision!.player);
    const fill = trueFill(state, view);
    Reflect.deleteProperty(fill, Object.keys(fill)[0]!);
    expect(() => determinize(view, fill, cards(), 1)).toThrow(CannotDeterminize);
    expect(decks.length).toBeGreaterThan(1);
  });
});

describe('what battled this turn survives determinization (OP12-020 Zoro)', () => {
  const ZORO = 'OP12-020';
  /** p1's Zoro with 3 DON!! has attacked `target` (a rested Character, or the Leader). */
  const after = (target: 'character' | 'leader') => {
    const g = game(
      { leader: { card: ZORO, don: 3 } },
      { leader: PLAIN_BLUE, characters: [{ card: V.c1, rested: true }] },
    );
    g.act({
      type: 'attack',
      attacker: g.leader('p1'),
      target: target === 'leader' ? g.leader('p2') : g.find('p2', 'characters', V.c1),
    });
    passBlock(g);
    endCounter(g);
    while (g.decider === 'p2') g.act({ type: 'trigger', activate: false });
    return g.state;
  };
  const resets = (g: GameState) => legalActions(g).filter((a) => a.type === 'activate');

  it.each([
    ['character', 1],
    ['leader', 0],
  ] as const)('after battling a %s, the effect is offered as in the real state', (target, n) => {
    const real = after(target);
    expect(resets(real)).toHaveLength(n);
    const view = projectForSearch(real, 'p1');
    expect(view.skeleton.opaque).toBe(false);
    const det = determinize(view, trueFill(real, view), cards(), 1);
    expect(resets(det)).toHaveLength(n);
    if (n) {
      const s = internals(reduce(det, resets(det)[0]!).state);
      expect(s.cards[s.players.p1.leader]!.rested).toBe(false);
    }
  });

  it('the skeleton holds no engine id, for either player, though a battled card has left', () => {
    const g = game(
      { leader: ZORO, characters: [V.c7] },
      { leader: PLAIN_BLUE, characters: [{ card: V.c1, rested: true }] },
    );
    const target = g.find('p2', 'characters', V.c1);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target });
    passBlock(g);
    endCounter(g);
    const s = internals(g.state);
    // Both Characters battled; the K.O.'d one's old id is held by no card now.
    expect(s.hist?.battled).toHaveLength(2);
    expect(s.hist?.battled).toContain(target);
    expect(target in s.cards).toBe(false);
    for (const p of PLAYERS) {
      const view = projectForSearch(g.state, p);
      expect(view.skeleton.opaque).toBe(false);
      const text = JSON.stringify(view.skeleton);
      for (const id of [target, ...Object.keys(s.cards)]) expect(text).not.toContain(id);
    }
  });
});

describe('an effect whose card left for a hidden zone as its own cost (OP06-016 Raise Max)', () => {
  /** p1 has placed Raise Max at the bottom of the deck, and chooses a Character of p2's to give −3000. */
  const choosing = () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: ['OP06-016'] },
      { leader: PLAIN_BLUE, characters: [V.c1] },
    );
    const max = g.find('p1', 'characters', 'OP06-016');
    g.act({
      type: 'activate',
      card: max,
      ability: internals(g.state).defs['OP06-016']!.abilities[0]!.id,
    });
    while (dec(g)?.kind === 'optional') accept(g);
    expect(dec(g)?.kind).toBe('choose');
    const view = projectForSearch(g.state, 'p1');
    return { view, fill: trueFill(g.state, view) };
  };
  /** Cards of the guess hold none of it: the guess has another card at the bottom. */
  const without = (fill: Record<string, string>) =>
    Object.fromEntries(Object.entries(fill).map(([k, c]) => [k, c === 'OP06-016' ? V.c1 : c]));

  it('is known in a server game’s guess, and not guessed at when its card is unknown', () => {
    const { view, fill } = choosing();
    const s = internals(determinize(view, without(fill), cards(), 1, 'k'));
    expect(s.defs['OP06-016']?.abilities).toHaveLength(1);
    const but = (id: string) => (id === 'OP06-016' ? undefined : cards()(id));
    expect(() => determinize(view, without(fill), but, 1, 'k')).toThrow(CannotDeterminize);
  });

  it('is left as it was for the AI’s search, which gives no entropy', () => {
    const { view, fill } = choosing();
    const s = internals(determinize(view, without(fill), cards(), 1));
    expect(s.defs['OP06-016']).toBeUndefined();
  });
});
