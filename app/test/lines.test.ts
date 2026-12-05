/**
 * The board lessons for a deck's own lines (owner, 2026-12-05). Each lesson's position is valid on
 * the real engine; at every decision the lesson allows a non-empty subset of the engine's own legal
 * actions; the taught line finishes the lesson; the wrong order is refused with the stage's words.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  checkInvariants,
  createFromScenario,
  type Action,
  type ProjectedView,
} from '@optcg/engine';
import { deckCoverage } from '../src/play/setup/decks.ts';
import { TRAINING_DECKS } from '../src/decks/training.ts';
import { F, FRANKY_LESSONS, O, idOf } from '../src/lines/franky.ts';
import {
  finishedLessons,
  isFinished,
  lessonCardIds,
  lessonsFor,
  markFinished,
  notInList,
} from '../src/lines/index.ts';
import { LineRunner } from '../src/lines/runner.ts';
import { cardMap, lookup } from './support.ts';

class MemStorage {
  private m = new Map<string, string>();
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}
beforeEach(() => {
  vi.stubGlobal('window', { localStorage: new MemStorage() });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until(cond: () => boolean, ms = 25_000): Promise<void> {
  const t0 = Date.now();
  while (!cond()) {
    if (Date.now() - t0 > ms) throw new Error('timed out waiting');
    await sleep(5);
  }
}

/** A move of the taught line: the first legal action it matches is played. */
type Move = (a: Action, v: ProjectedView) => boolean;
const play =
  (id: string): Move =>
  (a, v) =>
    a.type === 'playCard' && idOf(v, a.card) === id;
const activate =
  (id: string): Move =>
  (a, v) =>
    a.type === 'activate' && idOf(v, a.card) === id;
const pick =
  (id: string): Move =>
  (a, v) =>
    a.type === 'pick' && typeof a.choice === 'string' && idOf(v, a.choice) === id;
const rested: Move = (a) =>
  a.type === 'pick' &&
  typeof a.choice === 'object' &&
  'from' in a.choice &&
  a.choice.from === 'costRested';
const option =
  (o: string): Move =>
  (a) =>
    a.type === 'pick' &&
    typeof a.choice === 'object' &&
    'option' in a.choice &&
    a.choice.option === o;
const give =
  (id: string): Move =>
  (a, v) =>
    a.type === 'giveDon' && idOf(v, a.target) === id;
const attack =
  (from: string, to: string): Move =>
  (a, v) =>
    a.type === 'attack' && idOf(v, a.attacker) === from && idOf(v, a.target) === to;
const accept: Move = (a) => a.type === 'optional' && a.accept;
const counter =
  (id: string): Move =>
  (a, v) =>
    a.type === 'counter' && idOf(v, a.card) === id;
const endCounter: Move = (a) => a.type === 'endCounter';
const done: Move = (a) => a.type === 'done';

/** The taught line of each lesson, in order. */
const LINES: Record<string, Move[]> = {
  'free-stage': [
    play(F.NAMI),
    pick(F.SUNNY),
    activate(F.LEADER),
    rested,
    pick(F.SHARK),
    option('1'),
    play(F.LAW),
    done,
  ],
  'stage-counter': [accept, done, counter(F.MERRY), endCounter],
  'zambai-swap': [
    play(F.ZAMBAI),
    activate(F.ZAMBAI),
    give(F.ZAMBAI),
    attack(F.ZAMBAI, O.LEADER),
    activate(F.LEADER),
    rested,
    pick(F.HORSE),
    option('1'),
  ],
  'franky-rest': [
    play(F.FRANKY),
    pick(F.FAMILY),
    pick(O.WANDA),
    activate(F.HORSE),
    pick(F.FRANKY),
    attack(F.FRANKY, O.WANDA),
  ],
  'sunny-double': [
    attack(F.FRANKY, O.LEADER),
    activate(F.SUNNY),
    rested,
    rested,
    pick(F.FRANKY),
    give(F.FRANKY),
    attack(F.FRANKY, O.LEADER),
    attack(F.LEADER, O.LEADER),
  ],
  'luffy-lock': [
    play(F.LUFFY),
    option('3'),
    pick(O.WANDA),
    attack(F.FRANKY, O.LEADER),
    attack(F.LEADER, O.LEADER),
  ],
};

const runner = (id: string) => {
  const lesson = FRANKY_LESSONS.find((l) => l.id === id)!;
  let finished = 0;
  const r = new LineRunner({ cards: cardMap(), lesson, speed: 4, onFinished: () => finished++ });
  return { r, lesson, finished: () => finished };
};

/** Waits for the player's decision (the opponent's script and the pacing run in between). */
async function myTurn(r: LineRunner): Promise<void> {
  await until(() => r.done || (r.ctl.myDecision() && r.ctl.actions().length > 0));
}

/** Plays `moves`; order decisions (the bottom of the deck after a search) take the first card. */
async function playLine(r: LineRunner, moves: Move[]): Promise<void> {
  for (const m of moves) {
    for (;;) {
      await myTurn(r);
      if (r.done) return;
      const v = r.ctl.view();
      if (v.decision?.kind !== 'order') break;
      expect(r.ctl.act(r.ctl.actions().find((a) => a.type === 'order')!)).toBe(true);
    }
    const v = r.ctl.view();
    const legal = r.ctl.actions();
    // What the lesson offers is a non-empty part of what the engine allows.
    expect(legal.length).toBeGreaterThan(0);
    const all = r.ctl.session.view('p1').actions.map((a) => JSON.stringify(a));
    for (const a of legal) expect(all).toContain(JSON.stringify(a));
    const a = legal.find((x) => m(x, v));
    if (!a) {
      // A choice the engine settled by itself (one candidate) is not asked: go on to the next move.
      continue;
    }
    expect(r.ctl.act(a)).toBe(true);
  }
  for (;;) {
    await myTurn(r);
    if (r.done || r.ctl.view().decision?.kind !== 'order') break;
    r.ctl.act(r.ctl.actions().find((a) => a.type === 'order')!);
  }
}

describe('the Franky lessons', () => {
  it('there are six, each with a taught line in this test', () => {
    expect(FRANKY_LESSONS.map((l) => l.id)).toEqual(Object.keys(LINES));
    expect(lessonsFor('OP18-021-franky')).toBe(FRANKY_LESSONS);
    expect(lessonsFor('OP17-039-rocks')).toEqual([]);
  });

  it.each(FRANKY_LESSONS.map((l) => [l.id, l] as const))(
    '%s is a valid position on the real engine',
    (_id, lesson) => {
      const { state } = createFromScenario({ ...lesson.scenario, cards: lookup });
      expect(checkInvariants(state)).toEqual([]);
    },
  );

  it('every card in a position plays fully (no card the engine cannot run)', () => {
    for (const lesson of FRANKY_LESSONS) {
      const ids = lessonCardIds(lesson);
      for (const id of ids) expect(cardMap().has(id), id).toBe(true);
      const cov = deckCoverage(
        { spec: { leader: F.LEADER, main: ids } } as Parameters<typeof deckCoverage>[0],
        cardMap(),
      );
      expect(cov.notAutomated, lesson.id).toBe(0);
    }
  });

  it('the player’s cards are cards of the Standard list', () => {
    const standard = TRAINING_DECKS.find((d) => d.id === 'training:franky-base')!;
    const main = standard.main.map(([, id]) => id);
    for (const lesson of FRANKY_LESSONS) {
      const p1 = lesson.scenario.p1;
      const placed = [
        ...(p1.hand ?? []),
        ...(p1.deck ?? []),
        ...(p1.characters ?? []).map((c) => (typeof c === 'string' ? c : c.card)),
        ...(p1.stage ? [typeof p1.stage === 'string' ? p1.stage : p1.stage.card] : []),
      ];
      for (const id of placed) expect(main, `${lesson.id}: ${id}`).toContain(id);
      expect(notInList(lesson, main)).toEqual([]);
    }
  });

  it.each(Object.keys(LINES))('%s: the taught line finishes the lesson', async (id) => {
    const { r, lesson, finished } = runner(id);
    await playLine(r, LINES[id]!);
    await until(() => r.done);
    expect(r.stage).toBe(lesson.stages.length);
    expect(finished()).toBe(1);
    expect(r.notice).toBeNull();
    r.dispose();
  });

  it('free-stage refuses the Leader before Nami, and the active DON!! after', async () => {
    const { r, lesson } = runner('free-stage');
    await myTurn(r);
    const v = r.ctl.view();
    const leaderFirst = r.ctl.session
      .view('p1')
      .actions.find((a) => a.type === 'activate' && idOf(v, a.card) === F.LEADER)!;
    expect(leaderFirst).toBeTruthy();
    expect(r.ctl.act(leaderFirst)).toBe(false);
    expect(r.notice).toBe(lesson.stages[0]!.blocked);
    await playLine(r, [play(F.NAMI), pick(F.SUNNY)]);
    await until(() => r.stage === 1);
    expect(r.notice).toBeNull();
    await playLine(r, [activate(F.LEADER)]);
    await myTurn(r);
    const active = r.ctl.session
      .view('p1')
      .actions.find(
        (a) =>
          a.type === 'pick' &&
          typeof a.choice === 'object' &&
          'from' in a.choice &&
          a.choice.from === 'costActive',
      )!;
    expect(active).toBeTruthy();
    expect(r.ctl.act(active)).toBe(false);
    expect(r.notice).toBe(lesson.stages[1]!.blocked);
    r.dispose();
  });

  it('sunny-double refuses DON!! on Franky before his first attack', async () => {
    const { r, lesson } = runner('sunny-double');
    await myTurn(r);
    const v = r.ctl.view();
    const don = r.ctl.session.view('p1').actions.find((a) => give(F.FRANKY)(a, v))!;
    expect(don).toBeTruthy();
    expect(r.ctl.act(don)).toBe(false);
    expect(r.notice).toBe(lesson.stages[0]!.blocked);
    r.dispose();
  });

  it('luffy-lock: without the lock their Blocker blocks, with it the attack lands', async () => {
    // The lesson's opponent blocks when it can: Franky's attack before Luffy is played is blocked.
    const lesson = FRANKY_LESSONS.find((l) => l.id === 'luffy-lock')!;
    const open = {
      ...lesson,
      stages: lesson.stages.map((s) => ({ ...s, allowed: () => true, done: () => false })),
    };
    const r = new LineRunner({ cards: cardMap(), lesson: open, speed: 4 });
    await myTurn(r);
    await playLine(r, [attack(F.FRANKY, O.LEADER)]);
    await until(() => r.ctl.myDecision() && r.ctl.view().battle === null);
    const v = r.ctl.view();
    // Wanda stepped in front (and lost the tie at 7000): their last Life is still there.
    expect(v.zones.p2.life.length).toBe(1);
    expect(v.zones.p2.characters.some((c) => c.card === O.WANDA)).toBe(false);
    r.dispose();
  });

  it('stage-counter starts again when the hit lands', async () => {
    const lesson = FRANKY_LESSONS.find((l) => l.id === 'stage-counter')!;
    const open = { ...lesson, stages: lesson.stages.map((s) => ({ ...s, allowed: () => true })) };
    const r = new LineRunner({ cards: cardMap(), lesson: open, speed: 4 });
    const first = r.attempt;
    await myTurn(r);
    // Decline Shark Submerge 3, then take the hit.
    await playLine(r, [(a) => a.type === 'optional' && !a.accept, endCounter]);
    await until(() => r.attempt > first);
    expect(r.stage).toBe(0);
    expect(r.notice).toMatch(/started again/);
    r.dispose();
  });
});

describe('finished lessons', () => {
  it('are remembered per archetype and lesson, once each', () => {
    expect(finishedLessons()).toEqual([]);
    markFinished('OP18-021-franky', 'free-stage');
    markFinished('OP18-021-franky', 'free-stage');
    expect(finishedLessons()).toEqual(['OP18-021-franky/free-stage']);
    expect(isFinished(finishedLessons(), 'OP18-021-franky', 'free-stage')).toBe(true);
    expect(isFinished(finishedLessons(), 'OP18-021-franky', 'luffy-lock')).toBe(false);
  });
  it('a list that runs none of a lesson’s card is told which', () => {
    const pudding = TRAINING_DECKS.find((d) => d.id === 'training:franky-gp-pudding')!;
    const main = pudding.main.map(([, id]) => id);
    const zambai = FRANKY_LESSONS.find((l) => l.id === 'zambai-swap')!;
    expect(notInList(zambai, main)).toEqual([F.ZAMBAI]);
  });
});
