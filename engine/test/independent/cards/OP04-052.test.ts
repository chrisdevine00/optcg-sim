/**
 * OP04-052 Black Maria (Blue Character, cost 3, 3000, Counter +1000, {Animal Kingdom Pirates}).
 * "[Activate:Main] (2) (You may rest the specified number of DON!! cards in your cost area.) You may
 * rest this Character: Draw 1 card."   "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  activate,
  canActivate,
  charIds,
  decision,
  deckIds,
  donOf,
  fillN,
  handIds,
  LD,
  lifeIds,
  mine,
  payDon,
  SC,
  theirs,
  toCounterStep,
  toDamage,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-052';
const deck = [SC.c5, ...fillN(SC.g1, 14)];
const go = (me: object = { card: ME }, active = 5) =>
  mine({ characters: [me as never], deck, costArea: { active, rested: 0 } }, {}, LD.akpBlue);

function use(g: ReturnType<typeof go>) {
  activate(g, g.find('p1', 'characters', ME));
  payDon(g, 2);
}

describe('OP04-052 Black Maria', () => {
  it('[Activate:Main] happy path: rests 2 DON!! and herself, draws 1 card', () => {
    const g = go();
    use(g);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
    expect(donOf(g, 'p1').active).toBe(3);
    expect(donOf(g, 'p1').rested).toBe(2);
  });

  it('draws exactly 1 card', () => {
    const g = go();
    use(g);
    expect(deckIds(g)).toHaveLength(14);
  });

  it('with only 1 active DON!! the (2) cost cannot be paid: no activation', () => {
    const g = go({ card: ME }, 1);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('with exactly 2 active DON!! it can be activated', () => {
    const g = go({ card: ME }, 2);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('a rested Black Maria cannot activate (she must rest herself)', () => {
    const g = go({ card: ME, rested: true });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('she can activate the turn she was played', () => {
    const g = go({ card: ME, playedThisTurn: true });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('once per rest: after activating she cannot activate again this turn', () => {
    const g = go();
    use(g);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('[Trigger] Play this card: activating it from Life puts her on the field', () => {
    const g = theirs({ life: [ME, SC.g1, SC.g1], deck }, {}, LD.akpBlue);
    toCounterStep(g);
    toDamage(g);
    act(g, { type: 'trigger', activate: true });
    expect(charIds(g)).toEqual([ME]);
    expect(lifeIds(g)).toHaveLength(2);
    expect(handIds(g)).toEqual([]);
  });

  it('[Trigger] not activated: she goes to hand instead', () => {
    const g = theirs({ life: [ME, SC.g1, SC.g1], deck }, {}, LD.akpBlue);
    toCounterStep(g);
    toDamage(g);
    act(g, { type: 'trigger', activate: false });
    expect(charIds(g)).toEqual([]);
    expect(handIds(g)).toEqual([ME]);
  });

  it('abilities: only one [Activate:Main] is offered on her', () => {
    const g = go();
    expect(abilities(g, g.find('p1', 'characters', ME))).toHaveLength(1);
    expect(decision(g)?.kind).toBe('main');
  });
});
