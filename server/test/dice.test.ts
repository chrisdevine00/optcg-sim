/**
 * The opening dice of a game between friends (engine `GameSetup.dice`): the server rolls, both players
 * are told the same numbers, and only the winner chooses who goes first.
 */
import { evictDurableObject, runDurableObjectAlarm } from 'cloudflare:test';
import { verifyReplay, type Action, type PlayerId } from '@optcg/engine';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ready } from '../src/cards.ts';
import { IDLE_MS, WAIT_BEFORE_END_MS } from '../src/timing.ts';
import {
  actOf,
  Client,
  clientsPing,
  FakeGroup,
  intent,
  NAMES,
  other,
  pass,
  startGame,
  step,
  type Table,
} from './support/room.ts';

beforeEach(() => {
  FakeGroup.install();
  clientsPing();
});
afterEach(() => {
  vi.restoreAllMocks();
});

const roll = (player: PlayerId): Action => ({ type: 'roll', player });
const rolls = (t: Table, seat: PlayerId = 'p1') => t.now[seat].view.rolls!;
const kind = (t: Table) => t.now.p1.view.decision?.kind;

/** Both roll until one of them has won. */
async function rollOff(t: Table): Promise<PlayerId> {
  for (let i = 0; i < 60 && kind(t) === 'roll'; i++) await step(t);
  expect(kind(t)).toBe('chooseFirst');
  return t.now.p1.decider!;
}

describe('the opening dice between friends', () => {
  it('every game opens with them, and no hand is drawn yet', async () => {
    const t = await startGame();
    for (const seat of ['p1', 'p2'] as const) {
      const { view, decider } = t.now[seat];
      expect(decider).toBe('p1');
      expect(view.decision).toMatchObject({ kind: 'roll', player: 'p1' });
      expect(view.rolls).toEqual([]);
      expect(view.zones.p1.hand).toHaveLength(0);
      expect(view.zones.p2.hand).toHaveLength(0);
    }
  });

  it('only the player whose turn it is rolls, for themself, and never says a number', async () => {
    const t = await startGame();
    t.p2.send(actOf(roll('p2'), 0));
    await t.p2.refused('not-your-decision');
    // Whoever and whatever the message names: it is the sender's own die, and the server's number.
    t.p1.sendRaw(JSON.stringify({ ...actOf(roll('p2'), 0), action: { ...roll('p2'), value: 9 } }));
    const { view } = await t.p1.state();
    expect(Object.keys(view.rolls![0]!)).toEqual(['p1']);
    expect(view.rolls![0]!.p1).toBeLessThanOrEqual(6);
    expect(view.decision).toMatchObject({ kind: 'roll', player: 'p2' });
    expect((await t.p2.state()).view.rolls).toEqual(view.rolls);
  });

  it('both see the same numbers, and only the higher roll may choose', async () => {
    const t = await startGame();
    const winner = await rollOff(t);
    expect(rolls(t, 'p1')).toEqual(rolls(t, 'p2'));
    const last = rolls(t).at(-1)!;
    expect(last[winner]!).toBeGreaterThan(last[other(winner)]!);
    for (const tie of rolls(t).slice(0, -1)) expect(tie.p1).toBe(tie.p2);

    const loser = other(winner);
    expect(t.now[loser].view.actions.filter((a) => a.type === 'chooseFirst')).toEqual([]);
    const at = t.now[loser].actionCount;
    t[loser].send(actOf({ type: 'chooseFirst', goFirst: true, player: loser }, at));
    await t[loser].refused('not-your-decision');
    t[loser].send(actOf({ type: 'chooseFirst', goFirst: true, player: winner }, at));
    await t[loser].refused('not-your-decision');
  });

  it.each([true, false])(
    'the choice (first: %s) is kept, then the hands are drawn',
    async (goFirst) => {
      const t = await startGame();
      const winner = await rollOff(t);
      await step(t, (as) => as.find((a) => a.type === 'chooseFirst' && a.goFirst === goFirst)!);
      const first = goFirst ? winner : other(winner);
      // The first player looks at their hand first.
      expect(t.now.p1.view.decision).toMatchObject({ kind: 'mulligan', player: first });
      for (const seat of ['p1', 'p2'] as const)
        expect(t.now[seat].view.zones[seat].hand).toHaveLength(5);
    },
  );

  it('a roll sent twice is one roll, also when the first answer was lost', async () => {
    const t = await startGame();
    const id = intent();
    await step(t, undefined, id);
    const once = rolls(t);
    t.p1.close();
    await evictDurableObject(t.stub);
    const back = await Client.join(t.id, 'p1');
    expect((await back.state()).view.rolls).toEqual(once);
    back.send(actOf(roll('p1'), 0, id));
    const again = await back.state();
    expect(again.view.rolls).toEqual(once);
    expect(again.actionCount).toBe(1);
  });

  it('a player who leaves after rolling finds the same dice, and the game waits for them', async () => {
    const t = await startGame();
    const winner = await rollOff(t);
    const waits = other(winner);
    t[winner].close();
    expect(await t[waits].get('waiting')).toMatchObject({ for: NAMES[winner], connected: false });
    const back = await Client.join(t.id, winner);
    const now = await back.state();
    expect(now.view.rolls).toEqual(rolls(t));
    expect(now.view.decision).toMatchObject({ kind: 'chooseFirst', player: winner });
    expect(now.view.actions.some((a) => a.type === 'chooseFirst')).toBe(true);
  });

  it.each(['roll', 'chooseFirst'] as const)(
    'a player who never answers (%s) is waited for, and after 3 minutes the other may end it',
    async (at) => {
      const t = await startGame();
      if (at === 'chooseFirst') await rollOff(t);
      expect(kind(t)).toBe(at);
      const idle = t.now.p1.decider!;
      const waits = other(idle);
      pass(IDLE_MS);
      await runDurableObjectAlarm(t.stub);
      expect(await t[waits].get('waiting')).toMatchObject({ for: NAMES[idle], connected: true });
      t[waits].send({ t: 'end' });
      await t[waits].refused('not-yet');
      pass(WAIT_BEFORE_END_MS);
      t[waits].send({ t: 'end' });
      const over = await t[waits].get('over');
      expect(over).toMatchObject({ reason: 'ended' });
      expect(over.record.start).toMatchObject({ setup: { dice: true } });
      expect(verifyReplay(over.record, await ready)).toMatchObject({ ok: true });
    },
  );
});
