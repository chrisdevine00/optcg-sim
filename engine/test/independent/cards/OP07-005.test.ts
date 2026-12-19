/**
 * OP07-005 Carina (Character, Red, cost 3, 0 power, Counter +1000, FILM / Grantesoro).
 *
 * Card text (cards/data):
 *   "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 *    target of the attack.) [On Play] Give up to 1 of your opponent's Characters −2000 power during
 *    this turn."
 *
 * Rules relied on: CR 10-1-4-1 [Blocker]; "up to 1" may be none (CR 8-4-4-1); "during this turn"
 * ends in the End Phase (RL-09); a Character with 0 power is not K.O.'d by itself.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, endTurn, noDefence, passCounter } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  LEAD,
  playCard,
  RED,
  SC,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-005';

function setup() {
  return game(
    { hand: [ME], costArea: { active: 3, rested: 0 }, characters: [SC.c1p3] },
    { characters: [SC.c3p5, { card: SC.c2p4, rested: true }] },
  );
}

describe('OP07-005 Carina: [On Play] up to 1 opposing Character −2000', () => {
  it('happy path: the chosen Character loses 2000 power', () => {
    const g = setup();
    playCard(g, ME);
    const marco = g.find('p2', 'characters', SC.c3p5);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(3000);
    expect(g.power(g.find('p2', 'characters', SC.c2p4))).toBe(4000);
  });

  it('only the opponent’s Characters are offered', () => {
    const g = setup();
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c3p5, SC.c2p4].sort());
  });

  it('"up to 1": choosing none changes nothing', () => {
    const g = setup();
    playCard(g, ME);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', SC.c3p5))).toBe(5000);
    expect(kind(g)).toBe('main');
  });

  it('the reduction matters in battle: rested Sai (4000) at 2000 is K.O.’d by a 3000 attacker', () => {
    const g = setup();
    playCard(g, ME);
    const sai = g.find('p2', 'characters', SC.c2p4);
    choose(g, [sai]);
    attack(g, g.find('p1', 'characters', SC.c1p3), sai);
    noDefence(g);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([SC.c2p4]);
  });

  it('"during this turn": the opponent’s Character is back to full power next turn', () => {
    const g = setup();
    playCard(g, ME);
    const marco = g.find('p2', 'characters', SC.c3p5);
    choose(g, [marco]);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });

  it('with no opposing Characters the [On Play] resolves without a target', () => {
    const g = game({ hand: [ME], costArea: { active: 3, rested: 0 } });
    playCard(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    expect(kind(g)).toBe('main');
  });

  it('a Character with 0 power stays on the field (no K.O. from the reduction itself)', () => {
    const g = game(
      { hand: [ME], costArea: { active: 3, rested: 0 } },
      { characters: ['OP07-003'] },
    );
    playCard(g, ME);
    choose(g, [g.find('p2', 'characters', 'OP07-003')]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});

describe('OP07-005 Carina: [Blocker]', () => {
  it('CR 10-1-4-1: on the opponent’s turn Carina can block an attack on the Leader', () => {
    const g = theirTurn(side(LEAD.shanks, RED, { characters: [ME] }), side(LEAD.luffy, RED));
    const carina = g.find('p1', 'characters', ME);
    expect(g.card(carina).keywords).toContain('Blocker');
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([carina]);
    act(g, { type: 'block', blocker: carina });
    passCounter(g);
    expect(g.life('p1')).toBe(4);
    // Carina has 0 power, so the 5000 attacker K.O.'s her; the Leader takes no damage.
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });

  it('a rested Carina cannot block', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { characters: [{ card: ME, rested: true }] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});
