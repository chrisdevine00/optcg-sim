/**
 * The hands-on table (chores.ts; owner, 2026-12-07): the steps read from the engine's events, the
 * board staged as it was before them, and the controller holding the game until they are done.
 */
import { afterEach, describe, expect, it } from 'vitest';
import type { Card } from '@optcg/cards';
import { AiSession, type GameInfo } from '@optcg/ai';
import type { Action, PlayerView, ProjectedView, SearchView } from '@optcg/engine';
import { GameSession } from '../src/session/session.ts';
import { choresFrom, currentRun, stage, type Chore } from '../src/play/game/chores.ts';
import { GameController, type AiPort } from '../src/play/game/controller.ts';
import {
  DEFAULT_HANDS_ON,
  parseHandsOn,
  setHandsOn,
  type ChoreGroup,
} from '../src/play/handsOn.ts';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { cardMap, metaDecks } from './support.ts';

const ALL = new Set<ChoreGroup>(['turnStart', 'pay', 'battle', 'cleanup', 'effects']);
const { mode: _m, ...LATE } = SCENARIOS.late!;

function session() {
  const cards = cardMap();
  return new GameSession((id) => cards.get(id), { scenario: LATE }, { p1: 'human', p2: 'human' });
}

/** Apply `a` for `p` and return the steps p1 does by hand for it. */
function step(s: GameSession, p: 'p1' | 'p2', a: Action, groups = ALL) {
  const before = s.view('p1');
  const slotsBefore = s.characterSlots('p1');
  const from = s.actionCount;
  s.apply(p, a);
  const after = s.view('p1');
  let id = 0;
  const chores = choresFrom({
    events: s.eventsFrom(from, 'p1'),
    before,
    after,
    me: 'p1',
    groups,
    slotsBefore,
    nextId: () => ++id,
  });
  return { before, after, chores };
}

const kinds = (cs: readonly Chore[]) => cs.map((c) => c.kind);
const shape = (v: ProjectedView) => ({
  don: v.don.p1,
  hand: v.zones.p1.hand.length,
  deck: v.zones.p1.deck.length,
  trash: v.zones.p1.trash.length,
  chars: v.zones.p1.characters.map((c) => `${c.card}:${c.rested ? 'R' : 'A'}:${c.don}`).sort(),
  leader: v.zones.p1.leader.map((c) => `${c.rested ? 'R' : 'A'}:${c.don}`),
});

/** Plays one card from p1's hand; returns the action. */
function playOne(s: GameSession): Action {
  const play = s.view('p1').actions.find((a) => a.type === 'playCard')!;
  expect(play).toBeTruthy();
  return play;
}

describe('steps from the engine’s events', () => {
  it('a play: the DON!! it costs are rested by hand; the play itself is the player’s own move', () => {
    const s = session();
    const { before, after, chores } = step(s, 'p1', playOne(s));
    expect(kinds(chores)).toContain('restDon');
    const rest = chores.find((c) => c.kind === 'restDon')!;
    expect(rest.n).toBe(before.don.p1.active - after.don.p1.active);
    expect(rest.group).toBe('pay');
    // Staged with every step pending, the DON!! are as they were; done, the board is the engine's.
    const staged = stage(after, 'p1', chores, s.characterSlots('p1')).view;
    expect(staged.don.p1).toEqual(before.don.p1);
    expect(staged.decision).toBeNull();
    expect(staged.actions).toEqual([]);
    expect(stage(after, 'p1', [], s.characterSlots('p1')).view.don.p1).toEqual(after.don.p1);
  });

  it('a group switched off makes no step', () => {
    const s = session();
    const { chores } = step(s, 'p1', playOne(s), new Set<ChoreGroup>(['turnStart']));
    expect(chores.filter((c) => c.kind === 'restDon')).toEqual([]);
  });

  it('an attack: the attacker is turned sideways by hand', () => {
    const s = session();
    const v = s.view('p1');
    const atk = v.actions.find(
      (a) => a.type === 'attack' && a.attacker === v.zones.p1.leader[0]!.handle,
    )!;
    const { after, chores } = step(s, 'p1', atk);
    const turn = chores.find((c) => c.kind === 'turn');
    expect(turn).toMatchObject({
      kind: 'turn',
      handle: v.zones.p1.leader[0]!.handle,
      group: 'battle',
    });
    const staged = stage(after, 'p1', chores, s.characterSlots('p1')).view;
    expect(staged.zones.p1.leader[0]!.rested).toBe(false);
    expect(after.zones.p1.leader[0]!.rested).toBe(true);
  });

  it('the start of a turn, in table order: DON!! back, stand up, draw, place DON!!', () => {
    const s = session();
    // p1 gives a DON!!, attacks with the Leader (rested), and ends the turn; p2 ends its turn.
    const v = s.view('p1');
    const leader = v.zones.p1.leader[0]!.handle;
    s.apply(
      'p1',
      v.actions.find((a) => a.type === 'giveDon' && a.target === leader)!,
    );
    const atk = s.view('p1').actions.find((a) => a.type === 'attack' && a.attacker === leader)!;
    s.apply('p1', atk);
    // Answer the battle with the plain choices until p1's Main phase is back, then end the turn.
    const plain = (p: 'p1' | 'p2') => {
      const acts = s.view(p).actions;
      return (
        acts.find((a) => a.type === 'block' && a.blocker === null) ??
        acts.find((a) => a.type === 'endCounter') ??
        acts.find((a) => a.type === 'trigger' && !a.activate) ??
        acts.find((a) => a.type === 'optional' && !a.accept) ??
        acts.find((a) => a.type === 'endTurn') ??
        acts.find((a) => a.type !== 'concede')!
      );
    };
    const mainOf = (p: 'p1' | 'p2') =>
      s.decider() === p &&
      s.view(p).decision?.kind === 'main' &&
      s.view(p).turn.battleStep === null;
    for (let i = 0; i < 60 && !mainOf('p1'); i++) s.apply(s.decider()!, plain(s.decider()!));
    s.apply(
      'p1',
      s.view('p1').actions.find((a) => a.type === 'endTurn')!,
    );
    for (let i = 0; i < 60; i++) {
      const d = s.decider()!;
      if (mainOf('p2')) {
        const r = step(
          s,
          'p2',
          s.view('p2').actions.find((a) => a.type === 'endTurn')!,
        );
        const k = kinds(r.chores);
        // Table order, each kind once (the stand-ups are a run).
        const order = ['donBack', 'stand', 'standDon', 'draw', 'placeDon'].filter((x) =>
          k.includes(x as Chore['kind']),
        );
        expect(k.filter((x, j) => x !== k[j - 1])).toEqual(order);
        expect(k).toContain('stand');
        expect(k).toContain('draw');
        expect(k).toContain('placeDon');
        expect(r.chores.every((c) => c.group === 'turnStart')).toBe(true);
        // Staged with every step pending: the board as it was after p1's last turn.
        const staged = stage(r.after, 'p1', r.chores, s.characterSlots('p1')).view;
        expect(shape(staged)).toEqual(shape(r.before));
        // A drawn card is back on the deck, and the hand is as it was.
        expect(staged.zones.p1.hand.length).toBe(r.after.zones.p1.hand.length - 1);
        return;
      }
      s.apply(d, plain(d));
    }
    throw new Error('p2 never reached its Main phase');
  });

  it("my K.O.'d Character goes to the trash by hand, from where it stood", () => {
    const s = session();
    const plain = (p: 'p1' | 'p2') => {
      const acts = s.view(p).actions;
      return (
        acts.find((a) => a.type === 'block' && a.blocker === null) ??
        acts.find((a) => a.type === 'endCounter') ??
        acts.find((a) => a.type === 'trigger' && !a.activate) ??
        acts.find((a) => a.type === 'optional' && !a.accept) ??
        acts.find((a) => a.type === 'endTurn') ??
        acts.find((a) => a.type !== 'concede')!
      );
    };
    const mainOf = (p: 'p1' | 'p2') =>
      s.decider() === p &&
      s.view(p).decision?.kind === 'main' &&
      s.view(p).turn.battleStep === null;
    // p1's weakest Character attacks (and is rested); then p1 ends the turn.
    const v = s.view('p1');
    const chars = [...v.zones.p1.characters].sort((a, b) => (a.power ?? 0) - (b.power ?? 0));
    const victim = chars.find((c) =>
      v.actions.some((a) => a.type === 'attack' && a.attacker === c.handle),
    )!;
    s.apply(
      'p1',
      v.actions.find((a) => a.type === 'attack' && a.attacker === victim.handle)!,
    );
    for (let i = 0; i < 60 && !mainOf('p1'); i++) s.apply(s.decider()!, plain(s.decider()!));
    s.apply(
      'p1',
      s.view('p1').actions.find((a) => a.type === 'endTurn')!,
    );
    for (let i = 0; i < 60 && !mainOf('p2'); i++) s.apply(s.decider()!, plain(s.decider()!));
    // p2 attacks it with its strongest Character, and p1 lets it fall.
    const w = s.view('p2');
    // (Handles are each viewer's own: p2 names the rested Character by its handle.)
    const target = w.zones.p1.characters.find((c) => c.rested && c.card === victim.card)!;
    const pw = (h: string) =>
      [...w.zones.p2.characters, ...w.zones.p2.leader].find((c) => c.handle === h)?.power ?? 0;
    const atk = w.actions
      .filter((a) => a.type === 'attack' && a.target === target.handle)
      .sort(
        (a, b) =>
          pw((b as { attacker: string }).attacker) - pw((a as { attacker: string }).attacker),
      )[0];
    expect(atk).toBeTruthy();
    const steps: Chore[] = [];
    let last = step(s, 'p2', atk!);
    steps.push(...last.chores);
    for (let i = 0; i < 30 && !mainOf('p2'); i++) {
      const d = s.decider()!;
      last = step(s, d, plain(d));
      steps.push(...last.chores);
    }
    const ko = steps.find((c) => c.kind === 'move' && c.to === 'trash');
    expect(ko).toMatchObject({ kind: 'move', from: 'characters', to: 'trash', group: 'cleanup' });
    expect(ko!.kind === 'move' && ko!.was?.card).toBe(victim.card);
    // Staged, it stands where it was (in its slot), and is not yet in the trash.
    const staged = stage(last.after, 'p1', [ko!], s.characterSlots('p1'));
    expect(staged.view.zones.p1.characters.map((c) => c.card)).toContain(victim.card);
    expect(staged.view.zones.p1.trash.length).toBe(last.after.zones.p1.trash.length - 1);
    expect(staged.slots.length).toBe(staged.view.zones.p1.characters.length);
  });

  it('the opponent’s own bookkeeping is never a step of mine', () => {
    const s = session();
    const before = s.view('p2');
    const from = s.actionCount;
    s.apply('p1', playOne(s));
    let id = 0;
    const theirs = choresFrom({
      events: s.eventsFrom(from, 'p2'),
      before,
      after: s.view('p2'),
      me: 'p2',
      groups: ALL,
      slotsBefore: [],
      nextId: () => ++id,
    });
    expect(theirs).toEqual([]);
  });

  it('a run of one kind may be done in any order; the next kind waits', () => {
    const base = { group: 'turnStart' as const, n: 1, done: 0 };
    const cs: Chore[] = [
      { ...base, id: 1, kind: 'stand', handle: 'a' },
      { ...base, id: 2, kind: 'stand', handle: 'b' },
      { ...base, id: 3, kind: 'draw', handle: 'c' },
    ];
    expect(currentRun(cs).map((c) => c.id)).toEqual([1, 2]);
    expect(currentRun(cs.slice(2)).map((c) => c.id)).toEqual([3]);
  });
});

describe('the setting', () => {
  afterEach(() => setHandsOn(DEFAULT_HANDS_ON));
  it('a broken or unknown stored value is the default; known groups are kept', () => {
    expect(parseHandsOn(null)).toEqual(DEFAULT_HANDS_ON);
    expect(parseHandsOn('x')).toEqual(DEFAULT_HANDS_ON);
    const p = parseHandsOn({ on: true, groups: { pay: false, nonsense: true } });
    expect(p.on).toBe(true);
    expect(p.groups.pay).toBe(false);
    expect(p.groups.turnStart).toBe(true);
    expect('nonsense' in p.groups).toBe(false);
  });
});

class PlainAi implements AiPort {
  private readonly session: AiSession;
  private n = 1;
  constructor(cards: Card[], game: GameInfo) {
    const map = new Map(cards.map((c) => [c.id, c] as const));
    for (const [id, c] of cardMap()) if (!map.has(id)) map.set(id, c);
    this.session = new AiSession({
      tier: 'pirate',
      ownDeck: game.ownDeck,
      cards: map,
      leader: game.leader,
      opponentLeader: game.opponentLeader,
      budgets: 'iterations',
    });
  }
  planTurn() {
    return { id: this.n++, result: Promise.resolve() };
  }
  decide(view: PlayerView | SearchView) {
    const acts = view.actions.filter((a) => a.type !== 'concede');
    const action =
      acts.find((a) => a.type === 'block' && a.blocker === null) ??
      acts.find((a) => a.type === 'endCounter') ??
      acts.find((a) => a.type === 'trigger' && !a.activate) ??
      acts.find((a) => a.type === 'optional' && !a.accept) ??
      acts.find((a) => a.type === 'endTurn') ??
      acts[0]!;
    const explanation = this.session.explain(view as SearchView, action);
    return {
      id: this.n++,
      result: Promise.resolve({ action, explanation, alternatives: [], ms: 0 }),
    };
  }
  reveal() {}
  cancel() {}
  reset() {}
  terminate() {}
}

const settle = (ms = 60) => new Promise((r) => setTimeout(r, ms));

function controller() {
  const kaido = metaDecks().find((d) => d.leader === 'OP17-058')!.main;
  return new GameController(
    cardMap(),
    { scenario: LATE },
    {
      mode: 'ai',
      human: 'p1',
      names: { p1: 'You', p2: 'Kaido' },
      tier: 'pirate',
      autoSkip: true,
      alwaysSkip: false,
      speed: 4,
      aiCardIds: [LATE.p2.leader as string, ...kaido],
      aiDeck: kaido,
      aiPort: (cards, game) => new PlainAi(cards, game),
    },
  );
}

describe('the controller holds the game until the steps are done', () => {
  afterEach(() => setHandsOn(DEFAULT_HANDS_ON));

  it('after a play: no decision, no action, until the DON!! are rested one by one', async () => {
    setHandsOn({ on: true, groups: { ...DEFAULT_HANDS_ON.groups } });
    const ctl = controller();
    ctl.start();
    await settle();
    const before = ctl.view().don.p1;
    const play = ctl.actions().find((a) => a.type === 'playCard')!;
    expect(ctl.act(play)).toBe(true);
    await settle();
    const rest = ctl.pendingChores().find((c) => c.kind === 'restDon');
    expect(rest).toBeTruthy();
    expect(ctl.actions()).toEqual([]);
    expect(ctl.view().decision).toBeNull();
    expect(ctl.view().don.p1.active).toBe(before.active);
    const n = rest!.n;
    for (let i = 0; i < n; i++) {
      expect(ctl.choreRun()[0]?.kind).toBe('restDon');
      expect(ctl.doChore()).toBe(true);
      expect(ctl.view().don.p1.active).toBe(before.active - i - 1);
    }
    // Any steps after the payment (an Event to the trash), then the game goes on.
    ctl.doAllChores();
    await settle();
    expect(ctl.pendingChores()).toEqual([]);
    expect(ctl.actions().length).toBeGreaterThan(0);
    ctl.dispose();
  });

  it('switching the mode off does every step left at once', async () => {
    setHandsOn({ on: true, groups: { ...DEFAULT_HANDS_ON.groups } });
    const ctl = controller();
    ctl.start();
    await settle();
    ctl.act(ctl.actions().find((a) => a.type === 'playCard')!);
    await settle();
    expect(ctl.pendingChores().length).toBeGreaterThan(0);
    setHandsOn(DEFAULT_HANDS_ON);
    ctl.handsOnChanged();
    await settle();
    expect(ctl.pendingChores()).toEqual([]);
    expect(ctl.actions().length).toBeGreaterThan(0);
    ctl.dispose();
  });

  it('the record is the same with the mode on or off (the steps are never actions)', async () => {
    const play = async (on: boolean) => {
      setHandsOn(on ? { on: true, groups: { ...DEFAULT_HANDS_ON.groups } } : DEFAULT_HANDS_ON);
      const ctl = controller();
      ctl.start();
      await settle();
      ctl.act(ctl.actions().find((a) => a.type === 'playCard')!);
      await settle();
      while (ctl.pendingChores().length) ctl.doChore();
      await settle();
      ctl.act(ctl.actions().find((a) => a.type === 'endTurn')!);
      await settle(400);
      ctl.doAllChores();
      await settle(200);
      // (An action's intent id is random per run; everything else must match.)
      const r = ctl.session
        .exportRecord()
        .actions.map(({ intentId: _i, ...a }) => JSON.stringify(a));
      ctl.dispose();
      return r;
    };
    const off = await play(false);
    const on = await play(true);
    expect(on.length).toBeGreaterThan(2);
    expect(on).toEqual(off.slice(0, on.length));
  });

  it('off (the default), nothing changes: no step is ever made', async () => {
    const ctl = controller();
    ctl.start();
    await settle();
    ctl.act(ctl.actions().find((a) => a.type === 'playCard')!);
    await settle();
    expect(ctl.pendingChores()).toEqual([]);
    ctl.dispose();
  });
});
