/**
 * OP13-079 Imu (owner, walk-through OP-13.1, 2026-12-21): at the start of the game the player first
 * chooses whether to search the deck for a {Mary Geoise} Stage. Every searching tier searches
 * (`setupAccept`); the Rookie plays at random by design.
 */
import { describe, expect, it, vi } from 'vitest';
import { createGame, legalActions, projectForSearch, queries, reduce } from '@optcg/engine';
import { lookup } from './support.ts';
import { session, type Tier } from './support/scenario.ts';

vi.setConfig({ testTimeout: 60_000 });

describe('OP13-079 Imu: the AI searches at the start of the game', () => {
  /** Twelve Black vanilla Characters x4 and two {Mary Geoise} Stages: a legal Imu deck. */
  const main = [
    ...['OP05-083', 'OP13-085', 'OP14-095', 'ST38-014', 'OP09-094', 'EB01-041']
      .concat(['OP13-088', 'OP13-090', 'OP12-082', 'OP12-083', 'OP12-088', 'OP12-092'])
      .flatMap((id) => [id, id, id, id]),
    'OP05-097',
    'OP13-099',
  ];
  for (const tier of ['pirate', 'warlord', 'emperor'] as Tier[])
    it(`${tier}: accepts the "search your deck?" prompt`, () => {
      let s = createGame({
        seed: 3,
        cards: lookup,
        decks: { p1: { leader: 'OP13-079', main }, p2: { leader: 'OP13-079', main } },
        chooser: 'p1',
      }).state;
      s = reduce(
        s,
        legalActions(s).find((a) => a.type === 'chooseFirst' && a.goFirst)!,
      ).state;
      expect(queries.decision(s)).toMatchObject({ kind: 'optional', player: 'p1' });
      const d = session('p1', s, tier).decide(projectForSearch(s, 'p1'), 7);
      expect(d.action).toMatchObject({ type: 'optional', accept: true });
    });
});
