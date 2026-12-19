/** OP08-114 S-Hawk. QA-OP08 Q24. */
import { describe, expect, it } from 'vitest';
import { endCounter, game, passBlock, PLAIN_BLUE, pick, V } from './helpers.ts';
import { ids, mk, RED_LEADER, triggerGame } from './helpers-op08g4.ts';

const ID = 'OP08-114';
const SLASH = 'OP02-055'; // Dracule Mihawk, <Slash>, 8000 power vanilla
const hawk = (don: number) => ({ card: ID, don, rested: true });

/** p2 attacks the rested S-Hawk with `attacker` (p1's Life vs p2's Life as given). */
function hit(attacker: string, don: number, p1Life: number, p2Life: number) {
  const g = game(
    {
      leader: RED_LEADER,
      characters: [hawk(don)],
      life: Array.from({ length: p1Life }, () => V.c1),
    },
    {
      leader: PLAIN_BLUE,
      characters: [attacker],
      life: Array.from({ length: p2Life }, () => V.c1),
    },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', attacker),
    target: g.find('p1', 'characters', ID),
  });
  passBlock(g);
  endCounter(g);
  return g;
}

describe('OP08-114 S-Hawk', () => {
  it("[DON!! x1]: with less Life than the opponent, it is not K.O.'d in battle by a <Slash> card", () => {
    const g = hit(SLASH, 1, 2, 3);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('only <Slash> cards: another attribute (V.c7, 9000) still K.O.s it', () => {
    const g = hit(V.c7, 1, 2, 3);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('with equal Life the protection is off', () => {
    const g = hit(SLASH, 1, 3, 3);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('without a DON!! card given the protection is off', () => {
    const g = hit(SLASH, 0, 2, 3);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('gains +2000 power under the same conditions (QA-OP08 Q24: in any battle)', () => {
    const on = mk(
      {
        leader: RED_LEADER,
        characters: [{ card: ID, don: 1 }],
        costArea: { active: 5, rested: 0 },
        life: [V.c1, V.c1],
      },
      { life: [V.c1, V.c1, V.c1] },
    );
    const off = mk(
      {
        leader: RED_LEADER,
        characters: [{ card: ID, don: 1 }],
        costArea: { active: 5, rested: 0 },
        life: [V.c1, V.c1],
      },
      { life: [V.c1, V.c1] },
    );
    expect(on.power(on.find('p1', 'characters', ID))).toBe(
      off.power(off.find('p1', 'characters', ID))! + 2000,
    );
  });

  it('[Trigger]: trash 1 card from hand: with 2 or less Life, play this card', () => {
    const g = triggerGame(ID, { hand: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('[Trigger]: with 3 or more Life left the card is not played', () => {
    const g = triggerGame(ID, { hand: [V.c2], life: [ID, V.c1, V.c1, V.c1] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });
});
