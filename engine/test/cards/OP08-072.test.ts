/** OP08-072 Biscuit Warrior: any number in the deck; [Blocker]. */
import { describe, expect, it } from 'vitest';
import { SCRIPTS, loadAllScripts } from '@optcg/cards';
import { deckIssues } from '../../src/index.ts';
import { cards } from '../fixtures/index.ts';
import { game, PLAIN_BLUE, V } from './helpers.ts';
import { PLAIN_PURPLE } from './helpers-op08g3.ts';

const ID = 'OP08-072';
const times = (n: number, id: string) => Array.from({ length: n }, () => id);
const codes = (main: string[]) =>
  deckIssues({ leader: PLAIN_PURPLE, main }, cards(), 'free').map((i) => i.code);

describe('OP08-072 Biscuit Warrior', () => {
  it('the script carries the "any number in your deck" clause and has no other ability', async () => {
    await loadAllScripts();
    expect(SCRIPTS[ID]!.rules).toEqual([{ anyNumberInDeck: true }]);
    expect(SCRIPTS[ID]!.abilities).toEqual([]);
  });

  it('a deck of 50 copies has no copy-limit issue (with the script loaded)', async () => {
    await loadAllScripts();
    expect(codes(times(50, ID))).not.toContain('copies');
  });

  it('control: 50 copies of an ordinary card break the 4-copy limit', () => {
    expect(codes(times(50, 'OP03-087'))).toContain('copies');
  });

  it('has [Blocker] and may block an attack on your Leader', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c6] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    const blocker = g.find('p1', 'characters', ID);
    expect(g.card(blocker).keywords).toContain('Blocker');
    g.act({ type: 'block', blocker });
    expect(g.card(blocker).rested).toBe(true);
  });
});
