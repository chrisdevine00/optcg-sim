/**
 * OP05-119 Monkey.D.Luffy (Character, Purple, cost 10, 12000, Straw Hat Crew / The Four Emperors).
 *
 * Card text: "[On Play] DON!! −10: Place all of your Characters except this Character at the bottom
 * of your deck in any order. Then, take an extra turn after this one. [Activate:Main][Once Per
 * Turn] (1): Add up to 1 DON!! card from your DON!! deck and set it as active."
 *
 * No official Q&A names this card, so the tests follow the text and the turn rules: an extra turn is
 * a whole turn of its own (Refresh, Draw, DON!!, Main, End), taken by the same player right after
 * this one; the opponent takes no turn in between; "during this turn" effects end with the first
 * turn; once-per-turn limits reset.
 */
import { describe, expect, it } from 'vitest';
import { queries, type PlayerSpec } from '@optcg/engine';
import { act, attack, endTurn, noDefence, play } from '../helpers.ts';
import { myTurn, side, abilities, canAttackAny, settleYes, LEAD, count } from './kit.ts';
import {
  C,
  cardsIn,
  donOf,
  kindOf,
  many,
  no,
  orderFirst,
  rested,
  resultOf,
  turnOf,
  yes,
} from './helpers-op05-ind-g5.ts';

const LUFFY = 'OP05-119';

/** p1's turn 3: Luffy in hand, 10 active DON!!. Filler deck of 15, Life 4. */
function lg(
  m: Partial<PlayerSpec> = {},
  o: Partial<PlayerSpec> = {},
  mLeader: string = C.luffyLeader,
) {
  return myTurn(
    side(mLeader, C.red, { hand: [LUFFY], costArea: { active: 10, rested: 0 }, ...m }),
    side(LEAD.crocodile, C.blue, o),
  );
}
/** Play Luffy and say yes to the DON!! −10 (the cost is DON!! only, so nothing else is asked). */
function playAndPay(g: ReturnType<typeof lg>) {
  play(g, g.find('p1', 'hand', LUFFY));
  expect(kindOf(g)).toBe('optional');
  yes(g);
}
/** Play Luffy, pay, answer any order decision, and stop at the next Main decision. */
function takeExtra(g: ReturnType<typeof lg>) {
  playAndPay(g);
  orderFirst(g);
  expect(kindOf(g)).toBe('main');
}

describe('OP05-119 Luffy: [On Play] DON!! −10 and the Characters go to the bottom of the deck', () => {
  it('DON!! −10 returns all ten DON!! to the DON!! deck', () => {
    const g = lg();
    takeExtra(g);
    expect(donOf(g, 'p1')).toEqual({ deck: 10, active: 0, rested: 0, given: 0 });
  });

  it('every other Character of mine goes to the bottom of my deck; Luffy stays', () => {
    const g = lg({ characters: [C.c3, C.c2] });
    takeExtra(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([LUFFY]);
    const deck = cardsIn(g, 'p1', 'deck');
    expect(deck.length).toBe(17);
    expect(deck.slice(0, 15)).toEqual(many(C.red, 15));
    expect(deck.slice(15).sort()).toEqual([C.c2, C.c3].sort());
  });

  it('"in any order": the player picks the order, both orders can be reached', () => {
    const tails = new Set<string>();
    for (const first of [0, 1]) {
      const g = lg({ characters: [C.c3, C.c2] });
      playAndPay(g);
      expect(kindOf(g)).toBe('order');
      const orders = g.legal().filter((a) => a.type === 'order');
      expect(orders.length).toBe(2);
      g.act(orders[first]!);
      orderFirst(g);
      tails.add(cardsIn(g, 'p1', 'deck').slice(15).join(','));
    }
    expect(tails.size).toBe(2);
  });

  it('with no other Character, nothing is placed and the extra turn is still taken', () => {
    const g = lg();
    playAndPay(g);
    expect(kindOf(g)).not.toBe('order');
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 4, activePlayer: 'p1', extra: true });
    expect(cardsIn(g, 'p1', 'deck').length).toBe(14); // 15, minus the extra turn's draw
  });

  it('only my Characters are placed: the opponent’s Characters, my Stage and my hand are untouched', () => {
    const g = lg(
      { characters: [C.c3], stage: 'OP05-040', hand: [LUFFY, C.c1] },
      { characters: [C.c4, C.c5], stage: 'OP05-040' },
    );
    takeExtra(g);
    expect(cardsIn(g, 'p2', 'characters').sort()).toEqual([C.c4, C.c5].sort());
    expect(cardsIn(g, 'p2', 'stage')).toEqual(['OP05-040']);
    expect(cardsIn(g, 'p1', 'stage')).toEqual(['OP05-040']);
    // the extra turn's draw is the only change to the hand
    expect(cardsIn(g, 'p1', 'hand')).toContain(C.c1);
  });

  it('"you may" pay: declining the DON!! −10 does nothing, no placement, no extra turn, the DON!! stay', () => {
    const g = lg({ characters: [C.c3] });
    play(g, g.find('p1', 'hand', LUFFY));
    expect(kindOf(g)).toBe('optional');
    no(g);
    expect(sortedChars(g)).toEqual([C.c3, LUFFY].sort());
    expect(donOf(g, 'p1')).toEqual({ deck: 0, active: 0, rested: 10, given: 0 });
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 4, activePlayer: 'p2' });
    expect(turnOf(g).extra).toBeUndefined();
  });

  it('the opponent’s Life, hand and field do not change when I take the extra turn', () => {
    const g = lg({}, { characters: [C.c4], hand: [C.c1] });
    takeExtra(g);
    expect(g.life('p2')).toBe(4);
    expect(cardsIn(g, 'p2', 'hand')).toEqual([C.c1]);
  });
});

function sortedChars(g: ReturnType<typeof lg>) {
  return cardsIn(g, 'p1', 'characters').sort();
}

describe('OP05-119 Luffy: the extra turn', () => {
  it('the turn after this one is mine again, marked as an extra turn; then the opponent plays turn 5', () => {
    const g = lg();
    takeExtra(g);
    expect(turnOf(g)).toMatchObject({ number: 3, activePlayer: 'p1' });
    expect(turnOf(g).extra).toBeUndefined();
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 4, activePlayer: 'p1', phase: 'main', extra: true });
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 5, activePlayer: 'p2', phase: 'main' });
    expect(turnOf(g).extra).toBeUndefined();
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 6, activePlayer: 'p1' });
    expect(turnOf(g).extra).toBeUndefined();
  });

  it('only one extra turn per Luffy: after it ends the game goes on as normal (p1, p1, p2, p1, p2)', () => {
    const g = lg();
    takeExtra(g);
    const players: string[] = [turnOf(g).activePlayer];
    for (let i = 0; i < 4; i++) {
      endTurn(g);
      players.push(turnOf(g).activePlayer);
    }
    expect(players).toEqual(['p1', 'p1', 'p2', 'p1', 'p2']);
  });

  it('the opponent gets no Refresh, Draw or DON!! phase between the two turns', () => {
    const g = lg({}, { hand: [C.c1], costArea: { active: 0, rested: 3 } });
    takeExtra(g);
    endTurn(g);
    expect(cardsIn(g, 'p2', 'hand')).toEqual([C.c1]);
    expect(donOf(g, 'p2')).toEqual({ deck: 7, active: 0, rested: 3, given: 0 });
    expect(cardsIn(g, 'p2', 'deck').length).toBe(15);
  });

  it('Refresh Phase: my rested Leader is active again in the extra turn', () => {
    const g = lg();
    attack(g, g.leader('p1'), g.leader('p2'));
    noDefence(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    takeExtra(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('Draw Phase: I draw 1 card at the start of the extra turn (no first-turn skip)', () => {
    const g = lg();
    takeExtra(g);
    expect(cardsIn(g, 'p1', 'hand')).toEqual([]);
    endTurn(g);
    expect(cardsIn(g, 'p1', 'hand')).toEqual([C.red]);
    expect(cardsIn(g, 'p1', 'deck').length).toBe(14);
  });

  it('DON!! Phase: I add 2 DON!! from the DON!! deck, active, at the start of the extra turn', () => {
    const g = lg();
    takeExtra(g);
    endTurn(g);
    expect(donOf(g, 'p1')).toEqual({ deck: 8, active: 2, rested: 0, given: 0 });
  });

  it('Luffy can attack in the extra turn: it was not played this turn', () => {
    const g = lg({}, { characters: [rested(C.c3)] });
    takeExtra(g);
    const luffy = g.find('p1', 'characters', LUFFY);
    expect(canAttackAny(g, luffy)).toBe(false); // played this turn, no [Rush]
    endTurn(g);
    expect(canAttackAny(g, luffy)).toBe(true);
    attack(g, luffy, g.leader('p2'));
    expect(g.power(luffy)).toBe(12000);
  });

  it('in the extra turn I can play Characters from my hand again (Main Phase is a full phase)', () => {
    const g = lg({ hand: [LUFFY, C.c1] });
    takeExtra(g);
    endTurn(g);
    const komachiyo = g.find('p1', 'hand', C.c1);
    play(g, komachiyo);
    expect(cardsIn(g, 'p1', 'characters').sort()).toEqual([C.c1, LUFFY].sort());
  });

  it('"during this turn" effects end with the first turn (Outlook III’s −2000 on an opposing Character is gone in the extra turn)', () => {
    // OP07-003 Outlook III: [Activate: Main] You may trash this Character: give up to 2 of the opponent's Characters −2000 power during this turn.
    const g = lg({ characters: ['OP07-003'] }, { characters: [C.c5] });
    const outlook = g.find('p1', 'characters', 'OP07-003');
    const target = g.find('p2', 'characters', C.c5);
    act(g, { type: 'activate', card: outlook, ability: abilities(g, outlook)[0]! });
    settleYes(g, 'p1');
    expect(g.power(target)).toBe(5000);
    takeExtra(g);
    expect(g.power(target)).toBe(5000);
    endTurn(g); // extra turn
    expect(turnOf(g)).toMatchObject({ number: 4, activePlayer: 'p1', extra: true });
    expect(g.power(target)).toBe(7000);
  });

  it('"until the end of your opponent’s next turn" lasts through my extra turn and ends with the opponent’s turn 5', () => {
    // OP12-101 Jewelry Bonney: [Activate: Main] You may rest this Character: your Supernovas Leader gains +1000 power until the end of your opponent's next turn.
    const g = lg({ characters: ['OP12-101'] }, {}, 'ST02-001');
    const bonney = g.find('p1', 'characters', 'OP12-101');
    const leader = g.leader('p1');
    act(g, { type: 'activate', card: bonney, ability: abilities(g, bonney)[0]! });
    settleYes(g, 'p1');
    expect(g.power(leader)).toBe(6000);
    takeExtra(g); // Bonney goes to the deck, the Leader keeps the boost
    expect(g.power(leader)).toBe(6000);
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 4, extra: true });
    expect(g.power(leader)).toBe(6000);
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 5, activePlayer: 'p2' });
    expect(g.power(leader)).toBe(6000);
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 6, activePlayer: 'p1' });
    expect(g.power(leader)).toBe(5000);
  });
});

describe('OP05-119 Luffy: [Activate: Main] [Once Per Turn] (1): add 1 DON!! from the DON!! deck, active', () => {
  /** Luffy already on the field (played earlier), p1 with `active` active DON!!. */
  function onField(active: number, rest = 0) {
    return myTurn(
      side(C.luffyLeader, C.red, { characters: [LUFFY], costArea: { active, rested: rest } }),
      side(LEAD.crocodile, C.blue),
    );
  }

  it('pays 1 (rested) and adds 1 DON!! from the deck as active: one more DON!! on the field', () => {
    const g = onField(3);
    const before = donOf(g, 'p1');
    const luffy = g.find('p1', 'characters', LUFFY);
    const [ab] = abilities(g, luffy);
    act(g, { type: 'activate', card: luffy, ability: ab! });
    while (kindOf(g) === 'choose' && g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.rested).toBe(before.rested + 1);
    expect(after.active).toBe(before.active); // -1 paid, +1 added
  });

  it('once per turn: not offered a second time in the same turn', () => {
    const g = onField(3);
    const luffy = g.find('p1', 'characters', LUFFY);
    const [ab] = abilities(g, luffy);
    act(g, { type: 'activate', card: luffy, ability: ab! });
    while (kindOf(g) === 'choose' && g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(kindOf(g)).toBe('main');
    expect(abilities(g, luffy)).toEqual([]);
  });

  it('needs 1 active DON!! to pay: with none active it is not offered', () => {
    const g = onField(0, 4);
    expect(abilities(g, g.find('p1', 'characters', LUFFY))).toEqual([]);
  });

  it('the limit resets in the extra turn: usable again after Luffy’s own extra turn begins', () => {
    const g = onField(3);
    const luffy = g.find('p1', 'characters', LUFFY);
    const [ab] = abilities(g, luffy);
    act(g, { type: 'activate', card: luffy, ability: ab! });
    while (kindOf(g) === 'choose' && g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(abilities(g, luffy)).toEqual([]);
    endTurn(g);
    endTurn(g); // opponent's turn
    expect(abilities(g, luffy).length).toBe(1); // next own turn, DON!! active again
  });
});

describe('OP05-119 Luffy: [Activate: Main] in the extra turn', () => {
  it('Luffy played in turn 3 can use its [Activate: Main] in the extra turn (2 DON!! from the DON!! Phase, pay 1, add 1)', () => {
    const g = lg();
    takeExtra(g);
    const luffy = g.find('p1', 'characters', LUFFY);
    expect(abilities(g, luffy)).toEqual([]); // 0 active DON!! in turn 3
    endTurn(g);
    expect(donOf(g, 'p1')).toEqual({ deck: 8, active: 2, rested: 0, given: 0 });
    const [ab] = abilities(g, luffy);
    expect(ab).toBeDefined();
    act(g, { type: 'activate', card: luffy, ability: ab! });
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toEqual({ deck: 7, active: 2, rested: 1, given: 0 });
    expect(abilities(g, luffy)).toEqual([]); // once per turn
  });
});

describe('OP05-119 Luffy: a whole game with the extra turn', () => {
  it('Luffy in turn 3, then an extra turn in which the opponent (0 Life) is attacked and loses without ever playing turn 4', () => {
    const g = lg({}, { life: [] });
    takeExtra(g);
    expect(resultOf(g)).toBeNull();
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 4, activePlayer: 'p1', extra: true });
    const luffy = g.find('p1', 'characters', LUFFY);
    attack(g, luffy, g.leader('p2'));
    noDefence(g);
    expect(resultOf(g)).toMatchObject({ winner: 'p1' });
    expect(
      g.eventsOfType('TurnStarted').map((e) => (e as unknown as { player: string }).player),
    ).not.toContain('p2');
  });

  it('Luffy’s 12000 hits twice in two turns: the opponent loses 2 Life across the two turns, in a row', () => {
    const g = lg({ characters: [] }, { life: many(C.blue, 3) });
    attack(g, g.leader('p1'), g.leader('p2')); // turn 3: Leader hits, opp 3 -> 2
    noDefence(g);
    expect(g.life('p2')).toBe(2);
    takeExtra(g);
    endTurn(g);
    const luffy = g.find('p1', 'characters', LUFFY);
    attack(g, luffy, g.leader('p2')); // turn 4 (extra): Luffy hits, 2 -> 1
    noDefence(g);
    attack(g, g.leader('p1'), g.leader('p2')); // Leader is active again after Refresh
    noDefence(g);
    expect(g.life('p2')).toBe(0);
    expect(turnOf(g)).toMatchObject({ number: 4, activePlayer: 'p1' });
    expect(queries.turn(g.state).extra).toBe(true);
  });

  it('after the extra turn the opponent takes turn 5 with a normal start: Refresh, draw 1, 2 DON!!', () => {
    const g = lg({}, { hand: [C.c1], costArea: { active: 0, rested: 3 } });
    takeExtra(g);
    endTurn(g);
    endTurn(g);
    expect(turnOf(g)).toMatchObject({ number: 5, activePlayer: 'p2' });
    expect(count(g, 'p2', 'hand')).toBe(2);
    expect(donOf(g, 'p2').active).toBe(5);
  });
});
