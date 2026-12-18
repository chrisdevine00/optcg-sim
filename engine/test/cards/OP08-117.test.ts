/** OP08-117 Burn Blade. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, hand, none, pick, play, trash } from './helpers.ts';
import { ids, mk, triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-117';
const lifeOf = (g: ReturnType<typeof mk>) => g.zone('p1', 'life').map((c) => c.card);

describe('OP08-117 Burn Blade', () => {
  it('[Main]: trash the top Life card: K.O. up to 1 opponent Character with cost 7 or less', () => {
    const g = mk({ hand: [ID], life: [V.c1, V.c2] }, { characters: [V.c7, V.c6] });
    play(g, ID);
    accept(g);
    expect(lifeOf(g)).toEqual([V.c2]);
    expect(trash(g, 'p1')).toContain(V.c1); // face up, not damage
    pick(g, [g.find('p2', 'characters', V.c7)]); // boundary: cost 7
    expect(ids(g, 'p2', 'characters')).toEqual([V.c6]);
  });

  it('the cost may be declined: nothing is trashed or K.O.\'d', () => {
    const g = mk({ hand: [ID], life: [V.c1, V.c2] }, { characters: [V.c7] });
    play(g, ID);
    decline(g);
    expect(lifeOf(g)).toEqual([V.c1, V.c2]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7]);
  });

  it('"up to 1": the Life card stays lost when nobody is chosen; with 0 Life it cannot be paid', () => {
    const g = mk({ hand: [ID], life: [V.c1] }, { characters: [V.c7] });
    play(g, ID);
    accept(g);
    none(g);
    expect(lifeOf(g)).toEqual([]);
    const h = mk({ hand: [ID], life: [] }, { characters: [V.c7] });
    play(h, ID);
    if (dec(h)?.kind === 'optional') {
      expect(h.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(h);
    }
    expect(ids(h, 'p2', 'characters')).toEqual([V.c7]);
  });

  it('[Trigger]: add the top Life card to your hand: add up to 1 card from your hand to the top of Life', () => {
    const g = triggerGame(ID, { hand: [V.c3], life: [ID, V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1').sort()).toEqual([V.c1, V.c3].sort());
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(lifeOf(g)).toEqual([V.c3, V.c2]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('[Trigger]: "up to 1" may add nothing back (the Life card stays in the hand)', () => {
    const g = triggerGame(ID, { hand: [], life: [ID, V.c1, V.c2] });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(lifeOf(g)).toEqual([V.c2]);
  });
});
