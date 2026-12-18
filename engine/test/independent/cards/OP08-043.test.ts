/**
 * OP08-043 Edward.Newgate (Character, Blue, cost 10, 12000, Special, The Four Emperors / Whitebeard Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] If your Leader's type includes "Whitebeard Pirates" and you have 2 or less Life cards,
 *    select all of your opponent's Characters on their field. Until the end of your opponent's next
 *    turn, none of the selected Characters can attack unless your opponent trashes 2 cards from their
 *    hand whenever they attack."
 *
 * Official Q&A (qa_op08): Q9 a Character with [Rush] played after the [On Play] attacks without
 * trashing (the selected set is fixed when the effect resolves). Q10 with 3 or more Life when the
 * [On Play] resolved, Life falling to 2 later does not make the restriction apply.
 *
 * Scenery: ST13-002 Portgas.D.Ace (Whitebeard Pirates, [Activate: Main] only, 4 Life printed),
 * ST22-001 Ace & Newgate (Four Emperors / Whitebeard Pirates, [Activate: Main] only), ST01-001 Luffy
 * (Red, no type match), OP01-012 Sai (Red, 4000), OP01-023 Marco (Red, 5000), ST21-014 Luffy (cost 5,
 * [Rush]). The opponent's hand size is read after the turn change because the Draw Phase adds a card.
 */
import { describe, expect, it } from 'vitest';
import { queries, type PlayerSpec } from '@optcg/engine';
import { attack, canAttack, endTurn, noDefence, play } from '../helpers.ts';
import {
  BLUE,
  choose,
  kind,
  LEAD,
  myTurn,
  RED,
  side,
  VAN,
  canAttackAny,
  choices,
  canFinish,
  chooseNone,
} from './kit.ts';

const NEWGATE = 'OP08-043';
const WB = 'ST13-002';
const WB_MULTI = 'ST22-001';
const RUSH_LUFFY = 'ST21-014';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}, leader: string = WB) {
  const g = myTurn(
    side(leader, BLUE, {
      hand: [NEWGATE],
      life: [BLUE, BLUE],
      costArea: { active: 10, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, {
      characters: [VAN.hajrudin, VAN.marco],
      hand: [RED, RED, VAN.komachiyo, VAN.komachiyo],
      costArea: { active: 5, rested: 0 },
      ...p2,
    }),
  );
  play(g, g.find('p1', 'hand', NEWGATE));
  return g;
}

const hand = (g: ReturnType<typeof game>, p: 'p1' | 'p2') => g.zone(p, 'hand').length;
const trash = (g: ReturnType<typeof game>, p: 'p1' | 'p2') => g.zone(p, 'trash').length;

describe('OP08-043 Edward.Newgate: [On Play] attack tax on all opponent Characters', () => {
  it('Leader type includes Whitebeard Pirates and 2 Life: an opponent Character attacking must trash 2 cards from hand, chosen by the opponent', () => {
    const g = game();
    expect(g.power(g.find('p1', 'characters', NEWGATE))).toBe(12000);
    endTurn(g);
    const before = hand(g, 'p2');
    const sai = g.find('p2', 'characters', VAN.hajrudin);
    attack(g, sai, g.find('p1', 'leader', WB));
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    // the opponent chooses which two (every hand card is a candidate)
    expect(new Set(choices(g).map((i) => g.card(i).card))).toEqual(new Set([RED, VAN.komachiyo]));
    const picks = g
      .zone('p2', 'hand')
      .filter((c) => c.card === VAN.komachiyo)
      .map((c) => c.instance);
    choose(g, picks);
    expect(hand(g, 'p2')).toBe(before - 2);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VAN.komachiyo, VAN.komachiyo]);
    noDefence(g);
    expect(g.zone('p1', 'life')).toHaveLength(1); // the attack went ahead and hit the Leader
  });

  it('"whenever they attack": each attack costs 2 cards, for every selected Character', () => {
    const g = game({}, { hand: [RED, RED, RED, RED] });
    endTurn(g);
    const before = hand(g, 'p2');
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'leader', WB));
    choose(
      g,
      g
        .zone('p2', 'hand')
        .slice(0, 2)
        .map((c) => c.instance),
    );
    noDefence(g);
    expect(hand(g, 'p2')).toBe(before - 2);
    attack(g, g.find('p2', 'characters', VAN.marco), g.find('p1', 'leader', WB));
    expect(kind(g)).toBe('choose'); // second Character pays too: "all" Characters were selected
    choose(
      g,
      g
        .zone('p2', 'hand')
        .slice(0, 2)
        .map((c) => c.instance),
    );
    noDefence(g);
    expect(hand(g, 'p2')).toBe(before - 4);
    expect(trash(g, 'p2')).toBe(4);
  });

  it('"unless ... trashes 2": with fewer than 2 cards in hand the Character cannot attack', () => {
    const g = game({}, { hand: [] });
    endTurn(g);
    expect(hand(g, 'p2')).toBe(1); // the Draw Phase card
    const sai = g.find('p2', 'characters', VAN.hajrudin);
    expect(canAttackAny(g, sai)).toBe(false);
    expect(canAttack(g, sai, g.find('p1', 'leader', WB))).toBe(false);
  });

  it('with exactly 2 cards in hand the Character can attack and the hand empties', () => {
    const g = game({}, { hand: [RED] });
    endTurn(g);
    expect(hand(g, 'p2')).toBe(2);
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'leader', WB));
    choose(
      g,
      g.zone('p2', 'hand').map((c) => c.instance),
    );
    expect(hand(g, 'p2')).toBe(0);
    expect(trash(g, 'p2')).toBe(2);
  });

  it("the opponent's Leader is not a Character: it attacks without trashing", () => {
    const g = game();
    endTurn(g);
    const before = hand(g, 'p2');
    const leader = g.find('p2', 'leader', LEAD.luffy);
    attack(g, leader, g.find('p1', 'leader', WB));
    expect(kind(g)).not.toBe('choose');
    noDefence(g);
    expect(hand(g, 'p2')).toBe(before);
    expect(trash(g, 'p2')).toBe(0);
  });

  it('your own Characters are not selected: one attacks the same turn with no cost', () => {
    const g = myTurn(
      side(WB, BLUE, {
        hand: [NEWGATE],
        life: [BLUE, BLUE],
        characters: [VAN.weevil],
        costArea: { active: 10, rested: 0 },
      }),
      side(LEAD.luffy, RED, { hand: [RED, RED] }),
    );
    play(g, g.find('p1', 'hand', NEWGATE));
    const before = hand(g, 'p1');
    attack(g, g.find('p1', 'characters', VAN.weevil), g.find('p2', 'leader', LEAD.luffy));
    expect(kind(g)).not.toBe('choose');
    noDefence(g);
    expect(hand(g, 'p1')).toBe(before);
  });

  it('1 Life (2 or less) still counts', () => {
    const g = game({ life: [BLUE] });
    endTurn(g);
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'leader', WB));
    expect(kind(g)).toBe('choose');
  });

  it('a Leader with several types, one of them Whitebeard Pirates ("includes"), qualifies', () => {
    const g = game({}, {}, WB_MULTI);
    endTurn(g);
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'leader', WB_MULTI));
    expect(kind(g)).toBe('choose');
  });

  it('Leader without the Whitebeard Pirates type: no restriction even with 2 Life', () => {
    const g = game({}, {}, LEAD.crocodile);
    endTurn(g);
    const before = hand(g, 'p2');
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'leader', LEAD.crocodile));
    expect(kind(g)).not.toBe('choose');
    noDefence(g);
    expect(hand(g, 'p2')).toBe(before);
  });

  it('3 Life: no restriction (Q10), and Life falling to 2 later does not start it', () => {
    const g = game({ life: [BLUE, BLUE, BLUE] });
    endTurn(g);
    const before = hand(g, 'p2');
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'leader', WB));
    expect(kind(g)).not.toBe('choose');
    noDefence(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    attack(g, g.find('p2', 'characters', VAN.marco), g.find('p1', 'leader', WB));
    expect(kind(g)).not.toBe('choose');
    noDefence(g);
    expect(hand(g, 'p2')).toBe(before);
    expect(trash(g, 'p2')).toBe(0);
  });

  it('Q9: a Character with [Rush] played after the [On Play] attacks without trashing', () => {
    const g = game({}, { hand: [RUSH_LUFFY, RED, RED] });
    endTurn(g);
    const luffy = g.find('p2', 'hand', RUSH_LUFFY);
    play(g, luffy);
    if (canFinish(g)) chooseNone(g); // Luffy's own [On Play] (give DON!!): not under test
    const before = hand(g, 'p2');

    attack(g, g.find('p2', 'characters', RUSH_LUFFY), g.find('p1', 'leader', WB));
    // Luffy's own [When Attacking] (give DON!!) may be pending: it is not the Newgate cost
    expect(queries.decision(g.state)?.prompt ?? '').not.toMatch(/trash 2/i);
    if (canFinish(g)) chooseNone(g);
    expect(trash(g, 'p2')).toBe(0);
    noDefence(g);
    expect(hand(g, 'p2')).toBe(before);
    // while a Character on the field before the [On Play] still pays
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'leader', WB));
    expect(kind(g)).toBe('choose');
  });

  it('"until the end of your opponent\'s next turn": the restriction is gone on the opponent\'s following turn', () => {
    const g = game();
    endTurn(g); // p2 turn 4
    endTurn(g); // p1 turn 5
    endTurn(g); // p2 turn 6
    const before = hand(g, 'p2');
    attack(g, g.find('p2', 'characters', VAN.hajrudin), g.find('p1', 'leader', WB));
    expect(kind(g)).not.toBe('choose');
    noDefence(g);
    expect(hand(g, 'p2')).toBe(before);
  });
});
