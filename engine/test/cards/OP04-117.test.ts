/** OP04-117 Heavenly Fire. */
import { describe, expect, it } from 'vitest';
import { hand, none, option, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-117';
const main = () => {
  const g = mk({ hand: [ID] }, { characters: [V.c3, V.c4] });
  play(g, ID);
  return g;
};

describe('OP04-117 Heavenly Fire', () => {
  it('[Main]: adds an opposing cost 3 or less Character to the top of their Life face-up', () => {
    const g = main();
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'top');
    expect(g.zone('p2', 'life')[0]!.card).toBe(V.c3);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
  });

  it('the bottom may be chosen; "up to 1" may be empty', () => {
    const g = main();
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'bottom');
    const life = g.zone('p2', 'life');
    expect(life[life.length - 1]!.card).toBe(V.c3);
    const h = main();
    none(h);
    expect(h.zone('p2', 'life')).toHaveLength(3);
  });

  it('[Trigger]: adds 1 Life card to your hand, then up to 1 card from your hand to the top of your Life', () => {
    const g = trigGame(ID, { hand: [V.c5] });
    g.act({ type: 'trigger', activate: true });
    // the one remaining Life card went to the hand; put the old hand card onto the Life
    expect(hand(g, 'p1')).toHaveLength(2);
    pick(g, [g.find('p1', 'hand', V.c5)]);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c5);
    expect(g.life('p1')).toBe(1);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('[Trigger]: with no Life card left the cost cannot be paid', () => {
    const g = trigGame(ID, { hand: [V.c5], life: [ID] });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
  });
});
