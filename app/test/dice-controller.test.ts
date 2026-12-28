/** The opening dice in the game's loop (engine `GameSetup.dice`): what waits for a die, and what is said. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AiSession, type AiTier } from '@optcg/ai';
import type { PlayerId } from '@optcg/engine';
import { DiceDesk } from '../src/play/dice/desk.ts';
import { GameController, type AiPort, type GameConfig } from '../src/play/game/controller.ts';
import { DECKS } from '../src/play/setup/decks.ts';
import { cardMap, metaDecks } from './support.ts';

const kaido = metaDecks().find((d) => d.leader === 'OP17-058')!;
const mine = DECKS[0]!;

const port =
  (tier: AiTier): GameConfig['aiPort'] =>
  (cards, game) => {
    const known = new Map(cards.map((c) => [c.id, c]));
    const ai = new AiSession({
      tier,
      ownDeck: game.ownDeck,
      cards: known,
      leader: game.leader,
      opponentLeader: game.opponentLeader,
      budgets: 'iterations',
    });
    let n = 1;
    const p: AiPort = {
      planTurn: () => ({ id: n++, result: Promise.resolve() }),
      decide: (view, _t, seed) => ({
        id: n++,
        result: Promise.resolve({ ...ai.decide(view, seed), ms: 0 }),
      }),
      reveal: (cs) => {
        for (const c of cs) known.set(c.id, c);
      },
      cancel: () => undefined,
      reset: () => undefined,
      terminate: () => undefined,
    };
    return p;
  };

let open: GameController[] = [];
function game(seed: number, over: Partial<GameConfig> = {}): GameController {
  const tier = over.tier ?? 'pirate';
  const c = new GameController(
    cardMap(),
    { setup: { seed, decks: { p1: mine.spec, p2: kaido }, dice: true } },
    {
      mode: 'ai',
      human: 'p1',
      names: { p1: 'You', p2: 'Kaido' },
      tier,
      autoSkip: true,
      alwaysSkip: false,
      speed: 1,
      aiCardIds: [kaido.leader, ...kaido.main],
      aiDeck: kaido.main,
      myDeck: mine.spec.main,
      aiPort: port(tier),
      ...over,
    },
  );
  c.useDice(new DiceDesk(c));
  open.push(c);
  return c;
}

/** The rounds this seed rolls, with nothing drawn. */
async function roundsOf(seed: number): Promise<{ p1: number; p2: number }[]> {
  const c = game(seed);
  c.start();
  for (let i = 0; i < 40 && c.view().decision?.kind === 'roll'; i++) {
    c.roll();
    await vi.advanceTimersByTimeAsync(1000);
  }
  return c.session.view('p1').rolls as { p1: number; p2: number }[];
}
async function seedWhere(ok: (r: { p1: number; p2: number }[]) => boolean): Promise<number> {
  for (let seed = 1; seed < 80; seed++) if (ok(await roundsOf(seed))) return seed;
  throw new Error('no such seed');
}
const wins = (p: PlayerId) => (r: { p1: number; p2: number }[]) =>
  r.length === 1 && (p === 'p1' ? r[0]!.p1 > r[0]!.p2 : r[0]!.p2 > r[0]!.p1);

const drawer = { hurry: vi.fn() };
const said = (c: GameController): string[] => {
  const out: string[] = [];
  c.onAnnounce = (a) => out.push(a.text);
  return out;
};
const hands = (c: GameController) => [c.view().zones.p1.hand.length, c.view().zones.p2.hand.length];

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  open.forEach((c) => c.dispose());
  open = [];
  vi.useRealTimers();
});

describe('the opening dice', () => {
  it('waits for the player, then the AI rolls its own, and nothing shows a number still in the air', async () => {
    const c = game(await seedWhere(wins('p1')));
    const words = said(c);
    c.dice!.draw(drawer);
    c.start();
    await vi.advanceTimersByTimeAsync(5000);
    expect(c.view()).toMatchObject({ decision: { kind: 'roll', player: 'p1' }, rolls: [] });
    expect(c.myDecision()).toBe(true);
    expect(c.roll()).toBe(true);
    expect(c.view()).toMatchObject({ decision: { kind: 'roll', player: 'p1' }, rolls: [] });
    expect(c.myDecision()).toBe(false);
    expect(c.roll()).toBe(false);
    await vi.advanceTimersByTimeAsync(5000);
    // The AI's die is in the air too. The game knows both numbers; the screen, neither.
    expect(c.dice!.inAir()).toBe(2);
    expect(c.view().rolls).toEqual([]);
    expect(c.logLines()).toEqual([]);
    expect(words).toEqual([]);

    const [r] = c.session.view('p1').rolls!;
    c.dice!.lies(1);
    expect(c.view().rolls).toEqual([{ p1: r!.p1 }]);
    expect(words).toEqual([`You: Rolled a ${r!.p1}.`]);
    c.dice!.lies(2);
    expect(words[1]).toBe(`Kaido: Rolled a ${r!.p2} · You won the roll, ${r!.p1} to ${r!.p2}.`);
    await vi.advanceTimersByTimeAsync(5000);
    expect(c.view().decision).toMatchObject({ kind: 'chooseFirst', player: 'p1' });
    expect(c.myDecision()).toBe(true);
    expect(hands(c)).toEqual([0, 0]);
  });

  it.each([true, false])('honors the winner’s choice (first: %s), then draws', async (goFirst) => {
    const c = game(await seedWhere(wins('p1')));
    c.dice!.draw(drawer);
    c.start();
    c.roll();
    await vi.advanceTimersByTimeAsync(1000);
    c.dice!.lies(2);
    await vi.advanceTimersByTimeAsync(100);
    expect(c.act({ type: 'chooseFirst', goFirst, player: 'p1' })).toBe(true);
    expect(c.dice!.verdict).toBeNull();
    expect(hands(c)).toEqual([5, 5]);
    await vi.advanceTimersByTimeAsync(3000);
    expect(c.view().decision).toMatchObject({ kind: 'mulligan', player: 'p1' });
    const first = c.session.eventsFrom(0, 'p1').find((e) => e.type === 'FirstPlayerChosen')!.first;
    expect(first).toBe(goFirst ? 'p1' : 'p2');
  });

  it.each(['rookie', 'pirate'] as const)(
    'the %s AI that wins goes second, and that is told before the hands are drawn',
    async (tier) => {
      const c = game(await seedWhere(wins('p2')), { tier });
      const words = said(c);
      c.dice!.draw(drawer);
      c.start();
      c.roll();
      await vi.advanceTimersByTimeAsync(1000);
      c.dice!.lies(2);
      await vi.advanceTimersByTimeAsync(1000);
      expect(c.dice!.verdict).toMatchObject({ by: 'p2', first: 'p1' });
      expect(words.at(-1)).toBe('Kaido goes second. You go first.');
      expect(hands(c)).toEqual([0, 0]);
      expect(c.view().zones.p1.deck).toHaveLength(50);
      expect(c.myDecision()).toBe(false);
      await vi.advanceTimersByTimeAsync(4000);
      expect(c.dice!.verdict).toBeNull();
      expect(hands(c)).toEqual([5, 5]);
      expect(c.view().decision).toMatchObject({ kind: 'mulligan', player: 'p1' });
      expect(c.myDecision()).toBe(true);
    },
  );

  it('Skip hurries the die, and ends the wait on the AI’s choice', async () => {
    const c = game(await seedWhere(wins('p2')));
    c.dice!.draw(drawer);
    c.start();
    c.roll();
    c.dice!.hurry();
    expect(drawer.hurry).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    c.dice!.lies(2);
    await vi.advanceTimersByTimeAsync(1000);
    c.dice!.hurry();
    expect(c.dice!.verdict).toBeNull();
    expect(hands(c)).toEqual([5, 5]);
  });

  it('a tie asks the player to roll again, once both dice lie still', async () => {
    const c = game(await seedWhere((r) => r.length === 2));
    const words = said(c);
    c.dice!.draw(drawer);
    c.start();
    c.roll();
    await vi.advanceTimersByTimeAsync(1000);
    expect(c.myDecision()).toBe(false);
    c.dice!.lies(2);
    expect(words.at(-1)).toMatch(/A tie, so both roll again\.$/);
    await vi.advanceTimersByTimeAsync(100);
    expect(c.view().rolls).toHaveLength(1);
    expect(c.view().decision).toMatchObject({ kind: 'roll', player: 'p1' });
    expect(c.roll()).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    expect(c.view().rolls).toHaveLength(1);
    c.dice!.lies(4);
    expect(c.view().rolls).toHaveLength(2);
  });

  it('nothing waits when nobody draws the dice, or when their picture goes away', async () => {
    const seed = await seedWhere(wins('p1'));
    const c = game(seed);
    c.start();
    c.roll();
    expect(c.view().rolls).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(c.view().decision).toMatchObject({ kind: 'chooseFirst', player: 'p1' });

    const d = game(seed);
    d.dice!.draw(drawer);
    d.start();
    d.roll();
    await vi.advanceTimersByTimeAsync(1000);
    expect(d.dice!.inAir()).toBe(2);
    d.dice!.draw(null);
    await vi.advanceTimersByTimeAsync(100);
    expect(d.view().decision).toMatchObject({ kind: 'chooseFirst', player: 'p1' });
    expect(d.myDecision()).toBe(true);
  });

  it('rewinds to the roll, which comes out the same, and to the choice, which may be changed', async () => {
    const c = game(await seedWhere(wins('p1')));
    c.dice!.draw(drawer);
    c.start();
    c.roll();
    await vi.advanceTimersByTimeAsync(1000);
    c.dice!.lies(2);
    await vi.advanceTimersByTimeAsync(100);
    const rolled = c.view().rolls;
    c.act({ type: 'chooseFirst', goFirst: true, player: 'p1' });
    await vi.advanceTimersByTimeAsync(1000);
    expect(c.rewindMove()).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    expect(c.view()).toMatchObject({ rolls: rolled, decision: { kind: 'chooseFirst' } });
    expect([c.dice!.inAir(), ...hands(c)]).toEqual([0, 0, 0]);
    expect(c.rewindMove()).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    expect(c.view()).toMatchObject({ rolls: [], decision: { kind: 'roll', player: 'p1' } });
    c.roll();
    await vi.advanceTimersByTimeAsync(1000);
    c.dice!.lies(2);
    expect(c.view().rolls).toEqual(rolled);
  });

  it('a rewind with a die in the air leaves nothing in the air', async () => {
    const c = game(await seedWhere(wins('p1')));
    c.dice!.draw(drawer);
    c.start();
    c.roll();
    await vi.advanceTimersByTimeAsync(1000);
    expect(c.dice!.inAir()).toBe(2);
    c.rewindMove();
    await vi.advanceTimersByTimeAsync(1000);
    expect(c.dice!.inAir()).toBe(0);
    expect(c.view().rolls).toEqual([]);
    expect(c.myDecision()).toBe(true);
  });

  it('in hotseat both roll and choose at the one screen; the curtain comes with the hands', async () => {
    for (const p of ['p1', 'p2'] as const) {
      const c = game(await seedWhere(wins(p)), {
        mode: 'hotseat',
        names: { p1: 'Ana', p2: 'Ben' },
      });
      const words = said(c);
      c.dice!.draw(drawer);
      c.start();
      expect(c.curtainFor).toBeNull();
      expect(c.roll()).toBe(true);
      expect(c.roll()).toBe(false);
      c.dice!.lies(1);
      expect(c.view().decision?.player).toBe('p2');
      expect(c.me).toBe('p1');
      expect(c.roll()).toBe(true);
      c.dice!.lies(2);
      expect(words.at(-1)).toMatch(new RegExp(`${p === 'p1' ? 'Ana' : 'Ben'} won the roll`));
      expect([c.me, c.curtainFor]).toEqual(['p1', null]);
      const second = c.actions().find((a) => a.type === 'chooseFirst' && !a.goFirst)!;
      expect(second.player).toBe(p);
      c.act(second);
      const first = p === 'p1' ? 'p2' : 'p1';
      expect([c.me, c.curtainFor]).toEqual([first, first]);
      expect(c.dice!.verdict).toBeNull();
    }
  });

  it('a game without dice opens as it did, with the curtain up in hotseat', () => {
    const c = new GameController(
      cardMap(),
      { setup: { seed: 3, decks: { p1: mine.spec, p2: kaido }, chooser: 'p2' } },
      { ...game(1).config, mode: 'hotseat' },
    );
    open.push(c);
    c.start();
    expect(c.curtainFor).toBe('p2');
    expect(c.view().decision?.kind).toBe('chooseFirst');
  });
});
