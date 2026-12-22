/**
 * OP13-079 Imu (Black Leader, 5000, 4 Life, attribute "?").
 * "Under the rules of this game, you cannot include Events with a cost of 2 or more in your deck and
 *  at the start of the game, play up to 1 {Mary Geoise} type Stage card from your deck.
 *  [Activate: Main] [Once Per Turn] You may trash 1 of your {Celestial Dragons} type Characters or
 *  1 card from your hand: Draw 1 card."
 */
import { InvalidSetup } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { newGame } from '../setup-game.ts';
import {
  abilities,
  act,
  activate,
  at,
  atMain,
  BLACK_DECK_CARDS,
  canActivate,
  chars,
  choose,
  decision,
  deck,
  hand,
  kind,
  modeLabels,
  offered,
  pickMode,
  pos,
  type Side,
  times,
  trash,
  VN,
} from './helpers-held-ind-gA.ts';

const IMU = 'OP13-079';
const STAGE = 'OP05-097'; // Mary Geoise: Black Stage, cost 1, {Mary Geoise}
const THRONE = 'OP13-099'; // The Empty Throne: Black Stage, cost 7, {Mary Geoise}
const JALMAC = 'OP13-085'; // Saint Jalmac: Black, cost 2, 4000, {Celestial Dragons}, vanilla
/** St. Jaygarcia Saturn: Black, cost 4, 5000, {Celestial Dragons}/{Five Elders}; static text only. */
const SATURN = 'OP13-083';
const OTHER = 'OP12-083'; // Inazuma: Black, cost 5, 6000, {Revolutionary Army}, vanilla

/** 48 Black vanilla Characters plus two Mary Geoise Stages: a legal 50-card deck under Imu. */
const BASE: string[] = [...BLACK_DECK_CARDS.flatMap((id) => times(4, id)), STAGE, THRONE];
const withCard = (id: string, n = 1): string[] => [...BASE.slice(0, 50 - n), ...times(n, id)];
/** The same Black Characters with no Stage at all (Black Maria x2 completes the 50). */
const NO_STAGE: string[] = [
  ...BLACK_DECK_CARDS.flatMap((id) => times(4, id)),
  ...times(2, 'OP11-089'),
];

describe('OP13-079 Imu: deck rule', () => {
  it('the base 50-card Black deck (Characters up to cost 8, Stages) is accepted', () => {
    expect(() => newGame({ p1Leader: IMU, p1Main: BASE })).not.toThrow();
  });

  it('an Event with cost 2 is refused at game start', () => {
    expect(() => newGame({ p1Leader: IMU, p1Main: withCard('OP09-097') })).toThrow(InvalidSetup);
  });

  it('Events with cost 3 and cost 4 are refused too', () => {
    expect(() => newGame({ p1Leader: IMU, p1Main: withCard('OP05-096') })).toThrow(InvalidSetup);
    expect(() => newGame({ p1Leader: IMU, p1Main: withCard('OP09-098') })).toThrow(InvalidSetup);
  });

  it('Events with cost 1 and cost 0 are allowed (any number of copies up to 4)', () => {
    expect(() => newGame({ p1Leader: IMU, p1Main: withCard('OP13-096', 4) })).not.toThrow();
    expect(() => newGame({ p1Leader: IMU, p1Main: withCard('OP15-096', 4) })).not.toThrow();
  });

  it('the rule binds the Imu player only: the opponent may run a cost 2 Event', () => {
    const p2Main = [...BASE.slice(0, 49), 'OP09-097'];
    expect(() =>
      newGame({ p1Leader: IMU, p1Main: BASE, p2Leader: 'OP03-076', p2Main }),
    ).not.toThrow();
  });
});

describe('OP13-079 Imu: start of the game', () => {
  const start = (p1Main: string[], p2Main = BASE) =>
    newGame({ p1Leader: IMU, p1Main, p2Leader: IMU, p2Main });
  /** Owner 2026-12-21 (walk-through OP-13.1): the player first chooses to search the deck. */
  const search = (g: ReturnType<typeof start>): void => {
    expect(kind(g)).toBe('optional');
    act(g, { type: 'optional', accept: true });
  };

  it('after choosing who goes first, the Imu player may play a {Mary Geoise} Stage from the deck', () => {
    const g = start(BASE);
    act(g, { type: 'chooseFirst', goFirst: true });
    expect(g.decider).toBe('p1');
    search(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    // Only the two {Mary Geoise} Stages in the deck are offered, not the Characters.
    expect(offered(g)).toEqual([STAGE, THRONE].sort());
    choose(g, [at(g, 'p1', 'deck', STAGE)]);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([STAGE]);
    expect(deck(g, 'p1')).toHaveLength(49);
  });

  it('"up to 1": the player may choose nothing and no Stage is played', () => {
    const g = start(BASE);
    act(g, { type: 'chooseFirst', goFirst: true });
    search(g);
    act(g, { type: 'done' });
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(deck(g, 'p1')).toHaveLength(50);
  });

  it('owner 2026-12-21: the player may decline to search; no Stage is played and nothing is picked', () => {
    const g = start(BASE);
    act(g, { type: 'chooseFirst', goFirst: true });
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    act(g, { type: 'optional', accept: false });
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    // the other Imu player is asked next, not a pick from p1's deck
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p2');
  });

  it('Q&A: when both players use Imu, the player going first resolves it first, then the other', () => {
    const g = start(BASE);
    act(g, { type: 'chooseFirst', goFirst: true });
    expect(g.decider).toBe('p1');
    search(g);
    choose(g, [at(g, 'p1', 'deck', STAGE)]);
    expect(g.decider).toBe('p2');
    search(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    choose(g, [at(g, 'p2', 'deck', THRONE)]);
    expect(g.zone('p2', 'stage').map((c) => c.card)).toEqual([THRONE]);
    // Then the opening hands are drawn: the first mulligan decision comes after both Stages.
    expect(kind(g)).toBe('mulligan');
  });

  it('CR 5-2-1-5-1 (owner 2026-12-21, Q-T1): the player who chose resolves first, also when going second', () => {
    const g = start(BASE);
    act(g, { type: 'chooseFirst', goFirst: false });
    const firstToResolve = g.decider;
    search(g);
    choose(g, [at(g, firstToResolve, 'deck', STAGE)]);
    search(g);
    choose(g, [at(g, g.decider, 'deck', STAGE)]);
    while (decision(g)?.kind === 'mulligan') act(g, { type: 'mulligan', redraw: false });
    // p1 chose to go second: p2 plays the first turn, but p1 (the chooser) resolved Imu first.
    expect(g.decider).toBe('p2');
    expect(firstToResolve).toBe('p1');
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([STAGE]);
    expect(g.zone('p2', 'stage').map((c) => c.card)).toEqual([STAGE]);
  });

  it('Q&A: the Stage is played before the opening hand is drawn (hand is 5 after a kept hand)', () => {
    const g = start(BASE);
    act(g, { type: 'chooseFirst', goFirst: true });
    search(g);
    choose(g, [at(g, 'p1', 'deck', STAGE)]);
    search(g);
    choose(g, [at(g, 'p2', 'deck', STAGE)]);
    while (decision(g)?.kind === 'mulligan') act(g, { type: 'mulligan', redraw: false });
    expect(hand(g, 'p1')).toHaveLength(5);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([STAGE]);
    // 50 cards: 1 Stage, 4 Life (Imu), 5 hand, 40 left.
    expect(deck(g, 'p1')).toHaveLength(40);
  });

  it('a deck with no {Mary Geoise} Stage: no Stage is played, whatever is asked', () => {
    const g = start(NO_STAGE, NO_STAGE);
    act(g, { type: 'chooseFirst', goFirst: true });
    // The engine may ask an empty "up to 1" (nothing to pick) or skip it: either way, nothing is played.
    while (kind(g) === 'optional' || kind(g) === 'choose')
      act(g, kind(g) === 'optional' ? { type: 'optional', accept: true } : { type: 'done' });
    expect(kind(g)).toBe('mulligan');
    expect(g.zone('p1', 'stage')).toHaveLength(0);
  });
});

describe('OP13-079 Imu: [Activate: Main] [Once Per Turn]', () => {
  const imu = (g: ReturnType<typeof pos>) => at(g, 'p1', 'leader', IMU);
  const base = (extra: Side = {}) => pos({ leader: IMU, deck: times(10, VN.gordon), ...extra }, {});

  it('trash 1 card from hand: draw 1 card', () => {
    const g = base({ hand: [VN.c1, VN.c2] });
    activate(g, imu(g));
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    expect(trash(g)).toEqual([VN.c1]);
    expect(hand(g)).toEqual([VN.c2, VN.gordon]);
    expect(deck(g)).toHaveLength(9);
  });

  it('Q&A: the hand card does not need to be a {Celestial Dragons} card', () => {
    const g = base({ hand: [OTHER] });
    activate(g, imu(g));
    // The only card in hand is not a Celestial Dragon: it can still be trashed.
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', OTHER)]);
    expect(trash(g)).toEqual([OTHER]);
    expect(hand(g)).toEqual([VN.gordon]);
  });

  it('trash 1 of your {Celestial Dragons} Characters: draw 1 card', () => {
    const g = base({ characters: [JALMAC] });
    activate(g, imu(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', JALMAC)]);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([JALMAC]);
    expect(hand(g)).toEqual([VN.gordon]);
  });

  it('the cost offers two ways to pay; the Characters way offers only {Celestial Dragons} Characters', () => {
    const g = base({ hand: [VN.c1], characters: [JALMAC, SATURN, OTHER] });
    activate(g, imu(g));
    const labels = modeLabels(g);
    expect(labels).toHaveLength(2);
    expect(labels.some((l) => /Celestial Dragons/.test(l))).toBe(true);
    expect(labels.some((l) => /hand/.test(l))).toBe(true);
    pickMode(g, /Celestial Dragons/);
    expect(offered(g)).toEqual([JALMAC, SATURN].sort());
  });

  it('the hand way offers every card in hand', () => {
    const g = base({ hand: [VN.c1, OTHER], characters: [JALMAC] });
    activate(g, imu(g));
    pickMode(g, /hand/);
    expect(offered(g)).toEqual([OTHER, VN.c1].sort());
  });

  it('a Character that is not a {Celestial Dragons} cannot pay the cost', () => {
    const g = base({ characters: [OTHER] });
    // No hand and no Celestial Dragons Character: the cost cannot be paid.
    expect(canActivate(g, imu(g))).toBe(false);
    expect(chars(g)).toEqual([OTHER]);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = base({ hand: [VN.c1, VN.c2] });
    activate(g, imu(g));
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    expect(atMain(g)).toBe(true);
    expect(abilities(g, imu(g))).toEqual([]);
    expect(hand(g)).toHaveLength(2);
  });

  it('the draw is exactly 1 card, and the trashed card goes to the trash (not the deck)', () => {
    const g = base({ hand: [VN.c1, VN.c2, VN.c3], characters: [JALMAC] });
    activate(g, imu(g));
    pickMode(g, /hand/);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(hand(g)).toHaveLength(3);
    expect(trash(g)).toEqual([VN.c2]);
    expect(deck(g)).toHaveLength(9);
    expect(chars(g)).toEqual([JALMAC]);
  });
});
