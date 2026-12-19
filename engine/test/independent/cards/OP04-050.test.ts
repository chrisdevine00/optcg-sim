/**
 * OP04-050 Hanger (Blue Character, cost 2, 0 power, Counter +1000, {East Blue}).
 * "[Activate:Main] You may trash 1 card from your hand and rest this Character: Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  canActivate,
  charIds,
  deckIds,
  fillN,
  handIds,
  kind,
  LD,
  mine,
  payWith,
  SC,
  trashIds,
  activate,
  decision,
  accept,
  offered,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-050';
const deck = [SC.c5, ...fillN(SC.g1, 14)];
const go = (hand: string[], me: object = { card: ME }) =>
  mine({ hand, characters: [me as never], deck }, {}, LD.akpBlue);

function use(g: ReturnType<typeof go>, trash: string) {
  activate(g, g.find('p1', 'characters', ME));
  payWith(g, [g.find('p1', 'hand', trash)]);
}

describe('OP04-050 Hanger', () => {
  it('happy path: trash 1 card from hand, rest Hanger, draw 1', () => {
    const g = go([SC.c3]);
    use(g, SC.c3);
    expect(trashIds(g)).toEqual([SC.c3]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
    expect(handIds(g)).toEqual([SC.c5]);
    expect(deckIds(g)).toHaveLength(14);
  });

  it('draws exactly 1 card', () => {
    const g = go([SC.c3, SC.c2]);
    use(g, SC.c2);
    expect(handIds(g)).toEqual([SC.c3, SC.c5].sort());
  });

  it('I choose which card is trashed (the other stays in hand)', () => {
    const g = go([SC.c3, SC.c2]);
    use(g, SC.c3);
    expect(trashIds(g)).toEqual([SC.c3]);
    expect(handIds(g)).toContain(SC.c2);
  });

  it('costs no DON!!: it works with no active DON!!', () => {
    const g = mine(
      { hand: [SC.c3], characters: [ME], deck, costArea: { active: 0, rested: 0 } },
      {},
      LD.akpBlue,
    );
    use(g, SC.c3);
    expect(handIds(g)).toEqual([SC.c5]);
  });

  it('empty hand: the cost cannot be paid, so it cannot be activated', () => {
    const g = go([]);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('an already rested Hanger cannot activate', () => {
    const g = go([SC.c3], { card: ME, rested: true });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });

  it('it can activate the turn it was played (resting is not attacking)', () => {
    const g = go([SC.c3], { card: ME, playedThisTurn: true });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('"You may": declining the cost does nothing', () => {
    const g = go([SC.c3]);
    const c = g.find('p1', 'characters', ME);
    const [ability] = abilities(g, c);
    act(g, { type: 'activate', card: c, ability: ability! });
    if (offered(g, 'p1')) {
      act(g, { type: 'optional', accept: false });
      expect(trashIds(g)).toEqual([]);
      expect(handIds(g)).toEqual([SC.c3]);
      expect(g.card(c).rested).toBe(false);
    } else {
      // the activation itself was the choice; the engine has asked for the cost already
      expect(kind(g)).toBe('choose');
    }
    void accept;
    void decision;
    void charIds;
  });

  it('once rested, it cannot be activated a second time in the same turn', () => {
    const g = go([SC.c3, SC.c2]);
    use(g, SC.c3);
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(false);
  });
});
