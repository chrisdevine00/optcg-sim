/** OP01-075 Pacifista. */
import { describe, expect, it } from 'vitest';
import { SCRIPTS, loadAllScripts } from '@optcg/cards';
import { expectDecision, play } from './helpers.ts';
import { canBlockWith, mk, p2Attacks, V } from './helpers-op01g4.ts';

const ID = 'OP01-075';

describe('OP01-075 Pacifista', () => {
  it('QA-OP01 Q60: the script carries the "any number in your deck" clause (deck stays 50 cards) and no ability', async () => {
    await loadAllScripts();
    expect(SCRIPTS[ID]!.rules).toEqual([{ anyNumberInDeck: true }]);
    expect(SCRIPTS[ID]!.abilities).toEqual([]);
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
