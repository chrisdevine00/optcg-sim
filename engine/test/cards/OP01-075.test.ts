/** OP01-075 Pacifista. */
import { describe, expect, it } from 'vitest';
import { SCRIPTS, loadAllScripts } from '@optcg/cards';
import { deckIssues } from '../../src/index.ts';
import { cards } from '../fixtures/index.ts';
import { expectDecision, play } from './helpers.ts';
import { canBlockWith, mk, p2Attacks, V } from './helpers-op01g4.ts';

const ID = 'OP01-075';

describe('OP01-075 Pacifista', () => {
  it('QA-OP01 Q60: the script carries the "any number in your deck" clause (deck stays 50 cards) and no ability', async () => {
    await loadAllScripts();
    expect(SCRIPTS[ID]!.rules).toEqual([{ anyNumberInDeck: true }]);
    expect(SCRIPTS[ID]!.abilities).toEqual([]);
  });

  it('QA-OP01 Q60: any number of it is allowed, but the deck is still exactly 50 cards', () => {
    const all = cards();
    const leader = 'OP01-060';
    const others = [
      'OP01-064',
      'OP01-065',
      'OP01-066',
      'OP01-067',
      'OP01-068',
      'OP01-069',
      'OP01-070',
      'OP01-071',
      'OP01-072',
      'OP01-073',
      'OP01-074',
      'OP01-076',
      'OP01-077',
    ].flatMap((id) => [id, id, id, id]);
    const pacifista = (n: number) => Array.from({ length: n }, () => ID);
    const legal = [...pacifista(8), ...others.slice(0, 42)];
    expect(legal).toHaveLength(50);
    expect(deckIssues({ leader, main: legal }, all, 'free')).toEqual([]);
    const long = deckIssues({ leader, main: [...legal, ID] }, all, 'free');
    expect(long.map((i) => i.code)).toEqual(['size']);
    expect(long[0]!.message).toMatch(/51 cards/);
  });

  it('[Blocker]: can block an attack on your Leader and is rested by it', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID] }, V.c4);
    const blocker = g.find('p1', 'characters', ID);
    expect(g.card(blocker).keywords).toContain('Blocker');
    expect(canBlockWith(g, blocker)).toBe(true);
    g.act({ type: 'block', blocker });
    expect(g.card(blocker).rested).toBe(true);
  });

  it('a rested Pacifista cannot block', () => {
    const g = p2Attacks({ leader: 'ST01-001', characters: [{ card: ID, rested: true }] }, V.c4);
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('has no [On Play]: playing it asks nothing', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
  });
});
