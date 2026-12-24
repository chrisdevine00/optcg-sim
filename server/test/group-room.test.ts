/** The group: who may come in, who is there, challenges, and the games they become. */
import {
  evictDurableObject,
  listDurableObjectIds,
  reset,
  runDurableObjectAlarm,
  runInDurableObject,
} from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import config from '../wrangler.jsonc?raw';
import { GameRoom } from '../src/game-room.ts';
import { currentGroup, groupHash } from '../src/group-secret.ts';
import type { GroupStored } from '../src/group-store.ts';
import worker, { type Env } from '../src/index.ts';
import { MAX_MEMBERS, MAX_TOKENS } from '../src/members.ts';
import type { GroupServerMsg } from '../src/protocol.ts';
import { REFUSALS, refusal } from '../src/refusals.ts';
import { CALL_MS, CHALLENGE_MS, CHECK_MS, MAKING_MS, SILENT_MS } from '../src/timing.ts';
import {
  allKept,
  Friend,
  groupAlarm,
  groupOf,
  holdRooms,
  kept,
  newGames,
} from './support/group.ts';
import { pass, stored } from './support/room.ts';

let games: () => Promise<string[]>;
beforeEach(async () => {
  await reset();
  games = await newGames();
});
afterEach(() => vi.restoreAllMocks());

const upgrade = { headers: { Upgrade: 'websocket' } };
/** A request to the Worker as it is with another secret. */
const withSecret = (GROUP_SECRET: string | undefined, path: string, init?: RequestInit) =>
  worker.fetch(
    new Request(`https://friends.test${path}`, init) as Parameters<typeof worker.fetch>[0],
    { ...env, GROUP_SECRET } as Env,
  );

/** Runs what is due in the group, as its alarm would. */
const runAlarm = async () => runDurableObjectAlarm(await groupOf());

/** What the group of `of` finds when it wakes: this is the secret now. */
const secretIs = async (secret: string | undefined, of = secret) =>
  runInDurableObject(await groupOf(of), async (g) => {
    (g as unknown as { hash: string | null }).hash = secret ? await groupHash(secret) : null;
  });
/** A connection to the group of another link, while that is the current one. */
async function openWith(secret: string): Promise<Friend> {
  await secretIs(secret);
  const path = `/group?k=${encodeURIComponent(secret)}`;
  return new Friend((await withSecret(secret, path, upgrade)).webSocket!);
}

/** `a` challenges `b`, and both have heard. */
async function challenged(a: Friend, b: Friend, format = 'standard' as const): Promise<string> {
  a.challenge(b.me, format);
  const { challenge } = await b.get('challenged');
  expect(await a.get('challenged')).toMatchObject({ challenge, from: a.me, to: b.me, format });
  return challenge;
}

/** `a` and `b` play: the game's id. */
async function inGame(a: Friend, b: Friend): Promise<string> {
  const challenge = await challenged(a, b);
  b.answer(challenge);
  const { game } = await b.get('answered');
  expect(await a.get('answered')).toEqual({ t: 'answered', challenge, accept: true, game });
  return game!;
}

const room = (id: string) => ({ id, stub: env.GAME.get(env.GAME.idFromString(id)) });
const line = (name: string, online = true, playing = false) => ({ name, online, playing });

describe('the group link', () => {
  it('a wrong or missing secret gets a socket that says so and closes, and wakes no group', async () => {
    const log = ['log', 'warn', 'error'].map((k) => vi.spyOn(console, k as 'log'));
    for (const path of ['/group?k=wrong', '/group?k=', '/group', '/group?k=test-group-secret2']) {
      const res = await withSecret(env.GROUP_SECRET, path, upgrade);
      expect(res.status, path).toBe(101);
      const f = new Friend(res.webSocket!);
      expect(await f.next()).toEqual({
        t: 'refused',
        code: 'bad-link',
        message: REFUSALS['bad-link'],
      });
      await vi.waitFor(() => expect(f.closed).toBe(true));
      expect(f.code).toBe(1008);
    }
    expect(await listDurableObjectIds(env.GROUP)).toEqual([]);
    for (const l of log) expect(l).not.toHaveBeenCalled();
  });

  it('with no secret set nobody comes in, whatever they send', async () => {
    for (const secret of [undefined, ''])
      for (const k of ['', '?k=', '?k=undefined', '?k=test-group-secret']) {
        expect((await withSecret(secret, `/group${k}`)).status).toBe(403);
        const f = new Friend((await withSecret(secret, `/group${k}`, upgrade)).webSocket!);
        await f.refused('bad-link');
      }
    expect(await listDurableObjectIds(env.GROUP)).toEqual([]);
  });

  it('whitespace around the secret locks nobody out, and is no secret by itself', async () => {
    await secretIs('a secret');
    for (const secret of [' a secret\n', 'a secret'])
      for (const k of ['a secret', '%20a secret%0A']) {
        expect((await withSecret(secret, `/group?k=${k}`)).status).toBe(426);
        const f = new Friend((await withSecret(secret, `/group?k=${k}`, upgrade)).webSocket!);
        await f.joinAs('Ana');
      }
    // All of them are one group.
    expect(await kept('members', await groupOf('a secret'))).toHaveLength(1);
    expect(await currentGroup({ ...env, GROUP_SECRET: 'a secret\n' })).toBe(
      await groupHash('a secret'),
    );
    expect(await currentGroup({ ...env, GROUP_SECRET: ' \n\t' })).toBeNull();
    for (const k of ['%20%0A%09', '%20', ''])
      expect((await withSecret(' \n\t', `/group?k=${k}`)).status).toBe(403);
  });

  it('a plain request is told whether the secret is right, and nothing else', async () => {
    const right = `/group?k=${env.GROUP_SECRET}`;
    expect((await withSecret(env.GROUP_SECRET, right)).status).toBe(426);
    expect((await withSecret(env.GROUP_SECRET, '/group?k=wrong')).status).toBe(403);
    expect((await withSecret(env.GROUP_SECRET, '/group')).status).toBe(403);
    expect((await withSecret(env.GROUP_SECRET, right, { method: 'POST' })).status).toBe(404);
  });

  it('another secret is another, empty group', async () => {
    await Friend.join('Ana');
    const f = await openWith('a new secret');
    expect((await f.joinAs('Ben')).members).toEqual([line('Ben')]);
  });

  it('a group that cannot be reached is an error without a word of it logged', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const GROUP = {
      idFromName: () => {
        throw new Error('away');
      },
    } as unknown as Env['GROUP'];
    const res = await worker.fetch(
      new Request(`https://friends.test/group?k=${env.GROUP_SECRET}`, upgrade) as never,
      { ...env, GROUP },
    );
    expect(res.status).toBe(503);
    expect(log).not.toHaveBeenCalled();
  });

  it('no request is logged by the platform, since the secret is in the address', () => {
    expect(config).toMatch(/"logs": \{[^}]*"invocation_logs": false/);
    expect(config).toMatch(/"redact_query_string": true/);
    // Traces hold the address too: not there, or explicitly off.
    expect(config).not.toMatch(/"traces"(?!: \{[^}]*"enabled": false)/);
  });
});

describe('joining', () => {
  it('makes a member with a token of this device’s own', async () => {
    const ana = await Friend.open();
    const welcome = await ana.joinAs('  Ana ');
    expect(welcome).toEqual({
      t: 'welcome',
      token: expect.stringMatching(/^[0-9a-f]{32}$/) as string,
      me: 'Ana',
      members: [line('Ana')],
    });
    expect(await kept('members')).toEqual([{ name: 'Ana', tokens: [ana.token] }]);
  });

  it('knows a device by its token, also after the group slept', async () => {
    const ana = await Friend.join('Ana');
    ana.close();
    await evictDurableObject(await groupOf());
    const again = await Friend.join('Ana', ana.token);
    expect(again.token).toBe(ana.token);
    expect(await kept('members')).toEqual([{ name: 'Ana', tokens: [ana.token] }]);
  });

  it('adds another device to the name, in whatever casing, and keeps the first casing', async () => {
    const ana = await Friend.join('Ana');
    const ipad = await Friend.join('aNA');
    const phone = await Friend.join('ANA', 'not a token of hers');
    expect([ipad.me, phone.me]).toEqual(['Ana', 'Ana']);
    const tokens = [ana.token, ipad.token, phone.token];
    expect(new Set(tokens).size).toBe(3);
    expect(await kept('members')).toEqual([{ name: 'Ana', tokens }]);
    // Nobody else ever sees a token, and nothing changed in the list for the others.
    await ana.quiet();
    expect(ana.raw.join()).not.toMatch(new RegExp(`${ipad.token}|${phone.token}`));
    expect(ana.lists).toBe(0);
  });

  it('knows a name through invisible characters, also between a letter and its accent', async () => {
    const first = await Friend.join('René');
    for (const name of ['Rene\u200D\u0301', 'RENE\u0301', 'R\u200Bené'])
      expect((await Friend.join(name)).me).toBe(first.me);
    expect(await kept('members')).toHaveLength(1);
  });

  it('a join repeated on one socket is the same device', async () => {
    const ana = await Friend.join('Ana');
    const { token } = ana;
    expect((await ana.joinAs('Ana')).token).toBe(token);
    expect((await kept('members'))![0]!.tokens).toEqual([token]);
  });

  it('refuses a name that cannot be used', async () => {
    const f = await Friend.open();
    const bad = [
      '',
      '   ',
      'a'.repeat(21),
      'A\u0000na',
      'A\nna',
      '\u202Eana',
      'A\u2066na',
      'A\u200Fna',
      '\u200B',
      '\u200B \u200B',
      '\ud800',
      'x'.repeat(5000),
      null,
      7,
    ];
    for (const name of bad) {
      f.sendRaw(JSON.stringify({ t: 'join', name }));
      await f.refused('bad-name');
    }
    expect(await kept('members')).toBeUndefined();
    // Twenty characters, whatever they are made of, and names an object has already.
    for (const name of ['🏴‍☠️'.repeat(5), 'é'.repeat(20), '海賊王', '__proto__', 'constructor'])
      expect((await Friend.join(name)).me).toBe(name);
  });

  it('takes nothing before it, and ignores what is not a message', async () => {
    const ana = await Friend.join('Ana');
    const f = await Friend.open();
    f.challenge('Ana');
    await f.refused('not-a-player');
    f.answer('x');
    await f.refused('not-a-player');
    f.send({ t: 'withdraw', challenge: 'x' });
    await f.refused('not-a-player');
    for (const raw of [
      'hello',
      '[]',
      'null',
      '{}',
      '{"t":"toString"}',
      '{"t":"join","name":"Ben","token":5}',
      `{"t":"join","name":"Ben","pad":"${'x'.repeat(17_000)}"}`,
    ])
      f.sendRaw(raw);
    f.sendRaw(new Uint8Array([1, 2]).buffer);
    await f.quiet();
    await f.joinAs('Ben');
    for (const raw of [
      '{"t":"challenge","to":"Ana"}',
      '{"t":"challenge","to":"Ana","format":"toString"}',
      '{"t":"challenge","to":["Ana"],"format":"standard"}',
      '{"t":"answer","challenge":"x"}',
      '{"t":"answer","challenge":"x","accept":1}',
      '{"t":"withdraw"}',
    ])
      f.sendRaw(raw);
    await f.quiet();
    await ana.quiet();
    expect(await kept('challenges')).toBeUndefined();
  });

  it('has an end: a full group takes no new name, but still its own members', async () => {
    const ana = await Friend.join('Ana');
    await runInDurableObject(await groupOf(), (_g, s) => {
      const others = Array.from({ length: MAX_MEMBERS - 1 }, (_, i) => ({
        name: `m${i}`,
        tokens: ['t'],
      }));
      s.storage.kv.put('members', [{ name: 'Ana', tokens: [ana.token] }, ...others]);
    });
    const f = await Friend.open();
    f.send({ t: 'join', name: 'Ben' });
    await f.refused('limit');
    expect((await f.joinAs('m5')).members).toHaveLength(MAX_MEMBERS);
  });

  it('a device too many replaces the one that joined longest ago, never one in use', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    await inGame(ana, ben);
    // The device with the seat is asleep; another is connected; then twenty in all.
    ana.close();
    const mac = await Friend.join('Ana');
    const old = Array.from({ length: MAX_TOKENS - 2 }, (_, i) => `old${i}`);
    await runInDurableObject(await groupOf(), (_g, s) => {
      const members = s.storage.kv.get<GroupStored['members']>('members')!;
      members[0]!.tokens = [ana.token, mac.token, ...old];
      s.storage.kv.put('members', members);
    });
    // A device that comes back is the last to go.
    await Friend.join('Ana', 'old0');
    const added = await Friend.join('Ana');
    const { tokens } = (await kept('members'))![0]!;
    expect(tokens).toHaveLength(MAX_TOKENS);
    expect(tokens).toEqual([ana.token, mac.token, ...old.slice(2), 'old0', added.token]);
  });
});

describe('who is online', () => {
  it('says so when a member comes and goes, and only when something changed', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    expect(await ana.members()).toEqual([line('Ana'), line('Ben')]);
    expect(ana.lists).toBe(1);
    // A second device, and either one leaving, change nothing.
    const ipad = await Friend.join('Ben');
    ben.close();
    await ipad.quiet();
    await ana.quiet();
    expect(ana.lists).toBe(1);
    // Someone who only opened a socket is nobody.
    (await Friend.open()).close();
    ipad.close();
    expect(await ana.get('members')).toMatchObject({ members: [line('Ana'), line('Ben', false)] });
    expect(ana.lists).toBe(2);
    expect((await Friend.join('Cat')).raw[0]).toContain('"name":"Ben","online":false');
  });

  it('is known after a sleep: the sockets keep their members', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    await evictDurableObject(await groupOf());
    expect(await ana.members()).toEqual([line('Ana'), line('Ben')]);
    await evictDurableObject(await groupOf());
    ben.close();
    await vi.waitFor(async () =>
      expect(await ana.members()).toEqual([line('Ana'), line('Ben', false)]),
    );
    expect(ana.lists).toBe(2);
  });

  it('a socket silent for 75 seconds is gone; one that pings is not', async () => {
    // The runtime stamps a ping with the real time, so these join a minute in the past.
    pass(-60_000);
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const cat = await Friend.join('Cat');
    ana.sendRaw('ping');
    cat.sendRaw('ping');
    await vi.waitFor(() => expect(ana.raw.at(-1)).toBe('pong'));
    await vi.waitFor(() => expect(cat.raw.at(-1)).toBe('pong'));
    pass(SILENT_MS - 5000);
    await runAlarm();
    expect(ben.closed).toBe(false);
    pass(5000);
    // The alarm was set for this moment, whatever pings came since. The group had slept.
    await evictDurableObject(await groupOf());
    await runAlarm();
    await vi.waitFor(() => expect(ben.closed).toBe(true));
    expect(ana.raw.at(-1)).toContain('{"name":"Ben","online":false,"playing":false}');
    expect([ana.closed, cat.closed]).toEqual([false, false]);
    // Its turn comes 75 seconds after its last ping.
    pass(SILENT_MS);
    await runAlarm();
    await vi.waitFor(() => expect(ana.closed).toBe(true));
  });

  it('a silent member cannot be challenged, though no alarm came yet', async () => {
    pass(-SILENT_MS);
    await Friend.join('Ben');
    pass(SILENT_MS);
    const ana = await Friend.join('Ana');
    ana.challenge('Ben');
    await ana.refused('busy');
  });

  it('wakes for nobody: with no one connected only the weekly check is set', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    // Nor does an unfinished game wake it.
    await inGame(ana, ben);
    const soon = (await groupAlarm())!;
    expect(soon - Date.now()).toBeGreaterThan(SILENT_MS - 10_000);
    expect(soon - Date.now()).toBeLessThanOrEqual(SILENT_MS);
    ana.close();
    ben.close();
    await vi.waitFor(async () =>
      expect(await groupAlarm()).toBe((await kept('checked'))! + CHECK_MS),
    );
    // A stranger's socket counts for as long as it is open.
    const f = await Friend.open();
    await vi.waitFor(async () =>
      expect(await groupAlarm()).toBeLessThan(Date.now() + CHECK_MS / 2),
    );
    f.close();
    await vi.waitFor(async () =>
      expect(await groupAlarm()).toBe((await kept('checked'))! + CHECK_MS),
    );
  });
});

describe('challenges', () => {
  it('accepted: one game with both seats, and only the two devices that play get its id', async () => {
    const ana = await Friend.join('Ana');
    const anaIpad = await Friend.join('Ana');
    const benIpad = await Friend.join('Ben');
    const ben = await Friend.join('Ben');
    const cat = await Friend.join('Cat');
    ana.challenge('bEN', 'extra');
    const told = await ben.get('challenged');
    expect(told).toEqual({
      t: 'challenged',
      challenge: expect.any(String) as string,
      from: 'Ana',
      to: 'Ben',
      format: 'extra',
    });
    for (const f of [ana, anaIpad, benIpad]) expect(await f.get('challenged')).toEqual(told);
    const { challenge } = told;
    ben.answer(challenge);
    const yes = { t: 'answered', challenge, accept: true };
    const { game } = await ben.get('answered');
    expect(await ana.get('answered')).toEqual({ ...yes, game });
    expect(await anaIpad.get('answered')).toEqual(yes);
    expect(await benIpad.get('answered')).toEqual(yes);
    expect(await cat.members()).toEqual([
      line('Ana', true, true),
      line('Ben', true, true),
      line('Cat'),
    ]);
    expect(cat.raw.join()).not.toMatch(/challenge|answered/);
    expect(await stored(room(game!), 'seats')).toEqual({
      p1: { token: ana.token, name: 'Ana' },
      p2: { token: ben.token, name: 'Ben' },
    });
    expect(await stored(room(game!), 'format')).toBe('extra');
    expect(await stored(room(game!), 'group')).toBe(await groupHash(env.GROUP_SECRET));
    expect(await kept('challenges')).toEqual([]);
  });

  it('declined, withdrawn or replaced: every device of both hears that it is over', async () => {
    const ana = await Friend.join('Ana');
    const anaIpad = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const benIpad = await Friend.join('Ben');
    const all = [ana, anaIpad, ben, benIpad];
    const everyone = async (t: 'challenged' | 'answered', part: object) => {
      for (const f of all) expect(await f.get(t)).toMatchObject(part);
    };
    const newest = async () => (await kept('challenges'))!.at(-1)!.id;

    ana.challenge('Ben');
    await everyone('challenged', {});
    benIpad.answer(await newest(), false);
    await everyone('answered', { accept: false });

    ana.challenge('Ben');
    await everyone('challenged', {});
    const first = await newest();
    // From another device: it replaces the first, and the seat goes to that device.
    anaIpad.challenge('Ben', 'sealed');
    await everyone('answered', { challenge: first, accept: false });
    await everyone('challenged', { format: 'sealed' });
    expect(await kept('challenges')).toMatchObject([{ format: 'sealed', token: anaIpad.token }]);

    const second = await newest();
    ana.send({ t: 'withdraw', challenge: second });
    await everyone('answered', { challenge: second, accept: false });
    expect(await kept('challenges')).toEqual([]);
    for (const f of all) await f.quiet();
    expect(await games()).toHaveLength(0);
  });

  it('is over after two minutes, also for a group that slept, and cannot be accepted then', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const first = await challenged(ana, ben);
    await evictDurableObject(await groupOf());
    // The two stay: something is heard from each before the 75 seconds are over.
    const later = async (ms: number) => {
      pass(ms);
      await ana.quiet();
      await ben.quiet();
      ana.challenge('Nobody');
      await ana.refused('busy');
      ben.challenge('Nobody');
      await ben.refused('busy');
    };
    await later(60_000);
    await later(CHALLENGE_MS - 60_000 - 5000);
    pass(5000);
    await runAlarm();
    for (const f of [ana, ben])
      expect(await f.get('answered')).toEqual({ t: 'answered', challenge: first, accept: false });

    // The same without an alarm: the answer itself comes too late.
    const second = await challenged(ana, ben);
    await later(60_000);
    pass(60_000);
    ben.answer(second);
    expect(await ben.get('answered')).toMatchObject({ challenge: second, accept: false });
    expect(await ben.get('answered')).toMatchObject({ challenge: second, accept: false });
    expect(await games()).toHaveLength(0);
  });

  it('is refused to someone offline, unknown or playing, to oneself, and from someone playing', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const cat = await Friend.join('Cat');
    for (const to of ['Dan', '', 'ana', '__proto__', 'x'.repeat(200)]) {
      ana.challenge(to);
      await ana.refused('busy');
    }
    (await Friend.join('Dan')).close();
    await vi.waitFor(async () => expect((await ana.members()).at(-1)).toEqual(line('Dan', false)));
    ana.challenge('Dan');
    await ana.refused('busy');
    await inGame(ana, ben);
    cat.challenge('Ben');
    await cat.refused('busy');
    ben.challenge('Cat');
    await ben.refused('busy');
    await cat.quiet();
    expect(await kept('challenges')).toEqual([]);
  });

  it('accepted while the challenger is away: the game waits for them', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const challenge = await challenged(ana, ben);
    ana.close();
    await vi.waitFor(async () => expect((await ben.members())[0]).toEqual(line('Ana', false)));
    // Their device keeps its place meanwhile, though it is the oldest of too many.
    await runInDurableObject(await groupOf(), (_g, s) => {
      const members = s.storage.kv.get<GroupStored['members']>('members')!;
      members[0]!.tokens.push(...Array.from({ length: MAX_TOKENS - 1 }, (_, i) => `old${i}`));
      s.storage.kv.put('members', members);
    });
    await Friend.join('Ana');
    expect((await kept('members'))![0]!.tokens.slice(0, 2)).toEqual([ana.token, 'old1']);
    ben.answer(challenge);
    const { game } = await ben.get('answered');
    expect((await (await Friend.open()).joinAs('Ana', ana.token)).game).toBe(game);
  });

  it('only the challenged member answers, and only the challenger withdraws', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const cat = await Friend.join('Cat');
    const challenge = await challenged(ana, ben);
    for (const f of [ana, cat])
      for (const accept of [true, false]) {
        f.answer(challenge, accept);
        await f.refused('not-your-decision');
      }
    for (const f of [ben, cat]) {
      f.send({ t: 'withdraw', challenge });
      await f.refused('not-your-decision');
    }
    expect(await kept('challenges')).toHaveLength(1);
    // One that is not there is over, and only the asker is told so.
    ben.answer('gone');
    expect(await ben.get('answered')).toEqual({ t: 'answered', challenge: 'gone', accept: false });
    ana.send({ t: 'withdraw', challenge: 'gone' });
    expect(await ana.get('answered')).toEqual({ t: 'answered', challenge: 'gone', accept: false });
    await ana.quiet();
    await ben.quiet();
  });

  it('two that cross make one game: the later one accepts the earlier', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    ana.challenge('Ben');
    ben.challenge('Ana');
    const { challenge, from } = await ana.get('challenged');
    expect(await ben.get('challenged')).toMatchObject({ challenge, from });
    const { game } = await ana.get('answered');
    expect(game).toBeDefined();
    expect(await ben.get('answered')).toEqual({ t: 'answered', challenge, accept: true, game });
    await ana.quiet();
    await ben.quiet();
    expect(await games()).toHaveLength(1);
    expect(Object.keys((await kept('games'))!)).toEqual([game]);
  });

  it('two that cross in different formats: the later is refused, the earlier stays', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const challenge = await challenged(ana, ben);
    ben.challenge('Ana', 'sealed');
    await ben.refused('busy');
    await ana.quiet();
    ben.answer(challenge);
    expect(await ana.get('answered')).toMatchObject({ challenge, accept: true });
  });

  it('open ones are told again to a device that comes back, right after its welcome', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const cat = await Friend.join('Cat');
    const one = await challenged(ana, ben);
    const two = await challenged(cat, ben);
    await evictDurableObject(await groupOf());
    const phone = await Friend.join('Ben');
    expect(await phone.next()).toMatchObject({ t: 'challenged', challenge: one, from: 'Ana' });
    expect(await phone.next()).toMatchObject({ t: 'challenged', challenge: two, from: 'Cat' });
    await phone.quiet();
    const back = await Friend.join('Ana', ana.token);
    expect(await back.next()).toMatchObject({ challenge: one, from: 'Ana', to: 'Ben' });
    await back.quiet();
  });

  it('a game ends the other open challenges of both players, and leaves those of others', async () => {
    const [ana, ben, cat, dan] = [
      await Friend.join('Ana'),
      await Friend.join('Ben'),
      await Friend.join('Cat'),
      await Friend.join('Dan'),
    ];
    const toCat = await challenged(ana, cat);
    const toBen = await challenged(dan, ben);
    const apart = await challenged(cat, dan);
    await inGame(ana, ben);
    for (const f of [ana, cat])
      expect(await f.get('answered')).toEqual({ t: 'answered', challenge: toCat, accept: false });
    for (const f of [ben, dan])
      expect(await f.get('answered')).toEqual({ t: 'answered', challenge: toBen, accept: false });
    expect(await kept('challenges')).toMatchObject([{ id: apart }]);
    for (const f of [ana, ben, cat, dan]) await f.quiet();
  });
});

describe('making a game', () => {
  const init = () => vi.spyOn(GameRoom.prototype, 'fetch');
  it('counts both as playing from the first moment, so nobody gets two games', async () => {
    const [ana, ben, cat] = [
      await Friend.join('Ana'),
      await Friend.join('Ben'),
      await Friend.join('Cat'),
    ];
    const benIpad = await Friend.join('Ben');
    const toBen = await challenged(ana, ben);
    await benIpad.get('challenged');
    const toCat = await challenged(ana, cat);
    const release = holdRooms();
    ben.answer(toBen);
    ben.answer(toBen);
    await vi.waitFor(async () => expect(await kept('challenges')).toHaveLength(1));
    // Meanwhile: the same accept from another device, another friend's, and a withdrawal.
    benIpad.answer(toBen);
    cat.answer(toCat);
    await cat.refused('busy');
    ana.send({ t: 'withdraw', challenge: toBen });
    cat.challenge('Ben');
    await cat.refused('busy');
    // A device that comes back now is not told of a game that may not be made.
    const back = await Friend.open();
    const welcome = await back.joinAs('Ana', ana.token);
    expect(welcome.game).toBeUndefined();
    expect(welcome.members[0]).toEqual(line('Ana', true, true));
    release();
    const { game } = await ben.get('answered');
    expect(game).toBeDefined();
    expect(await benIpad.get('answered')).toEqual({
      t: 'answered',
      challenge: toBen,
      accept: true,
    });
    expect(await ana.get('answered')).toMatchObject({ challenge: toBen, accept: true, game });
    expect(await ana.get('answered')).toMatchObject({ challenge: toCat, accept: false });
    await ben.quiet();
    await ana.quiet();
    await benIpad.quiet();
    expect(await games()).toHaveLength(1);
    // Asked again once it is made, the answer is the same.
    ben.answer(toBen);
    expect(await ben.get('answered')).toEqual({
      t: 'answered',
      challenge: toBen,
      accept: true,
      game,
    });
  });

  it('two pairs at once make two games, and both are kept', async () => {
    const [ana, ben, cat, dan] = [
      await Friend.join('Ana'),
      await Friend.join('Ben'),
      await Friend.join('Cat'),
      await Friend.join('Dan'),
    ];
    const one = await challenged(ana, ben);
    const two = await challenged(cat, dan);
    const release = holdRooms();
    ben.answer(one);
    dan.answer(two);
    await vi.waitFor(async () => expect(Object.keys((await kept('games'))!)).toHaveLength(2));
    release();
    const first = (await ben.get('answered')).game!;
    const second = (await dan.get('answered')).game!;
    await ben.quiet();
    await dan.quiet();
    const saved = (await kept('games'))!;
    expect(Object.keys(saved).sort()).toEqual([first, second].sort());
    expect(Object.values(saved).some((g) => g.making)).toBe(false);
  });

  it.each(['answers 500', 'throws', 'does not answer'])(
    'a room that %s: it is undone, both are told, and they can try again',
    async (how) => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      const ana = await Friend.join('Ana');
      const ben = await Friend.join('Ben');
      const cat = await Friend.join('Cat');
      const challenge = await challenged(ana, ben);
      const other = await challenged(ana, cat);
      let waits: { mockRestore(): void } | undefined;
      if (how === 'does not answer') {
        const wait = globalThis.setTimeout;
        waits = vi
          .spyOn(globalThis, 'setTimeout')
          .mockImplementation(((fn: () => void, ms?: number) =>
            wait(fn, ms === CALL_MS ? 0 : ms)) as typeof setTimeout);
      }
      const broken = init().mockImplementation(() => {
        if (how === 'throws') throw new Error('no: $secret');
        if (how === 'answers 500') return Promise.resolve(new Response(null, { status: 500 }));
        return new Promise(() => {});
      });
      ben.answer(challenge);
      for (const f of [ana, ben]) {
        expect(await f.get('answered')).toEqual({ t: 'answered', challenge, accept: false });
        await f.refused('limit');
      }
      expect(await cat.members()).toEqual([line('Ana'), line('Ben'), line('Cat')]);
      expect(await kept('games')).toEqual({});
      expect(JSON.stringify(log.mock.calls)).not.toContain('$secret');
      broken.mockRestore();
      waits?.mockRestore();
      // The other challenge of theirs was not lost over it.
      cat.answer(other);
      expect(await ana.get('answered')).toMatchObject({ challenge: other, accept: true });
    },
  );

  it('a group that was restarted meanwhile gives it up, and tells both', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const cat = await Friend.join('Cat');
    const dan = await Friend.join('Dan');
    const other = await inGame(cat, dan);
    await runInDurableObject(await groupOf(), (_g, s) => {
      const game: GroupStored['games'] = {
        ...s.storage.kv.get<GroupStored['games']>('games'),
        [env.GAME.newUniqueId().toString()]: {
          seats: {
            p1: { token: ana.token, name: 'Ana' },
            p2: { token: ben.token, name: 'Ben' },
          },
          at: Date.now(),
          making: true,
          challenge: 'c1',
        },
      };
      s.storage.kv.put('games', game);
    });
    await evictDurableObject(await groupOf());
    expect((await Friend.join('Ana', ana.token)).raw[0]).not.toContain('"game"');
    expect(await groupAlarm()).toBeLessThanOrEqual(Date.now() + MAKING_MS);
    pass(MAKING_MS);
    await runAlarm();
    for (const f of [ana, ben]) {
      expect(await f.get('answered')).toEqual({ t: 'answered', challenge: 'c1', accept: false });
      await f.refused('limit');
    }
    // Only that one: a game that was made goes on.
    expect(Object.keys((await kept('games'))!)).toEqual([other]);
    expect((await ana.members()).map((m) => m.playing)).toEqual([false, false, true, true]);
  });

  it('the way back: welcome names the game, to the device with the seat, until it is over', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    const game = await inGame(ana, ben);
    await evictDurableObject(await groupOf());
    const back = async (name: string, token?: string) =>
      (await (await Friend.open()).joinAs(name, token)).game;
    expect(await back('Ana', ana.token)).toBe(game);
    expect(await back('Ben', ben.token)).toBe(game);
    expect(await back('Ana')).toBeUndefined();
    // Not even in the group as someone else.
    expect(await back('Cat', ana.token)).toBeUndefined();
    await (await groupOf()).gameDone({ game, how: 'over' });
    expect(await back('Ana', ana.token)).toBeUndefined();
  });
});

describe('when something fails', () => {
  it('only the sender is dropped, and a fixed line is logged', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    await runInDurableObject(await groupOf(), (_g, state) => {
      const proto = Object.getPrototypeOf(state.storage.kv) as SyncKvStorage;
      const put = proto.put;
      vi.spyOn(proto, 'put').mockImplementation(function (this: SyncKvStorage, key, value) {
        if (key === 'challenges') throw new Error('disk full: $secret');
        put.call(this, key, value);
      });
    });
    ana.challenge('Ben');
    await vi.waitFor(() => expect(ana.closed).toBe(true));
    expect(ana.code).toBe(1011);
    await ben.quiet();
    expect(ben.raw.join()).not.toContain('challenged');
    expect(log.mock.calls).toEqual([['GroupRoom: a message failed']]);
  });

  it('an alarm that fails is set again', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    await Friend.join('Ana');
    await runInDurableObject(await groupOf(), (g) => {
      vi.spyOn(g as unknown as { settle(): void }, 'settle').mockImplementationOnce(() => {
        throw new Error('no: $secret');
      });
    });
    await runAlarm();
    expect(log.mock.calls).toEqual([['GroupRoom: an alarm failed']]);
    expect(await groupAlarm()).toBeGreaterThan(Date.now());
  });
});

describe('a group that is no longer the current one', () => {
  it('deletes its names and tokens within a week, and closes what is still open', async () => {
    const f = await openWith('an old secret');
    await f.joinAs('Ana');
    const idle = await openWith('an old secret');
    const old = await groupOf('an old secret');
    expect((await kept('members', old))![0]!.name).toBe('Ana');
    await secretIs(env.GROUP_SECRET, 'an old secret');
    pass(CHECK_MS);
    await runDurableObjectAlarm(old);
    await vi.waitFor(() => expect(f.closed).toBe(true));
    expect(f.raw.at(-1)).toContain('bad-link');
    // It may have been closed for its silence first.
    await vi.waitFor(() => expect(idle.closed).toBe(true));
    expect(await allKept(old)).toEqual({});
    expect(await groupAlarm(old)).toBeNull();
  });

  it('turns every open page away as soon as anything happens there, and tells it nothing else', async () => {
    const whatHappens: Record<string, (ana: Friend, challenge: string) => unknown> = {
      'an answer': (ana, challenge) => ana.answer(challenge),
      'a new challenge': (ana) => ana.challenge('Ben', 'standard'),
      'someone joins again': (ana) => ana.send({ t: 'join', name: 'Cleo' }),
      'what is not a message': (ana) => ana.sendRaw('nonsense'),
      'someone leaves': (ana) => ana.close(),
      // Nobody touches a page: the group wakes to see who has gone silent (`SILENT_MS`).
      'nothing at all': async () => runDurableObjectAlarm(await groupOf('an old secret')),
      // What was due meanwhile is done, but not told.
      'a challenge runs out': async () => {
        pass(CHALLENGE_MS);
        await runDurableObjectAlarm(await groupOf('an old secret'));
      },
    };
    for (const [what, happen] of Object.entries(whatHappens)) {
      await reset();
      const [ana, ben, idle] = [
        await openWith('an old secret'),
        await openWith('an old secret'),
        await openWith('an old secret'),
      ];
      await ana.joinAs('Ana');
      await ben.joinAs('Ben');
      const challenge = await challenged(ben, ana);
      const heard = [ana, ben, idle].map((f) => f.raw.length);
      await secretIs(env.GROUP_SECRET, 'an old secret');
      await happen(ana, challenge);
      const all = what === 'someone leaves' ? [ben, idle] : [ana, ben, idle];
      for (const f of all) {
        await vi.waitFor(() => expect(f.closed, what).toBe(true));
        expect(f.code, what).toBe(1008);
        const since = f.raw.slice(heard[[ana, ben, idle].indexOf(f)]);
        expect(since, what).toEqual([JSON.stringify(refusal('bad-link'))]);
      }
      expect(await games(), what).toHaveLength(0);
      // Its names wait for the weekly check, and nothing wakes it before.
      const old = await groupOf('an old secret');
      expect(await kept('members', old), what).toHaveLength(2);
      await vi.waitFor(async () =>
        expect(await groupAlarm(old), what).toBeGreaterThan(Date.now() + SILENT_MS),
      );
      vi.restoreAllMocks();
    }
  });

  it('lets nobody in: they try again, since it may be this group that is behind', async () => {
    const f = await openWith('an old secret');
    await f.joinAs('Ana');
    await secretIs(env.GROUP_SECRET, 'an old secret');
    // The Worker takes the link for right: for a moment after a reset the two can differ, either way.
    const res = await withSecret('an old secret', '/group?k=an old secret', upgrade);
    expect(res.status).toBe(503);
    await f.refused('bad-link');
  });

  it('with no secret set the open pages stay: that is a mistake, not a reset', async () => {
    const ana = await Friend.join('Ana');
    await secretIs(undefined, env.GROUP_SECRET);
    await ana.quiet();
    await runAlarm();
    await ana.quiet();
  });

  it('with no secret set nothing is deleted: that is a mistake, not a reset', async () => {
    const ana = await Friend.join('Ana');
    const ben = await Friend.join('Ben');
    await inGame(ana, ben);
    const { members, games: playing } = (await allKept()) as Partial<GroupStored>;
    await secretIs(undefined, env.GROUP_SECRET);
    pass(CHECK_MS + 60_000);
    await runAlarm();
    expect(await allKept()).toMatchObject({ members, games: playing });
    // It looks again, and by then the secret may be back.
    expect(await groupAlarm()).toBe((await kept('checked'))! + CHECK_MS);
  });

  it('the current one keeps everything, and looks again a week later', async () => {
    const ana = await Friend.join('Ana');
    ana.close();
    const { members } = (await allKept()) as Partial<GroupStored>;
    const before = (await kept('checked'))!;
    pass(CHECK_MS);
    await runAlarm();
    expect(await kept('members')).toEqual(members);
    expect(await kept('checked')).toBeGreaterThanOrEqual(before + CHECK_MS);
    expect(await groupAlarm()).toBe((await kept('checked'))! + CHECK_MS);
  });
});

/** Every type of message was seen above in some test; this pins what each may hold. */
it('no message holds a token but welcome, and that only the device’s own', async () => {
  const ana = await Friend.join('Ana');
  const ben = await Friend.join('Ben');
  await inGame(ana, ben);
  for (const [f, other] of [
    [ana, ben],
    [ben, ana],
  ] as const) {
    expect(f.raw.join()).not.toContain(other.token);
    const holding = f.raw.filter((m) => m.includes(f.token));
    expect(holding.map((m) => (JSON.parse(m) as GroupServerMsg).t)).toEqual(['welcome']);
  }
});
