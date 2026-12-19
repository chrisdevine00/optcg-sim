/**
 * OP04-047 Ice Oni (Blue Character, cost 8, 0 power, Counter +1000, {Animal Kingdom Pirates}/{Plague}).
 * "[Your Turn] At the end of a battle in which this Character battles your opponent's Character with
 * a cost of 5 or less, place the opponent's Character you battled with at the bottom of the owner's deck."
 *
 * Scenery (all vanilla, no text that fires here unless noted):
 *   OP01-006 Otama: cost 1, 0 power. OP01-023 Marco: cost 3, 5000. OP01-018 Hajrudin: cost 4, 6000.
 *   OP02-006 Kingdew: cost 5, 7000. OP02-007 Thatch: cost 6, 8000. OP09-072 Franky: cost 4, 5000, [Blocker].
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  blockWith,
  chars,
  deck,
  endBattle,
  PW,
  pos,
  VN,
} from './helpers-st37-38.ts';
import { attack } from './helpers-st37-38.ts';

const ICE = 'OP04-047';
const THATCH = VN.c6;
const KINGDEW = VN.c5;
const HAJRUDIN = VN.c4;
const MARCO = VN.c3;
const FRANKY = 'OP09-072';

/** p1 (Ice Oni, 0 power) attacks p2's rested `target`; no block, no counter. */
function iceAttacksRested(target: string, p2Extra: string[] = []) {
  const g = pos(
    { characters: [ICE] },
    {
      characters: [{ card: target, rested: true }, ...p2Extra],
      deck: ['ST05-007', 'OP02-060', 'OP01-010'],
    },
  );
  attack(g, at(g, 'p1', 'characters', ICE), at(g, 'p2', 'characters', target));
  endBattle(g);
  return g;
}

describe('OP04-047 Ice Oni', () => {
  it('places the battled cost 4 Character (6000, not K.O.d) at the bottom of its owner deck', () => {
    const g = iceAttacksRested(HAJRUDIN);
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2')).toEqual(['ST05-007', 'OP02-060', 'OP01-010', HAJRUDIN]);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
    expect(chars(g, 'p1')).toEqual([ICE]);
  });

  it('boundary: a Character with cost exactly 5 is placed at the bottom', () => {
    const g = iceAttacksRested(KINGDEW);
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2').at(-1)).toBe(KINGDEW);
    expect(deck(g, 'p2')).toHaveLength(4);
  });

  it('a Character with cost 6 is not placed: it stays on the field', () => {
    const g = iceAttacksRested(THATCH);
    expect(chars(g, 'p2')).toEqual([THATCH]);
    expect(deck(g, 'p2')).toHaveLength(3);
    expect(chars(g, 'p1')).toEqual([ICE]);
  });

  it('Q&A OP04-047: if this Character wins and K.O.s the Character, it is trashed, not placed', () => {
    // 0 power attacker vs 0 power defender: attacker power >= defender power, so the defender is K.O.d.
    const g = iceAttacksRested(PW.p0);
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([PW.p0]);
    expect(deck(g, 'p2')).toHaveLength(3);
    expect(deck(g, 'p2')).not.toContain(PW.p0);
  });

  it('only the battled Character is placed; the other opponent Characters stay', () => {
    const g = iceAttacksRested(MARCO, [THATCH]);
    expect(chars(g, 'p2')).toEqual([THATCH]);
    expect(deck(g, 'p2').at(-1)).toBe(MARCO);
  });

  it('is not optional: the battle ends and the game moves on to the Main Phase with no prompt', () => {
    const g = iceAttacksRested(MARCO);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('applies when the Character is a [Blocker] that blocked this Character (cost 4 Franky)', () => {
    const g = pos(
      { characters: [ICE] },
      { characters: [FRANKY], deck: ['ST05-007', 'OP02-060', 'OP01-010'] },
    );
    attack(g, at(g, 'p1', 'characters', ICE), g.leader('p2'));
    blockWith(g, at(g, 'p2', 'characters', FRANKY));
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g, 'p2').at(-1)).toBe(FRANKY);
    expect(g.life('p2')).toBe(3);
  });

  it('a battle against the Leader places nothing', () => {
    const g = pos({ characters: [ICE] }, { characters: [{ card: MARCO, rested: true }] });
    attack(g, at(g, 'p1', 'characters', ICE), g.leader('p2'));
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([MARCO]);
    expect(g.zone('p2', 'leader')).toHaveLength(1);
    expect(deck(g, 'p2')).toHaveLength(10);
  });

  it('[Your Turn] only: on the opponent turn the attacker it battles stays on the field', () => {
    const g = pos({ characters: [{ card: ICE, rested: true }] }, { characters: [MARCO] }, 'p2');
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', MARCO),
      target: at(g, 'p1', 'characters', ICE),
    });
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([MARCO]);
    expect(deck(g, 'p2')).toHaveLength(10);
    // Ice Oni (0 power) lost the battle: it is K.O.d into the trash, not placed in the deck.
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ICE]);
  });
});
