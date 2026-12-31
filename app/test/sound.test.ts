/**
 * Sound effects (docs/design/sound.md): the recordings' files (nobody listens in a test), which moments
 * have one, and that a rewind, a skip, a saved game or a crowd of events never makes a burst.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import type { GameEvent, PlayerId } from '@optcg/engine';
import { rookie } from '@optcg/ai';
import { GameController, type AiPort, type GameConfig } from '../src/play/game/controller.ts';
import { DEFAULT_HANDS_ON, setHandsOn } from '../src/play/handsOn.ts';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import type { Heard } from '../src/sound/index.ts';
import { CUES, cuesFor, type Cue } from '../src/sound/cues.ts';
import { ceiling, FILES } from '../src/sound/player.ts';
import { cardMap, metaDecks } from './support.ts';

const DIR = fileURLToPath(new URL('../src/sound/files/', import.meta.url));
const NAMES = readdirSync(DIR);
const ALL = Object.keys(CUES) as Cue[];

/** The length of an M4A, from its movie header, in seconds. */
function seconds(b: Buffer): number {
  const i = b.indexOf('mvhd') + 4;
  expect(b[i]).toBe(0);
  return b.readUInt32BE(i + 16) / b.readUInt32BE(i + 12);
}

describe('the recordings', () => {
  it('every sound has at least one, and every file is a sound', () => {
    expect([...new Set(NAMES.map((f) => f.split('.')[0]))].sort()).toEqual([...ALL].sort());
    for (const f of NAMES) expect(f).toMatch(/^[a-zA-Z]+\.\d\.m4a$/);
    expect(Object.values(FILES).flat()).toHaveLength(NAMES.length);
  });

  it.each(NAMES)('%s: an M4A, short and small', (f) => {
    const b = readFileSync(DIR + f);
    expect(b.toString('latin1', 4, 11)).toBe('ftypM4A');
    const s = seconds(b);
    expect(s).toBeGreaterThan(0.1);
    expect(s).toBeLessThan(/^(win|loss|shuffle)/.test(f) ? 3.5 : 1.5);
    expect(b.length).toBeLessThan(35 * 1024);
  });

  it('all together stay small', () => {
    const all = NAMES.reduce((n, f) => n + readFileSync(DIR + f).length, 0);
    expect(all).toBeLessThan(500 * 1024);
  });

  it('what is heard together never goes over full scale, and a sound alone is not changed', () => {
    const c = ceiling();
    expect(Math.max(...c)).toBeLessThan(1);
    // (The curve covers -2 to 2; a sound of 0.4 comes in halved.)
    const at = (v: number) => c[Math.round(((v / 2 + 1) / 2) * (c.length - 1))]!;
    expect(at(0.4)).toBeCloseTo(0.4, 2);
    for (let i = 1; i < c.length; i++) expect(c[i]!).toBeGreaterThanOrEqual(c[i - 1]!);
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
    ['the first hands', [{ type: 'FirstPlayerChosen' }, draw('p1')], ['shuffle', 'deal']],
    [
      'a new first hand',
      [{ type: 'Mulligan' }, { type: 'Shuffled' }, draw('p2')],
      ['shuffle', 'deal'],
    ],
    [
      'Life laid down, and the first turn',
      [{ type: 'LifePlaced' }, { type: 'LifePlaced' }, turn('p1')],
      ['deal', 'turn'],
    ],
    ['a deck shuffled by an effect', [{ type: 'Shuffled' }], ['shuffle']],
    ['a card turned face up to show it', [{ type: 'CardRevealed' }], ['flip']],
    ['a card’s effect', [{ type: 'EffectActivated' }], ['effect']],
    [
      'an [On Play], after its card',
      [{ type: 'CardPlayed' }, { type: 'EffectActivated' }],
      ['play', 'effect'],
    ],
    [
      'a [Counter] Event’s effect is part of it',
      [{ type: 'EventActivated', timing: 'counter' }, { type: 'EffectActivated' }],
      ['counter'],
    ],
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
    ['your Life hit', [moved('p1', 'life', 'hand', 'damage')], ['hit']],
    ['their Life hit', [moved('p2', 'life', 'hand', 'damage')], ['hit']],
    ['a Life card taken by an effect is no hit', [moved('p1', 'life', 'hand', 'life')], []],
    [
      'a Trigger, after its hit',
      [moved('p1', 'life', 'resolving', 'trigger'), { type: 'TriggerRevealed' }],
      ['hit', 'trigger'],
    ],
    ['a K.O.', [{ type: 'KO', owner: 'p2' }], ['ko']],
    [
      'your turn, and the card you draw',
      [turn('p1'), draw('p1'), { type: 'DonPlaced' }],
      ['turn', 'draw'],
    ],
    [
      'their turn: its draw is part of it',
      [turn('p2'), draw('p2'), { type: 'DonPlaced' }],
      ['turn'],
    ],
    ['the hit at 0 Life', [{ type: 'DamageDealt', player: 'p2' }, { type: 'GameEnded' }], ['hit']],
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
    expect(heard(crowd)).toEqual(['ko', 'hit']);
  });

  it('skipping is silent up to your own turn', () => {
    const lot = [{ type: 'CardPlayed' }, { type: 'AttackDeclared' }, { type: 'KO' }];
    expect(heard(lot, { skipping: true })).toEqual([]);
    expect(heard([...lot, turn('p2')], { skipping: true })).toEqual([]);
    expect(heard([turn('p1'), draw('p1')], { skipping: true })).toEqual(['turn']);
    expect(heard([turn('p1')], { skipping: true, watching: true })).toEqual([]);
  });

  it('at a shared screen nobody is the opponent', () => {
    expect(heard([turn('p2')], { shared: true })).toEqual(['turn']);
    expect(heard([moved('p1', 'life', 'hand', 'damage')], { shared: true })).toEqual(['hit']);
  });

  it('what is still to be done by hand sounds when it is done', () => {
    expect(heard([turn('p1'), draw('p1')], { held: true })).toEqual(['turn']);
    expect(cuesFor({ k: 'byHand', chore: 'draw' })).toEqual(['draw']);
    expect(cuesFor({ k: 'byHand', chore: 'placeDon' })).toEqual(['don']);
    expect(cuesFor({ k: 'byHand', chore: 'stand' })).toEqual(['rest']);
    expect(cuesFor({ k: 'byHand', chore: 'turn' })).toEqual(['flip']);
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
    expect(after.filter((c) => c !== 'turn' && c !== 'loss')).toEqual([]);
    expect(after.length).toBeLessThanOrEqual(1);
    expect(cues()[0]).toBe('turn');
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
    const opening: Cue[] = [];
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
      const plain = (l: Cue[]) => (l.includes('turn') ? l.filter((c) => c !== 'draw') : l);
      expect(plain(p2)).toEqual(plain(p1));
      expect(p1.length).toBeLessThanOrEqual(2);
      if (!kinds.has('turn')) opening.push(...p1);
      p1.forEach((c) => kinds.add(c));
      moments++;
    });
    ctl.start();
    ctl.skip();
    await until(() => ctl.session.decider() === null);
    expect(moments).toBeGreaterThan(40);
    // The engine draws the first hands card by card; they are heard as a deal.
    expect(opening.slice(0, 2)).toEqual(['shuffle', 'deal']);
    expect(opening).toContain('turn');
    expect(opening).not.toContain('draw');
    expect([...kinds]).toEqual(
      expect.arrayContaining(['draw', 'play', 'don', 'attack', 'hit', 'turn', 'shuffle', 'effect']),
    );
    ctl.dispose();
  });
});
