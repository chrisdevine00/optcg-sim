/**
 * Sound effects (docs/design/sound.md): the sounds measured (nobody listens in a test), which moments
 * have one, and that a rewind, a skip, a saved game or a crowd of events never makes a burst.
 */
import { afterEach, describe, expect, it } from 'vitest';
import type { GameEvent, PlayerId } from '@optcg/engine';
import { rookie } from '@optcg/ai';
import { GameController, type AiPort, type GameConfig } from '../src/play/game/controller.ts';
import { DEFAULT_HANDS_ON, setHandsOn } from '../src/play/handsOn.ts';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import type { Heard } from '../src/sound/index.ts';
import { CUES, cuesFor } from '../src/sound/cues.ts';
import { VOICES } from '../src/sound/player.ts';
import { RATE, RECIPES, render, type Cue } from '../src/sound/synth.ts';
import { measure } from './sound-measure.ts';
import { cardMap, metaDecks } from './support.ts';

const ALL = Object.keys(RECIPES) as Cue[];
const SMALL = ALL.filter((c) => CUES[c].small);
const ENDS: Cue[] = ['win', 'loss'];

describe('the sounds, measured', () => {
  const m = Object.fromEntries(ALL.map((c) => [c, measure(render(c), RATE)])) as Record<
    Cue,
    ReturnType<typeof measure>
  >;

  it.each(ALL)('%s: starts and ends in silence, does not clip, is short', (c) => {
    const x = render(c);
    expect(x.every(Number.isFinite)).toBe(true);
    expect(m[c].peak).toBeCloseTo(RECIPES[c].peak, 5);
    expect(Math.abs(x[0]!)).toBeLessThan(0.02);
    expect(Math.abs(x.at(-1)!)).toBeLessThan(0.001);
    expect(Math.abs(m[c].dc)).toBeLessThan(0.001);
    expect(m[c].ms).toBeLessThanOrEqual(ENDS.includes(c) ? 1800 : 750);
    // Heard as the thing happens. (An attack swells.)
    expect(m[c].onset).toBeLessThan(c === 'attack' ? 80 : 30);
    // Not only a thump that a phone's speaker cannot play.
    expect(m[c].high).toBeGreaterThan(0.3);
    // Made the same way every time.
    expect(render(c)).toEqual(x);
  });

  it('as many as can sound together stay under full scale', () => {
    const peaks = ALL.map((c) => m[c].peak).sort((a, b) => b - a);
    expect(peaks.slice(0, VOICES).reduce((a, b) => a + b)).toBeLessThan(0.95);
  });

  it('small moments are quieter than large ones, and none stands out from its kind', () => {
    const loud = (l: Cue[]) => l.map((c) => m[c].loud);
    const large = ALL.filter((c) => !SMALL.includes(c) && !ENDS.includes(c));
    const spread = (l: Cue[]) => Math.max(...loud(l)) - Math.min(...loud(l));
    expect(Math.max(...loud(SMALL))).toBeLessThan(Math.min(...loud(large)));
    expect(spread(SMALL)).toBeLessThan(5);
    expect(spread(large)).toBeLessThan(6);
    expect(Math.max(...loud(ALL))).toBeLessThan(-17);
  });
});

describe('which moment makes which sound', () => {
  const heard = (events: readonly object[], more: Partial<Heard & { k: 'moves' }> = {}) =>
    cuesFor({
      k: 'moves',
      events: events as unknown as GameEvent[],
      me: 'p1',
      shared: false,
      watching: false,
      skipping: false,
      held: false,
      ...more,
    });
  const moved = (owner: PlayerId, from: string, to: string, reason: string) =>
    ({ type: 'CardMoved', owner, from, to, reason }) as const;
  const turn = (player: PlayerId) => ({ type: 'TurnStarted', turn: 3, player }) as const;
  const draw = (p: PlayerId) => moved(p, 'deck', 'hand', 'draw');

  it.each<[string, object[], Cue[]]>([
    ['a card drawn', [draw('p1')], ['draw']],
    ['theirs sounds the same', [draw('p2')], ['draw']],
    ['three drawn at once are one sound', [draw('p1'), draw('p1'), draw('p1')], ['draw']],
    ['the deal is silent', [moved('p1', 'deck', 'hand', 'setup')], []],
    [
      'a card played, and what paid for it',
      [{ type: 'DonRested' }, { type: 'CardPlayed' }],
      ['play'],
    ],
    ['an Event', [{ type: 'EventActivated', timing: 'main' }], ['play']],
    ['a [Counter] Event', [{ type: 'EventActivated', timing: 'counter' }], ['counter']],
    ['DON!! given', [{ type: 'DonGiven', player: 'p1' }], ['don']],
    ['a card rested by an effect', [{ type: 'Rested', reason: 'effect' }], ['rest']],
    [
      'an attack, which rests its card',
      [{ type: 'Rested' }, { type: 'AttackDeclared' }],
      ['attack'],
    ],
    ['a block', [{ type: 'Rested' }, { type: 'BlockerActivated' }], ['block']],
    ['a Counter', [{ type: 'CounterPlayed' }], ['counter']],
    ['your Life hit', [moved('p1', 'life', 'hand', 'damage')], ['hitMe']],
    ['their Life hit', [moved('p2', 'life', 'hand', 'damage')], ['hitThem']],
    ['a Life card taken by an effect is no hit', [moved('p1', 'life', 'hand', 'life')], []],
    [
      'a Trigger, after its hit',
      [moved('p1', 'life', 'resolving', 'trigger'), { type: 'TriggerRevealed' }],
      ['hitMe', 'trigger'],
    ],
    ['a K.O.', [{ type: 'KO', owner: 'p2' }], ['ko']],
    [
      'your turn, and the card you draw',
      [turn('p1'), draw('p1'), { type: 'DonPlaced' }],
      ['myTurn', 'draw'],
    ],
    [
      'their turn: its draw is part of it',
      [turn('p2'), draw('p2'), { type: 'DonPlaced' }],
      ['theirTurn'],
    ],
    [
      'the hit at 0 Life',
      [{ type: 'DamageDealt', player: 'p2' }, { type: 'GameEnded' }],
      ['hitThem'],
    ],
    [
      'nothing worth a sound',
      [{ type: 'PhaseChanged' }, { type: 'NoBlock' }, { type: 'BattleEnded' }],
      [],
    ],
  ])('%s', (_name, events, cues) => {
    expect(heard(events)).toEqual(cues);
  });

  it('a crowd is two sounds, the ones that matter, in their order', () => {
    const crowd = [
      { type: 'CardPlayed' },
      { type: 'DonGiven' },
      draw('p1'),
      { type: 'KO', owner: 'p2' },
      { type: 'Rested', reason: 'effect' },
      moved('p2', 'life', 'hand', 'damage'),
    ];
    expect(heard(crowd)).toEqual(['ko', 'hitThem']);
  });

  it('skipping is silent up to your own turn', () => {
    const lot = [{ type: 'CardPlayed' }, { type: 'AttackDeclared' }, { type: 'KO' }];
    expect(heard(lot, { skipping: true })).toEqual([]);
    expect(heard([...lot, turn('p2')], { skipping: true })).toEqual([]);
    expect(heard([turn('p1'), draw('p1')], { skipping: true })).toEqual(['myTurn']);
    expect(heard([turn('p1')], { skipping: true, watching: true })).toEqual([]);
  });

  it('at a shared screen nobody is the opponent', () => {
    expect(heard([turn('p2')], { shared: true })).toEqual(['myTurn']);
    expect(heard([moved('p1', 'life', 'hand', 'damage')], { shared: true })).toEqual(['hitThem']);
  });

  it('what is still to be done by hand sounds when it is done', () => {
    expect(heard([turn('p1'), draw('p1')], { held: true })).toEqual(['myTurn']);
    expect(cuesFor({ k: 'byHand', chore: 'draw' })).toEqual(['draw']);
    expect(cuesFor({ k: 'byHand', chore: 'placeDon' })).toEqual(['don']);
    expect(cuesFor({ k: 'byHand', chore: 'turn' })).toEqual(['rest']);
  });
});

// ---------------------------------------------------------------------------------------------

/** Plays the rookie's moves at once. */
const quick = (): AiPort => {
  let n = 0;
  const r = (v: unknown) => ({ id: n++, result: Promise.resolve(v) }) as never;
  return {
    planTurn: () => r(undefined),
    decide: (view, _t, seed) =>
      r({ ...rookie(view as never, { seed, counterOf: () => null }), ms: 0 }),
    reveal() {},
    cancel() {},
    reset() {},
    terminate() {},
  };
};
const base = {
  human: 'p1' as const,
  names: { p1: 'You', p2: 'Them' },
  tier: 'rookie' as const,
  autoSkip: true,
  alwaysSkip: false,
  speed: 4,
  aiCardIds: [],
  aiPort: quick,
} satisfies Partial<GameConfig>;
function late(more: object = {}) {
  const { mode: _m, ...spec } = SCENARIOS.late!;
  const ctl = new GameController(cardMap(), { scenario: spec }, { mode: 'ai', ...base, ...more });
  const log: Heard[] = [];
  ctl.listen((m) => log.push(m));
  ctl.start();
  return { ctl, log, cues: () => log.flatMap(cuesFor) };
}
const until = async (ok: () => boolean) => {
  for (let i = 0; i < 2000 && !ok(); i++) await new Promise((r) => setTimeout(r, 5));
  expect(ok()).toBe(true);
};

describe('the game tells of what is played, and of nothing else', () => {
  afterEach(() => setHandsOn(DEFAULT_HANDS_ON));

  it('a move is heard; taking it back, stepping forward and opening the game again are not', async () => {
    const { ctl, log, cues } = late();
    await until(() => ctl.myDecision());
    // Opening a game in progress says nothing.
    expect(cues()).toEqual([]);
    const give = ctl.actions().find((a) => a.type === 'giveDon')!;
    expect(ctl.act(give)).toBe(true);
    expect(cues()).toEqual(['don']);
    log.length = 0;
    expect(ctl.rewindMove()).toBe(true);
    await until(() => ctl.myDecision());
    ctl.forward();
    await until(() => ctl.myDecision());
    expect(ctl.rewindTo(0)).toBe(true);
    await until(() => ctl.myDecision());
    expect(log).toEqual([]);

    const record = ctl.session.exportRecord();
    const again = new GameController(cardMap(), record.start as never, {
      mode: 'ai',
      ...base,
      restore: { record },
    });
    again.listen((m) => log.push(m));
    again.start();
    await until(() => again.myDecision());
    expect(log).toEqual([]);
    ctl.dispose();
    again.dispose();
  });

  it('the end is heard once, not again when it is stepped back to or opened', async () => {
    const { ctl, log, cues } = late();
    await until(() => ctl.myDecision());
    ctl.concede();
    await until(() => log.length > 0);
    expect(cues()).toEqual(['loss']);
    log.length = 0;
    const record = ctl.session.exportRecord();
    ctl.rewindMove();
    ctl.forward();
    await new Promise((r) => setTimeout(r, 50));
    expect(cues()).toEqual([]);
    const over = new GameController(cardMap(), record.start as never, {
      mode: 'ai',
      ...base,
      restore: { record },
    });
    over.listen((m) => log.push(m));
    over.start();
    await new Promise((r) => setTimeout(r, 50));
    expect(log).toEqual([]);
    ctl.dispose();
    over.dispose();
  });

  it('skipping their turn: only that it is yours again', async () => {
    const { ctl, log, cues } = late();
    await until(() => ctl.myDecision());
    log.length = 0;
    ctl.act(ctl.actions().find((a) => a.type === 'endTurn')!);
    const from = log.length;
    ctl.skip();
    await until(() => ctl.myDecision() || !!ctl.view().result);
    const after = log.slice(from).flatMap(cuesFor);
    expect(after.filter((c) => c !== 'myTurn' && c !== 'loss')).toEqual([]);
    expect(after.length).toBeLessThanOrEqual(1);
    expect(cues()[0]).toBe('theirTurn');
    ctl.dispose();
  });

  it('nobody listening costs nothing, and leaving stops it', async () => {
    const { ctl } = late();
    const log: Heard[] = [];
    const off = ctl.listen((m) => log.push(m));
    await until(() => ctl.myDecision());
    off();
    ctl.act(ctl.actions().find((a) => a.type === 'giveDon')!);
    expect(log).toEqual([]);
    ctl.dispose();
  });

  it('steps by hand are heard one by one', async () => {
    setHandsOn({ on: true, groups: { ...DEFAULT_HANDS_ON.groups } });
    const { ctl, log, cues } = late();
    await until(() => ctl.myDecision());
    log.length = 0;
    ctl.act(ctl.actions().find((a) => a.type === 'playCard')!);
    expect(cues()).toContain('play');
    log.length = 0;
    ctl.doChore();
    expect(log).toHaveLength(1);
    ctl.dispose();
  });
});

describe('no sound tells what only one player knows', () => {
  // The same moments from both seats: the sounds are the same, but for whose they are.
  const SWAP: Partial<Record<Cue, Cue>> = {
    hitMe: 'hitThem',
    hitThem: 'hitMe',
    myTurn: 'theirTurn',
    theirTurn: 'myTurn',
  };
  it.each([3, 8, 21])('whole game, seed %i', async (seed) => {
    const [A, B] = metaDecks().filter((d, i, l) => i === 0 || d.leader !== l[0]!.leader);
    const ctl = new GameController(
      cardMap(),
      { setup: { seed, decks: { p1: A!, p2: B! } } },
      {
        mode: 'watch',
        ...base,
        watch: {
          decks: { p1: A!.main, p2: B!.main },
          cardIds: { p1: [A!.leader], p2: [B!.leader] },
          tiers: { p1: 'rookie', p2: 'rookie' },
        },
      },
    );
    let at = 0;
    let moments = 0;
    const kinds = new Set<Cue>();
    ctl.listen((m) => {
      if (m.k !== 'moves') return;
      const from = at;
      at = ctl.session.actionCount;
      // (Listened to as if it were not skipped.)
      const p1 = cuesFor({ ...m, skipping: false });
      const p2 = cuesFor({
        ...m,
        skipping: false,
        me: 'p2',
        events: ctl.session.eventsFrom(from, 'p2'),
      });
      // (The draw that follows your own turn's sound is heard by you alone: it is in the open.)
      const plain = (l: Cue[]) =>
        l.some((c) => /Turn/.test(c)) ? l.filter((c) => c !== 'draw') : l;
      expect(plain(p2)).toEqual(plain(p1).map((c) => SWAP[c] ?? c));
      expect(p1.length).toBeLessThanOrEqual(2);
      p1.forEach((c) => kinds.add(c));
      moments++;
    });
    ctl.start();
    ctl.skip();
    await until(() => ctl.session.decider() === null);
    expect(moments).toBeGreaterThan(40);
    expect([...kinds]).toEqual(
      expect.arrayContaining(['draw', 'play', 'don', 'attack', 'hitMe', 'hitThem', 'myTurn']),
    );
    ctl.dispose();
  });
});
