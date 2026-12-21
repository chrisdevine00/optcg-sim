/**
 * Review m6b-held H2 (OP15-022 Brook): a deck-out whose loss waits for the end of the turn is shown
 * to both players while it is due, and the end of the game names the card rather than CR 9-2-1-2.
 */
import { describe, expect, it } from 'vitest';
import type { ScenarioSpec } from '@optcg/engine';
import { GameSession } from '../src/session/index.ts';
import { resultReason, type Names } from '../src/play/game/text.ts';
import { DECK_OUT_DUE_PLATE, deckName } from '../src/play/board/Board.tsx';
import { lookup } from './support.ts';

const filler = (id: string, n: number) => Array.from({ length: n }, () => id);
const spec: Omit<ScenarioSpec, 'cards'> = {
  seed: 7,
  turn: 3,
  activePlayer: 'p1',
  firstPlayer: 'p1',
  p1: { leader: 'OP15-022', life: filler('OP01-081', 3), deck: filler('OP01-081', 3) },
  p2: { leader: 'ST01-001', life: filler('OP02-060', 3), deck: filler('OP02-060', 10) },
};
const names: Names = { me: 'p1', player: { p1: 'Player 1', p2: 'Player 2' }, hotseat: false };

function brookMills(): GameSession {
  const s = new GameSession(lookup, { scenario: spec }, { p1: 'human', p2: 'human' });
  const v = s.view('p1');
  const mill = v.actions.find(
    (a) => a.type === 'activate' && a.card === v.zones.p1.leader[0]!.handle,
  );
  expect(mill).toBeDefined();
  s.apply('p1', mill!);
  return s;
}

describe('a deck-out loss due at the end of the turn (OP15-022, review m6b-held H2)', () => {
  it('no loss is due at the start (control)', () => {
    const s = new GameSession(lookup, { scenario: spec }, { p1: 'human', p2: 'human' });
    expect(s.view('p1').deckOutDue).toBeUndefined();
    expect(s.view('p2').deckOutDue).toBeUndefined();
  });

  it('both players see the due loss while play goes on', () => {
    const s = brookMills();
    expect(s.view('p1').result).toBeNull();
    expect(s.view('p1').zones.p1.deck).toHaveLength(0);
    expect(s.view('p1').deckOutDue).toEqual(['p1']);
    expect(s.view('p2').deckOutDue).toEqual(['p1']);
    expect(s.publicView('p2').deckOutDue).toEqual(['p1']);
  });

  it('the board says the deck loses at the end of the turn', () => {
    expect(DECK_OUT_DUE_PLATE).toBe('Deck · loses at end of turn');
    expect(deckName('Your', 0, true)).toBe(
      'Your deck, 0 cards, loses at the end of this turn (OP15-022)',
    );
    expect(deckName('Your', 3, false)).toBe('Your deck, 3 cards, running low');
  });

  it('the loss at the end of the turn has its own words, citing the card', () => {
    const s = brookMills();
    const end = s.view('p1').actions.find((a) => a.type === 'endTurn');
    expect(end).toBeDefined();
    s.apply('p1', end!);
    expect(s.view('p1').result).toEqual({ winner: 'p2', reason: 'deck out at end of turn' });
    expect(resultReason('deck out at end of turn', 'p2', names)).toBe(
      'Your deck ran out, and the loss came at the end of the turn (OP15-022).',
    );
    // An ordinary deck-out keeps the rule's words (control).
    expect(resultReason('deck out', 'p2', names)).toBe('Your deck ran out (CR 9-2-1-2).');
  });
});
