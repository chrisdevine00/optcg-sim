/**
 * OP04-014 Monkey.D.Luffy (Character, Red, cost 8, 9000, {Alabasta}/{Straw Hat Crew}).
 * "[Banish] (When this card deals damage, the target card is trashed without activating its
 * Trigger.)"
 * Scenery: OP01-104 Speed (Purple Character with "[Trigger] Play this card."), OP01-023 Marco (no
 * Banish) as the control attacker, ST01-003 Karoo as plain Life.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  board,
  decision,
  hand,
  kind,
  myTurn,
  SC,
  side,
  trash,
} from './helpers-op04-ind-g1.ts';

const LUFFY = 'OP04-014';
const SPEED = 'OP01-104';

function game(attacker: string, life: string[]) {
  const g = myTurn(
    side(SC.luffy, SC.c1, { characters: [attacker] }),
    side(SC.croc, SC.mohji, { life, hand: [SC.c1] }),
  );
  attack(g, g.find('p1', 'characters', attacker), g.leader('p2'));
  act(g, { type: 'block', blocker: null });
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP04-014 Luffy: [Banish] damage dealt trashes the Life card without its Trigger', () => {
  it('Luffy has the [Banish] keyword', () => {
    const g = myTurn(side(SC.luffy, SC.c1, { characters: [LUFFY] }), side(SC.croc, SC.mohji));
    expect(g.card(g.find('p1', 'characters', LUFFY)).keywords).toContain('Banish');
  });

  it('control: a Character without [Banish] hitting a Life card with a [Trigger] gives the defender a trigger decision', () => {
    const g = game(SC.c3, [SPEED, SC.c1, SC.c1]);
    expect(kind(g)).toBe('trigger');
  });

  it('happy path: Luffy’s hit trashes the Life card instead of adding it to the hand', () => {
    const g = game(LUFFY, [SC.c2, SC.c1, SC.c1]);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(hand(g, 'p2')).toEqual([SC.c1]);
    expect(trash(g, 'p2')).toEqual([SC.c2]);
  });

  it('the Trigger does not activate: no trigger decision, Speed is trashed and not played', () => {
    const g = game(LUFFY, [SPEED, SC.c1, SC.c1]);
    expect(decision(g)?.kind).not.toBe('trigger');
    expect(trash(g, 'p2')).toEqual([SPEED]);
    expect(board(g, 'p2')).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('only 1 Life card is dealt with per hit (no Double Attack)', () => {
    const g = game(LUFFY, [SPEED, SC.c2, SC.c1]);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(trash(g, 'p2')).toHaveLength(1);
  });

  it('the defender’s hand is unchanged (the card is not taken into hand)', () => {
    const g = game(LUFFY, [SPEED, SC.c1, SC.c1]);
    expect(hand(g, 'p2')).toEqual([SC.c1]);
  });

  it('attacking a rested Character: it is simply K.O.’d (Banish is about damage to Life)', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { characters: [LUFFY] }),
      side(SC.croc, SC.mohji, { characters: [{ card: SC.c3, rested: true } as never] }),
    );
    attack(g, g.find('p1', 'characters', LUFFY), g.find('p2', 'characters', SC.c3));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(trash(g, 'p2')).toEqual([SC.c3]);
  });

  it('Luffy cannot attack on the turn it is played (no [Rush])', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { characters: [{ card: LUFFY, playedThisTurn: true } as never] }),
      side(SC.croc, SC.mohji),
    );
    const luffy = g.find('p1', 'characters', LUFFY);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === luffy)).toBe(false);
  });

  it('a Banish hit on the last Life card still leaves the game going until the next hit', () => {
    const g = game(LUFFY, [SPEED]);
    expect(g.zone('p2', 'life')).toHaveLength(0);
    expect(trash(g, 'p2')).toEqual([SPEED]);
    expect(kind(g)).toBe('main');
  });
});
