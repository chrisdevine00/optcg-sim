/** OP05-036 Monet ([Blocker]; [On Block] rest). */
import { describe, expect, it } from 'vitest';
import { dec, game, none, passBlock, pick, PLAIN_BLUE, V } from './helpers.ts';
import { at, choices, isRested } from './helpers-op12g1.ts';

const ID = 'OP05-036';

describe('OP05-036 Monet', () => {
  /** p2 attacks p1's Leader with an 8000 Character (V.c6); p2 also has `others`. */
  const attack = (others: string[] = [V.c4, V.c5]) => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c6, ...others] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    return g;
  };
  const block = (g: ReturnType<typeof attack>) =>
    g.act({ type: 'block', blocker: at(g, 'p1', 'characters', ID) });

  it('has [Blocker] (printed)', () => {
    const g = attack();
    expect(g.card(at(g, 'p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Block]: rests up to 1 opposing Character with a cost of 4 or less (cost 5 and the cost-6 attacker are not offered)', () => {
    const g = attack();
    block(g);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', V.c4)]);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(false);
  });

  it('"up to 1": may be skipped', () => {
    const g = attack();
    block(g);
    none(g);
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(false);
  });

  it('with no eligible Character nothing is asked', () => {
    const g = attack([V.c5]);
    block(g);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });

  it('must not fire when Monet does not block', () => {
    const g = attack();
    passBlock(g);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(dec(g)?.kind).toBe('counter');
    expect(isRested(g, at(g, 'p2', 'characters', V.c4))).toBe(false);
  });
});
