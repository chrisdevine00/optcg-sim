/** OP06-077 Black Bug. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, PLAIN_PURPLE } from './helpers.ts';
import { canPick, dn, mk, V } from './helpers-op06g3.ts';
import { damageGame } from './helpers-hancock-rosi.ts';

const ID = 'OP06-077';
const start = (mine: number, theirs: number) =>
  mk({ hand: [ID], costArea: dn(mine) }, { costArea: dn(theirs), characters: [V.c3, V.c5, V.c6] });
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP06-077 Black Bug', () => {
  it("[Main] with no more DON!! than the opponent: places up to 1 Character with a cost of 5 or less at the bottom of its owner's deck", () => {
    const g = start(5, 5);
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(oppChars(g)).toEqual([V.c3, V.c6]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c5);
  });

  it('only opposing Characters can be chosen', () => {
    const g = mk(
      { hand: [ID], characters: [V.c2], costArea: dn(5) },
      { costArea: dn(5), characters: [V.c3] },
    );
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
  });

  it('with more DON!! than the opponent nothing happens (the Event is spent)', () => {
    const g = start(6, 5);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(oppChars(g)).toEqual([V.c3, V.c5, V.c6]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start(4, 5);
    play(g, ID);
    none(g);
    expect(oppChars(g)).toHaveLength(3);
  });

  it('[Trigger]: places up to 1 Character with a cost of 4 or less, with no DON!! condition', () => {
    const g = damageGame(
      ID,
      { leader: PLAIN_PURPLE, costArea: dn(9) },
      { costArea: dn(2), characters: [V.c4, V.c5] },
    );
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c4);
  });
});
