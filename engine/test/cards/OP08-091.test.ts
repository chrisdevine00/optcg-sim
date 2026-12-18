/** OP08-091 Whos.Who. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, pick, play, trash } from './helpers.ts';
import { canPick, ids, mk, triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-091';

describe('OP08-091 Whos.Who', () => {
  it('[On Play]: trash 1 card from your hand: K.O. up to 1 opponent Character with cost 3 or less', () => {
    const g = mk({ hand: [ID, V.c2] }, { characters: [V.c3, V.c4] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });

  it('may be declined: nothing is trashed or K.O.\'d', () => {
    const g = mk({ hand: [ID, V.c2] }, { characters: [V.c3] });
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it('with an empty hand the cost cannot be paid: only "no" is legal', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it('[Trigger]: K.O. up to 1 opponent Character with cost 3 or less, with no cost', () => {
    const g = triggerGame(ID, { hand: [] }, [V.c2, V.c5]);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7, V.c5]);
  });

  it('[Trigger]: "up to 1", may K.O. nobody', () => {
    const g = triggerGame(ID, {}, [V.c2]);
    g.act({ type: 'trigger', activate: true });
    g.act({ type: 'done' });
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7, V.c2]);
  });
});
