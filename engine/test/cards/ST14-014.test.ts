/** ST14-014 Gum-Gum Giant Rifle. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, pick, V } from './helpers.ts';
import { C8, canPick, counterGame, damageGame, LEADER } from './helpers-st1214g2.ts';
import { BLUE } from './helpers.ts';
import { cards } from '../fixtures/index.ts';

const ID = 'ST14-014';

describe('ST14-014 Gum-Gum Giant Rifle', () => {
  it('data: the override fixes the name and the {Straw Hat Crew} type', () => {
    const c = cards()(ID)!;
    expect(c.name).toBe('Gum-Gum Giant Rifle');
    expect(c.types).toEqual(['Straw Hat Crew']);
    expect(c.verified).toBe(true);
  });

  it('[Counter]: with a Character with a cost of 8 or more, a Leader or Character gains +3000 power during this battle', () => {
    const g = counterGame(ID, { leader: LEADER, characters: [C8] });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('[Counter]: a Character may receive the bonus too', () => {
    const g = counterGame(ID, { leader: LEADER, characters: [C8] });
    pick(g, [g.find('p1', 'characters', C8)]);
    expect(g.power(g.find('p1', 'characters', C8))).toBe(13000);
  });

  it('[Counter]: without a Character with a cost of 8 or more nothing happens', () => {
    const g = counterGame(ID, { leader: LEADER, characters: [V.c7] });
    expect(dec(g)?.kind).not.toBe('choose');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: adds up to 1 Character with a cost of 2 or less from the trash to the hand', () => {
    const g = damageGame(ID, { leader: LEADER, trash: [V.c3, V.c2, V.c1, BLUE] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', V.c3))).toBe(false);
    pick(g, [g.find('p1', 'trash', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });
});
