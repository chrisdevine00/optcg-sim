/**
 * OP07-051 Boa Hancock (Character, Blue, cost 6, 8000, Kuja Pirates / Seven Warlords).
 *
 * Card text (cards/data):
 *   "[On Play] Up to 1 of your opponent's Characters other than [Monkey.D.Luffy] cannot attack until
 *    the end of your opponent's next turn. Then, place up to 1 Character with a cost of 1 or less at
 *    the bottom of the owner's deck."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  myTurn,
  RED,
  settleYes,
  sortedIds,
  VAN,
} from './kit.ts';
import { endTurn, LEAD, side } from './helpers-op07-ind-g1.ts';

const HANCOCK = 'OP07-051';
const MONKEY_LUFFY = 'ST08-011'; // Black, cost 3, 5000, named Monkey.D.Luffy, no text

function game(opp: Parameters<typeof side>[2] = {}, mine: Parameters<typeof side>[2] = {}) {
  return myTurn(
    side(LEAD.crocodile, BLUE, { hand: [HANCOCK], costArea: { active: 6, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED, { characters: [VAN.marco, VAN.komachiyo], ...opp }),
  );
}

const canAttackWith = (g: ReturnType<typeof game>, id: string) =>
  g.legal().some((a) => a.type === 'attack' && a.attacker === id);

describe('OP07-051 Boa Hancock: [On Play] 1 opposing non-Luffy Character cannot attack; then bottom-deck a Character with cost ≤ 1', () => {
  it('happy path: Marco cannot attack on the opponent’s next turn; Komachiyo (cost 1) goes to the bottom of their deck', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    play(g, g.find('p1', 'hand', HANCOCK));
    choose(g, [marco]);
    choose(g, [g.find('p2', 'characters', VAN.komachiyo)]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.marco]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(VAN.komachiyo);
    expect(count(g, 'p2', 'deck')).toBe(16);
    endTurn(g);
    expect(canAttackWith(g, marco)).toBe(false);
  });

  it('"other than [Monkey.D.Luffy]": a Character named Monkey.D.Luffy is not offered for the attack ban', () => {
    const g = game({ characters: [MONKEY_LUFFY, VAN.marco] });
    play(g, g.find('p1', 'hand', HANCOCK));
    expect(choiceCards(g)).toEqual([VAN.marco]);
  });

  it('the attack ban lasts only until the end of the opponent’s next turn', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    play(g, g.find('p1', 'hand', HANCOCK));
    choose(g, [marco]);
    settleYes(g, 'p1');
    endTurn(g);
    expect(canAttackWith(g, marco)).toBe(false);
    endTurn(g);
    endTurn(g);
    expect(canAttackWith(g, marco)).toBe(true);
  });

  it('bottom-deck cost limit: a cost 3 Character (Marco) is not offered, a cost 1 one is', () => {
    const g = game();
    play(g, g.find('p1', 'hand', HANCOCK));
    chooseNone(g);
    expect(choiceCards(g)).toEqual([VAN.komachiyo]);
  });

  it('the bottom-deck step may take MY OWN Character with cost 1 or less (to my own deck)', () => {
    const g = game({}, { characters: [VAN.mohji] });
    play(g, g.find('p1', 'hand', HANCOCK));
    chooseNone(g);
    expect(choiceCards(g).sort()).toEqual([VAN.komachiyo, VAN.mohji].sort());
    choose(g, [g.find('p1', 'characters', VAN.mohji)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(VAN.mohji);
  });

  it('"up to 1": choosing nobody for the attack ban still lets me bottom-deck', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    play(g, g.find('p1', 'hand', HANCOCK));
    chooseNone(g);
    choose(g, [g.find('p2', 'characters', VAN.komachiyo)]);
    endTurn(g);
    expect(canAttackWith(g, marco)).toBe(true);
    // 16 after the bottom-deck, 15 after their draw for the turn.
    expect(count(g, 'p2', 'deck')).toBe(15);
  });

  it('with only a cost 3 [Monkey.D.Luffy] opposing, neither step has a target: nothing is asked, nothing moves', () => {
    const g = game({ characters: [MONKEY_LUFFY] });
    play(g, g.find('p1', 'hand', HANCOCK));
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p2', 'characters')).toEqual([MONKEY_LUFFY]);
    expect(count(g, 'p2', 'deck')).toBe(15);
  });

  it('only 1 Character is banned even when several qualify', () => {
    const g = game({ characters: [VAN.marco, VAN.sai] });
    const marco = g.find('p2', 'characters', VAN.marco);
    const sai = g.find('p2', 'characters', VAN.sai);
    play(g, g.find('p1', 'hand', HANCOCK));
    choose(g, [marco]);
    settleYes(g, 'p1');
    endTurn(g);
    expect(canAttackWith(g, marco)).toBe(false);
    expect(canAttackWith(g, sai)).toBe(true);
  });

  it('Hancock enters play with 8000 power', () => {
    const g = game();
    play(g, g.find('p1', 'hand', HANCOCK));
    settleYes(g, 'p1');
    expect(g.power(g.find('p1', 'characters', HANCOCK))).toBe(8000);
  });
});
