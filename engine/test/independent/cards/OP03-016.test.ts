/**
 * OP03-016 Flame Emperor (Event, Red, cost 7, {Whitebeard Pirates}).
 * "[Main] If your Leader is [Portgas.D.Ace], K.O. up to 1 of your opponent's Characters with 8000
 * power or less, and your Leader gains [Double Attack] and +3000 power during this turn. (This card
 * deals 2 damage.)"
 * "[Trigger] K.O. up to 1 of your opponent's Characters with 6000 power or less."
 * Q&A: choosing not to K.O. a Character still lets the Leader gain [Double Attack] and +3000.
 * Scenery (opponent): OP01-023 Marco (5000), OP02-006 Kingdew (7000), OP02-007 Thatch (8000),
 * OP02-020 LittleOars Jr. (9000), OP01-018 Hajrudin (6000).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  choose,
  chooseNone,
  choices,
  kind,
  myTurn,
  play,
  SC,
  side,
  swing,
  theirTurn,
  trash,
} from './helpers-op03-ind-g1.ts';

const FLAME = 'OP03-016';
const ACE = 'OP03-001';
const ACE_OTHER = 'OP16-001'; // another Leader named Portgas.D.Ace
const THATCH = SC.c6; // 8000
const LITTLE = SC.c7; // 9000

function game(leader: string, p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(leader, SC.c1, { hand: [FLAME], costArea: { active: 7, rested: 0 } }),
    side(SC.croc, SC.mohji, { characters: [SC.c3, THATCH, LITTLE], ...p2 }),
  );
  play(g, g.find('p1', 'hand', FLAME));
  return g;
}

describe('OP03-016 Flame Emperor: [Main] with Leader Ace: K.O. a Character 8000 or less; Leader gets Double Attack and +3000; [Trigger] K.O. 6000 or less', () => {
  it('happy path: K.O.s an 8000-power Character (inclusive) and the Leader gets +3000', () => {
    const g = game(ACE);
    choose(g, [g.find('p2', 'characters', THATCH)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).not.toContain(THATCH);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('a 9000-power Character is not offered', () => {
    const g = game(ACE);
    const names = choices(g).map((i) => g.card(i).card);
    expect(names).toContain(THATCH);
    expect(names).toContain(SC.c3);
    expect(names).not.toContain(LITTLE);
    chooseNone(g);
  });

  it('Q&A: choosing no Character still gives the Leader +3000 and [Double Attack]', () => {
    const g = game(ACE);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('[Double Attack]: the Leader’s unblocked attack deals 2 damage', () => {
    const g = game(ACE);
    chooseNone(g);
    swing(g, g.leader('p1'), g.leader('p2'));
    expect(g.life('p2')).toBe(2);
  });

  it('only one Character is K.O.’d', () => {
    const g = game(ACE);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('cost 7 is paid and the Event goes to the trash', () => {
    const g = game(ACE);
    chooseNone(g);
    expect(trash(g, 'p1')).toEqual([FLAME]);
  });

  it('another Leader named Portgas.D.Ace also counts as "your Leader is [Portgas.D.Ace]"', () => {
    const g = game(ACE_OTHER);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', THATCH)]);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('with a different Leader the condition fails: nothing is K.O.’d and the Leader gets nothing', () => {
    const g = game(SC.luffy);
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with a different Leader no [Double Attack] either: an unblocked attack deals 1 damage', () => {
    const g = game(SC.luffy);
    swing(g, g.leader('p1'), g.leader('p2'));
    expect(g.life('p2')).toBe(3);
  });

  it('[Trigger]: K.O. a Character with 6000 power or less (7000 is not offered)', () => {
    const g = theirTurn(
      side(SC.luffy, SC.c1, { life: [FLAME, SC.c1, SC.c1, SC.c1] }),
      side(SC.croc, SC.mohji, { characters: [SC.c4, SC.c5, SC.c4] }),
    );
    const atk = g.find('p2', 'characters', SC.c4, 0);
    act(g, { type: 'attack', attacker: atk, target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    const names = choices(g).map((i) => g.card(i).card);
    expect(names).toContain(SC.c4);
    expect(names).not.toContain(SC.c5);
    choose(g, [atk]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([SC.c4, SC.c5].sort());
  });
});
