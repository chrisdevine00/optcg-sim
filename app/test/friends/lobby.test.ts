/** The group as this device meets it: joining, who is there, challenges, and the way back to a game. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GroupServerMsg, Member } from '../../../server/src/protocol.ts';
import { refusal } from '../../../server/src/refusals.ts';
import { ELSEWHERE, Lobby } from '../../src/friends/lobby.ts';
import { groupNow, keepGroup, openLink, resetGroupForTests } from '../../src/friends/membership.ts';
import { FakeSocket } from './fake-socket.ts';
import { fakeWindow } from './fake-window.ts';

const SECRET = 'made-up';
const member = (name: string, more: Partial<Member> = {}): Member => ({
  name,
  online: true,
  playing: false,
  ...more,
});
const MEMBERS = [member('Ana'), member('Ben'), member('Cleo')];
const challenged = (
  challenge: string,
  from: string,
  to: string,
  format: 'standard' | 'extra' | 'sealed' = 'standard',
): GroupServerMsg => ({ t: 'challenged', challenge, from, to, format });

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  FakeSocket.install();
  fakeWindow();
  resetGroupForTests();
  openLink(SECRET);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function lobby() {
  const onGame = vi.fn();
  const l = new Lobby('https://friends.test', SECRET, onGame);
  l.open();
  return { l, onGame };
}
/** Ana is in, on a device that joined before. */
function joined(welcome: Partial<Extract<GroupServerMsg, { t: 'welcome' }>> = {}) {
  keepGroup(SECRET, { token: 'old', name: 'Ana' });
  const { l, onGame } = lobby();
  const ws = FakeSocket.last;
  ws.open();
  ws.say({ t: 'welcome', token: 'old', me: 'Ana', members: MEMBERS, ...welcome });
  return { l, onGame, ws };
}
const sent = () => FakeSocket.last.messages.slice(1);

describe('joining', () => {
  it('asks for a name first, and connects only then', () => {
    const { l } = lobby();
    expect(l.stage).toBe('name');
    expect(FakeSocket.all).toHaveLength(0);
    l.join('  ana ');
    expect(l.stage).toBe('joining');
    const ws = FakeSocket.last;
    ws.open();
    expect(ws.messages).toEqual([{ t: 'join', name: 'ana' }]);
    ws.say({ t: 'welcome', token: 'tok', me: 'Ana', members: MEMBERS });
    expect(l.stage).toBe('in');
    expect(l.me).toBe('Ana');
    expect(groupNow()).toEqual({ secret: SECRET, token: 'tok', name: 'Ana' });
  });

  it.each(['', '   ', 'x'.repeat(21)])('does not send %j as a name', (name) => {
    const { l } = lobby();
    l.join(name);
    expect(l.nameError).toBe('Use 1 to 20 characters.');
    expect(FakeSocket.all).toHaveLength(0);
  });
  it('counts characters, not halves of them', () => {
    const { l } = lobby();
    l.join('🏴'.repeat(20));
    expect(FakeSocket.all).toHaveLength(1);
  });

  it.each([
    ['bad-name', refusal('bad-name').message],
    ['limit', 'This group is full.'],
  ] as const)('asks again when the name is refused with %s', (code, text) => {
    const { l } = lobby();
    l.join('Ana');
    FakeSocket.last.open();
    FakeSocket.last.say(refusal(code));
    expect([l.stage, l.nameError]).toEqual(['name', text]);
    expect(groupNow()?.name).toBeUndefined();
    l.join('Ben');
    expect([l.stage, l.nameError]).toEqual(['joining', null]);
    FakeSocket.last.open();
    expect(FakeSocket.last.messages).toEqual([{ t: 'join', name: 'Ben' }]);
  });

  it('comes back by itself on a device that joined before', () => {
    const { l } = joined();
    expect(FakeSocket.last.messages[0]).toEqual({ t: 'join', name: 'Ana', token: 'old' });
    expect(l.stage).toBe('in');
  });
});

describe('no group', () => {
  it('a link that stopped working: forgets the token, and does not try again', () => {
    keepGroup(SECRET, { token: 'old', name: 'Ana' });
    const { l } = lobby();
    FakeSocket.last.open();
    FakeSocket.last.say(refusal('bad-link'));
    expect(l.stage).toBe('bad-link');
    expect(groupNow()).toEqual({ secret: SECRET, name: 'Ana' });
    vi.advanceTimersByTime(600_000);
    expect(FakeSocket.all).toHaveLength(1);
  });

  it('a server that cannot be reached: says so from the first failure, and keeps trying', () => {
    keepGroup(SECRET, { token: 'old', name: 'Ana' });
    const { l } = lobby();
    expect(l.stage).toBe('joining');
    FakeSocket.last.break();
    expect(l.stage).toBe('unavailable');
    vi.advanceTimersByTime(1000);
    expect(l.stage).toBe('unavailable');
    FakeSocket.last.open();
    FakeSocket.last.say({ t: 'welcome', token: 'old', me: 'Ana', members: MEMBERS });
    expect(l.stage).toBe('in');
  });

  it('a connection that was good: the list stays, and after a while it is unavailable', () => {
    const { l } = joined();
    FakeSocket.last.break();
    expect([l.stage, l.live]).toEqual(['in', false]);
    vi.advanceTimersByTime(14_000);
    expect(l.stage).toBe('in');
    vi.advanceTimersByTime(1000);
    expect(l.stage).toBe('unavailable');
    FakeSocket.last.open();
    FakeSocket.last.say({ t: 'welcome', token: 'old', me: 'Ana', members: MEMBERS });
    expect([l.stage, l.live]).toEqual(['in', true]);
  });

  it('a site that is older than the server', () => {
    keepGroup(SECRET, { token: 'old', name: 'Ana' });
    const { l } = lobby();
    FakeSocket.last.open();
    FakeSocket.last.say(refusal('update-required'));
    expect(l.stage).toBe('update');
  });
});

describe('who is there', () => {
  it('the others, those online first', () => {
    const { l, ws } = joined({
      members: [member('Zoe', { online: false }), member('Ana'), member('Cleo'), member('Ben')],
    });
    expect(l.others.map((m) => m.name)).toEqual(['Ben', 'Cleo', 'Zoe']);
    ws.say({ t: 'members', members: [member('Zoe'), member('Ana'), member('Cleo')] });
    expect(l.others.map((m) => m.name)).toEqual(['Cleo', 'Zoe']);
  });

  it('can be challenged when both are free, connected, and nothing is open between them', () => {
    const { l, ws } = joined({
      members: [
        member('Ana'),
        member('Ben'),
        member('Cleo', { playing: true }),
        member('Dan', { online: false }),
        member('Eve'),
      ],
    });
    ws.say(challenged('c1', 'Eve', 'Ana'));
    const free = () => l.others.filter((m) => l.canChallenge(m)).map((m) => m.name);
    expect(free()).toEqual(['Ben']);
    l.challenge('Ben', 'standard');
    expect(free()).toEqual([]);
    ws.say(refusal('busy'));
    expect(free()).toEqual(['Ben']);
    ws.break();
    expect(free()).toEqual([]);
  });

  it('nobody can be while this player is in a game', () => {
    const { l } = joined({ members: [member('Ana', { playing: true }), member('Ben')] });
    expect(l.others.some((m) => l.canChallenge(m))).toBe(false);
    expect([l.game, l.playing]).toEqual([null, true]);
  });
});

describe('challenges', () => {
  it('to this player: said once, answered once', () => {
    const { l, ws, onGame } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana', 'extra'));
    ws.say(challenged('c1', 'Ben', 'Ana', 'extra'));
    expect(l.challenges).toMatchObject([{ id: 'c1', who: 'Ben', format: 'extra', mine: false }]);
    expect(l.spoken).toBe('Ben challenges you to an Extra Regulation game.');
    l.answer('c1', true);
    l.answer('c1', false);
    expect(sent()).toEqual([{ t: 'answer', challenge: 'c1', accept: true }]);
    ws.say({ t: 'answered', challenge: 'c1', accept: true, game: 'g1' });
    expect(onGame).toHaveBeenCalledExactlyOnceWith('g1');
    expect(groupNow()?.game).toEqual({ id: 'g1', format: 'extra', rival: 'Ben' });
    ws.say({ t: 'answered', challenge: 'c1', accept: true, game: 'g1' });
    expect(onGame).toHaveBeenCalledTimes(1);
  });

  it('by this player, and taken back', () => {
    const { l, ws } = joined();
    l.challenge('Ben', 'sealed');
    ws.say(challenged('c1', 'Ana', 'Ben', 'sealed'));
    expect(l.challenges).toMatchObject([{ id: 'c1', who: 'Ben', mine: true }]);
    expect(l.spoken).toBeNull();
    l.cancel('c1');
    ws.say({ t: 'answered', challenge: 'c1', accept: false });
    expect(sent()).toEqual([
      { t: 'challenge', to: 'Ben', format: 'sealed' },
      { t: 'withdraw', challenge: 'c1' },
    ]);
    expect([l.challenges, l.notices]).toEqual([[], []]);
  });

  it('several at once, each with its own end', () => {
    const { l, ws } = joined();
    ws.say(challenged('c1', 'Ana', 'Ben'));
    ws.say(challenged('c2', 'Ana', 'Cleo'));
    ws.say(challenged('c3', 'Cleo', 'Ana'));
    ws.say({ t: 'answered', challenge: 'c1', accept: false });
    expect(l.challenges.map((c) => c.id)).toEqual(['c2', 'c3']);
    ws.say({ t: 'answered', challenge: 'c2', accept: false });
    expect(l.notices).toEqual(["Ben can't play right now.", "Cleo can't play right now."]);
    ws.say({ t: 'answered', challenge: 'c3', accept: false });
    expect(l.notices.at(-1)).toBe("Cleo's challenge isn't open anymore.");
    expect(l.challenges).toEqual([]);
  });

  it('declined by this player: nothing more to say', () => {
    const { l, ws } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana'));
    l.answer('c1', false);
    ws.say({ t: 'answered', challenge: 'c1', accept: false });
    expect(l.notices).toEqual([]);
    // Nor to read, for those who hear the page.
    expect(l.spoken).toBeNull();
  });

  it('accepted too late: says so', () => {
    const { l, ws } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana'));
    l.answer('c1', true);
    ws.say({ t: 'answered', challenge: 'c1', accept: false });
    expect(l.notices).toEqual(["Ben's challenge isn't open anymore."]);
  });

  it('accepted on another device of this player', () => {
    const { l, ws, onGame } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana'));
    ws.say({ t: 'answered', challenge: 'c1', accept: true });
    expect(l.notices).toEqual(["You're playing this game on your other device."]);
    expect(onGame).not.toHaveBeenCalled();
  });

  it('that are not known (any more) are nothing', () => {
    const { l, ws, onGame } = joined();
    ws.say({ t: 'answered', challenge: 'x', accept: true });
    ws.say({ t: 'answered', challenge: 'y', accept: false });
    expect(onGame).not.toHaveBeenCalled();
    expect([l.notices, l.game]).toEqual([[], null]);
  });

  it('but a game this device has a seat in is kept, and not jumped into', () => {
    // It came back while the room was being made, so `welcome` could not name the game yet.
    const both = [member('Ana', { playing: true }), member('Ben', { playing: true })];
    const { l, ws, onGame } = joined({ members: both });
    expect(l.game).toBeNull();
    ws.say({ t: 'answered', challenge: 'c1', accept: true, game: 'g1' });
    expect(l.game).toEqual({ id: 'g1' });
    expect(onGame).not.toHaveBeenCalled();
    // A repeat takes nothing away from what is known.
    keepGroup(SECRET, { game: { id: 'g1', format: 'extra', rival: 'Ben' } });
    ws.say({ t: 'answered', challenge: 'c1', accept: true, game: 'g1' });
    expect(l.game).toEqual({ id: 'g1', format: 'extra', rival: 'Ben' });
  });

  it.each(['members', 'welcome'] as const)(
    'the word about another device goes with the game: %s',
    (how) => {
      const { l, ws } = joined();
      ws.say(challenged('c1', 'Ben', 'Ana'));
      const both = [member('Ana', { playing: true }), member('Ben', { playing: true })];
      ws.say({ t: 'members', members: both });
      ws.say({ t: 'answered', challenge: 'c1', accept: true });
      ws.say({ t: 'members', members: both });
      expect(l.notices).toEqual([ELSEWHERE]);
      ws.say(
        how === 'members'
          ? { t: 'members', members: MEMBERS }
          : { t: 'welcome', token: 'old', me: 'Ana', members: MEMBERS },
      );
      expect(l.notices).toEqual([]);
    },
  );

  it('one that crossed and came to nothing leaves nobody waiting for an answer', () => {
    const { l, ws } = joined();
    const free = () => l.others.filter((m) => l.canChallenge(m)).map((m) => m.name);
    ws.say(challenged('c1', 'Ben', 'Ana'));
    l.challenge('Ben', 'standard');
    ws.say({ t: 'answered', challenge: 'c1', accept: false });
    ws.say(refusal('limit'));
    expect(free()).toEqual(['Ben', 'Cleo']);
    l.challenge('Cleo', 'standard');
    ws.say(refusal('busy'));
    expect(l.notices).toEqual(["Cleo can't play right now."]);
    expect(free()).toEqual(['Ben', 'Cleo']);
  });

  it('while such a game is being made, busy is about the other one asked', () => {
    const { l, ws } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana'));
    l.challenge('Ben', 'standard');
    l.challenge('Cleo', 'standard');
    ws.say(refusal('busy'));
    expect(l.notices).toEqual(["Cleo can't play right now."]);
    ws.say({ t: 'answered', challenge: 'c1', accept: false });
    ws.say(refusal('limit'));
    expect(l.others.every((m) => l.canChallenge(m))).toBe(true);
  });

  it('are read out only while the one that is named is open', () => {
    const { l, ws } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana'));
    ws.say(challenged('c2', 'Cleo', 'Ana'));
    ws.say({ t: 'answered', challenge: 'c1', accept: false });
    expect(l.spoken).toBe('Cleo challenges you to a Standard game.');
    ws.say(challenged('c3', 'Ben', 'Ana'));
    ws.say({ t: 'answered', challenge: 'c3', accept: false });
    expect(l.spoken).toBeNull();
    expect(l.challenges).toHaveLength(1);
  });

  it('busy: says who, also when several were asked', () => {
    const { l, ws } = joined();
    l.challenge('Ben', 'standard');
    l.challenge('Cleo', 'standard');
    ws.say(refusal('busy'));
    ws.say(challenged('c2', 'Ana', 'Cleo'));
    expect(l.notices).toEqual(["Ben can't play right now."]);
  });

  it('that cross in two formats: theirs is there to accept', () => {
    const { l, ws } = joined();
    l.challenge('Ben', 'standard');
    ws.say(challenged('c1', 'Ben', 'Ana', 'extra'));
    ws.say(refusal('busy'));
    expect(l.notices).toEqual(['Ben challenged you too, to another format.']);
    expect(l.challenges).toHaveLength(1);
  });

  it('that cross in one format: the game opens', () => {
    const { l, ws, onGame } = joined();
    l.challenge('Ben', 'standard');
    ws.say(challenged('c1', 'Ben', 'Ana'));
    ws.say({ t: 'answered', challenge: 'c1', accept: true, game: 'g' });
    expect(onGame).toHaveBeenCalledWith('g');
  });

  it('a game that could not be made: one plain message', () => {
    const { l, ws } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana'));
    l.answer('c1', true);
    ws.say({ t: 'answered', challenge: 'c1', accept: false });
    ws.say(refusal('limit'));
    expect(l.notices).toEqual([refusal('limit').message]);
    expect(l.challenges).toEqual([]);
  });

  it('after a reconnect are those that are told again', () => {
    const { l, ws } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana'));
    ws.say(challenged('c2', 'Cleo', 'Ana'));
    l.answer('c1', true);
    ws.break();
    expect(l.challenges).toHaveLength(2);
    vi.advanceTimersByTime(1000);
    FakeSocket.last.open();
    FakeSocket.last.say({ t: 'welcome', token: 'old', me: 'Ana', members: MEMBERS });
    FakeSocket.last.say(challenged('c1', 'Ben', 'Ana'));
    expect(l.challenges).toMatchObject([{ id: 'c1', sent: null }]);
  });

  it('are not sent without a connection', () => {
    const { l, ws } = joined();
    ws.say(challenged('c1', 'Ben', 'Ana'));
    ws.break();
    l.challenge('Cleo', 'standard');
    l.answer('c1', true);
    expect(l.challenges[0]!.sent).toBeNull();
  });
});

describe('the way back', () => {
  it('names the other player when this device knows', () => {
    keepGroup(SECRET, { game: { id: 'g1', format: 'sealed', rival: 'Ben' } });
    const { l, ws, onGame } = joined({
      game: 'g1',
      members: [member('Ana', { playing: true }), member('Ben', { playing: true })],
    });
    expect(l.game).toEqual({ id: 'g1', format: 'sealed', rival: 'Ben' });
    expect(onGame).not.toHaveBeenCalled();
    // It ended, or was called off.
    ws.say({ t: 'members', members: MEMBERS });
    expect(l.game).toBeNull();
    expect(groupNow()?.game).toBeUndefined();
  });

  it('knows only that there is one otherwise', () => {
    keepGroup(SECRET, { game: { id: 'older', rival: 'Cleo' } });
    const { l } = joined({ game: 'g1', members: [member('Ana', { playing: true })] });
    expect(l.game).toEqual({ id: 'g1' });
  });

  it('is gone with the game', () => {
    keepGroup(SECRET, { game: { id: 'g1', rival: 'Ben' } });
    const { l } = joined();
    expect([l.game, groupNow()?.game]).toEqual([null, undefined]);
  });
});

describe('a game that ended while this device was away', () => {
  const g1 = { id: 'g1', rival: 'Ben', started: true, seat: 'p1', turn: 4 } as const;
  const both = [member('Ana', { playing: true }), member('Ben', { playing: true })];

  it('is kept until its end was seen, however often this page is opened', () => {
    keepGroup(SECRET, { game: g1 });
    for (let i = 0; i < 2; i++) {
      const { l, ws, onGame } = joined();
      expect([l.game, l.ended]).toEqual([null, g1]);
      ws.say({ t: 'members', members: [...MEMBERS, member('Dan')] });
      expect([l.game, l.ended]).toEqual([null, g1]);
      expect(onGame).not.toHaveBeenCalled();
      l.close();
    }
    keepGroup(SECRET, { game: { ...g1, seenEnd: true } });
    expect(joined().l.ended).toBeNull();
    expect(groupNow()?.game).toBeUndefined();
  });

  it('or while this page is open', () => {
    keepGroup(SECRET, { game: g1 });
    const { l, ws } = joined({ game: 'g1', members: both });
    expect([l.game, l.ended]).toEqual([g1, null]);
    ws.say({ t: 'members', members: MEMBERS });
    expect([l.game, l.ended]).toEqual([null, g1]);
  });

  it('is not said before the group has answered', () => {
    keepGroup(SECRET, { game: g1 });
    expect(lobby().l.ended).toBeNull();
  });

  it('is not one that never started here, or whose end was seen', () => {
    for (const game of [
      { id: 'g1', rival: 'Ben' },
      { ...g1, seenEnd: true as const },
    ]) {
      keepGroup(SECRET, { game });
      const { l, ws } = joined({ game: 'g1', members: both });
      ws.say({ t: 'members', members: MEMBERS });
      expect([l.game, l.ended, groupNow()?.game]).toEqual([null, null, undefined]);
    }
  });

  it('is not taken for the game this player has on another device', () => {
    keepGroup(SECRET, { game: g1 });
    const { l, ws } = joined({ members: both });
    expect([l.playing, l.game, l.ended]).toEqual([true, null, g1]);
    ws.say({ t: 'members', members: MEMBERS });
    expect([l.game, l.ended]).toEqual([null, g1]);
  });

  it('stands in the way of no challenge, and makes room for the next game', () => {
    keepGroup(SECRET, { game: g1 });
    const { l, ws, onGame } = joined();
    expect(l.canChallenge(member('Ben'))).toBe(true);
    ws.say(challenged('c1', 'Cleo', 'Ana'));
    l.answer('c1', true);
    expect(sent()).toEqual([{ t: 'answer', challenge: 'c1', accept: true }]);
    expect(l.ended).toEqual(g1);
    ws.say({ t: 'members', members: both });
    ws.say({ t: 'answered', challenge: 'c1', accept: true, game: 'g2' });
    expect(onGame).toHaveBeenCalledWith('g2');
    expect([l.game, l.ended]).toEqual([{ id: 'g2', format: 'standard', rival: 'Cleo' }, null]);
  });
});

it('is closed with the page', () => {
  const { l } = joined();
  l.close();
  expect(FakeSocket.last.closed).toBe(true);
  vi.advanceTimersByTime(600_000);
  expect(FakeSocket.all).toHaveLength(1);
  expect(vi.getTimerCount()).toBe(0);
});

it('never logs anything', () => {
  const said = (['log', 'info', 'warn', 'error', 'debug'] as const).map((k) =>
    vi.spyOn(console, k).mockImplementation(() => undefined),
  );
  const { ws } = joined();
  ws.say({ t: 'answered', challenge: 'x', accept: true });
  ws.break();
  vi.advanceTimersByTime(1000);
  FakeSocket.last.open();
  FakeSocket.last.say(refusal('bad-link'));
  for (const s of said) expect(s).not.toHaveBeenCalled();
});
