/** ST05-016 Lion's Threat Imperial Earth Bind. */
import { describe, expect, it } from 'vitest';
import { acceptTrigger, canPick, costMod, mk, triggerGame, V } from './helpers-st0109g4.ts';
import { accept, decline, don, expectDecision, none, payDon, pick, play } from './helpers.ts';

const ID = 'ST05-016';
const opp = { characters: [V.c5, V.c6, V.c3] };
const oppChars = (g: ReturnType<typeof mk>) => g.zone('p2', 'characters').map((c) => c.card);

describe("ST05-016 Lion's Threat Imperial Earth Bind", () => {
  it('[Main] DON!! -2: K.O.s an opposing Character with a cost of 5 or less', () => {
    const g = mk({ hand: [ID] }, opp);
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(oppChars(g)).toEqual([V.c6, V.c3]);
    expect(don(g, 'p1').active).toBe(10 - 3 - 2);
  });

  it('reads the current cost: a cost 6 lowered to 5 is a target', () => {
    const g = mk({ hand: [ID] }, opp);
    costMod(g, g.find('p2', 'characters', V.c6), -1);
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
  });

  it('"up to 1": may K.O. nothing (the DON!! is still returned)', () => {
    const g = mk({ hand: [ID] }, opp);
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(oppChars(g)).toEqual([V.c5, V.c6, V.c3]);
    expectDecision(g, 'main', 'p1');
  });

  it('declining the DON!! -2 K.O.s nothing', () => {
    const g = mk({ hand: [ID] }, opp);
    play(g, ID);
    decline(g);
    expect(oppChars(g)).toEqual([V.c5, V.c6, V.c3]);
  });

  it('[Trigger] adds 1 DON!! from the DON!! deck, set active', () => {
    const g = triggerGame(ID, { costArea: { active: 2, rested: 0 }, donDeck: 8 });
    acceptTrigger(g);
    if (g.legal().some((a) => a.type === 'pick')) g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });
});
