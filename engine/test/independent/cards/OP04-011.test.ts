/**
 * OP04-011 Nami (Character, Red, cost 2, 3000, Counter +1000, {Alabasta}/{Straw Hat Crew}).
 * "[When Attacking] Reveal 1 card from the top of your deck. If the revealed card is a Character
 * card with 6000 power or more, this Character gains +3000 power during this turn. Then, place the
 * revealed card at the bottom of your deck."
 * Q&A (QA-OP04): the reveal cannot be skipped (No).
 * Scenery tops: OP01-018 Hajrudin (6000), OP02-006 Kingdew (7000), OP01-023 Marco (5000),
 * OP03-016 Flame Emperor (Event, no power).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  attack,
  deckOf,
  endBattleP1,
  kind,
  myTurn,
  SC,
  side,
  trash,
} from './helpers-op04-ind-g1.ts';

const NAMI = 'OP04-011';
const EVENT = 'OP03-016';

function game(deck: string[], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, { characters: [NAMI], deck, ...p1 }),
    side(SC.croc, SC.mohji),
  );
  attack(g, g.find('p1', 'characters', NAMI), g.leader('p2'));
  return g;
}
const nami = (g: ReturnType<typeof game>) => g.find('p1', 'characters', NAMI);

describe('OP04-011 Nami: [When Attacking] reveal the top card; a Character with 6000+ gives +3000', () => {
  it('happy path: a 7000-power Character on top gives +3000 and goes to the bottom', () => {
    const g = game([SC.c5, SC.c1, SC.c2, SC.c3]);
    expect(g.power(nami(g))).toBe(6000);
    expect(deckOf(g, 'p1')).toEqual([SC.c1, SC.c2, SC.c3, SC.c5]);
    expect(kind(g)).toBe('block');
  });

  it('boundary: exactly 6000 power counts', () => {
    const g = game([SC.c4, SC.c1, SC.c2]);
    expect(g.power(nami(g))).toBe(6000);
  });

  it('a 5000-power Character does not give the bonus and stays on top (owner 2026-12-21, QA-EB01 Q12: "Then" follows the failed "if")', () => {
    const g = game([SC.c3, SC.c1, SC.c2]);
    expect(g.power(nami(g))).toBe(3000);
    expect(deckOf(g, 'p1')).toEqual([SC.c3, SC.c1, SC.c2]);
  });

  it('a non-Character (Event) on top gives no bonus and stays on top', () => {
    const g = game([EVENT, SC.c1, SC.c2]);
    expect(g.power(nami(g))).toBe(3000);
    expect(deckOf(g, 'p1')).toEqual([EVENT, SC.c1, SC.c2]);
  });

  it('the revealed card is placed at the bottom, never trashed or added to hand', () => {
    const g = game([SC.c5, SC.c1, SC.c2]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('Q&A: the reveal cannot be skipped: no choice is offered and the top card is moved', () => {
    const g = game([SC.c5, SC.c1, SC.c2]);
    expect(kind(g)).toBe('block'); // no "may" question before the Block Step
    expect(deckOf(g, 'p1')[0]).toBe(SC.c1);
  });

  it('the bonus lasts this turn only', () => {
    const g = game([SC.c5, SC.c1, SC.c2]);
    expect(g.power(nami(g))).toBe(6000);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    expect(g.power(nami(g))).toBe(3000);
  });

  it('the bonus is in force in the battle: 6000 beats an opposing 6000 Leader-attack check (K.O. of a rested 6000 Character)', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { characters: [NAMI], deck: [SC.c5, SC.c1, SC.c2] }),
      side(SC.croc, SC.mohji, { characters: [{ card: SC.c4, rested: true } as never] }),
    );
    attack(g, g.find('p1', 'characters', NAMI), g.find('p2', 'characters', SC.c4));
    endBattleP1(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('it triggers on each attack: two attacks reveal two cards', () => {
    const g = myTurn(
      side(SC.luffy, SC.c1, { characters: [NAMI, NAMI], deck: [SC.c5, SC.c4, SC.c1, SC.c2] }),
      side(SC.croc, SC.mohji),
    );
    attack(g, g.find('p1', 'characters', NAMI, 0), g.leader('p2'));
    endBattleP1(g);
    attack(g, g.find('p1', 'characters', NAMI, 1), g.leader('p2'));
    expect(g.power(g.find('p1', 'characters', NAMI, 0))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', NAMI, 1))).toBe(6000);
    expect(deckOf(g, 'p1')).toEqual([SC.c1, SC.c2, SC.c5, SC.c4]);
  });
});
