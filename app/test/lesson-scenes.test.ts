/**
 * The lessons' scenes, on the real engine: every position is valid, the right play meets the aim, every
 * mistake the lesson speaks about gets its sentence, and no line of legal play leaves the player stuck.
 */
import { describe, expect, it, vi } from 'vitest';
import {
  checkInvariants,
  createFromScenario,
  type Action,
  type ProjectedView,
} from '@optcg/engine';
import { idOf } from '../src/lines/franky.ts';
import { lessonCardIds } from '../src/lines/index.ts';
import { lastDuel, LineRunner, shortBy } from '../src/lines/runner.ts';
import { LESSONS } from '../src/learn/lessons.ts';
import { SCENE_IDS } from '../src/lessons/ids.ts';
import { C, SCENES, T } from '../src/lessons/scenes.ts';
import { cardMap, lookup } from './support.ts';

vi.setConfig({ maxConcurrency: 40, testTimeout: 60_000 });

type Move = (a: Action, v: ProjectedView) => boolean;
const play =
  (id: string): Move =>
  (a, v) =>
    a.type === 'playCard' && idOf(v, a.card) === id;
const give =
  (id: string): Move =>
  (a, v) =>
    a.type === 'giveDon' && idOf(v, a.target) === id;
const hit =
  (from: string, to: string = T.LEADER): Move =>
  (a, v) =>
    a.type === 'attack' && idOf(v, a.attacker) === from && idOf(v, a.target) === to;
const pick =
  (id: string): Move =>
  (a, v) =>
    a.type === 'pick' && typeof a.choice === 'string' && idOf(v, a.choice) === id;
const counter =
  (id: string, on: string = C.LEADER): Move =>
  (a, v) =>
    a.type === 'counter' && idOf(v, a.card) === id && idOf(v, a.target) === on;
const stop: Move = (a) => a.type === 'endCounter';
const use =
  (id: string): Move =>
  (a, v) =>
    a.type === 'activate' && idOf(v, a.card) === id;
const block: Move = (a) => a.type === 'block' && a.blocker !== null;
/** Let this attack through. */
const pass: Move = (a) => (a.type === 'block' && a.blocker === null) || a.type === 'endCounter';
const trigger: Move = (a) => a.type === 'trigger' && a.activate;
const toHand: Move = (a) => a.type === 'trigger' && !a.activate;
const done: Move = (a) => a.type === 'done';
const end: Move = (a) => a.type === 'endTurn';
const L = C.LEADER;

/** The right play, and plays that miss with the start of what is said about them. */
const PLAYS: Record<string, { right: Move[]; wrong: [Move[], RegExp][] }> = {
  'L03/pay-and-power': {
    right: [give(L), hit(L, T.AO), play(C.USOPP)],
    wrong: [
      [[play(C.STUSSY), hit(L, T.AO)], /still there/],
      [[give(L), give(L), hit(L, T.AO), end], /is gone, but/],
    ],
  },
  'L03/where-it-counts': {
    right: [give(L), give(L), hit(L, T.OARS)],
    wrong: [[[give(L), give(C.JINBE), hit(L, T.OARS)], /still standing/]],
  },
  'L04/ties': {
    right: [hit(L, T.ELMY)],
    wrong: [
      [[hit(L, T.OARS)], /does nothing/],
      [[hit(L)], /no Character/],
    ],
  },
  'L04/just-played': {
    right: [give(C.JINBE), hit(C.JINBE), hit(L)],
    wrong: [
      [[play(C.USOPP), hit(L), hit(C.JINBE)], /Usopp cannot attack/],
      [[hit(L), hit(C.JINBE), end], /Jinbe has 4000/],
    ],
  },
  'L05/step-in': { right: [block], wrong: [[[pass, pass], /took a Life card/]] },
  'L05/one-card': {
    right: [counter(C.USOPP)],
    wrong: [
      [[counter(C.JINBE)], /is a tie/],
      [[pass, pass], /could have stopped it/],
      [[counter(C.JINBE), counter(C.VEGAPUNK)], /two cards/],
    ],
  },
  'L06/pull-the-trigger': {
    right: [trigger, pick(T.DECALVAN)],
    wrong: [[[toHand], /still there/]],
  },
  'L06/double-attack': {
    right: [pass, pass, block],
    wrong: [
      [[block], /0 Life/],
      [[pass, pass, pass, pass], /0 Life/],
    ],
  },
  'L07/rush': {
    right: [play(C.LUFFY), hit(C.LUFFY), hit(L)],
    wrong: [
      [[play(C.CHOPPER), hit(L)], /Chopper has to wait/],
      [[hit(L), end], /two hits/],
    ],
  },
  'L07/don-condition': {
    right: [play(C.ZORO), give(C.ZORO), give(C.ZORO), hit(C.ZORO), hit(L)],
    wrong: [[[play(C.ZORO), give(L), give(L), hit(L)], /One attack is not enough/]],
  },
  'L25/right-now': {
    right: [hit(L, T.ELMY)],
    wrong: [[[hit(L, T.AO)], /back to 5000/]],
  },
  'L25/shrink': {
    right: [play(C.PISTOL), pick(T.OARS), pick(T.OARS)],
    wrong: [
      [[play(C.PISTOL), pick(T.JOZU)], /Jozu/],
      [[play(C.PISTOL), pick(T.AO), pick(T.AO)], /A.O. fell/],
    ],
  },
  'L26/out-of-reach': {
    right: [give(C.ROBIN), give(C.ROBIN), hit(C.ROBIN), pick(T.DECALVAN)],
    wrong: [[[hit(C.ROBIN)], /needs 2 DON/]],
  },
  'L26/leader-or-character': {
    right: [play(C.WHIP), pick(C.JINBE), pick(T.VISTA), hit(C.JINBE), hit(L)],
    wrong: [
      [[play(C.WHIP), pick(L), pick(T.VISTA), hit(L), hit(C.JINBE)], /Only one got through/],
      [[give(C.JINBE), hit(C.JINBE), hit(L), end], /Only one got through/],
    ],
  },
  'L27/their-turn-power': {
    right: [give(C.USOPP), give(C.USOPP), end],
    wrong: [
      [[give(L), give(L), end], /fell at 3000/],
      [[end], /fell at 3000/],
    ],
  },
  'L27/leave-one-up': {
    right: [play(C.JINBE), end, use(C.GUARD), pick(L)],
    wrong: [
      [[play(C.ROBIN), end], /last Life card/],
      [[end, use(C.GUARD), pick(L)], /DON!! for a Character/],
    ],
  },
  'L18/keep-a-shield': {
    right: [play(C.CHOPPER), play(C.USOPP), end, counter(C.USOPP)],
    wrong: [
      [[play(C.USOPP), play(C.USOPP), end, counter(C.CHOPPER)], /You lost/],
      [[end, counter(C.USOPP)], /played nothing/],
    ],
  },
  'L18/right-size': {
    right: [counter(C.JINBE), stop, counter(C.USOPP)],
    wrong: [[[counter(C.USOPP)], /A hit landed/]],
  },
  'L10/plain-hit': {
    right: [pass, pass],
    wrong: [[[counter(C.USOPP)], /spent a card/]],
  },
  'L10/do-the-math': {
    right: [pass, pass, counter(C.USOPP)],
    wrong: [
      [[counter(C.USOPP)], /going to fail/],
      [[pass, pass, pass, pass], /landed at 0 Life/],
    ],
  },
  'L09/no-waste': {
    right: [hit(L, T.ELMY), give(C.JINBE), hit(C.JINBE, T.ELMY), play(C.CHOPPER)],
    wrong: [
      [[give(L), give(C.JINBE), hit(L, T.ELMY), hit(C.JINBE, T.ELMY), end], /did not all fit/],
    ],
  },
  'L09/twice': {
    right: [
      give(L),
      play(C.USOPP),
      use(L),
      (a) => a.type === 'pick' && typeof a.choice === 'object' && 'option' in a.choice,
      pick(C.ZORO),
      hit(C.ZORO, T.OARS),
    ],
    wrong: [
      [[play(C.USOPP), give(C.ZORO), hit(C.ZORO, T.OARS), hit(L)], /still there/],
      [[give(C.ZORO), give(C.ZORO), hit(C.ZORO, T.OARS), end], /still in your hand/],
    ],
  },
  'L11/banish': {
    right: [pass, pass, block],
    wrong: [
      [[block, pass, pass], /got nothing/],
      [[pass, pass, pass, pass], /Both hits landed/],
    ],
  },
  'L11/hold-the-win': {
    right: [pass, pass, pass, pass, play(C.ZORO), give(C.ZORO), give(C.ZORO), hit(C.ZORO), hit(L)],
    wrong: [
      [[counter(C.ZORO)], /with him went your win/],
      [[pass, pass, pass, pass, hit(L), end], /Not this turn/],
    ],
  },
  'L14/board-or-face': {
    right: [give(L), hit(L, T.ACE)],
    wrong: [
      [[hit(L)], /4 Life/],
      [[hit(L, T.ACE)], /Nothing happened/],
    ],
  },
  'L14/two-threats': {
    right: [give(C.JINBE), hit(L), hit(C.JINBE)],
    wrong: [[[give(L), hit(L), hit(C.JINBE)], /Vista blocked/]],
  },
  'L15/count-the-hits': {
    right: [give(C.JINBE), give(C.USOPP), give(C.USOPP), hit(L), hit(C.JINBE), hit(C.USOPP)],
    wrong: [[[give(L), give(L), give(L), hit(L), hit(C.JINBE), hit(C.USOPP)], /One hit short/]],
  },
  'L15/clear-the-way': {
    right: [give(C.ROBIN), give(C.ROBIN), hit(C.ROBIN), pick(T.VISTA), hit(L)],
    wrong: [[[give(C.ROBIN), give(C.ROBIN), hit(L), hit(C.ROBIN)], /Vista took one/]],
  },
  'L16/one-card-left': {
    right: [give(L), give(L), hit(L)],
    wrong: [[[give(L), hit(L)], /had the \+2000/]],
  },
  'L16/make-them-pay': {
    right: [give(C.JINBE), give(C.USOPP), give(C.USOPP), hit(L), hit(C.JINBE), hit(C.USOPP)],
    wrong: [[[give(L), hit(L), hit(C.JINBE), hit(C.USOPP)], /Too few/]],
  },
  'L17/win-the-race': {
    right: [play(C.LUFFY), give(C.JINBE), hit(C.LUFFY), hit(C.JINBE), hit(L)],
    wrong: [[[play(C.CHOPPER), hit(L), hit(C.JINBE), end], /still in/]],
  },
  'L17/keep-the-lead': {
    right: [play(C.ZORO), give(C.ZORO), give(C.ZORO), hit(C.ZORO, T.OARS), hit(L)],
    wrong: [
      [[play(C.CHOPPER), give(L), give(L), hit(L, T.OARS)], /your only attack/],
      [[play(C.CHOPPER), hit(L), end], /still there/],
    ],
  },
  'L20/two-for-one': {
    right: [give(C.ROBIN), give(C.ROBIN), hit(C.ROBIN, T.ELMY), pick(T.DECALVAN)],
    wrong: [[[give(C.ROBIN), give(C.ROBIN), hit(C.ROBIN), pick(T.DECALVAN)], /Not both/]],
  },
  'L20/let-him-go': {
    right: [pass, pass],
    wrong: [
      [
        [counter(C.USOPP, C.JINBE), counter(C.USOPP, C.JINBE), counter(C.VEGAPUNK, C.JINBE)],
        /three cards for one/,
      ],
      [[counter(C.USOPP, C.JINBE)], /fell anyway/],
    ],
  },
  'L21/spend-it-right': {
    right: [play(C.PISTOL), pick(T.ACE), pick(T.ACE), hit(L, T.ELMY)],
    wrong: [[[play(C.PISTOL), pick(T.ELMY), pick(T.ELMY), hit(L)], /Only one fell/]],
  },
  'L21/off-switch': {
    right: [play(C.WHIP), pick(T.VISTA), hit(L)],
    wrong: [[[hit(L)], /stepped in/]],
  },
};

const ALL = Object.entries(SCENES).flatMap(([code, list]) =>
  list.map((s) => ({ key: `${code}/${s.id}`, code, scene: s })),
);
const tick = () => new Promise((r) => setTimeout(r, 1));
const over = (r: LineRunner) => r.done || r.missed !== null;

/** Plays `moves`; windows the list says nothing about are passed, and a spent list ends the turn. */
async function run(r: LineRunner, moves: readonly Move[]): Promise<string[]> {
  const rest = [...moves];
  const log: string[] = [];
  for (let i = 0; i < 4000 && !over(r); i++) {
    if (!r.ctl.myDecision() || r.ctl.actions().length === 0) {
      await tick();
      continue;
    }
    const v = r.ctl.view();
    const legal = r.ctl.actions();
    let a = rest[0] && legal.find((x) => rest[0]!(x, v));
    if (a) rest.shift();
    else a = [pass, toHand, done].map((m) => legal.find((x) => m(x, v))).find(Boolean);
    if (!a && rest.length === 0) a = legal.find((x) => end(x, v));
    if (!a) {
      const what = (x: Action) => `${x.type}:${JSON.stringify(x)}`;
      throw new Error(`stuck at ${v.decision?.kind}, ${rest.length} left: ${legal.map(what)}`);
    }
    log.push(a.type);
    if (!r.ctl.act(a)) throw new Error(`refused ${a.type}`);
    await tick();
  }
  return log;
}
const runner = (key: string) => {
  const { scene } = ALL.find((x) => x.key === key)!;
  let finished = 0;
  const r = new LineRunner({
    cards: cardMap(),
    lesson: scene,
    speed: 4,
    onFinished: () => finished++,
  });
  return { r, scene, finished: () => finished };
};

// (Side by side: most of the time goes to waiting for the opponent’s pace.)
describe.concurrent('the lessons’ scenes', () => {
  it('belong to lessons of the course, two each, with ids of their own', () => {
    for (const [code, list] of Object.entries(SCENES)) {
      expect(LESSONS.some((l) => l.code === code)).toBe(true);
      expect(list.length).toBeGreaterThanOrEqual(2);
    }
    expect(new Set(ALL.map((x) => x.key)).size).toBe(ALL.length);
    expect(Object.keys(PLAYS).sort()).toEqual(ALL.map((x) => x.key).sort());
  });

  it.each(ALL)('$key: a legal position, with few words', ({ scene }) => {
    const { state } = createFromScenario({ ...scene.scenario, cards: lookup });
    expect(checkInvariants(state)).toEqual([]);
    for (const id of lessonCardIds(scene)) expect(cardMap().has(id), id).toBe(true);
    // The aim fits a phone's strip; everything a player reads at once is short.
    expect(scene.stages[0]!.prompt.length).toBeLessThanOrEqual(80);
    for (const t of [scene.intro, scene.outro, scene.stages[0]!.why])
      expect(t.length, t).toBeLessThanOrEqual(110);
  });

  it.each(Object.entries(PLAYS))('%s: the right play meets the aim', async (key, { right }) => {
    const { r, finished } = runner(key);
    await run(r, right);
    expect(r.missed).toBeNull();
    expect(r.done).toBe(true);
    expect(finished()).toBe(1);
    r.dispose();
  });

  it.each(Object.entries(PLAYS).flatMap(([key, p]) => p.wrong.map((w, i) => [key, i, w] as const)))(
    '%s: mistake %i is explained, and tried again',
    async (key, _i, [moves, says]) => {
      const { r, finished } = runner(key);
      await run(r, moves);
      expect(r.done).toBe(false);
      expect(r.missed).toMatch(says);
      expect(finished()).toBe(0);
      // The board waits: nothing more can be played on it, and "Try again" is the same position.
      expect(r.ctl.actions()).toEqual([]);
      const life = r.ctl.view().turn.number;
      r.restart();
      expect(r.missed).toBeNull();
      expect(r.ctl.view().turn.number).toBeLessThanOrEqual(life);
      r.dispose();
    },
  );

  it.each(ALL)('$key: any legal play ends, right or wrong', async ({ key }) => {
    // A small fixed generator: the same moves every run.
    let seed = 7;
    const next = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    for (let game = 0; game < 4; game++) {
      const { r } = runner(key);
      let moves = 0;
      for (let i = 0; i < 4000 && !over(r); i++) {
        const legal = r.ctl.myDecision() ? r.ctl.actions() : [];
        if (legal.length > 0) {
          moves++;
          r.ctl.act(legal[next(legal.length)]!);
        }
        await tick();
      }
      expect(over(r), `game ${game} after ${moves} moves`).toBe(true);
      r.dispose();
    }
  });
});

it('the short list the pages load names the same scenes', () => {
  expect(SCENE_IDS).toEqual(
    Object.fromEntries(
      Object.entries(SCENES).map(([code, list]) => [
        code,
        list.map(({ id, title }) => ({ id, title })),
      ]),
    ),
  );
});

describe('what the verdict says', () => {
  it('is short: a fact to look closer at, and one line for having won', () => {
    for (const { key, scene } of ALL) {
      expect(scene.won, key).toBeTruthy();
      for (const t of [scene.won!, scene.fact].filter((x) => x !== undefined))
        expect(t.split(/\s+/).length, `${key}: ${t}`).toBeLessThanOrEqual(10);
    }
  });

  it('has the numbers of the battle that decided it, from the engine', async () => {
    const { r } = runner('L04/ties');
    await run(r, [hit(L, T.OARS)]);
    expect(r.duel).toEqual({ mine: 5000, theirs: 7000, attacking: true, hit: false });
    expect(shortBy(r.duel)).toBe(2000);
    r.restart();
    expect(r.duel).toBeNull();
    await run(r, [hit(L, T.ELMY)]);
    expect(r.duel).toEqual({ mine: 5000, theirs: 5000, attacking: true, hit: true });
    expect(shortBy(r.duel)).toBe(0);
  });

  it('has no numbers where no battle explains it', async () => {
    const { r } = runner('L04/ties');
    // The Leader was hit, which is not the aim: the numbers would say "well done".
    await run(r, [hit(L)]);
    expect(r.missed).not.toBeNull();
    expect(r.duel).toBeNull();
    expect(lastDuel([], () => [], 'p1')).toBeNull();
    expect(shortBy(null)).toBe(0);
  });
});
