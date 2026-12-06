/**
 * Watch mode: the AI plays both seats, each from its own worker with its own deck only; the page's
 * model turns the decisions and the owner's flags into notes and a game file.
 */
import { describe, expect, it } from 'vitest';
import type { Card } from '@optcg/cards';
import type { GameInfo } from '@optcg/ai';
import { AiSession, priorCardIds } from '@optcg/ai';
import type { DeckSpec, PlayerView, SearchView } from '@optcg/engine';
import { GameController, type AiPort } from '../src/play/game/controller.ts';
import {
  choiceFromQuery,
  notesText,
  queryOf,
  sideNames,
  watchFile,
  type DecisionRow,
  type WatchHeader,
} from '../src/watch/model.ts';
import { cardMap, metaDecks } from './support.ts';

class InProcessAi implements AiPort {
  private readonly session: AiSession;
  private n = 1;
  constructor(cards: Card[], game: GameInfo) {
    this.session = new AiSession({
      tier: game.tier,
      ownDeck: game.ownDeck,
      cards: new Map(cards.map((c) => [c.id, c] as const)),
      leader: game.leader,
      opponentLeader: game.opponentLeader,
      budgets: 'iterations',
    });
  }
  planTurn(view: SearchView, seed: number) {
    this.session.planTurn(view, seed);
    return { id: this.n++, result: Promise.resolve() };
  }
  decide(view: PlayerView | SearchView, _tier: string, seed: number) {
    const d = this.session.decide(view, seed);
    return { id: this.n++, result: Promise.resolve({ ...d, ms: 0 }) };
  }
  reveal() {}
  cancel() {}
  reset() {}
  terminate() {}
}

const decks = metaDecks();
const A = decks[0];
// Another Leader, so the two lists differ.
const B = decks.find((d) => d.leader !== A!.leader);

function watchGame(seed: number, seen: { cards: Card[]; game: GameInfo }[] = []) {
  return new GameController(
    cardMap(),
    { setup: { seed, decks: { p1: A!, p2: B! } } },
    {
      mode: 'watch',
      human: 'p1',
      names: sideNames('Side A', 'Side B'),
      tier: 'rookie',
      autoSkip: true,
      alwaysSkip: false,
      speed: 4,
      aiBudgets: 'iterations',
      watch: {
        decks: { p1: A!.main, p2: B!.main },
        cardIds: { p1: [A!.leader, ...A!.main], p2: [B!.leader, ...B!.main] },
        tiers: { p1: 'rookie', p2: 'rookie' },
      },
      aiPort: (cards, game) => {
        seen.push({ cards, game });
        return new InProcessAi(cards, game);
      },
    },
  );
}

async function playOut(ctl: GameController): Promise<void> {
  ctl.start();
  // Skip runs the game to the end at no pace (nothing in watch mode stops a skip).
  ctl.skip();
  for (let i = 0; i < 600 && ctl.session.decider() !== null; i++)
    await new Promise((r) => setTimeout(r, 5));
}

describe('watch mode: the AI on both seats', () => {
  it('gives each seat its own worker with its own deck, and plays the game to the end', async () => {
    const seen: { cards: Card[]; game: GameInfo }[] = [];
    const ctl = watchGame(11, seen);
    expect(seen).toHaveLength(2);
    const [w1, w2] = seen;
    expect(w1!.game.leader).toBe(A!.leader);
    expect(w1!.game.ownDeck).toEqual(A!.main);
    expect(w2!.game.leader).toBe(B!.leader);
    expect(w2!.game.ownDeck).toEqual(B!.main);
    // A worker is sent its own cards and the public prior for the other Leader, nothing else.
    const allowed = (own: DeckSpec, opp: DeckSpec) =>
      new Set([own.leader, ...own.main, opp.leader, ...priorCardIds(opp.leader)]);
    const a = allowed(A!, B!);
    const b = allowed(B!, A!);
    expect(w1!.cards.filter((c) => !a.has(c.id))).toEqual([]);
    expect(w2!.cards.filter((c) => !b.has(c.id))).toEqual([]);
    expect(ctl.seatOf('p1')).toBe('ai');
    expect(ctl.seatOf('p2')).toBe('ai');
    expect(ctl.canRewind()).toBe(false);
    await playOut(ctl);
    expect(ctl.session.view('p1').result).not.toBeNull();
    expect(ctl.myDecision()).toBe(false);
    const seats = new Set(ctl.decisions.map((d) => d.seat));
    expect(seats).toEqual(new Set(['p1', 'p2']));
    // Every applied action was an AI decision or an auto-applied window: none came from a person.
    expect(ctl.decisions.length).toBeGreaterThan(10);
    expect(ctl.decisions.every((d) => d.index < ctl.session.actionCount)).toBe(true);
    // Both sides are named: neither is "You".
    expect(ctl.names().hotseat).toBe(true);
    ctl.dispose();
  }, 60_000);

  it('plays the same game from the same seed (repeatable search)', async () => {
    const one = watchGame(23);
    await playOut(one);
    const two = watchGame(23);
    await playOut(two);
    // The same actions in the same order (each move's intent id is random and is no choice).
    const plain = (c: GameController) =>
      c.session.exportRecord().actions.map(({ intentId: _, ...a }) => a);
    expect(plain(two)).toEqual(plain(one));
    one.dispose();
    two.dispose();
  }, 60_000);

  it('switches the side the screen shows', () => {
    const ctl = watchGame(5);
    expect(ctl.me).toBe('p1');
    ctl.watchFrom('p2');
    expect(ctl.me).toBe('p2');
    ctl.dispose();
  });
});

describe('watch model', () => {
  const known = (id: string) => id === 'x' || id === 'y';
  it('reads a choice from the address, with defaults for what is missing or unknown', () => {
    const c = choiceFromQuery(
      '?a=y&b=nope&ta=warlord&tb=emperor&first=b&seed=42&start=1',
      {
        a: 'x',
        b: 'x',
      },
      known,
    );
    expect(c).toEqual({
      a: 'y',
      b: 'x',
      tierA: 'warlord',
      tierB: 'pirate',
      first: 'b',
      seed: 42,
      repeatable: true,
      start: true,
    });
    expect(choiceFromQuery('', { a: 'x', b: 'y' }, known).first).toBe('roll');
    expect(choiceFromQuery('?timed=1', { a: 'x', b: 'y' }, known).repeatable).toBe(false);
  });

  it('writes an address that reads back as the same choice', () => {
    const c = {
      a: 'x',
      b: 'y',
      tierA: 'rookie',
      tierB: 'warlord',
      first: 'a',
      repeatable: false,
    } as const;
    const back = choiceFromQuery(queryOf(c, 9), { a: 'y', b: 'x' }, known);
    expect(back).toEqual({ ...c, seed: 9, start: false });
  });

  it('names the sides by Leader, A and B in a mirror', () => {
    expect(sideNames('Franky', 'Spandam')).toEqual({ p1: 'Franky', p2: 'Spandam' });
    expect(sideNames('Franky', 'Franky')).toEqual({ p1: 'Franky (A)', p2: 'Franky (B)' });
  });

  const header: WatchHeader = {
    names: { p1: 'Franky', p2: 'Spandam' },
    decks: {
      p1: { id: 'training:franky-base', title: 'Franky · Standard' },
      p2: { id: 'OP18-079-spandam', title: 'Spandam · Standard' },
    },
    tiers: { p1: 'pirate', p2: 'warlord' },
    seed: 77,
    repeatable: true,
    first: 'p2',
    status: 'Spandam won on turn 9',
    url: 'https://example.test/watch?a=x',
  };
  const rows: DecisionRow[] = [
    {
      index: 40,
      move: 40,
      seat: 'p1',
      turn: 4,
      kind: 'main',
      text: 'Attacked the Leader with Franky.',
      explanation: {
        conceptId: 'tempo',
        claim: 'It attacked to take a Life card.',
        evidence: [{ text: 'Their hand is small.' }],
        line: null,
        outcome: '',
        certainty: 'any-hand',
        nextTime: '',
        lessonId: '',
        sources: [],
      },
      options: 6,
      ms: 120,
      rollouts: 900,
      planned: true,
      action: { type: 'endTurn', player: 'p1' },
    },
    {
      index: 41,
      move: 41,
      seat: 'p2',
      turn: 4,
      kind: 'block',
      text: '',
      explanation: null,
      options: 1,
      ms: 0,
      action: { type: 'block', blocker: null, player: 'p2' },
    },
  ];

  it('writes notes with the seed, both decks and each flagged move with its reason and note', () => {
    const text = notesText(header, rows, [{ index: 40, note: 'Should have played Zambai first.' }]);
    expect(text).toContain('Seed 77 (repeatable');
    expect(text).toContain('Franky: Franky · Standard (training:franky-base), Pirate');
    expect(text).toContain('Spandam went first');
    expect(text).toContain('Turn 4, Franky, action 40: Attacked the Leader with Franky.');
    expect(text).toContain("The AI's reason: It attacked to take a Life card.");
    expect(text).toContain('Its evidence: Their hand is small.');
    expect(text).toContain('6 legal answers, 900 rollouts, from its turn plan');
    expect(text).toContain('Note: Should have played Zambai first.');
    expect(notesText(header, rows, [])).toContain('No moves flagged.');
  });

  it('builds a game file with the record, the decisions and the flags', () => {
    const record = { start: { setup: { seed: 77 } }, actions: [], rewinds: [] } as never;
    const f = watchFile(header, rows, [{ index: 41, note: '' }], record);
    expect(f.kind).toBe('optcg-sim.watch');
    expect(f.decisions.map((d) => d.claim)).toEqual([
      'It attacked to take a Life card.',
      'no reason given',
    ]);
    expect(f.flags).toEqual([{ index: 41, note: '' }]);
    expect(f.record).toBe(record);
  });
});
