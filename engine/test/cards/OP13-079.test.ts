/** OP13-079 Imu (Leader). */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { SetFile } from '@optcg/cards';
import { createGame, queries, validateDeck, type DeckSpec } from '../../src/index.ts';
import { DefTable } from '../../src/defs.ts';
import { cards, TestGame } from '../fixtures/index.ts';
import { accept, dec, decline, expectDecision, hand, none, pick, times, V } from './helpers.ts';
import { activate, canPick, game, offeredAb, PLAIN_BLUE } from './helpers-op07g1.ts';

const ID = 'OP13-079';
const STAGE = 'OP05-097'; // Mary Geoise, {Mary Geoise}, Black, cost 1
const OTHER_STAGE = 'OP13-099'; // The Empty Throne, {Mary Geoise}, cost 7 (another candidate)
const NON_MG_STAGE = 'OP04-096'; // a Stage that is not {Mary Geoise}
const EVENT_1 = 'OP07-094'; // Black Event, cost 1
const EVENT_2 = 'OP05-095'; // Black Event, cost 2
const CD = 'OP13-085'; // Saint Jalmac, {Celestial Dragons}, cost 2 vanilla

/** Black single-colour vanilla Characters, enough for a deck. */
function blackVanilla(): string[] {
  const dir = new URL('../../../cards/data/sets/', import.meta.url);
  const out: string[] = [];
  for (const f of readdirSync(dir)) {
    const set = JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as SetFile;
    for (const c of set.cards)
      if (
        c.category === 'Character' &&
        !c.effectText &&
        !c.triggerText &&
        c.colors.length === 1 &&
        c.colors[0] === 'Black'
      )
        out.push(c.id);
  }
  return out.sort();
}
const deckOf = (extra: string[]): DeckSpec => {
  const v = blackVanilla()
    .slice(0, 13)
    .flatMap((id) => times(4, id));
  return { leader: ID, main: [...extra, ...v].slice(0, 50) };
};
const check = (deck: DeckSpec): string[] => validateDeck(deck, new DefTable(cards()));

describe('OP13-079 Imu: the deck rule', () => {
  it('Events with a cost of 2 or more are not allowed in the deck', () => {
    expect(check(deckOf([EVENT_2]))).not.toEqual([]);
  });
  it('an Event with a cost of 1 is allowed', () => {
    expect(check(deckOf([EVENT_1]))).toEqual([]);
  });
  it('a Character or Stage of any cost is allowed', () => {
    expect(check(deckOf([OTHER_STAGE, STAGE]))).toEqual([]);
  });
});

describe('OP13-079 Imu: start of the game', () => {
  const newGame = (stages: string[], seed = 5) => {
    const step = createGame({
      seed,
      cards: cards(),
      decks: { p1: deckOf(stages), p2: { leader: PLAIN_BLUE, main: deckOfBlue() } },
      chooser: 'p1',
    });
    return new TestGame(step.state, step.events);
  };
  function deckOfBlue(): string[] {
    const dir = new URL('../../../cards/data/sets/', import.meta.url);
    const out: string[] = [];
    for (const f of readdirSync(dir)) {
      const set = JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as SetFile;
      for (const c of set.cards)
        if (
          c.category === 'Character' &&
          !c.effectText &&
          !c.triggerText &&
          c.colors.length === 1 &&
          c.colors[0] === 'Blue'
        )
          out.push(c.id);
    }
    return out
      .sort()
      .slice(0, 13)
      .flatMap((id) => times(4, id))
      .slice(0, 50);
  }

  it('QA-OP13 Q25: after choosing who goes first and before the opening hand, plays up to 1 {Mary Geoise} Stage from the deck, then shuffles', () => {
    const g = newGame([STAGE, STAGE, OTHER_STAGE, NON_MG_STAGE]);
    g.act({ type: 'chooseFirst', goFirst: true });
    accept(g); // owner 2026-12-21: the player first chooses to search
    expectDecision(g, 'choose', 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0); // before the opening hand
    const stageA = g.zone('p1', 'deck').find((c) => c.card === STAGE)!.instance;
    expect(canPick(g, stageA)).toBe(true);
    // a Stage that is not {Mary Geoise} is not a candidate
    const nonMg = g.zone('p1', 'deck').find((c) => c.card === NON_MG_STAGE)!.instance;
    expect(canPick(g, nonMg)).toBe(false);
    pick(g, [stageA]);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([STAGE]);
    expect(g.eventsOfType('Shuffled').length).toBeGreaterThan(0);
    // the opening hand and the mulligan follow
    expect(queries.decision(g.state)).toMatchObject({ kind: 'mulligan' });
    expect(g.zone('p1', 'hand')).toHaveLength(5);
  });

  const shuffledP1 = (g: TestGame, from: number): number =>
    g.events.slice(from).filter((e) => e.type === 'Shuffled' && e.player === 'p1').length;

  it('owner 2026-12-21 (OP-13 FAQ): declining to search leaves the deck untouched: no search, no shuffle', () => {
    const g = newGame([STAGE, STAGE]);
    g.act({ type: 'chooseFirst', goFirst: true });
    expectDecision(g, 'optional', 'p1');
    const before = g.zone('p1', 'deck').map((c) => c.instance);
    const mark = g.events.length;
    decline(g);
    expect(shuffledP1(g, mark)).toBe(0);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    // nothing was searched: the next decision is the mulligan, not a pick from the deck
    expect(queries.decision(g.state)).toMatchObject({ kind: 'mulligan' });
    // the opening hand is the top 5 of the unshuffled deck
    expect(g.zone('p1', 'hand').map((c) => c.instance)).toEqual(before.slice(0, 5));
  });

  it('owner 2026-12-21: searching and taking none ("up to 1") still shuffles the deck', () => {
    const g = newGame([STAGE, STAGE]);
    g.act({ type: 'chooseFirst', goFirst: true });
    accept(g);
    const mark = g.events.length;
    none(g);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(shuffledP1(g, mark)).toBe(1);
    expect(queries.decision(g.state)).toMatchObject({ kind: 'mulligan' });
  });

  it('owner 2026-12-21: searching and playing a Stage shuffles the deck', () => {
    const g = newGame([STAGE, STAGE]);
    g.act({ type: 'chooseFirst', goFirst: true });
    accept(g);
    const mark = g.events.length;
    pick(g, [g.zone('p1', 'deck').find((c) => c.card === STAGE)!.instance]);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([STAGE]);
    expect(shuffledP1(g, mark)).toBe(1);
  });

  it('with no {Mary Geoise} Stage in the deck nothing is played (the choice is asked on public facts only)', () => {
    const g = newGame([]);
    g.act({ type: 'chooseFirst', goFirst: true });
    if (dec(g)?.kind === 'optional') accept(g);
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(queries.decision(g.state)).toMatchObject({ kind: 'mulligan' });
  });

  it('QA-OP13 Q26 (chooser goes first, both players agree): the Stage of the player going first is played first', () => {
    const step = createGame({
      seed: 9,
      cards: cards(),
      decks: { p1: deckOf([STAGE]), p2: deckOf([STAGE]) },
      chooser: 'p1',
    });
    const g = new TestGame(step.state, step.events);
    g.act({ type: 'chooseFirst', goFirst: true });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.zone('p1', 'deck').find((c) => c.card === STAGE)!.instance]);
    expectDecision(g, 'optional', 'p2');
    accept(g);
    pick(g, [g.zone('p2', 'deck').find((c) => c.card === STAGE)!.instance]);
    expect(g.zone('p1', 'stage')).toHaveLength(1);
    expect(g.zone('p2', 'stage')).toHaveLength(1);
  });
});

describe('OP13-079 Imu: attribute', () => {
  it('QA-OP13 Q27: the "?" attribute is none of Slash, Strike, Ranged, Special or Wisdom', () => {
    expect(cards()(ID)!.attributes).toEqual([]);
  });
});

describe('OP13-079 Imu: [Activate: Main]', () => {
  const start = (p1: Record<string, unknown> = {}) =>
    game({ leader: ID, ...p1 }, { leader: PLAIN_BLUE });

  it('QA-OP13 Q28: trashes any card from the hand (not only {Celestial Dragons}) and draws 1', () => {
    const g = start({ hand: [V.c1], deck: [V.c2, V.c3] });
    activate(g, g.leader('p1'), 'draw');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('or trashes 1 of your {Celestial Dragons} Characters', () => {
    const g = start({ characters: [CD], deck: [V.c2] }); // empty hand: only the Character can pay
    activate(g, g.leader('p1'), 'draw');
    if (dec(g)?.kind === 'choose' && canPick(g, g.find('p1', 'characters', CD)))
      pick(g, [g.find('p1', 'characters', CD)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([CD]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('a Character that is not {Celestial Dragons} cannot pay the Character half of the cost', () => {
    const g = start({ hand: [], characters: [V.c1] });
    expect(offeredAb(g, g.leader('p1'), 'draw')).toBe(false);
  });

  it('Once Per Turn', () => {
    const g = start({ hand: [V.c1, V.c1], deck: [V.c2, V.c3] });
    const l = g.leader('p1');
    activate(g, l, 'draw');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(offeredAb(g, l, 'draw')).toBe(false);
  });

  it('not offered with an empty hand and no {Celestial Dragons} Character (a cost that cannot be paid)', () => {
    const g = start({ hand: [], characters: [V.c1] });
    expect(offeredAb(g, g.leader('p1'), 'draw')).toBe(false);
  });
});
