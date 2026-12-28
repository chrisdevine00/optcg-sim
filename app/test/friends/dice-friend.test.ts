/**
 * The opening dice between friends: the server rolls, both screens show the same, and only the one whose
 * turn it is can roll or choose. A die in the air holds back only the screen that shows it.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlayerId } from '@optcg/engine';
import { GameSession } from '../../src/session/index.ts';
import { FriendController } from '../../src/friends/friend-controller.ts';
import { diceAsk } from '../../src/play/dice/words.ts';
import { DiceDesk } from '../../src/play/dice/desk.ts';
import { cuesFor } from '../../src/sound/cues.ts';
import { cardMap, lookup, metaDecks } from '../support.ts';
import { HUMANS, NAMES, other, Room, SEATS } from './support.ts';

const [one, two] = metaDecks();
const entropy = (n: number) => n.toString(16).padStart(32, '0');
const serverGame = (n: number) =>
  new GameSession(
    lookup,
    { setup: { seed: n, entropy: entropy(n), decks: { p1: one!, p2: two! }, dice: true } },
    HUMANS,
  );
/** What this game rolls. */
function rollsOf(n: number) {
  const g = serverGame(n);
  while (g.view('p1').decision?.kind === 'roll')
    g.apply(g.decider()!, { type: 'roll', player: g.decider()! });
  return g.view('p1').rolls as { p1: number; p2: number }[];
}
const gameWhere = (ok: (r: { p1: number; p2: number }[]) => boolean) => {
  for (let n = 1; n < 200; n++) if (ok(rollsOf(n))) return n;
  throw new Error('no such game');
};
const P1_WINS = gameWhere((r) => r.length === 1 && r[0]!.p1 > r[0]!.p2);
const P2_WINS = gameWhere((r) => r.length === 1 && r[0]!.p1 < r[0]!.p2);

let open: FriendController[] = [];
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  open.forEach((c) => c.dispose());
  open = [];
  vi.useRealTimers();
});

/** Both screens, each with dice that lie still when the test says so. */
function table(n: number) {
  const room = new Room(serverGame(n));
  const screen = (seat: PlayerId) => {
    const c = new FriendController(
      new Map(cardMap()),
      room.remote[seat],
      { askRewind: () => undefined, rewoundBy: null },
      NAMES,
    );
    c.useDice(new DiceDesk(c));
    c.dice!.draw({ hurry: () => undefined });
    c.start();
    open.push(c);
    return c;
  };
  return { room, p1: screen('p1'), p2: screen('p2') };
}
const hands = (c: FriendController) => SEATS.map((p) => c.view().zones[p].hand.length);

describe('the opening dice between friends', () => {
  it('each rolls in turn, by the server, and both see the same numbers', () => {
    const { room, p1, p2 } = table(P1_WINS);
    const [r] = rollsOf(P1_WINS);
    expect([p1.myDecision(), p2.myDecision()]).toEqual([true, false]);
    // Each screen may only ask for its own seat's view.
    expect([p1.opening(), p2.opening()]).toEqual([true, true]);
    // Not this seat's turn: nothing is even sent.
    expect(p2.roll()).toBe(false);
    expect(room.sent.p2).toEqual([]);

    expect(p1.roll()).toBe(true);
    // The number is the server's: there is none here before it answers, and it cannot be rolled twice.
    expect(p1.sending).toBe(true);
    const names = { player: NAMES, hotseat: false };
    const asks = () => diceAsk({ ctl: p1, view: p1.view(), names, me: 'p1', mine: true } as never);
    expect(asks()).toMatchObject({ text: 'Rolling', button: { label: 'Skip' } });
    expect(p1.session.view('p1').rolls).toEqual([]);
    room.take('p1');
    expect([p1.dice!.inAir(), p2.dice!.inAir()]).toEqual([1, 1]);
    // Each screen goes on when its own die lies still.
    p2.dice!.lies(1);
    expect(p2.view().rolls).toEqual([{ p1: r!.p1 }]);
    expect(p1.view().rolls).toEqual([]);
    expect(p2.roll()).toBe(true);
    room.take('p2');
    p1.dice!.lies(2);
    p2.dice!.lies(2);
    for (const c of [p1, p2]) expect(c.view().rolls).toEqual([r]);
    expect([p1.myDecision(), p2.myDecision()]).toEqual([true, false]);
    expect(p1.view().decision).toMatchObject({ kind: 'chooseFirst', player: 'p1' });
  });

  it.each([P1_WINS, P2_WINS])('only the winner chooses, whatever is sent (game %i)', (n) => {
    const { room, p1, p2 } = table(n);
    p1.roll();
    room.take('p1');
    p1.dice!.lies(1);
    p2.dice!.lies(1);
    p2.roll();
    room.take('p2');
    p1.dice!.lies(2);
    p2.dice!.lies(2);
    const winner: PlayerId = n === P1_WINS ? 'p1' : 'p2';
    const loser = other(winner);
    room.receive(loser, {
      t: 'act',
      action: { type: 'chooseFirst', goFirst: true, player: loser },
      intentId: 'cheat',
      at: 2,
    });
    expect(room.game.decider()).toBe(winner);
    expect(room.game.actionCount).toBe(2);
    const c = { p1, p2 }[winner];
    expect(c.act({ type: 'chooseFirst', goFirst: false, player: winner })).toBe(true);
    room.take(winner);
    // The other screen shows the choice before the hands.
    const l = { p1, p2 }[loser];
    expect(l.dice!.verdict).toMatchObject({ by: winner, first: loser });
    expect(hands(l)).toEqual([0, 0]);
    vi.advanceTimersByTime(4000);
    expect(l.dice!.verdict).toBeNull();
    expect(hands(l)).toEqual([5, 5]);
    expect(room.game.view('p1').turn.activePlayer).toBe(loser);
  });

  it('a friend who chooses while the last die still rolls here is told of once it lies', () => {
    const { room, p1, p2 } = table(P1_WINS);
    const said: string[] = [];
    p2.onAnnounce = ({ text }) => said.push(text);
    p1.roll();
    room.take('p1');
    p1.dice!.lies(1);
    p2.dice!.lies(1);
    p2.roll();
    room.take('p2');
    p1.dice!.lies(2);
    p1.act({ type: 'chooseFirst', goFirst: true, player: 'p1' });
    room.take('p1');
    expect(p2.dice!.inAir()).toBe(1);
    expect(p2.dice!.verdict).toBeNull();
    expect(hands(p2)).toEqual([0, 0]);
    p2.dice!.lies(2);
    expect(p2.dice!.verdict).toMatchObject({ by: 'p1', first: 'p1' });
    expect(said.at(-1)).toContain(`${NAMES.p1} goes first. You go second.`);
    // The log does not run ahead of it.
    expect(p2.logLines().some((l) => /chose|draw/i.test(l.text))).toBe(false);
    vi.advanceTimersByTime(4000);
    expect(p2.logLines().some((l) => /chose/i.test(l.text))).toBe(true);
    expect(hands(p2)).toEqual([5, 5]);
  });

  it('with sound on, nothing is heard of what the dice do not show yet', () => {
    const { room, p1, p2 } = table(P1_WINS);
    const heard: string[] = [];
    p2.listen((m) => heard.push(...cuesFor(m)));
    p1.roll();
    room.take('p1');
    p1.dice!.lies(1);
    p2.dice!.lies(1);
    p2.roll();
    room.take('p2');
    p1.dice!.lies(2);
    // The friend goes first and draws a new hand while the last die still rolls here.
    p1.act({ type: 'chooseFirst', goFirst: true, player: 'p1' });
    room.take('p1');
    vi.advanceTimersByTime(4000);
    expect(p1.act({ type: 'mulligan', redraw: true, player: 'p1' })).toBe(true);
    room.take('p1');
    expect(p2.dice!.inAir()).toBe(1);
    expect(heard).toEqual([]);
    p2.dice!.lies(2);
    vi.advanceTimersByTime(4000);
    expect(hands(p2)).toEqual([5, 5]);
    // What comes after is heard as in any game.
    p2.act({ type: 'mulligan', redraw: false, player: 'p2' });
    room.take('p2');
    expect(heard).toContain('theirTurn');
  });

  it('a roll whose answer was lost with the connection is the same roll afterwards', () => {
    const { room, p1, p2 } = table(P1_WINS);
    const [r] = rollsOf(P1_WINS);
    p1.roll();
    const act = room.acts('p1')[0]!;
    // The server hears it, the answer does not arrive.
    room.drop('p1');
    room.receive('p1', act);
    expect(p1.session.view('p1').rolls).toEqual([]);
    p2.dice!.lies(1);
    expect(p2.view().rolls).toEqual([{ p1: r!.p1 }]);
    room.back('p1');
    while (room.take('p1'));
    p1.dice!.lies(1);
    expect(p1.view().rolls).toEqual([{ p1: r!.p1 }]);
    // Sent again or not, it was rolled once.
    expect(room.game.actionCount).toBe(1);
    expect(room.game.decider()).toBe('p2');
  });
});
