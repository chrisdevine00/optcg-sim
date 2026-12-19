/** EB01-053 Gastino. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, option, pick, play, V } from './helpers.ts';
import { canPick, cardsIn, mk, RED_LEADER } from './helpers-eb01g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'EB01-053';

describe('EB01-053 Gastino', () => {
  it('[On Play] places an opposing Character (cost 3 or less) at the top of their Life, face-up', () => {
    const g = mk(
      { leader: RED_LEADER, hand: [ID] },
      { characters: [V.c3, V.c4], life: [V.c1, V.c2] },
    );
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'top');
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c4]);
    expect(g.life('p2')).toBe(3);
    expect(g.zone('p2', 'life')[0]!.card).toBe(V.c3);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
  });

  it('or at the bottom of their Life', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c3], life: [V.c1, V.c2] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'bottom');
    const life = g.zone('p2', 'life');
    expect(life[life.length - 1]!.card).toBe(V.c3);
    expect(life[life.length - 1]!.faceUp).toBe(true);
  });

  it('"up to 1": may be left; only opposing Characters are targets', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], characters: [V.c1] }, { characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c3]);
    expectDecision(g, 'main', 'p1');
  });

  it('[Trigger] gives up to a total of 2 opposing Leader or Character cards -3000 power', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    const atk = g.find('p2', 'characters', V.c7);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, atk)).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    pick(g, [g.leader('p2'), atk]);
    expect(g.power(g.leader('p2'))).toBe(2000);
    expect(g.power(atk)).toBe(6000);
  });

  it('[Trigger] "up to": one card is enough', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(6000);
  });
});
