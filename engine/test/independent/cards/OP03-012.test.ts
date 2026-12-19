/**
 * OP03-012 Marshall.D.Teach (Character, Red, cost 4, 6000, no Counter, {Whitebeard Pirates}).
 * "[When Attacking] You may trash 1 of your red Characters with 4000 power or more: Draw 1 card.
 * Then, this Character gains +1000 power during this battle."
 * Q&A: the trashed Character's [On K.O.] does not activate; a Character whose base power is 3000
 * but is 4000 or more through DON!! can be trashed.
 * Scenery: OP01-023 Marco (red, 5000), P-015 Sunny-Kun (red, 3000), OP03-046 Genzo (blue, 4000),
 * OP03-013 Marco (red, 6000, has [On K.O.]). Teach himself is also a red Character with 6000.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  act,
  choose,
  chooseNone,
  choices,
  decline,
  hand,
  kind,
  myTurn,
  offered,
  SC,
  side,
  trash,
} from './helpers-op03-ind-g1.ts';

const TEACH = 'OP03-012';
const GENZO = 'OP03-046';
const MARCO6 = 'OP03-013';

function game(chars: unknown[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, {
      characters: [TEACH, ...(chars as never[])],
      deck: [SC.c4, SC.c1, SC.c1],
      ...p1,
    }),
    side(SC.croc, SC.mohji),
  );
  act(g, { type: 'attack', attacker: g.find('p1', 'characters', TEACH), target: g.leader('p2') });
  return g;
}

/** Say yes if asked, then pick `target` as the cost. */
function use(g: ReturnType<typeof game>, target: string) {
  if (offered(g, 'p1')) accept(g);
  choose(g, [g.find('p1', 'characters', target)]);
}

describe('OP03-012 Teach: [When Attacking] trash a red 4000+ Character: draw 1, then +1000 this battle', () => {
  it('happy path: trashing Marco (red, 5000) draws 1 and Teach gets +1000 during the battle', () => {
    const g = game([SC.c3]);
    use(g, SC.c3);
    expect(trash(g, 'p1')).toEqual([SC.c3]);
    expect(hand(g, 'p1')).toEqual([SC.c4]);
    expect(g.power(g.find('p1', 'characters', TEACH))).toBe(7000);
  });

  it('a red Character with less than 4000 power is not a legal cost', () => {
    const g = game([SC.c1]);
    expect(choices(g).map((i) => g.card(i).card)).not.toContain(SC.c1);
    if (kind(g) === 'choose') chooseNone(g);
    if (kind(g) === 'optional') decline(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('"4000 or more" is inclusive and a non-red Character with 4000 is not a legal cost', () => {
    const g = game([GENZO, SC.c2]); // Genzo is blue, Sai is red 4000
    if (offered(g, 'p1')) accept(g);
    const names = choices(g).map((i) => g.card(i).card);
    expect(names).toContain(SC.c2);
    expect(names).not.toContain(GENZO);
    choose(g, [g.find('p1', 'characters', SC.c2)]); // the cost pick is not optional once accepted
  });

  it('Q&A: a 3000-power Character that has 4000 through a given DON!! can be trashed', () => {
    const g = game([{ card: SC.c1, don: 1 }]); // Sunny-Kun 3000 +1000 = 4000
    use(g, SC.c1);
    expect(trash(g, 'p1')).toEqual([SC.c1]);
    expect(hand(g, 'p1')).toEqual([SC.c4]);
  });

  it('"you may": declining draws nothing and gives no power', () => {
    const g = game([SC.c3]);
    if (offered(g, 'p1')) decline(g);
    else chooseNone(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.power(g.find('p1', 'characters', TEACH))).toBe(6000);
  });

  it('Q&A: the trashed Character’s [On K.O.] does not activate (trashing is not a K.O.)', () => {
    const g = game([MARCO6], { hand: [SC.c1, 'OP12-017'] });
    use(g, MARCO6);
    expect(trash(g, 'p1')).toContain(MARCO6);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([TEACH]);
    expect(kind(g)).not.toBe('optional');
  });

  it('the +1000 lasts only this battle', () => {
    const g = game([SC.c3]);
    use(g, SC.c3);
    act(g, { type: 'block', blocker: null });
    expect(g.power(g.find('p1', 'characters', TEACH))).toBe(7000);
    act(g, { type: 'endCounter' });
    for (let i = 0; i < 4 && kind(g) === 'trigger'; i++)
      act(g, { type: 'trigger', activate: false });
    expect(g.power(g.find('p1', 'characters', TEACH))).toBe(6000);
  });

  it('only one Character is trashed and only one card drawn', () => {
    const g = game([SC.c3, SC.c4]);
    use(g, SC.c4);
    expect(trash(g, 'p1')).toHaveLength(1);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('with no other red Character with 4000 power or more, Teach himself can be the cost (the attack then ends)', () => {
    const g = game([]);
    if (offered(g, 'p1')) accept(g);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'characters', TEACH)]);
    expect(trash(g, 'p1')).toEqual([TEACH]);
    expect(hand(g, 'p1')).toEqual([SC.c4]);
  });
});
