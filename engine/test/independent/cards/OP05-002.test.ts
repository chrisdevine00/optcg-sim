/**
 * OP05-002 Belo Betty (Leader, Red/Yellow, 5000, 4 Life, Revolutionary Army).
 *
 * Card text: "[Activate:Main][Once Per Turn] You may trash 1 [Revolutionary Army] type card from
 * your hand: Up to 3 of your [Revolutionary Army] type Characters or Characters with a [Trigger]
 * gain +3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { abilities, activate, canActivate, choose, chooseNone, choices } from './kit.ts';
import { mg, SC, VAN, sorted, endTurn } from './helpers-op05-ind-g1.ts';
import { payWith } from './kit.ts';

function game(m: Record<string, unknown> = {}) {
  return mg(SC.betty, { hand: [SC.hack, VAN.marco], ...m });
}
const betty = (g: ReturnType<typeof game>) => g.leader('p1');

describe('OP05-002 Belo Betty (Leader): [Activate:Main] trash an RA card: up to 3 RA / [Trigger] Characters +3000', () => {
  it('trashing an RA card gives an RA Character +3000 this turn', () => {
    const g = game({ characters: [SC.hack, SC.hack] });
    const target = g.find('p1', 'characters', SC.hack, 0);
    activate(g, betty(g));
    payWith(g, [g.find('p1', 'hand', SC.hack)]);
    choose(g, [target]);
    expect(g.power(target)).toBe(8000);
    expect(g.power(g.find('p1', 'characters', SC.hack, 1))).toBe(5000);
  });

  it('the cost is the RA card: it goes to the trash, the other hand card stays', () => {
    const g = game({ characters: [SC.hack] });
    activate(g, betty(g));
    payWith(g, [g.find('p1', 'hand', SC.hack)]);
    chooseNone(g);
    expect(sorted(g, 'p1', 'trash')).toEqual([SC.hack]);
    expect(sorted(g, 'p1', 'hand')).toEqual([VAN.marco]);
  });

  it('a Character with a [Trigger] gains +3000 even when it is not Revolutionary Army', () => {
    const g = game({ characters: [SC.speed] });
    const speed = g.find('p1', 'characters', SC.speed);
    expect(g.power(speed)).toBe(3000);
    activate(g, betty(g));
    payWith(g, [g.find('p1', 'hand', SC.hack)]);
    choose(g, [speed]);
    expect(g.power(speed)).toBe(6000);
  });

  it('only RA Characters and Characters with a [Trigger] are offered (not a plain Character, not the Leader)', () => {
    const g = game({ characters: [SC.hack, SC.speed, VAN.sai] });
    activate(g, betty(g));
    payWith(g, [g.find('p1', 'hand', SC.hack)]);
    expect(choices(g).sort()).toEqual(
      [g.find('p1', 'characters', SC.hack), g.find('p1', 'characters', SC.speed)].sort(),
    );
  });

  it('"up to 3": with 4 eligible Characters, at most 3 can be chosen', () => {
    const g = game({ characters: [SC.hack, SC.hack, SC.hack, SC.hack] });
    activate(g, betty(g));
    payWith(g, [g.find('p1', 'hand', SC.hack)]);
    const four = [0, 1, 2, 3].map((n) => g.find('p1', 'characters', SC.hack, n));
    const three = [...four].sort().slice(0, 3);
    for (const c of three) g.act({ type: 'pick', choice: c });
    // The 4th card cannot be picked: the pick is at its maximum.
    expect(choices(g)).not.toContain([...four].sort()[3]);
    const boosted = four.filter((c) => g.power(c) === 8000);
    expect(boosted.length).toBe(3);
  });

  it('the opponent’s RA Character is never offered', () => {
    const g = mg(SC.betty, { hand: [SC.hack], characters: [SC.hack] }, { characters: [SC.hack] });
    activate(g, betty(g));
    payWith(g, [g.find('p1', 'hand', SC.hack)]);
    expect(choices(g)).toEqual([g.find('p1', 'characters', SC.hack)]);
  });

  it('the cost must be an RA card: with only a non-RA card in hand the cost cannot be paid', () => {
    const g = mg(SC.betty, { hand: [VAN.marco], characters: [SC.hack] });
    const offered = abilities(g, betty(g)).length > 0;
    if (offered) {
      activate(g, betty(g));
      // Whatever the encoding, Marco is not a legal cost and nothing is boosted.
      expect(choices(g)).not.toContain(g.find('p1', 'hand', VAN.marco));
    }
    expect(g.power(g.find('p1', 'characters', SC.hack))).toBe(5000);
    expect(sorted(g, 'p1', 'hand')).toEqual([VAN.marco]);
  });

  it('the cost pick offers only RA cards when the hand has both kinds', () => {
    const g = game({ characters: [SC.hack] });
    activate(g, betty(g));
    expect(choices(g)).toEqual([g.find('p1', 'hand', SC.hack)]);
  });

  it('[Once Per Turn]: a second activation is not offered', () => {
    const g = mg(SC.betty, { hand: [SC.hack, SC.hack], characters: [SC.hack] });
    activate(g, betty(g));
    payWith(g, [g.find('p1', 'hand', SC.hack, 0)]);
    choose(g, [g.find('p1', 'characters', SC.hack)]);
    expect(canActivate(g, betty(g))).toBe(false);
  });

  it('"during this turn": the +3000 is gone on the opponent’s turn', () => {
    const g = game({ characters: [SC.hack] });
    const c = g.find('p1', 'characters', SC.hack);
    activate(g, betty(g));
    payWith(g, [g.find('p1', 'hand', SC.hack)]);
    choose(g, [c]);
    expect(g.power(c)).toBe(8000);
    endTurn(g);
    expect(g.power(c)).toBe(5000);
  });
});
