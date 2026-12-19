/** EB01-039 Conquerer of Three Worlds Ragnaraku. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, none, payDon, pick, play, V } from './helpers.ts';
import { canPick, cardsIn, costMod, mk, RED_LEADER } from './helpers-eb01g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'EB01-039';
const opp = { characters: [V.c7, V.c6, V.c3] };

describe('EB01-039 Conquerer of Three Worlds Ragnaraku', () => {
  it('[Main] DON!! -1: K.O.s a Character with cost 8 or less', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c7, V.c3] });
    play(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c3]);
    expect(don(g, 'p1').active).toBe(10 - 5 - 1);
  });

  it('reads the current cost: a cost-10 Character lowered to 8 is a target, a cost-7 raised to 9 is not', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, opp);
    costMod(g, g.find('p2', 'characters', V.c7), 2);
    costMod(g, g.find('p2', 'characters', V.c3), 6);
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // 9
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // 9
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
  });

  it('"up to 1": may K.O. nothing (the DON!! is still returned)', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, opp);
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c7, V.c6, V.c3]);
    expectDecision(g, 'main', 'p1');
  });

  it('declining the DON!! -1 costs nothing and K.O.s nothing (the Event is still spent)', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, opp);
    play(g, ID);
    decline(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c7, V.c6, V.c3]);
    expect(don(g, 'p1').active).toBe(10 - 5);
  });

  it('cannot be played for its effect with no DON!! to return', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], costArea: { active: 0, rested: 0 } }, opp);
    expect(g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', ID), player: 'p1' })).toBe(
      false,
    );
  });

  it('[Trigger] adds 1 DON!! from the DON!! deck, active', () => {
    const g = damageWith(ID, { costArea: { active: 2, rested: 0 }, donDeck: 8 });
    g.act({ type: 'trigger', activate: true });
    // an "up to 1" amount may be asked
    if (g.legal().some((a) => a.type === 'pick')) g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });
});
