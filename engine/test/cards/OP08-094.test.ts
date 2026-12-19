/** OP08-094 Imperial Flame. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, expectDecision, pick, play, trash } from './helpers.ts';
import { canPick, counterGame, ids, mk, triggerGame, V } from './helpers-op08g4.ts';
import { orderAll } from './helpers-op15g2.ts';

const ID = 'OP08-094';
const T3 = [V.c1, V.c2, V.c3];

describe('OP08-094 Imperial Flame', () => {
  it('[Main]: place 3 cards from your trash at the bottom of your deck: K.O. up to 1 opponent Character with cost 2 or less', () => {
    const g = mk({ hand: [ID], trash: T3 }, { characters: [V.c2, V.c3] });
    play(g, ID);
    accept(g);
    pick(
      g,
      T3.map((c) => g.find('p1', 'trash', c)),
    );
    orderAll(g);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]); // only the Event itself
    expect(g.zone('p1', 'deck')).toHaveLength(13);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // cost 3
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it("the cost may be declined: nothing is placed or K.O.'d", () => {
    const g = mk({ hand: [ID], trash: T3 }, { characters: [V.c2] });
    play(g, ID);
    decline(g);
    expect(trash(g, 'p1')).toHaveLength(4);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('the Event itself is already in the trash when the cost is paid: 2 other cards are enough', () => {
    const g = mk({ hand: [ID], trash: [V.c1, V.c2] }, { characters: [V.c2] });
    play(g, ID);
    // The Event itself is in the trash while it resolves, so 3 cards are there; the cost is payable.
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(true);
  });

  it('with only 1 other trash card the cost cannot be paid', () => {
    const g = mk({ hand: [ID], trash: [V.c1] }, { characters: [V.c2] });
    play(g, ID);
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('[Counter]: can be played as a [Counter] too', () => {
    const g = counterGame(ID, { leader: 'ST01-001', trash: T3 }, [V.c2], V.c5, 'main');
    accept(g);
    pick(
      g,
      T3.map((c) => g.find('p1', 'trash', c)),
    );
    orderAll(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5]);
  });

  it('[Trigger]: activates its [Main] effect (the cost is asked, then the K.O.)', () => {
    const g = triggerGame(ID, { trash: T3 }, [V.c2]);
    g.act({ type: 'trigger', activate: true });
    accept(g);
    orderAll(g); // exactly 3 cards in the trash: all of them are taken, only their order is asked
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7]);
  });
});
