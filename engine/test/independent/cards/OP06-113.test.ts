/**
 * OP06-113 Raki (Yellow Character, cost 1, 1000, Counter +1000, {Sky Island}/{Shandian Warrior}).
 * Text: "If you have a [Shandian Warrior] type Character other than [Raki], this Character gains [Blocker]."
 * Genbo OP06-105 is the other {Shandian Warrior} Character (cost 3, 5000, vanilla).
 */
import { describe, expect, it } from 'vitest';
import { act, attack } from '../helpers.ts';
import { C, theirs, blockers, kind, zone } from './helpers-op06-ind-g4.ts';

const RAKI = 'OP06-113';

function hit(p1: Parameters<typeof theirs>[0], p2: Parameters<typeof theirs>[1] = {}) {
  const g = theirs(p1, { characters: [C.c3], ...p2 });
  attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
  return g;
}

describe('OP06-113 Raki: [Blocker] while you have another {Shandian Warrior} Character', () => {
  it('with Genbo ({Shandian Warrior}) on the field Raki can block', () => {
    const g = hit({ characters: [RAKI, C.genbo] });
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toContain(g.find('p1', 'characters', RAKI));
    expect(g.card(g.find('p1', 'characters', RAKI)).keywords).toContain('Blocker');
  });

  it('alone it cannot block (no [Blocker])', () => {
    const g = hit({ characters: [RAKI] });
    expect(blockers(g)).not.toContain(g.find('p1', 'characters', RAKI));
    expect(g.card(g.find('p1', 'characters', RAKI)).keywords).not.toContain('Blocker');
  });

  it('a Character of another type does not count', () => {
    const g = hit({ characters: [RAKI, C.holly, C.c3] }); // Holly is {Sky Island} but not {Shandian Warrior}
    expect(blockers(g)).not.toContain(g.find('p1', 'characters', RAKI));
  });

  it('a second [Raki] does not count ("other than [Raki]")', () => {
    const g = hit({ characters: [RAKI, RAKI] });
    expect(blockers(g)).toEqual([]);
  });

  it('the opponent\'s {Shandian Warrior} Character does not count ("you have")', () => {
    const g = hit({ characters: [RAKI] }, { characters: [C.c3, C.genbo] });
    expect(blockers(g)).not.toContain(g.find('p1', 'characters', RAKI));
  });

  it('blocking works: Raki takes the attack and our Life is unchanged', () => {
    const g = hit({ characters: [RAKI, C.genbo] });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', RAKI) });
    expect(g.life('p1')).toBe(4);
    expect(g.card(g.find('p1', 'characters', RAKI)).rested).toBe(true);
  });

  it('Genbo itself does not gain [Blocker] from Raki', () => {
    const g = hit({ characters: [RAKI, C.genbo] });
    expect(blockers(g)).not.toContain(g.find('p1', 'characters', C.genbo));
  });

  it('when the other {Shandian Warrior} leaves the field Raki loses [Blocker]', () => {
    const g = theirs(
      { characters: [RAKI, { card: C.genbo, rested: true }] },
      { characters: [C.c6] },
    );
    // K.O. Genbo in battle with a stronger attacker, then check Raki
    attack(g, g.find('p2', 'characters', C.c6), g.find('p1', 'characters', C.genbo));
    act(g, { type: 'block', blocker: null });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(zone(g, 'p1', 'characters')).toEqual([RAKI]);
    expect(g.card(g.find('p1', 'characters', RAKI)).keywords).not.toContain('Blocker');
  });
});
