/** OP02-096 Kuzan. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-op06g3.ts';

const ID = 'OP02-096';

describe('OP02-096 Kuzan', () => {
  it('[On Play]: draws 1 card', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(1);
    expectDecision(g, 'main', 'p1');
  });

  const attacking = () => {
    const g = mk({ characters: [ID] }, { characters: [V.c6, V.c3] });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    return g;
  };

  it('[When Attacking]: gives up to 1 opposing Character -4 cost during this turn', () => {
    const g = attacking();
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(2);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(8000);
  });

  it('"up to 1": may give it to nothing', () => {
    const g = attacking();
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
    expect(dec(g)?.kind).toBe('block');
  });

  it('a cost lower than 4 goes down to 0 (not below)', () => {
    const g = attacking();
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(0);
  });

  it('does not fire on play: no cost reduction from [On Play]', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c6] });
    play(g, ID);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
  });
});
