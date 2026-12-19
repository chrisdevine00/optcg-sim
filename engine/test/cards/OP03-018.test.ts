/** OP03-018 Fire Fist. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, pick, play, V } from './helpers.ts';
import { canPick, damageGame, EVENT, gone, mk, opp } from './helpers-op03g2.ts';

const ID = 'OP03-018';

describe('OP03-018 Fire Fist', () => {
  it('[Main] trash 1 Event: K.O. up to 1 Character with 5000 power or less and a different one with 4000 or less', () => {
    const g = mk({ hand: [ID, EVENT, V.c1] }, { characters: [V.c3, V.c2, V.c4] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c3))).toBe(true);
    expect(canPick(g, opp(g, V.c4))).toBe(false); // 6000
    pick(g, [opp(g, V.c3)]);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c2))).toBe(true);
    pick(g, [opp(g, V.c2)]);
    expect(gone(g, V.c3)).toBe(true);
    expect(gone(g, V.c2)).toBe(true);
    expect(gone(g, V.c4)).toBe(false);
    expect(
      g
        .zone('p1', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([EVENT, ID].sort());
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([V.c1]);
  });

  it('the second K.O. is a different Character with 4000 power or less: a 5000 Character cannot be the second one', () => {
    const g = mk({ hand: [ID, EVENT] }, { characters: [V.c3, V.c3] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    pick(g, [opp(g, V.c3, 0)]);
    expect(dec(g)?.kind).toBe('main'); // the other 5000 Character is over the 4000 limit: nothing to ask
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('a lone 4000 Character can be the first pick but is not offered a second time', () => {
    const g = mk({ hand: [ID, EVENT] }, { characters: [V.c2] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    pick(g, [opp(g, V.c2)]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('"up to 1" twice: either pick may be left empty', () => {
    const g = mk({ hand: [ID, EVENT] }, { characters: [V.c3, V.c2] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    g.act({ type: 'done' });
    pick(g, [opp(g, V.c2)]);
    expect(gone(g, V.c2)).toBe(true);
    expect(gone(g, V.c3)).toBe(false);
  });

  it('the cost needs an Event in the hand (a Character is no cost) and may be declined', () => {
    const g = mk({ hand: [ID, V.c1] }, { characters: [V.c3] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('optional');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(gone(g, V.c3)).toBe(false);
    const h = mk({ hand: [ID, EVENT] }, { characters: [V.c3] });
    play(h, ID);
    decline(h);
    expect(gone(h, V.c3)).toBe(false);
    expect(h.zone('p1', 'hand').map((c) => c.card)).toEqual([EVENT]);
  });

  it('[Trigger]: K.O. up to 1 opponent Character with 5000 power or less', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c3, V.c4] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, opp(g, V.c4))).toBe(false);
    pick(g, [opp(g, V.c3)]);
    expect(gone(g, V.c3)).toBe(true);
    expect(dec(g)?.kind).not.toBe('choose');
  });
});
