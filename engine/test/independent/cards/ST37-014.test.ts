/**
 * ST37-014 Eyelashes (Blue Character, cost 1, 1000, Counter +1000, {Animal}/{Alabasta}).
 * "If you only have {Alabasta} type Characters, this Character gains [Blocker]."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import { AL, act, at, blockWith, chars, LD, pos, VN } from './helpers-st37-38.ts';

const E = 'ST37-014';

const canBlock = (g: ReturnType<typeof pos>) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', E));

function theyAttack(g: ReturnType<typeof pos>) {
  act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
}

describe('ST37-014 Eyelashes', () => {
  it('alone on the field (itself is {Alabasta}): has [Blocker] and can block', () => {
    const g = pos({ characters: [E] }, { characters: [VN.c1] }, 'p2');
    expect(g.card(at(g, 'p1', 'characters', E)).keywords).toContain('Blocker');
    theyAttack(g);
    expect(canBlock(g)).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', E));
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('with other {Alabasta} Characters only: still [Blocker]', () => {
    const g = pos({ characters: [E, AL.c2, AL.c1] }, { characters: [VN.c1] }, 'p2');
    theyAttack(g);
    expect(canBlock(g)).toBe(true);
  });

  it('with one non-{Alabasta} Character: no [Blocker]', () => {
    const g = pos({ characters: [E, AL.c2, VN.c3] }, { characters: [VN.c1] }, 'p2');
    expect(g.card(at(g, 'p1', 'characters', E)).keywords).not.toContain('Blocker');
    theyAttack(g);
    expect(canBlock(g)).toBe(false);
  });

  it("the opponent's non-{Alabasta} Characters do not matter", () => {
    const g = pos({ characters: [E] }, { characters: [VN.c1, VN.c4] }, 'p2');
    theyAttack(g);
    expect(canBlock(g)).toBe(true);
  });

  it('is rechecked live: [Blocker] returns when the last non-{Alabasta} Character leaves', () => {
    const g = pos(
      { characters: [E, VN.c3] },
      { leader: LD.kaido, hand: ['OP09-077'], characters: [VN.c1] },
      'p2',
    );
    expect(g.card(at(g, 'p1', 'characters', E)).keywords).not.toContain('Blocker');
    lightning(g, at(g, 'p1', 'characters', VN.c3));
    expect(chars(g, 'p1')).toEqual([E]);
    expect(g.card(at(g, 'p1', 'characters', E)).keywords).toContain('Blocker');
  });
});
