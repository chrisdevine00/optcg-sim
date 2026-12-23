/**
 * The game screen's side of a friend game, whole: `FriendLink` (what `FriendGame` mounts) with the real
 * socket code, the real `RemoteSession` and the real controller. The other end of the `WebSocket` is a
 * real server-side `GameSession` (`SocketRoom`).
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Card } from '@optcg/cards';
import { seedRng, type Action, type PlayerId } from '@optcg/engine';
import { pickAction } from '../../../engine/test/support/pick-action.ts';
import type { GameServerMsg } from '../../../server/src/protocol.ts';
import { refusal } from '../../../server/src/refusals.ts';
import { FriendLink } from '../../src/friends/friend-link.ts';
import type { GameSession } from '../../src/session/index.ts';
import { GameController } from '../../src/play/game/controller.ts';
import { FriendBanner } from '../../src/friends/FriendBanner.tsx';
import { computeLayout } from '../../src/play/board/layout.ts';
import { legalOf } from '../../src/play/game/legal.ts';
import { NO_STAGING, type G, type UiMode } from '../../src/play/game/ui.ts';
import { DecisionPanel, commitDefence, defenceSentence } from '../../src/play/rail/Decision.tsx';
import { cardMap } from '../support.ts';
import { FakeSocket } from './fake-socket.ts';
import {
  HELLO,
  NAMES,
  other,
  playOn,
  SEATS,
  serverGame,
  serverPosition,
  SocketRoom,
} from './support.ts';

const MIN = 60_000;

/** Neither an AI nor a coach may start a worker. */
const worker = vi.fn();
const links: FriendLink[] = [];
beforeEach(() => {
  vi.useFakeTimers();
  FakeSocket.install();
  worker.mockClear();
  vi.stubGlobal('Worker', function Worker() {
    worker();
  });
});
afterEach(() => {
  for (const link of links.splice(0)) link.close();
  expect(worker).not.toHaveBeenCalled();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function linkTo(options: Partial<ConstructorParameters<typeof FriendLink>[0]> = {}) {
  const onRematch = vi.fn();
  const link = new FriendLink({
    url: 'https://friends.test',
    token: HELLO.token,
    stamp: HELLO.stamp,
    gameId: 'game-1',
    cards: new Map(cardMap()),
    onRematch,
    ...options,
  });
  links.push(link);
  link.open();
  return { link, onRematch };
}

/** `seat`'s screen on this game, with its first position shown. */
function screen(game: GameSession, seat: PlayerId) {
  const room = new SocketRoom(game);
  const { link, onRematch } = linkTo();
  room.join(seat);
  room.takeAll(seat);
  const ctl = link.ctl!;
  const said: string[] = [];
  ctl.onAnnounce = ({ text }) => said.push(text);
  /** The connection is lost, and nothing more reaches the seat until `back`. */
  const drop = () => room.drop(seat);
  const back = () => {
    vi.advanceTimersByTime(30_000);
    room.join(seat);
    room.takeAll(seat);
  };
  const text = () => link.banner?.text ?? null;
  const press = (label: string) => link.banner!.buttons.find((b) => b.label === label)!.run();
  const labels = () => link.banner?.buttons.map((b) => b.label) ?? [];
  return { room, link, ctl, onRematch, said, drop, back, text, press, labels };
}

const at = (seed: number, stop: (g: GameSession, seat: PlayerId) => boolean) => {
  const game = serverGame(seed);
  playOn(game, seed + 1, (g) => stop(g, g.decider()!));
  const seat = game.decider();
  if (!seat) throw new Error('no such position in this game');
  return { game, seat };
};
const main =
  (don = 1, turn = 1) =>
  (g: GameSession, seat: PlayerId) =>
    g.view(seat).decision?.kind === 'main' &&
    g.view(seat).don[seat].active >= don &&
    g.view(seat).turn.number >= turn;
const giveOf = (ctl: GameController) => ctl.actions().find((a) => a.type === 'giveDon')!;
const byHand = (game: GameSession) => game.moves().filter((m) => !m.auto);

describe('before the game', () => {
  it('connects, waits for the decks, and shows the game when it starts', () => {
    const { link } = linkTo();
    expect(FakeSocket.last.url).toBe('wss://friends.test/game/game-1');
    expect([link.ctl, link.banner]).toEqual([null, { text: 'Connecting…', buttons: [] }]);
    FakeSocket.last.open();
    // A room with a deck missing does not answer `hello`.
    expect(link.banner?.text).toBe('Waiting for both decks…');
    const room = new SocketRoom(serverGame(2));
    room.join('p1');
    room.takeAll('p1');
    expect(link.ctl?.me).toBe('p1');
    expect(link.banner).toBeNull();
  });

  it('says so when there is no connection, and when it was cancelled', () => {
    const { link } = linkTo();
    FakeSocket.last.break();
    expect(link.banner?.text).toBe('Connection lost. Trying to reconnect…');
    vi.advanceTimersByTime(1000);
    FakeSocket.last.open();
    FakeSocket.last.say({ t: 'cancelled' });
    expect(link.banner?.text).toBe('This game was canceled.');
  });

  it.each([
    ['update-required', 'Update to keep playing', ['Reload']],
    ['bad-link', refusal('bad-link').message, []],
    ['not-a-player', refusal('not-a-player').message, []],
    ['over', 'This game is over.', []],
  ] as const)('refused with %s: says so, and does not try again', (code, text, buttons) => {
    const { link } = linkTo();
    FakeSocket.last.open();
    FakeSocket.last.say(refusal(code));
    expect(link.banner?.text).toBe(text);
    expect(link.banner?.buttons.map((b) => b.label)).toEqual(buttons);
    vi.advanceTimersByTime(10 * MIN);
    expect(FakeSocket.all).toHaveLength(1);
  });

  it('a game an update ended may have no position to show', () => {
    const { link, onRematch } = linkTo();
    FakeSocket.last.open();
    const record = serverGame(2).exportRecord();
    FakeSocket.last.say({ t: 'over', result: { draw: 'bothLost' }, reason: 'updated', record });
    expect(link.ctl).toBeNull();
    expect(link.banner?.text).toBe('This game ended because the site was updated.');
    link.banner!.buttons.find((b) => b.label === 'Rematch')!.run();
    expect(FakeSocket.last.messages.at(-1)).toEqual({ t: 'rematch' });
    expect(link.banner?.text).toBe('Waiting for the other player…');
    FakeSocket.last.say({ t: 'rematch-ready', game: 'game-2' });
    expect(onRematch).toHaveBeenCalledWith('game-2');
  });

  it('loads the cards a position names before it shows it, in order', async () => {
    const all = cardMap();
    const load = vi.fn((ids: string[]) =>
      Promise.resolve(new Map(ids.map((id) => [id, all.get(id)!]))),
    );
    const cards = new Map();
    const { link } = linkTo({ cards, load });
    const room = new SocketRoom(serverGame(2));
    room.join('p1');
    room.takeAll('p1');
    room.tell('p1', { t: 'waiting', for: 'Ben', connected: true, since: 0, now: 0 });
    expect(link.ctl).toBeNull();
    await vi.advanceTimersByTimeAsync(0);
    expect(link.ctl).not.toBeNull();
    expect(link.banner?.text).toBe('Waiting for Ben…');
    expect(load).toHaveBeenCalledTimes(1);
    // The Character with no text that stands for a card the mirror does not know.
    expect(cards.has('ST01-003')).toBe(true);
    expect(link.ctl!.session.preview('p1', { type: 'concede', player: 'p1' })).not.toBeNull();
  });

  it('shows the game all the same when the cards do not come', async () => {
    const { link } = linkTo({ cards: new Map(), load: () => new Promise(() => undefined) });
    const room = new SocketRoom(serverGame(2));
    room.join('p1');
    room.takeAll('p1');
    await vi.advanceTimersByTimeAsync(10_000);
    expect(link.ctl).not.toBeNull();
  });

  it('cards that come too late do not bring an old position back', async () => {
    const { game, seat } = at(6, main(2));
    const loads: (() => void)[] = [];
    const load = () =>
      new Promise<ReadonlyMap<string, Card>>((resolve) =>
        loads.push(() => resolve(new Map<string, Card>())),
      );
    const { link } = linkTo({ cards: new Map(), load });
    const room = new SocketRoom(game);
    room.join(seat);
    room.takeAll(seat);
    // Shown without its cards, and the next position waits for them in turn.
    await vi.advanceTimersByTimeAsync(5000);
    const n = link.ctl!.session.actionCount;
    const receive = vi.spyOn(link.session!, 'receive');
    const action = game.view(seat).actions.find((a) => a.type === 'giveDon')!;
    room.receive(seat, { t: 'act', action, intentId: 'x', at: n });
    expect(loads).toHaveLength(2);
    loads[0]!();
    await vi.advanceTimersByTimeAsync(0);
    expect(receive).not.toHaveBeenCalled();
    loads[1]!();
    await vi.advanceTimersByTimeAsync(0);
    expect(link.ctl!.session.actionCount).toBe(n + 1);
    expect(receive).toHaveBeenCalledTimes(1);
  });
});

describe('a whole game', () => {
  it.each([
    [2, 'p1'],
    [2, 'p2'],
    [3, 'p1'],
    [3, 'p2'],
  ] as const)('seed %i from seat %s: both players’ moves are shown as they come', (seed, seat) => {
    const { room, ctl, said, link } = screen(serverGame(seed), seat);
    const { game } = room;
    expect(ctl.coach.supported || ctl.coach.hintSupported || ctl.hotseat).toBe(false);
    let rng = seedRng(seed);
    let mine = 0;
    let theirs = 0;
    while (game.decider()) {
      const p = game.decider()!;
      const n = game.actionCount;
      let action: Action;
      [action, rng] = pickAction(p === seat ? ctl.actions() : game.view(p).actions, rng);
      if (p === seat) {
        expect(ctl.myDecision()).toBe(true);
        expect(ctl.act(action)).toBe(true);
        // Not done before the server says so, and nothing else can be sent.
        expect(ctl.session.actionCount).toBe(n);
        expect(ctl.act(action)).toBe(false);
        expect(ctl.error).toBeNull();
        room.takeAll(seat);
        mine++;
      } else {
        expect(ctl.myDecision()).toBe(false);
        room.receive(p, { t: 'act', action, intentId: `t${n}`, at: n });
        theirs++;
      }
      expect(ctl.session.actionCount).toBe(game.actionCount);
      expect(ctl.error).toBeNull();
    }
    expect(Math.min(mine, theirs)).toBeGreaterThan(5);
    // The same lines as the same game has on one device.
    const record = game.exportRecord();
    const local = new GameController(new Map(cardMap()), record.start, {
      mode: 'ai',
      human: seat,
      names: { ...NAMES },
      tier: 'rookie',
      autoSkip: false,
      alwaysSkip: false,
      speed: 1,
      restore: { record, readOnly: true },
      aiPort: () => ({ terminate: () => undefined }) as never,
    });
    // The one difference is the friend's name, where the AI's game says "Their" or "Opp".
    const them = NAMES[other(seat)];
    const words = (c: GameController) =>
      c.logLines().map((l) =>
        l.text
          .replaceAll(`${them}’s`, 'their')
          .replace(/\bOpp\b/g, them)
          .replace(/\bTheir\b/g, 'their'),
      );
    expect(ctl.logLines().some((l) => l.text.includes(`${them}’s`))).toBe(true);
    expect(words(ctl)).toEqual(words(local));
    const lines = ctl.logLines().filter((l) => l.kind === 'move' && l.actor === other(seat));
    expect(lines.length).toBeGreaterThan(5);
    for (const l of lines.slice(0, 5)) expect(said.join(' ')).toContain(ctl.spoken(l));
    expect(ctl.view().result).toEqual(game.view(seat).result);
    expect(ctl.assertive.text).toMatch(/^Game over\. You (win|lose) on turn/);
    expect(link.session!.over?.reason).toBe('rules');
    local.dispose();
  });
});

describe('own moves', () => {
  it('a refused move says so where errors are shown, and can be made again', () => {
    const { game, seat } = at(6, main(2));
    const { room, ctl, said } = screen(game, seat);
    const give = giveOf(ctl);
    ctl.act(give);
    room.tell(seat, refusal('stale'));
    expect(ctl.error).toBe('Your move was not made. The game has moved on. Look again and choose.');
    // Nothing goes until the position is known.
    expect(ctl.act(give)).toBe(false);
    room.show(seat);
    expect(ctl.error).not.toBeNull();
    expect(ctl.act(give)).toBe(true);
    expect(ctl.error).toBeNull();
    room.takeAll(seat);
    expect(said).not.toHaveLength(0);
  });

  it('a move that was made after all takes its error back', () => {
    const { game, seat } = at(6, main(2));
    const { room, ctl } = screen(game, seat);
    ctl.act(giveOf(ctl));
    room.tell(seat, refusal('stale'));
    room.take(seat);
    expect(ctl.error).toBeNull();
    expect(byHand(game).at(-1)).toMatchObject({ player: seat });
    expect(ctl.session.actionCount).toBe(game.actionCount);
  });

  it('a move of several parts is spoken once, at its end', () => {
    const { game, seat } = at(6, main(3));
    const { room, ctl, said } = screen(game, seat);
    const give = giveOf(ctl);
    said.length = 0;
    expect(ctl.actSequence([give, give, give])).toEqual({ sent: 3, paused: null });
    room.take(seat);
    room.take(seat);
    expect(said).toEqual([]);
    room.take(seat);
    expect(said).toHaveLength(1);
    expect(said[0]).toContain('3 DON!!');
  });

  it('a drop in the middle of a move: the act on its way is sent again once, unchanged', () => {
    const { game, seat } = at(6, main(3));
    const { room, ctl, link, drop, back, text } = screen(game, seat);
    const [give, before] = [giveOf(ctl), game.actionCount];
    ctl.actSequence([give, give, give]);
    room.take(seat);
    // The second is lost with the connection.
    const second = room.acts(seat).at(-1);
    drop();
    expect(text()).toBe('Connection lost. Trying to reconnect…');
    expect(ctl.act(give)).toBe(false);
    vi.advanceTimersByTime(30_000);
    const ws = room.join(seat);
    expect(ws.messages.map((m) => m.t)).toEqual(['hello']);
    expect(text()).toBe('Connection lost. Trying to reconnect…');
    room.takeAll(seat);
    expect(ws.messages.map((m) => m.t)).toEqual(['hello', 'act', 'act']);
    expect(ws.messages[1]).toEqual(second);
    expect(text()).toBeNull();
    expect(game.actionCount).toBe(before + 3);
    expect(new Set(room.acts(seat).map((m) => m.intentId)).size).toBe(1);
    expect([link.session!.unanswered, ctl.error]).toEqual([null, null]);
    drop();
    back();
    expect(FakeSocket.last.messages.map((m) => m.t)).toEqual(['hello']);
  });

  it('an act that arrived before the drop is not sent again', () => {
    const { game, seat } = at(6, main(1));
    const { room, ctl, drop, back } = screen(game, seat);
    ctl.act(giveOf(ctl));
    const act = room.acts(seat)[0]!;
    drop();
    room.receive(seat, act);
    back();
    expect(FakeSocket.last.messages.map((m) => m.t)).toEqual(['hello']);
    expect(ctl.session.actionCount).toBe(game.actionCount);
  });

  it('one made without a connection goes when there is one', () => {
    const { game, seat } = at(6, main(1));
    const { room, ctl, drop, back } = screen(game, seat);
    const n = game.actionCount;
    drop();
    expect(ctl.act(giveOf(ctl))).toBe(true);
    back();
    expect(room.acts(seat)).toHaveLength(1);
    expect(game.actionCount).toBe(n + 1);
  });

  it('says that a move is being sent only when it takes long', () => {
    const { game, seat } = at(6, main(1));
    const { room, ctl, link, text } = screen(game, seat);
    ctl.act(giveOf(ctl));
    expect([text(), link.slow]).toEqual([null, false]);
    vi.advanceTimersByTime(1500);
    expect([text(), link.slow]).toEqual(['Sending your move…', true]);
    room.take(seat);
    expect([text(), link.slow]).toEqual([null, false]);
  });

  it('several moves at once after a reconnect: it lands on the position, and sums them up', () => {
    const { game, seat } = at(6, (g, p) => main(1, 3)(g, p));
    const them = other(seat);
    const { room, ctl, said, drop, back } = screen(game, them);
    drop();
    let rng = 5;
    for (let i = 0; i < 4; i++) {
      const [action, next] = pickAction(
        game.view(seat).actions.filter((a) => a.type === 'giveDon'),
        rng,
      );
      if (!action) break;
      rng = next;
      const n = game.actionCount;
      room.receive(seat, { t: 'act', action, intentId: `t${n}`, at: n });
    }
    said.length = 0;
    back();
    expect(ctl.session.actionCount).toBe(game.actionCount);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^\d moves while you were away\. /);
    expect(ctl.recap?.length).toBeGreaterThan(1);
  });
});

describe('waiting for the other player', () => {
  const waiting = (connected: boolean, ago = 10_000, skew = 0): GameServerMsg => {
    const now = Date.now() + skew;
    return { t: 'waiting', for: 'x', connected, since: now - ago, now };
  };

  it('says for whom, and whether they are there, until the game moves on', () => {
    const { game, seat } = at(6, main());
    const me = other(seat);
    const { room, text, labels } = screen(game, me);
    room.tell(me, waiting(true));
    expect(text()).toBe(`Waiting for ${NAMES[seat]}…`);
    room.tell(me, waiting(false));
    expect(text()).toBe(`${NAMES[seat]} is disconnected. Waiting for them to come back…`);
    expect(labels()).toEqual([]);
    const n = game.actionCount;
    const action = game.view(seat).actions.find((a) => a.type === 'giveDon')!;
    room.receive(seat, { t: 'act', action, intentId: 'x', at: n });
    expect(text()).toBeNull();
  });

  it('after 3 minutes on the server’s clock it can be ended, or waited for longer', () => {
    const { game, seat } = at(6, main());
    const me = other(seat);
    const { room, link, ctl, text, press, labels } = screen(game, me);
    // This device's clock is two hours behind.
    room.tell(me, waiting(false, 10_000, 120 * MIN));
    vi.advanceTimersByTime(3 * MIN - 11_000);
    expect(labels()).toEqual([]);
    const { version } = link;
    vi.advanceTimersByTime(1000);
    expect(link.version).toBeGreaterThan(version);
    expect(labels()).toEqual(['Keep waiting', 'End game']);
    press('Keep waiting');
    expect(labels()).toEqual([]);
    expect(text()).toContain('is disconnected');
    vi.advanceTimersByTime(3 * MIN);
    press('End game');
    // The server counts from later: nothing is said, and it can be tried again.
    room.tell(me, refusal('not-yet'));
    expect([labels(), ctl.error, ctl.toast]).toEqual([[], null, null]);
    expect(text()).toContain('is disconnected');
    vi.advanceTimersByTime(MIN);
    press('End game');
    room.takeAll(me);
    expect(link.session!.over?.reason).toBe('ended');
  });
});

describe('rewind', () => {
  it('asked here, and allowed: the board lands on the new position', () => {
    const { game, seat } = at(6, main(2, 3));
    const { room, ctl, link, text } = screen(game, seat);
    ctl.act(giveOf(ctl));
    room.takeAll(seat);
    const landing = ctl.landing;
    expect(ctl.canRewind()).toBe(true);
    ctl.rewindMove();
    expect(text()).toBe(`You asked ${NAMES[other(seat)]} to rewind to your last decision.`);
    ctl.rewindMove();
    expect(room.sent[seat].filter((m) => m.t === 'rewind-ask')).toHaveLength(1);
    room.takeAll(seat);
    const n = game.actionCount;
    room.receive(other(seat), { t: 'rewind-answer', accept: true });
    expect(ctl.session.actionCount).toBe(n - 1);
    expect(ctl.landing).toBe(landing + 1);
    expect(text()).toBeNull();
    expect(ctl.toast).toBe('Rewound to your last decision.');
    expect(link.session!.rewound).toBe(true);
    expect(ctl.act(giveOf(ctl))).toBe(true);
  });

  it('lands anew even if the count is the same again', () => {
    const { game, seat } = at(6, main(2, 3));
    const { room, ctl, drop, back } = screen(game, seat);
    const act = () => {
      const n = game.actionCount;
      const action = game.view(seat).actions.find((a) => a.type === 'giveDon')!;
      room.receive(seat, { t: 'act', action, intentId: `t${Math.random()}`, at: n });
    };
    act();
    const { landing } = ctl;
    drop();
    room.rewind(seat);
    act();
    back();
    expect(ctl.landing).toBe(landing + 1);
  });

  it('asked here, and declined, or there is nothing to go back to', () => {
    const { game, seat } = at(6, main(2, 3));
    const { room, ctl, text } = screen(game, seat);
    ctl.rewindMove();
    room.takeAll(seat);
    room.receive(other(seat), { t: 'rewind-answer', accept: false });
    expect([text(), ctl.toast]).toEqual([
      null,
      `${NAMES[other(seat)]} did not agree to the rewind.`,
    ]);
    ctl.rewindMove();
    room.tell(seat, refusal('no-rewind'));
    expect([text(), ctl.toast, ctl.error]).toEqual([
      null,
      'There is nothing to go back to yet.',
      null,
    ]);
  });

  it('asked there: Allow or Decline', () => {
    const { game, seat } = at(6, main(2, 3));
    const them = other(seat);
    const { room, ctl, text, press, labels } = screen(game, seat);
    for (const accept of [false, true]) {
      room.receive(them, { t: 'rewind-ask' });
      expect(text()).toBe(`${NAMES[them]} asks to rewind to their last decision.`);
      expect(labels()).toEqual(['Allow', 'Decline']);
      const n = game.actionCount;
      press(accept ? 'Allow' : 'Decline');
      // Answered: it cannot be answered twice.
      expect(labels()).toEqual([]);
      room.takeAll(seat);
      expect(text()).toBeNull();
      expect(game.actionCount < n).toBe(accept);
      expect(ctl.toast).toBe(accept ? `Rewound to ${NAMES[them]}’s last decision.` : null);
    }
  });

  it('a move made meanwhile declines it, so it is not answered then', () => {
    const { game, seat } = at(6, main(2, 3));
    const them = other(seat);
    const { room, ctl, text, press } = screen(game, seat);
    room.receive(them, { t: 'rewind-ask' });
    const allow = () => press('Allow');
    ctl.act(giveOf(ctl));
    allow();
    expect(room.sent[seat].map((m) => m.t)).toEqual(['hello', 'act']);
    room.takeAll(seat);
    expect(text()).toBeNull();
  });

  it('one’s own is shown as one’s own after a reconnect too, and is over if it was answered', () => {
    const { game, seat } = at(6, main(2, 3));
    const { room, ctl, text, labels, drop, back } = screen(game, seat);
    const asked = `You asked ${NAMES[other(seat)]} to rewind to your last decision.`;
    ctl.rewindMove();
    room.takeAll(seat);
    drop();
    back();
    expect([text(), labels()]).toEqual([asked, []]);
    drop();
    room.receive(other(seat), { t: 'rewind-answer', accept: false });
    back();
    expect(text()).toBeNull();
    // An ask the server never got is not said to be open.
    ctl.rewindMove();
    expect(text()).toBe(asked);
    drop();
    back();
    expect(text()).toBeNull();
  });
});

describe('concede', () => {
  it('works while the other player decides', () => {
    const { game, seat } = at(6, main());
    const me = other(seat);
    const { room, ctl } = screen(game, me);
    ctl.concede();
    room.takeAll(me);
    expect(ctl.view().result).toMatchObject({ winner: seat, reason: 'concede' });
    expect(ctl.assertive.text).toMatch(/You lose/);
  });

  it('crossing the other player’s move, it is made again on the new position', () => {
    const { game, seat } = at(6, main(1));
    const me = other(seat);
    const { room, ctl, link } = screen(game, me);
    ctl.concede();
    const n = game.actionCount;
    const action = game.view(seat).actions.find((a) => a.type === 'giveDon')!;
    // Theirs is first at the server.
    room.receive(seat, { t: 'act', action, intentId: 'x', at: n });
    room.takeAll(me);
    // Again when the position moved on, and once more since the late `stale` is about the first one but
    // cannot be told from one about the second. The server takes the first that fits, and only that.
    expect(room.acts(me).map((m) => m.at)).toEqual([n, n + 1, n + 1]);
    expect(byHand(game).filter((m) => m.player === me && m.end > n)).toHaveLength(1);
    expect(link.session!.unanswered).toBeNull();
    expect(ctl.view().result).toMatchObject({ winner: seat, reason: 'concede' });
    expect(ctl.error).toBeNull();
  });

  it('is made after a move on its way, and after a reconnect', () => {
    const { game, seat } = at(6, main(1));
    const { room, ctl, drop, back } = screen(game, seat);
    ctl.act(giveOf(ctl));
    ctl.concede();
    drop();
    back();
    expect(room.acts(seat).map((m) => m.action.type)).toEqual(['giveDon', 'giveDon', 'concede']);
    expect(ctl.view().result).toMatchObject({ winner: other(seat) });
  });

  it('is not made again once the game is over', () => {
    const { game, seat } = at(6, main(1));
    const me = other(seat);
    const { room, ctl } = screen(game, me);
    ctl.concede();
    const n = game.actionCount;
    room.receive(seat, {
      t: 'act',
      action: { type: 'concede', player: seat },
      intentId: 'x',
      at: n,
    });
    room.takeAll(me);
    expect(room.acts(me)).toHaveLength(1);
    expect(ctl.view().result).toMatchObject({ winner: me });
    expect(ctl.error).toBeNull();
  });
});

describe('the end', () => {
  it.each([
    ['ended', 'The game was ended. Nobody won.'],
    ['updated', 'This game ended because the site was updated.'],
  ] as const)('%s: says so, for both seats, and nobody won', (reason, words) => {
    for (const seat of SEATS) {
      const { room, ctl, drop, back } = screen(at(6, main()).game, seat);
      expect(ctl.ended).toBeNull();
      room.finish(reason);
      expect(ctl.ended).toBe(words);
      expect(ctl.view().result).toEqual({ draw: 'bothLost' });
      expect(ctl.actions()).toEqual([]);
      expect(ctl.assertive.text).toBe(`Game over. ${words}`);
      drop();
      back();
      expect([ctl.ended, ctl.view().result]).toEqual([words, { draw: 'bothLost' }]);
    }
  });

  it('a rematch: asked, waited for, and handed on with its id', () => {
    const { game, seat } = at(6, main());
    const { room, link, onRematch, text } = screen(game, seat);
    game.apply(seat, { type: 'concede', player: seat });
    room.showAll();
    expect(text()).toBeNull();
    link.askRematch();
    expect(text()).toBe(`Waiting for ${NAMES[other(seat)]}…`);
    room.tell(seat, refusal('busy'));
    expect(text()).toBe(`${NAMES[other(seat)]} can’t play right now.`);
    link.askRematch();
    expect(text()).toBe(`Waiting for ${NAMES[other(seat)]}…`);
    room.takeAll(seat);
    expect(onRematch).not.toHaveBeenCalled();
    room.receive(other(seat), { t: 'rematch' });
    expect(onRematch).toHaveBeenCalledTimes(1);
    expect(onRematch).toHaveBeenCalledWith('game-2');
  });

  it('a rematch asked for while the connection was lost is asked for again', () => {
    const { game, seat } = at(6, main());
    const { room, link, onRematch, drop, back } = screen(game, seat);
    game.apply(seat, { type: 'concede', player: seat });
    room.showAll();
    drop();
    link.askRematch();
    back();
    room.receive(other(seat), { t: 'rematch' });
    expect(onRematch).toHaveBeenCalledWith('game-2');
  });

  it('is not told as a win to anyone who saved it: `saved` is not sent', () => {
    const { game, seat } = at(6, main());
    const { room } = screen(game, seat);
    room.finish('ended');
    expect(room.sent[seat].map((m) => m.t)).toEqual(['hello']);
  });
});

describe('leaving', () => {
  it('closes the socket for good', () => {
    const { game, seat } = at(6, main());
    const { link } = screen(game, seat);
    link.close();
    vi.advanceTimersByTime(10 * MIN);
    expect([FakeSocket.all.length, FakeSocket.last.closed]).toEqual([1, true]);
    // Mounted again (React's strict mode does that at once), it connects again.
    link.open();
    expect(FakeSocket.all).toHaveLength(2);
  });
});

describe('a choice that asks for one thing only', () => {
  it('knows the picks made before a reload', () => {
    const [deck, life] = [Array(10).fill('OP02-060'), Array(3).fill('OP02-060')];
    const game = serverPosition({
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: { leader: 'OP15-002', hand: ['OP06-041', 'OP02-060'], deck, life },
      p2: { leader: 'ST04-001', deck, life },
    });
    game.apply(
      'p1',
      game.view('p1').actions.find((a) => a.type === 'attack')!,
    );
    const { ctl } = screen(game, 'p1');
    expect(ctl.picksKept).toBe(false);
    game.apply(
      'p1',
      game.view('p1').actions.find((a) => a.type === 'pick')!,
    );
    expect(screen(game, 'p1').ctl.picksKept).toBe(true);
  });
});

describe('what the decision panel says', () => {
  /** The panel as the game screen shows it, for the position `ctl` is at. */
  function panel(ctl: GameController, ui: UiMode = { kind: 'idle' }, staging = NO_STAGING) {
    const view = ctl.view();
    const { me } = ctl;
    const all = SEATS.flatMap((p) =>
      (['leader', 'characters', 'hand'] as const).flatMap((zone) =>
        view.zones[p][zone].map((c) => [c.handle, { c, p, zone }] as const),
      ),
    );
    const find = new Map(all);
    const cardOf: G['cardOf'] = (h) => {
      const at = find.get(h);
      const card = at?.c.card ? ctl.cards.get(at.c.card) : undefined;
      return at
        ? {
            card,
            counter: card?.counter ?? null,
            playCost: card?.cost ?? null,
            power: at.c.power ?? null,
            owner: at.p,
            zone: at.zone,
          }
        : null;
    };
    const nothing = () => undefined;
    const g: G = {
      ctl,
      view,
      me,
      opp: other(me),
      L: computeLayout(1440, 900),
      legal: legalOf({ ...view, actions: ctl.actions() }, ctl.myDecision()),
      cards: ctl.cards,
      names: ctl.names(),
      mine: ctl.myDecision(),
      ui,
      setUi: nothing,
      staging,
      setStaging: nothing,
      picks: [],
      setPicks: nothing,
      act: (a) => ctl.act(a),
      cardOf,
      nameOf: (h) => cardOf(h)?.card?.name ?? 'a card',
      whyText: nothing,
      openInspector: nothing,
      onNewGame: nothing,
      onRematch: nothing,
      onRewind: nothing,
      openRewindList: nothing,
      requestRewind: (run) => run(),
    };
    const html = renderToStaticMarkup(
      createElement(DecisionPanel, { g, top: 0, parts: [40, 300, 60], focusSignal: 0 }),
    );
    return { g, text: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') };
  }

  const kindAt = (kind: string) => at(4, (g, p) => g.view(p).decision?.kind === kind);

  it('an attack whose result is not known is not said to fail', () => {
    // One whose result is known first.
    const known = (g: GameSession, p: PlayerId) =>
      g.view(p).actions.find((a) => {
        const r = a.type === 'attack' ? g.preview(p, a) : null;
        return a.type === 'attack' && !!r && !r.battleUndecided;
      });
    const { game, seat } = at(6, (g, p) => g.view(p).turn.number > 4 && !!known(g, p));
    const { ctl } = screen(game, seat);
    const attack = known(game, seat)!;
    if (attack.type !== 'attack') throw new Error('not an attack');
    const ui: UiMode = { kind: 'confirm', attacker: attack.attacker, target: attack.target };
    expect(panel(ctl, ui).text).not.toContain('can’t be worked out');
    vi.spyOn(ctl.session, 'preview').mockReturnValue(null);
    const { text } = panel(ctl, ui);
    expect(text).toContain('The result can’t be worked out here');
    expect(text).not.toMatch(/Attack fails|K\.O\.s|Hit lands|They need|cannot stop/);
  });

  it('nor is a defense, and the powers are those on the board', () => {
    const { game, seat } = kindAt('counter');
    const { ctl } = screen(game, seat);
    const real = ctl.session.simulate(seat, []);
    vi.spyOn(ctl.session, 'simulate').mockReturnValue({ ...real, damage: null });
    const { g, text } = panel(ctl);
    expect(text).toContain('The result can’t be worked out here');
    expect(text).not.toMatch(/Attack fails|Hit lands|K\.O\.|Need \+/);
    expect(defenceSentence(g, NO_STAGING)).toMatch(/ [1-9]\d* against [1-9]\d*\. The result/);
  });

  it('a block whose Counters are not known yet is sent by itself', () => {
    const { game, seat } = kindAt('block');
    const { room, ctl } = screen(game, seat);
    const real = ctl.session.simulate(seat, []);
    vi.spyOn(ctl.session, 'simulate').mockReturnValue({ ...real, damage: null });
    const { g, text } = panel(ctl);
    expect(text).toContain('No block');
    expect(text).not.toContain('Take the hit');
    commitDefence(g, NO_STAGING);
    expect(room.acts(seat).map((m) => m.action)).toEqual([
      { type: 'block', blocker: null, player: seat },
    ]);
  });

  it.each([
    ['ended', 'The game was ended. Nobody won.'],
    ['updated', 'This game ended because the site was updated.'],
  ] as const)('the result of a game that was %s: no winner, Rematch and Leave', (reason, words) => {
    const { game, seat } = at(6, main());
    const { room, ctl } = screen(game, seat);
    room.finish(reason);
    const { text } = panel(ctl);
    for (const part of ['No winner', words, 'Rematch', 'Leave']) expect(text).toContain(part);
    expect(text).not.toMatch(/Draw|New game|You (win|lose)/);
  });

  it('the other player is called by name, and has no speed to set', () => {
    const { game, seat } = at(6, main());
    const { ctl } = screen(game, other(seat));
    const { text } = panel(ctl);
    expect(text).toContain(`${NAMES[seat]}’s turn`);
    expect(text).not.toMatch(/Opponent|Speed|Pause|Skip|AI/);
  });
});

describe('the banner', () => {
  it('is a status line that is there before it has anything to say', () => {
    const html = (banner: FriendLink['banner']) =>
      renderToStaticMarkup(createElement(FriendBanner, { banner }));
    expect(html(null)).toContain('<p role="status"></p>');
    const run = () => undefined;
    const asked = html({ text: 'Ben asks.', buttons: [{ label: 'Allow', run }] });
    expect(asked).toContain('<p role="status">Ben asks.</p>');
    expect(asked).toContain('>Allow</button>');
  });
});
