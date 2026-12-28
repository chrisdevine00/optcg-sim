/** The group and its game rooms: what each tells the other (group-link.ts), and old links. */
import { reset, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameRoom } from '../src/game-room.ts';
import type { NewGame } from '../src/group-link.ts';
import { groupHash } from '../src/group-secret.ts';
import { CHECK_MS, KEPT_MS, REMEMBER_MS } from '../src/timing.ts';
import { Friend, groupAlarm, groupOf, holdRooms, kept, newGames } from './support/group.ts';
import {
  actOf,
  Client,
  everything,
  FakeGroup,
  metaDeck,
  newRoom,
  pass,
  stored,
} from './support/room.ts';
import { until } from './support/socket.ts';

let games: () => Promise<string[]>;
beforeEach(async () => {
  await reset();
  games = await newGames();
});
afterEach(() => vi.restoreAllMocks());

const room = (id: string) => ({ id, stub: env.GAME.get(env.GAME.idFromString(id)) });
const newId = () => env.GAME.newUniqueId().toString();
const playing = async (f: Friend) =>
  (await f.members()).filter((m) => m.playing).map((m) => m.name);

/** What the room of a finished game of `a` and `b` asks. */
async function askFor(a: Friend, b: Friend, from: string, game = newId()): Promise<NewGame> {
  return {
    from,
    game,
    init: {
      seats: { p1: { token: a.token, name: a.me }, p2: { token: b.token, name: b.me } },
      group: await groupHash(env.GROUP_SECRET),
      format: 'standard',
      decks: { p1: { deck: metaDeck(0) }, p2: { deck: metaDeck(1) } },
    },
  };
}

async function play(a: Friend, b: Friend): Promise<string> {
  a.challenge(b.me);
  b.answer((await b.get('challenged')).challenge);
  await a.get('challenged');
  await a.get('answered');
  return (await b.get('answered')).game!;
}

const three = async () =>
  [await Friend.join('Ana'), await Friend.join('Ben'), await Friend.join('Cat')] as const;

describe('newGame and gameDone', () => {
  it('make the rematch once, however often and whenever they come', async () => {
    const [ana, ben, cat] = await three();
    const group = await groupOf();
    const from = await play(ana, ben);
    const ask = await askFor(ana, ben, from);
    // Asked before the end was told, and twice at once.
    expect(await Promise.all([group.newGame(ask), group.newGame(ask)])).toEqual([
      { ok: true },
      { ok: true },
    ]);
    expect(await group.newGame(ask)).toEqual({ ok: true });
    expect(Object.keys((await kept('games'))!)).toEqual([ask.game]);
    expect((await stored(room(ask.game), 'setup')) !== undefined).toBe(true);
    // The late end of the first game says nothing of the second.
    await group.gameDone({ game: from, how: 'over' });
    expect(await playing(cat)).toEqual(['Ana', 'Ben']);
    expect((await (await Friend.open()).joinAs('Ben', ben.token)).game).toBe(ask.game);
    await group.gameDone({ game: ask.game, how: 'over' });
    await group.gameDone({ game: ask.game, how: 'over' });
    await group.gameDone({ game: newId(), how: 'deleted' });
    expect(await playing(cat)).toEqual([]);
    expect(await games()).toEqual([from, ask.game].sort());
  });

  it('refuse with busy when one is in another game, and still count the first as over', async () => {
    const [ana, ben, cat] = await three();
    const group = await groupOf();
    const from = await play(ana, ben);
    await group.gameDone({ game: from, how: 'over' });
    const next = await play(ana, cat);
    const ask = await askFor(ana, ben, from);
    expect(await group.newGame(ask)).toEqual({ ok: false, code: 'busy' });
    expect(Object.keys((await kept('games'))!)).toEqual([next]);
    // Asked again once that is over, under the same id, it can be made.
    await group.gameDone({ game: next, how: 'cancelled' });
    expect(await group.newGame(ask)).toEqual({ ok: true });
    expect(await playing(cat)).toEqual(['Ana', 'Ben']);

    const other = await askFor(ana, ben, ask.game);
    other.init.seats.p2.token = 'not a token of theirs';
    expect(await group.newGame(other)).toEqual({ ok: false, code: 'bad-link' });
    expect(await playing(cat)).toEqual([]);
  });

  it('refuse with busy while an accepted challenge of one of them is being made', async () => {
    const [ana, ben, cat] = await three();
    ana.challenge('Ben');
    const { challenge } = await ben.get('challenged');
    const release = holdRooms();
    ben.answer(challenge);
    await until(async () => expect(await kept('games')).toBeDefined());
    const answer = await Promise.race([
      (await groupOf()).newGame(await askFor(ana, cat, newId())),
      new Promise((resolve) => setTimeout(resolve, 2000, 'it is making the room')),
    ]);
    expect(answer).toEqual({ ok: false, code: 'busy' });
    release();
    const { game } = await ben.get('answered');
    expect(Object.keys((await kept('games'))!)).toEqual([game]);
  });

  it('a game that is over before its room has answered does not come back', async () => {
    const [ana, ben, cat] = await three();
    const ask = await askFor(ana, ben, newId());
    const group = await groupOf();
    const release = holdRooms();
    const answer = group.newGame(ask);
    await until(async () => expect(await kept('games')).toHaveProperty(ask.game));
    await group.gameDone({ game: ask.game, how: 'cancelled' });
    release();
    expect(await answer).toEqual({ ok: true });
    expect(await kept('games')).toEqual({});
    expect(await playing(cat)).toEqual([]);
  });

  it('end the open challenges of both players', async () => {
    const [ana, ben, cat] = await three();
    cat.challenge('Ben');
    const { challenge } = await ben.get('challenged');
    await cat.get('challenged');
    expect(await (await groupOf()).newGame(await askFor(ana, ben, newId()))).toEqual({ ok: true });
    for (const f of [ben, cat])
      expect(await f.get('answered')).toEqual({ t: 'answered', challenge, accept: false });
    await ana.quiet();
  });

  it('a room that fails: nobody is playing, the caller hears of it, and its next try works', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const [ana, ben, cat] = await three();
    const ask = await askFor(ana, ben, newId());
    const broken = vi
      .spyOn(GameRoom.prototype, 'fetch')
      .mockResolvedValue(new Response(null, { status: 500 }));
    const group = await groupOf();
    await expect(
      group.newGame(ask).then(
        () => 'made',
        () => 'failed',
      ),
    ).resolves.toBe('failed');
    expect(await playing(cat)).toEqual([]);
    broken.mockRestore();
    expect(await group.newGame(ask)).toEqual({ ok: true });
    expect(await playing(cat)).toEqual(['Ana', 'Ben']);
  });

  it('asked twice at once, the room is asked once, and both callers get its answer', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const [ana, ben] = await three();
    const ask = await askFor(ana, ben, newId());
    const init = vi
      .spyOn(GameRoom.prototype, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 500 }));
    // Called from inside, so that the second surely comes while the first waits for the room. If it
    // went to the room itself, the first's failure could undo what it made.
    const tries = await runInDurableObject(await groupOf(), (group) =>
      Promise.allSettled([group.newGame(ask), group.newGame(ask)]),
    );
    expect(tries.map((t) => t.status)).toEqual(['rejected', 'rejected']);
    expect(init).toHaveBeenCalledTimes(1);
    expect(await kept('games')).toEqual({});
  });

  it('a room that was made though its answer was lost is the same game', async () => {
    const [ana, ben] = await three();
    const ask = await askFor(ana, ben, newId());
    const res = await room(ask.game).stub.fetch('https://game/init', {
      method: 'POST',
      body: JSON.stringify(ask.init),
    });
    expect(res.status).toBe(204);
    const setup = await stored(room(ask.game), 'setup');
    expect(await (await groupOf()).newGame(ask)).toEqual({ ok: true });
    expect(await stored(room(ask.game), 'setup')).toEqual(setup);
  });

  it('a rematch made and then cancelled is not made again by a late repeat', async () => {
    const [ana, ben, cat] = await three();
    const ask = await askFor(ana, ben, newId());
    // Decks this build does not allow: the room waits for others, so it can be cancelled.
    delete ask.init.decks;
    const group = await groupOf();
    expect(await group.newGame(ask)).toEqual({ ok: true });
    const seat = await Client.join(ask.game, 'p1', ana.token);
    seat.send({ t: 'end' });
    await seat.get('cancelled');
    await until(async () => expect(await everything(room(ask.game))).toEqual({}));
    expect(await playing(cat)).toEqual([]);

    pass(REMEMBER_MS - 60_000);
    await runDurableObjectAlarm(group);
    expect(await group.newGame(ask)).toEqual({ ok: true });
    expect(await everything(room(ask.game))).toEqual({});
    expect(await kept('games')).toEqual({});
    // No room asks after 7 days, so by the eighth it is forgotten.
    expect(Object.keys((await kept('made'))!)).toEqual([ask.game]);
    pass(60_000);
    await runDurableObjectAlarm(group);
    expect(await kept('made')).toEqual({});
  });
});

describe('a challenge, a game and a rematch, with nothing faked', () => {
  it('both press rematch: exactly one new game, and both seats can open it', async () => {
    const [ana, ben, cat] = await three();
    const first = await play(ana, ben);
    const p1 = await Client.join(first, 'p1', ana.token);
    const p2 = await Client.join(first, 'p2', ben.token);
    p1.send({ t: 'deck', deck: metaDeck(0) });
    p2.send({ t: 'deck', deck: metaDeck(1) });
    const { actionCount } = await p1.state();
    await p2.state();
    expect(await playing(cat)).toEqual(['Ana', 'Ben']);
    p1.send(actOf({ type: 'concede', player: 'p1' }, actionCount));
    for (const p of [p1, p2]) {
      await p.state();
      await p.get('over');
    }
    await until(async () => expect(await playing(cat)).toEqual([]));
    p1.send({ t: 'rematch' });
    p2.send({ t: 'rematch' });
    const { game } = await p1.get('rematch-ready');
    expect(await p2.get('rematch-ready')).toEqual({ t: 'rematch-ready', game });
    expect(await games()).toEqual([first, game].sort());
    expect(await playing(cat)).toEqual(['Ana', 'Ben']);
    const again = [
      await Client.join(game, 'p1', ana.token),
      await Client.join(game, 'p2', ben.token),
    ];
    for (const [i, c] of again.entries()) {
      const s = await c.get('state');
      expect(s.seat).toBe(i === 0 ? 'p1' : 'p2');
      expect(s.snapshot.names).toEqual({ p1: 'Ana', p2: 'Ben' });
      expect(s.snapshot.view.result ?? null).toBeNull();
    }
    expect((await (await Friend.open()).joinAs('Ana', ana.token)).game).toBe(game);
  });

  it('a game cancelled before it starts frees both', async () => {
    const [ana, ben, cat] = await three();
    const game = await play(ana, ben);
    const p2 = await Client.join(game, 'p2', ben.token);
    p2.send({ t: 'end' });
    await p2.get('cancelled');
    await until(async () => expect(await playing(cat)).toEqual([]));
    await play(ana, ben);
  });
});

describe('a game nobody said the end of', () => {
  const five = async () =>
    [...(await three()), await Friend.join('Dan'), await Friend.join('Eve')] as const;
  const change = (id: string, to: (kv: SyncKvStorage) => void) =>
    runInDurableObject(room(id).stub, (_r, s) => to(s.storage.kv));
  const weekly = async () => runDurableObjectAlarm(await groupOf());
  const left = async () => Object.keys((await kept('games')) ?? {}).sort();

  it('is dropped by the weekly check if its room has no such game; a game still going stays', async () => {
    const [ana, ben, cat, dan] = await five();
    const gone = await play(ana, ben);
    const going = await play(cat, dan);
    await runInDurableObject(room(gone).stub, (_r, s) => s.storage.deleteAll());
    const before = await everything(room(going));
    const alarm = () => runInDurableObject(room(going).stub, (_r, s) => s.storage.getAlarm());
    const at = await alarm();
    pass(CHECK_MS + 60_000);
    await weekly();
    expect(await left()).toEqual([going]);
    // Asking left no trace in the room: it is still deleted when it would have been.
    expect(await everything(room(going))).toEqual(before);
    expect(await alarm()).toBe(at);
  });

  it('is dropped if it is finished, or is a game of other seats', async () => {
    const [ana, ben, cat, dan] = await five();
    const finished = await play(ana, ben);
    const others = await play(cat, dan);
    await change(finished, (kv) => kv.put('over', { reason: 'rules', at: 0 }));
    await change(others, (kv) => {
      const seats = kv.get<NewGame['init']['seats']>('seats')!;
      kv.put('seats', { ...seats, p2: { ...seats.p2, token: 'of someone else' } });
    });
    pass(CHECK_MS + 60_000);
    await weekly();
    expect(await left()).toEqual([]);
  });

  it('stays while its room does not answer, and is asked for again a week later', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const [ana, ben] = await three();
    const id = await play(ana, ben);
    await runInDurableObject(room(id).stub, (_r, s) => s.storage.deleteAll());
    const ask = vi.spyOn(GameRoom.prototype, 'isPlayedBy').mockRejectedValue(new Error('$secret'));
    pass(CHECK_MS + 60_000);
    await weekly();
    expect(ask).toHaveBeenCalledTimes(1);
    expect(await left()).toEqual([id]);
    expect(log.mock.calls).toEqual([['GroupRoom: a call to a game room failed']]);
    expect(await groupAlarm()).toBe((await kept('checked'))! + CHECK_MS);
    ask.mockRestore();
    pass(CHECK_MS);
    await weekly();
    expect(await left()).toEqual([]);
  });

  it('is not asked about before it is 7 days old', async () => {
    const [ana, ben] = await three();
    pass(CHECK_MS - 60_000);
    const [a, b] = [await Friend.join('Ana', ana.token), await Friend.join('Ben', ben.token)];
    const id = await play(a, b);
    const ask = vi.spyOn(GameRoom.prototype, 'isPlayedBy');
    pass(60_000);
    await weekly();
    expect(ask).not.toHaveBeenCalled();
    expect(await left()).toEqual([id]);
  });

  it('what changes while the rooms are asked is kept', async () => {
    const [ana, ben] = await three();
    const id = await play(ana, ben);
    await runInDurableObject(room(id).stub, (_r, s) => s.storage.deleteAll());
    let release = () => {};
    const held = new Promise<boolean>((resolve) => (release = () => resolve(false)));
    const ask = vi.spyOn(GameRoom.prototype, 'isPlayedBy').mockReturnValue(held);
    pass(CHECK_MS + 60_000);
    const check = weekly();
    await until(() => expect(ask).toHaveBeenCalled());
    const next = await play(await Friend.join('Cat'), await Friend.join('Dan'));
    release();
    await check;
    await until(async () => expect(await left()).toEqual([next]));
    expect((await kept('members'))!.map((m) => m.name)).toEqual(['Ana', 'Ben', 'Cat', 'Dan']);
  });
});

describe('a game of an old link', () => {
  it('refuses its players, tells the old group nothing, and is still deleted after 7 days', async () => {
    const group = FakeGroup.install();
    const old = await newRoom({ group: await groupHash('an old secret') });
    const seen = await stored(old, 'seen');
    pass(60_000);
    const c = await Client.join(old.id, 'p1');
    await c.refused('bad-link');
    c.send({ t: 'end' });
    await c.refused('bad-link');
    expect(await stored(old, 'seen')).toBe(seen);
    pass(KEPT_MS - 60_000);
    await runDurableObjectAlarm(old.stub);
    await until(async () => expect(await everything(old)).toEqual({}));
    expect(group.done).toEqual([]);
  });

  it('drops what it had still to say', async () => {
    const group = FakeGroup.install();
    const old = await newRoom({ group: await groupHash('an old secret') });
    const at = Date.now();
    // No alarm is set for it: one that is due rings by itself, and `runDurableObjectAlarm` does not
    // wait for an alarm that has begun. The room's own, to be deleted in 7 days, is run early instead.
    await runInDurableObject(old.stub, (_r, s) => {
      s.storage.kv.put('notice', { how: 'over', at });
      s.storage.kv.put('rematch', { asked: { p1: true, p2: true }, at, game: newId() });
      s.storage.kv.put('retry', { tries: 0, at });
    });
    expect(await runDurableObjectAlarm(old.stub)).toBe(true);
    const left = await everything(old);
    expect(left).not.toHaveProperty('notice');
    expect(left).not.toHaveProperty('retry');
    expect(left).not.toHaveProperty('rematch');
    expect([group.asked, group.done]).toEqual([[], []]);
  });
});
