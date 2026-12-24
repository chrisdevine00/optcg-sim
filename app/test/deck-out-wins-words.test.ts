/**
 * Nami (OP03-040, P-117): "When your deck is reduced to 0, you win the game instead of losing". The
 * end of the game says so. It used to fall through to "Leader was hit at 0 Life".
 */
import { describe, expect, it } from 'vitest';
import type { ScenarioSpec } from '@optcg/engine';
import { GameSession } from '../src/session/index.ts';
import { resultReason, type Names } from '../src/play/game/text.ts';
import { lookup } from './support.ts';

const filler = (id: string, n: number) => Array.from({ length: n }, () => id);
const names: Names = { me: 'p1', player: { p1: 'Player 1', p2: 'Player 2' }, hotseat: false };

describe('a deck-out that wins the game (Nami)', () => {
  it.each(['OP03-040', 'P-117'])('%s: the end of the game names the deck, not a hit', (leader) => {
    const spec: Omit<ScenarioSpec, 'cards'> = {
      seed: 7,
      turn: 4,
      activePlayer: 'p2',
      firstPlayer: 'p1',
      p1: { leader, life: filler('OP01-081', 3), deck: [] },
      p2: { leader: 'ST01-001', life: filler('OP02-060', 3), deck: filler('OP02-060', 10) },
    };
    const s = new GameSession(lookup, { scenario: spec }, { p1: 'human', p2: 'human' });
    const end = s.view('p2').actions.find((a) => a.type === 'endTurn');
    expect(end).toBeDefined();
    s.apply('p2', end!);
    const r = s.view('p1').result;
    expect(r).toEqual({ winner: 'p1', reason: 'deck out (rule)' });
    if (!r || !('winner' in r)) throw new Error('no winner');
    expect(resultReason(r.reason, r.winner, names)).toBe(
      'Your deck ran out, and your Leader’s effect makes that a win.',
    );
  });

  it('says whose deck it was from the other side and in hotseat', () => {
    expect(resultReason('deck out (rule)', 'p2', names)).toBe(
      'Their deck ran out, and their Leader’s effect makes that a win.',
    );
    expect(resultReason('deck out (rule)', 'p1', { ...names, hotseat: true })).toBe(
      'Player 1’s deck ran out, and their Leader’s effect makes that a win.',
    );
  });

  it('in a friend game each seat reads it from its own side, with the friend’s name', () => {
    const player = { p1: 'Ana', p2: 'Ben' };
    const said = (me: 'p1' | 'p2', winner: 'p1' | 'p2') =>
      resultReason('deck out (rule)', winner, { me, player, hotseat: false, friend: true });
    expect(said('p1', 'p1')).toBe('Your deck ran out, and your Leader’s effect makes that a win.');
    expect(said('p2', 'p1')).toBe(
      'Ana’s deck ran out, and their Leader’s effect makes that a win.',
    );
    expect(said('p1', 'p2')).toBe(
      'Ben’s deck ran out, and their Leader’s effect makes that a win.',
    );
  });

  it('a hit at 0 Life keeps its words (control)', () => {
    expect(resultReason('damage at 0 Life', 'p2', names)).toBe(
      'Your Leader was hit at 0 Life (CR 9-2-1-1).',
    );
  });
});
