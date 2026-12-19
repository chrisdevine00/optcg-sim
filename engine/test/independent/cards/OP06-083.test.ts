/**
 * OP06-083 Oars (Character, Black, cost 4, 7000, {Giant}/{Thriller Bark Pirates}).
 *
 * Card text: "This Character cannot attack.
 * [Activate: Main] You may K.O. 1 of your [Thriller Bark Pirates] type Characters: This Character's
 * effect is negated during this turn."
 *
 * Rules: the K.O. is a cost (optional, all or nothing); negating the effect removes "cannot attack"
 * for this turn only. Q&A (OP06-083): negation does not reset power boosts it received from other
 * cards or DON!!.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canAttack,
  canActivate,
  chars,
  choiceCards,
  drive,
  endTurn,
  kind,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-083';
const LOLA = 'OP06-094'; // {Thriller Bark Pirates}, cost 4, 6000
const MORIA2 = 'OP02-054'; // {Thriller Bark Pirates}, cost 4, 6000

function game(
  mine: (string | { card: string; don?: number })[],
  extra: Record<string, unknown> = {},
  active = 10,
) {
  return start({
    p1: { characters: mine, ...extra },
    p2: { characters: [V.c1] },
    mineDon: { active, rested: 0 },
  });
}

describe('OP06-083 Oars: cannot attack; [Activate: Main] K.O. one of my TBP Characters: negate this effect this turn', () => {
  it('it cannot attack by default (no legal attack, Leader or Character target)', () => {
    const g = game([ID, LOLA]);
    expect(canAttack(g, g.find('p1', 'characters', ID), g.leader('p2'))).toBe(false);
    expect(canAttack(g, g.find('p1', 'characters', ID), g.find('p2', 'characters', V.c1))).toBe(
      false,
    );
  });

  it('control: the other TBP Character can attack', () => {
    const g = game([ID, LOLA]);
    expect(canAttack(g, g.find('p1', 'characters', LOLA), g.leader('p2'))).toBe(true);
  });

  it('after K.O.-ing another TBP Character as the cost, Oars can attack this turn', () => {
    const g = game([ID, LOLA]);
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { cost: [LOLA], targets: [LOLA] });
    expect(trash(g)).toEqual([LOLA]);
    expect(canAttack(g, g.find('p1', 'characters', ID), g.leader('p2'))).toBe(true);
  });

  it('the cost K.O. only offers my Thriller Bark Pirates Characters (not a non-TBP Character)', () => {
    const g = game([ID, LOLA, V.c1]);
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { stopCost: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).not.toContain(V.c1);
    expect(choiceCards(g)).toContain(LOLA);
  });

  it('the negation lasts "during this turn" only: on my next turn Oars cannot attack again', () => {
    const g = game([ID, LOLA]);
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { cost: [LOLA], targets: [LOLA] });
    endTurn(g);
    endTurn(g);
    expect(canAttack(g, g.find('p1', 'characters', ID), g.leader('p2'))).toBe(false);
  });

  it('Q&A: negating does not reset power boosts: a DON!! given to Oars still counts (7000 + 1000)', () => {
    const g = game([{ card: ID, don: 1 }, LOLA], {}, 9);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(8000);
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { cost: [LOLA], targets: [LOLA] });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(8000);
  });

  it('once negated this turn, its own [Activate: Main] is negated too: it cannot be used a second time', () => {
    const g = game([ID, LOLA, MORIA2]);
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { cost: [LOLA], targets: [LOLA] });
    expect(canActivate(g, g.find('p1', 'characters', ID))).toBe(false);
    expect(chars(g)).toEqual([ID, MORIA2].sort());
  });

  it('the K.O. cost sends the Character to the trash and leaves Oars on the field', () => {
    const g = game([ID, LOLA]);
    activate(g, g.find('p1', 'characters', ID));
    drive(g, { cost: [LOLA], targets: [LOLA] });
    expect(chars(g)).toEqual([ID]);
  });
});
